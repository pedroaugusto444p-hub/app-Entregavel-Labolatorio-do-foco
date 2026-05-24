import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialized Gemini client helper
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY não está configurada nos Secrets da aplicação. Vá em Settings > Secrets e insira sua chave para habilitar o Gerador IA.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// API endpoint to generate custom projects based on parent recyclables
app.post("/api/generate-project", async (req, res) => {
  try {
    const { materials, challenge, age } = req.body;
    
    if (!materials || materials.trim() === "") {
      res.status(400).json({ error: "Favor fornecer os materiais disponíveis." });
      return;
    }

    const aiClient = getGeminiClient();
    
    const prompt = `
Você é o Engenheiro Analógico Chefe do "Laboratório do Foco", um aplicativo gamificado que tira crianças do ciclo viciante do celular e as coloca em foco profundo através de Engenharia Analógica Caseira e brinquedos mecânicos de descarte.

O usuário tem esses materiais disponíveis em casa: "${materials}"
O desafio comportamental da criança é: "${challenge || "Muito tempo de tela em jogos rápidos e falta de paciência"}"
Idade aproximada da criança: ${age || "8-12"} anos

Crie um projeto mecânico exclusivo, passo a passo, seguindo rigorosamente o manifesto técnico e gamificado do Laboratório do Foco.
O projeto PRECISA:
1. Usar apenas materiais fornecidos ou descartes comuns (papelão, tampinhas de garrafa, elástico, garrafa PET, palitos, fita adesiva).
2. Estimular a dopamina saudável ( feedback sonoro físico, desafio físico gradual, redefinição da tolerância à frustração).
3. Ter um nome lúdico épico com forte apelo científico ou de engenharia analógica (ex: "Sifão Hidropneumático de Dopamina Defensiva", "Catapulta de Cadência Seletiva").
4. Conter etapas lineares super didáticas ilustrando a ação física.

Retorne um JSON válido correspondendo exatamente ao esquema abaixo:
{
  "projectName": "Nome épico do brinquedo mecânico",
  "analogVibe": "Descrição curta da experiência analógica de toque e som (ex: 'O estalo tátil do papelão agindo contra a fita cria um clique mecânico cativante')",
  "difficulty": "Fácil, Médio ou Avançado",
  "materialsUsed": ["Item 1", "Item 2..."],
  "focusBlueprint": {
    "objective": "Como jogar com este item para treinar o foco",
    "achievementScore": "Como funciona o sistema de pontuação gamificado físico dele",
    "dopamineReset": "Por que essa ação combate a dependência de telas especificamente"
  },
  "steps": [
    {
      "stepNum": 1,
      "title": "Título curto do passo 1",
      "instruction": "Instruções didáticas fáceis direcionadas à criança e ao pai"
    }
  ]
}
`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["projectName", "analogVibe", "difficulty", "materialsUsed", "focusBlueprint", "steps"],
          properties: {
            projectName: { type: Type.STRING },
            analogVibe: { type: Type.STRING },
            difficulty: { type: Type.STRING },
            materialsUsed: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            focusBlueprint: {
              type: Type.OBJECT,
              required: ["objective", "achievementScore", "dopamineReset"],
              properties: {
                objective: { type: Type.STRING },
                achievementScore: { type: Type.STRING },
                dopamineReset: { type: Type.STRING }
              }
            },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["stepNum", "title", "instruction"],
                properties: {
                  stepNum: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  instruction: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const jsonText = response.text || "{}";
    res.json(JSON.parse(jsonText));
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    res.status(500).json({ 
      error: error.message || "Erro desconhecido ao chamar ferramenta de inteligência artificial.",
      isKeyMissing: !process.env.GEMINI_API_KEY
    });
  }
});

async function startServer() {
  // Serve frontend assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
