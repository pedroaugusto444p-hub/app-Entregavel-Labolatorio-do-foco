import React, { useState } from "react";
import { CustomProject } from "../types";
import { 
  Sparkles, 
  Trash2, 
  ChevronRight, 
  Hammer, 
  Flame, 
  HelpCircle, 
  RefreshCw, 
  AlertTriangle,
  Award,
  CircleDot,
  Lightbulb,
  CheckCircle,
  Clock
} from "lucide-react";

const MATERIALS_PRESETS = [
  "Rolo de papelão vazio",
  "Garrafa PET reciclável",
  "Elásticos de borracha",
  "Tampinhas de plástico",
  "Palitos de sorvete ou dente",
  "Caixa de sapato velha",
  "Copos de plástico",
  "Pregador de roupas de madeira",
  "Barbante ou fio",
  "Papel alumínio amassado",
  "Canudo dobrável"
];

const BEHAVIOR_CHALLENGES = [
  "Muito tempo jogando no celular (viciado em Roblox/TikTok)",
  "Altamente irritado ou impaciente quando longe das telas",
  "Não se concentra em atividades físicas ou leitura",
  "Ansiedade e tédio constante no tempo ocioso em casa"
];

export default function AIGenerator() {
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [customMaterial, setCustomMaterial] = useState<string>("");
  const [selectedChallenge, setSelectedChallenge] = useState<string>("");
  const [customChallenge, setCustomChallenge] = useState<string>("");
  const [ageRange, setAgeRange] = useState<string>("8-10");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CustomProject | null>(null);

  const toggleMaterial = (material: string) => {
    if (selectedMaterials.includes(material)) {
      setSelectedMaterials(selectedMaterials.filter(m => m !== material));
    } else {
      setSelectedMaterials([...selectedMaterials, material]);
    }
  };

  const handleAddCustomMaterial = () => {
    if (customMaterial.trim() !== "") {
      const added = customMaterial.trim();
      if (!selectedMaterials.includes(added)) {
        setSelectedMaterials([...selectedMaterials, added]);
      }
      setCustomMaterial("");
    }
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    const mats = selectedMaterials.join(", ");
    if (!mats && !customMaterial) {
      setErrorMsg("Selecione pelo menos um material de descarte acima para a IA trabalhar.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const finalMats = mats || customMaterial;
      const response = await fetch("/api/generate-project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materials: finalMats,
          challenge: customChallenge || selectedChallenge || "Reduzir o ciclo prejudicial de telas rápidas",
          age: ageRange
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Algo deu errado na comunicação com o servidor de inteligência artificial.");
      }

      setResult(data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Erro de conexão ao solicitar projeto mecânico à IA.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-md" id="ai-generator-widget">
      {/* Dynamic Header */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 relative overflow-hidden">
        {/* Engineering graph paper background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#334155_1px,transparent_1px),linear-gradient(to_bottom,#334155_1px,transparent_1px)] bg-[size:16px_16px] opacity-25" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-widest text-amber-400 uppercase bg-amber-500/10 border border-amber-500/35 px-2 py-0.5 rounded-md">
                FORJA DE BLUEPRINTS IA
              </span>
              <span className="text-[10px] bg-indigo-500 text-indigo-100 font-mono px-2 py-0.5 rounded-md">Gemini Pro 1.5</span>
            </div>
            <h2 className="text-2xl font-black text-slate-100 tracking-tight">
              Faltou Material de Aula? Pergunte à IA!
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Não desanime se não tiver os materiais exatos de uma das 15 aulas! Diga abaixo as sucatas, reciclados e ferramentas que você encontrou jogados pela casa e nossa IA criará um projeto mecânico novinho passo a passo.
            </p>
          </div>
          
          <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center border border-amber-500/30 font-bold shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse text-amber-500" />
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left config side */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Sucata selectors */}
          <div className="space-y-3">
            <label className="block text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">
              📦 QUAIS LIXOS RECICLÁVEIS VOCÊ TEM NA MESA?
            </label>
            
            <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-slate-50 border border-slate-200 max-h-48 overflow-y-auto">
              {MATERIALS_PRESETS.map((m) => {
                const isSelected = selectedMaterials.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleMaterial(m)}
                    className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                      isSelected 
                        ? "bg-amber-500 text-slate-950 font-extrabold shadow-sm" 
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {isSelected ? "✓ " : ""}{m}
                  </button>
                );
              })}
            </div>

            {/* Custom input builder */}
            <div className="flex gap-2">
              <input 
                type="text"
                placeholder="Adicionar outro material..."
                value={customMaterial}
                onChange={(e) => setCustomMaterial(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomMaterial();
                  }
                }}
                className="text-xs border border-slate-300 rounded-xl px-3 py-2 flex-1 focus:outline-none focus:ring-2 focus:ring-amber-500/50 bg-white"
              />
              <button
                type="button"
                onClick={handleAddCustomMaterial}
                className="px-3 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-xl text-xs font-bold cursor-pointer transition-all"
              >
                Injetar
              </button>
            </div>

            {selectedMaterials.length > 0 && (
              <div className="flex items-center justify-between text-[11px] text-slate-500 bg-amber-50 border border-amber-100/60 p-2.5 rounded-xl">
                <span className="font-medium text-amber-800">📋 Selecionados: {selectedMaterials.length} materiais salvos</span>
                <button
                  type="button"
                  onClick={() => setSelectedMaterials([])}
                  className="text-rose-600 font-extrabold text-[10px] uppercase hover:underline"
                >
                  Limpar todos
                </button>
              </div>
            )}
          </div>

          {/* Behavior / Symptom filter */}
          <div className="space-y-3">
            <label className="block text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">
              🎯 QUAL COMPORTAMENTO QUER EXECUTAR HOJE?
            </label>
            <div className="space-y-1.5">
              {BEHAVIOR_CHALLENGES.map((ch) => {
                const isSelected = selectedChallenge === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      setSelectedChallenge(ch);
                      setCustomChallenge("");
                    }}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                      isSelected 
                        ? "bg-amber-100/30 border-amber-400 text-amber-950 font-bold" 
                        : "bg-white border-slate-200 hover:bg-slate-50 text-slate-600"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full border ${isSelected ? "bg-amber-500 border-amber-600" : "bg-white border-slate-300"}`} />
                      <span className="truncate">{ch}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <input 
              type="text"
              placeholder="Outro sintoma das telas para combater..."
              value={customChallenge}
              onChange={(e) => {
                setCustomChallenge(e.target.value);
                setSelectedChallenge("");
              }}
              className="w-full text-xs border border-slate-300 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500/50 bg-white"
            />
          </div>

          {/* Age selection */}
          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">
              👶 IDADE DO ALUNO
            </label>
            <div className="grid grid-cols-3 gap-2">
              {["5-7", "8-10", "11-14"].map((age) => (
                <button
                  key={age}
                  type="button"
                  onClick={() => setAgeRange(age)}
                  className={`py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all text-center ${
                    ageRange === age
                      ? "bg-amber-500 border-amber-500 text-slate-950 shadow-sm font-black"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {age} Anos
                </button>
              ))}
            </div>
          </div>

          {/* Fire CTA */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className={`w-full py-4 px-4 rounded-2xl font-black text-sm tracking-wide shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              loading 
                ? "bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed"
                : "bg-slate-950 hover:bg-slate-900 text-white hover:scale-[1.01]"
            }`}
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin text-amber-500" />
                <span>FORJANDO BLUEPRINT DO FOCO...</span>
              </>
            ) : (
              <>
                <Hammer className="w-5 h-5 text-amber-400" />
                <span>COMBINAR MATERIAIS & GERAR PROJETO!</span>
              </>
            )}
          </button>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-100 text-rose-800 rounded-2xl p-4 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-rose-700">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Desculpe, a Forja IA falhou</span>
              </div>
              <p className="leading-relaxed">{errorMsg}</p>
              <div className="text-[10px] bg-white border border-rose-200/50 rounded-lg p-2.5 text-slate-500 font-mono">
                Por favor, confira se a variável de ambiente <strong className="text-slate-900">GEMINI_API_KEY</strong> está configurada na aba de Secrets em Settings.
              </div>
            </div>
          )}
        </div>

        {/* Right blueprint preview */}
        <div className="lg:col-span-7 flex flex-col justify-center min-h-[380px]">
          {loading ? (
            <div className="text-center space-y-5 p-8 bg-slate-50 rounded-3xl border border-dashed border-slate-300">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
                <div className="absolute inset-0 rounded-full border-4 border-slate-950 border-t-amber-400 animate-spin" />
                <Sparkles className="w-6 h-6 text-amber-500 absolute top-5 left-5 animate-pulse" />
              </div>
              <div className="space-y-2">
                <p className="font-mono text-xs font-bold text-amber-600 tracking-wider">RETRIEVING BLUEPRINT</p>
                <h4 className="font-bold text-slate-900 text-lg">Calibrando Forças Mecânicas de Desaceleração...</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Utilizando engenharia de dopamina rústica. Estamos planejando um brinquedo simples que estimule a coordenação motora e o foco tátil da criança por pelo menos 30 a 45 minutos.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-amber-50/70 border border-amber-200 rounded-xl text-[10px] text-slate-700 italic">
                <Lightbulb className="w-3.5 h-3.5 text-amber-600" /> "Guardar o papelão recortado gera feedbacks táteis maravilhosos!"
              </div>
            </div>
          ) : result ? (
            /* Immersive Blueprint Sheet Output */
            <div className="bg-indigo-950 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl border border-indigo-900 flex-1">
              {/* Draft blueprint tech grid paper overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#312e81_1px,transparent_1px),linear-gradient(to_bottom,#312e81_1px,transparent_1px)] bg-[size:18px_18px] opacity-30" />
              
              <div className="relative z-10 space-y-6">
                
                {/* Header info */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-indigo-900 pb-5">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-sm uppercase">
                        Dificuldade: {result.difficulty}
                      </span>
                      <span className="text-[9px] font-mono text-indigo-300 bg-indigo-900/60 border border-indigo-800 px-2 py-0.5 rounded-sm">
                        Idade Recomendada: {ageRange} Anos
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-mono font-black text-amber-300 tracking-tight leading-tight">
                      🛠️ {result.projectName}
                    </h3>
                    <p className="text-xs text-indigo-200 italic font-mono flex items-center gap-1">
                      <span>✦ Experiência Sensorial:</span>
                      <span className="text-white font-sans">{result.analogVibe}</span>
                    </p>
                  </div>
                  
                  <div className="hidden sm:flex w-12 h-12 bg-indigo-900 text-amber-400 border border-indigo-800 rounded-2xl items-center justify-center shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                </div>

                {/* Focus System Block */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="bg-indigo-900/40 p-3 rounded-xl border border-indigo-850 space-y-1">
                    <span className="text-[10px] font-mono text-amber-300 font-bold uppercase block tracking-wider">Como Jogar / Desafio:</span>
                    <p className="text-[11px] text-slate-200 leading-relaxed">{result.focusBlueprint.objective}</p>
                  </div>
                  <div className="bg-indigo-900/40 p-3 rounded-xl border border-indigo-850 space-y-1">
                    <span className="text-[10px] font-mono text-amber-300 font-bold uppercase block tracking-wider">Regras de Pontuação:</span>
                    <p className="text-[11px] text-slate-200 leading-relaxed">{result.focusBlueprint.achievementScore}</p>
                  </div>
                  <div className="bg-indigo-900/40 p-3 rounded-xl border border-indigo-850 space-y-1">
                    <span className="text-[10px] font-mono text-orange-400 font-bold uppercase block tracking-wider">Por que Combate Telas:</span>
                    <p className="text-[11px] text-slate-100 leading-relaxed font-medium">{result.focusBlueprint.dopamineReset}</p>
                  </div>
                </div>

                {/* Step List */}
                <div className="space-y-3">
                  <h4 className="font-mono text-indigo-300 font-black text-xs uppercase tracking-widest flex items-center gap-2">
                    <Hammer className="w-4 h-4 text-amber-400" /> PASSO A PASSO DA ENGENHARIA CASEIRA
                  </h4>
                  
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {result.steps?.map((st) => (
                      <div 
                        key={st.stepNum}
                        className="bg-indigo-900/20 hover:bg-indigo-900/45 p-3 rounded-xl border border-indigo-900/40 transition-all flex gap-3 items-start"
                      >
                        <span className="w-6 h-6 rounded bg-amber-400 text-slate-950 flex items-center justify-center font-mono font-bold text-xs shrink-0 select-none">
                          {st.stepNum}
                        </span>
                        <div className="space-y-0.5">
                          <h5 className="font-mono font-bold text-xs text-amber-300">{st.title}</h5>
                          <p className="text-xs text-indigo-100 leading-relaxed">{st.instruction}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Materials list counter */}
                <div className="flex flex-wrap items-center gap-1.5 border-t border-indigo-900 pt-4 text-[10px]">
                  <span className="font-mono text-indigo-400 uppercase font-black">Lixo Empregado:</span>
                  {result.materialsUsed?.map((m, idx) => (
                    <span key={idx} className="bg-indigo-900/60 text-slate-100 font-medium px-2 py-0.5 rounded border border-indigo-800">
                      {m}
                    </span>
                  ))}
                </div>

                {/* Print button advice */}
                <div className="bg-indigo-900/30 p-2.5 rounded-xl border border-dashed border-indigo-800 text-[10px] text-indigo-200 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Dica: Print essa tela para trabalhar ao ar livre na garagem com o seu filho sem internet por perto!</span>
                </div>

              </div>
            </div>
          ) : (
            /* Empty state initial screen */
            <div className="text-center p-8 bg-amber-500/5 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col justify-center items-center h-full">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 mb-4 border border-amber-200/50 shadow-sm animate-gentle-float">
                <Hammer className="w-8 h-8" />
              </div>
              <p className="font-bold text-base text-slate-800">Forje Blueprint Personalizada</p>
              <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
                Marque na coluna à esquerda todos os pedaços de reciclados que você encontrou na gaveta, selecione o comportamento atual que deseja reverter e clique em "Gerar Projeto" para desenbuchar a inteligência mecânica de sua casa.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
