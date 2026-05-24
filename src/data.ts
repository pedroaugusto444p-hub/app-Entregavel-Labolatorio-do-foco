import { Module, Milestone, SuccessMetric, Trophy } from "./types";

export const USER_JOURNEY = {
  initialLevel: {
    title: "O Zumbi Digital (Nível 0)",
    description: "Criança em estado de super-estimulação constante, dopamina saturada pelo scroll infinito de vídeos curtos, irritabilidade extrema quando afastada das telas, incapacidade de manter atenção em uma única tarefa física por mais de 90 segundos."
  },
  finalLevel: {
    title: "O Construtor Analógico (Nível 10)",
    description: "Criança autônoma, engajada em projetos manuais físicos, capaz de tolerar a frustração de uma peça que falha, mantendo foco profundo (flow) por 45 minutos seguidos ou mais. Autoregulação de dopamina reestabelecida."
  },
  milestones: [
    {
      day: 1,
      title: "Desaceleração Sensorial",
      emotionalCheckpoint: "Estresse dão lugar ao toque texturizado de materiais de descarte.",
      ahaMoment: "O estalo físico de um pedaço de papelão cortado gera um feedback tátil mais satisfatório do que o clique digital frio.",
      status: "current"
    },
    {
      day: 3,
      title: "A Descoberta da Tensão",
      emotionalCheckpoint: "A criança erra, mas o erro mecânico é curioso de consertar, ao invés de irritante.",
      ahaMoment: "O elástico esticado não é um estorvo, é força guardada que ela mesma controla e direciona!",
      status: "pending"
    },
    {
      day: 5,
      title: "O Transe do Flow Mecânico",
      emotionalCheckpoint: "Silêncio construtivo na mesa de casa. Concentração que surge sem ordens externas.",
      ahaMoment: "A colagem perfeita, a engrenagem girando e o circuito de bolinhas engajando a atenção em loop hipnótico.",
      status: "pending"
    },
    {
      day: 7,
      title: "A Autonomia Triunfante",
      emotionalCheckpoint: "A tela se tornou um interesse secundário. O laboratório físico é o seu império.",
      ahaMoment: "Eu não preciso de um eletrônico de 2 mil reais para criar diversão épica; eu mesmo construí isso do zero!"
    }
  ] as Milestone[],
  firstSession: {
    duration3Min: {
      title: "Unboxing Analógico da Sucata (Primeiros 3 Minutos)",
      description: "O pai abre o app na sala junto com o filho e são convidados a vasculhar reciclados juntos para encontrar materiais escondidos."
    },
    firstVictory: {
      title: "A Pistola de Sopro Inicial (Primeira Vitória - < 5 Minutos)",
      description: "Usando papel, fita adesiva e uma tampa, eles fabricam um tubo de sopro direcionado e derrubam uma torre de copos descartáveis na hora!"
    },
    firstReward: {
      title: "Desbloqueio do Blueprint Ancestral",
      description: "A criança ganha seu primeiro selo visual na tela e o título de Jovem Construtor."
    },
    nextDayHook: {
      title: "Tensão de Gatilho mecânico",
      description: "Despertar o desejo de saber qual brinquedo mecânico utilizável vão construir no dia seguinte com a mesma caixa de sapato."
    }
  },
  unlockSystem: {
    initialBlocked: "Módulos 2 e 3 estão completamente travados na interface do aluno.",
    progressionRule: "Concluir as 5 lições anteriores para destravar automaticamente a barreira do próximo nível.",
    moduleRewards: {
      m1: "Liberação do Nível Intermediário + Certificado Printable de Jovem Aprendiz.",
      m2: "Liberação do Nível Avançado + Medalha Virtual de Engenheiro Caseiro.",
      m3: "Troféu Virtual de Arquiteto do Foco + Projeto Secreto Desbloqueado."
    },
    appCompletionReward: "Acesso ilimitado e definitivo ao Laboratório de Engenharia Caseira!"
  }
};

export const MODULES: Module[] = [
  {
    id: "m1",
    num: 1,
    name: "Jovem Aprendiz (Comece Aqui)",
    objective: "Projetos ultra rápidos (5 a 10 min) para dar vitória imediata e prender a atenção de primeira.",
    lessonsCount: 5,
    reward: "Liberação do Nível Intermediário + Certificado Printable de Jovem Aprendiz.",
    blockCondition: "Início liberado. Conclua todas as 5 aulas para liberar o nível seguinte.",
    isUnlocked: true,
    lessons: [
      {
        id: "l1",
        num: 1,
        title: "A Pistola de Sopro Detona-Copos (A primeira vitória rápida)",
        duration: "5 min",
        action: "Derrube todos os copos de plástico apenas com a pressão do ar concentrado na pistola rústica.",
        materials: [
          "Garrafa PET vazia",
          "1 Gatilho Borrifado",
          "Cola Quente",
          "1 Chave de fenda ou objeto pontiagudo",
          "Balões (bexigas) coloridos ou Copos descartáveis de plástico"
        ],
        cognitiveGoal: "Vitória física imediata e barulho satisfatório para prender a atenção logo na largada."
      },
      {
        id: "l2",
        num: 2,
        title: "O Labirinto do Rolo de Papelão",
        duration: "8 min",
        action: "Guie uma pequena esfera pelo caminho colado desviando dos buracos de escape rápido.",
        materials: [
          "Pedaços de Papelão estruturado",
          "1 Bolinha de Gude",
          "Papel em branco e Caneta/Canetinha",
          "Pistola de Cola Quente",
          "Régua e Lápis",
          "Estilete ou Bisturi de precisão"
        ],
        cognitiveGoal: "Foco motor fino e estabilização do nervosismo periférico com caminhos curtos."
      },
      {
        id: "l3",
        num: 3,
        title: "Estilingue de Garrafa PET",
        duration: "10 min",
        action: "Dispare tampinhas ou cotonetes usando a tensão elástica da garrafa PET cortada.",
        materials: [
          "1 Garrafa PET (apenas a parte do gargalo com a tampa)",
          "1 Elástico de borracha comum (estilo elástico de dinheiro)",
          "Cotonetes (para servirem de munição leve e segura)",
          "Copos descartáveis coloridos (para montar a pirâmide de alvos)",
          "Tesoura (para cortar o topo da garrafa)",
          "Fita adesiva (ou fita isolante) (para prender bem o elástico no gargalo sem soltar)",
          "Fita dupla face ou massa de fixar (opcional, para criar pequenos detalhes na munição, se necessário)"
        ],
        cognitiveGoal: "Compreensão física de energia acumulada e tensão mecânica do elástico preso no bocal da garrafa."
      },
      {
        id: "l4",
        num: 4,
        title: "Videogame Analógico do Mario Kart",
        duration: "15 min",
        action: "Controle o carrinho do Mario por magnetismo através de um volante mecânico desviando de obstáculos na pista giratória.",
        materials: [
          "Placas de Papelão",
          "Folha de Papel Longa (ou emendas)",
          "Ímãs pequenos (2 unidades)",
          "Palito de dente ou palito de churrasco",
          "Pistola de Cola Quente",
          "Régua, Lápis e Tesoura/Estilete",
          "Canetinhas Coloridas ou Impressões"
        ],
        cognitiveGoal: "Foco espacial acentuado, calibração manual de eixos e coordenação motora fina no volante."
      },
      {
        id: "l5",
        num: 5,
        title: "Mini-Catapulta de Palito de Sorvete",
        duration: "10 min",
        action: "Monte uma estrutura alavancada simples articulada com elásticos de escritório para lançar fofos alvos.",
        materials: [
          "Palitos de sorvete de madeira (cerca de 5 a 7 palitos para fazer a base e o braço lançador)",
          "1 Tampinha de garrafa PET (para colar na ponta e servir de suporte para a munição)",
          "Elásticos de borracha comuns (daqueles de dinheiro, para prender os palitos e criar a tensão mecânica do disparo)",
          "Bolinhas de papel amassado ou pompons leves (para usar como munição segura)",
          "Pistola de Cola Quente (para fixar a tampinha no palito)"
        ],
        cognitiveGoal: "Compreensão cinestésica pioneira de física rústica e alavancas mecânicas de arremesso."
      }
    ]
  },
  {
    id: "m2",
    num: 2,
    name: "Nível Intermediário",
    objective: "Brinquedos com movimentos e engrenagens mecânicas simples, requendo atenção prolongada.",
    lessonsCount: 5,
    reward: "Liberação do Nível Avançado + Medalha Virtual de Engenheiro Caseiro.",
    blockCondition: "Bloqueado por padrão. Conclua todas as 5 aulas do Módulo 1 para destravar.",
    isUnlocked: false,
    lessons: [
      {
        id: "l6",
        num: 6,
        title: "Super Mario de Papelão (Videogame Analógico)",
        duration: "25 min",
        action: "Gire as manivelas laterais para mover a pista de folha corrida e aperte o acionador mecânico para fazer o Mario saltar sobre os obstáculos e canos!",
        materials: [
          "Placas de Papelão (estrutura da caixa/consola e suporte)",
          "Folhas de Papel Branco (cenário corrido desenhado à mão)",
          "Rolos de papel higiênico (ou de cozinha para rolamento)",
          "Palitos de churrasco (eixos centrais do painel)",
          "Tampas de Garrafa PET (4 unidades para manivelas/salto)",
          "Desenho do Mario (recorte fixado no mecanismo)",
          "Pistola de Cola Quente e bastões",
          "Régua e Lápis para medições corretas",
          "Tesoura e Estilete para furos e janelas",
          "Canetinhas, Lápis de Cor ou Tintas"
        ],
        cognitiveGoal: "Resolução tridimensional complexa de eixos físicos, calibração mecânica fina e engajamento estendido."
      },
      {
        id: "l7",
        num: 7,
        title: "Arena de Basquete de Papelão",
        duration: "30 min",
        action: "Puxe e solte o gatilho elástico de papelão e mire perfeitamente para acertar as bolinhas dentro das cestas de copinho.",
        materials: [
          "Placas de Papelão resistente: Para a base do jogo, as paredes laterais, a estrutura que segura as tabelas e o mecanismo de lançamento.",
          "Copos descartáveis pequenos ou formas de papel/plástico: Para servirem como as cestas de basquete (aparafusadas ou coladas na estrutura).",
          "Bolinhas pequenas (amarelas, simulando basquete): Podem ser bolinhas de ping-pong pintadas ou pequenas esferas de borracha.",
          "Palito de churrasco e um pequeno círculo de papelão: Para criar o \"gatilho\" do lançador que a criança puxa e solta.",
          "Elástico de borracha: Para dar a força ao mecanismo de lançamento.",
          "Adesivos/Impressões (opcional): Logos de times (como o logo da NBA) para decorar e deixar com aspecto profissional.",
          "Pistola de Cola Quente: Fundamental para fixar a estrutura das cestas e o mecanismo de mola.",
          "Estilete e Régua: Para fazer os cortes retos na base e as aberturas do mecanismo.",
          "Tesoura: Para dar acabamento nos detalhes."
        ],
        cognitiveGoal: "Compreensão de coeficientes de força elástica, alinhamento e parábola de arremesso, e perseverança na mira repetitiva."
      },
      {
        id: "l8",
        num: 8,
        title: "Carrinho de Corrida na Linha",
        duration: "30 min",
        action: "Puxe o barbante esticado para disparar o seu carrinho de papelão ao longo da linha em alta velocidade!",
        materials: [
          "Papelão: Pedaços pequenos e resistentes para o corpo e as rodas",
          "1 Caneta vazia ou Tubo de carga de caneta: Para servir de eixo",
          "Barbante ou Linha grossa: Para criar a pista",
          "Cola Quente: (Essencial para fixar os eixos)",
          "Tesoura: Para cortar o papelão",
          "Chave de fenda ou objeto pontiagudo: Para furar as rodas",
          "Tampinhas de garrafa (opcional): Como gabarito para desenhar as rodas redondas"
        ],
        cognitiveGoal: "Noções de tração mecânica por tensão, desenho geométrico de rodas e redução de fricção de eixos."
      },
      {
        id: "l9",
        num: 9,
        title: "Elevador Hidráulico",
        duration: "35 min",
        action: "Use a pressão da água para mover o elevador de brinquedo e prender a atenção da criança.",
        materials: [
          "2 Placas de Papelão: Uma para a base (chão) e outra para a plataforma (teto que sobe).",
          "2 Rolos de papel higiênico ou papel toalha: Para servir como pilares de sustentação da plataforma.",
          "2 Seringas plásticas (sem agulha): Uma para o controle (que a criança aperta) e outra embaixo da plataforma (que empurra o elevador).",
          "Mangueira fina de aquário: Para conectar as duas seringas.",
          "Água com corante: Para encher o sistema e tornar o movimento visível.",
          "Cola quente.",
          "Estilete/Tesoura.",
          "Fita adesiva."
        ],
        cognitiveGoal: "Princípios de hidrostática de Pascal, distribuição de força em pilhas e foco persistente no ajuste fino."
      },
      {
        id: "l10",
        num: 10,
        title: "A Mão Robótica",
        duration: "40 min",
        action: "Puxar os tendões de barbante para flexionar os dedos de papelão individualmente em movimentos realistas.",
        materials: [
          "Papelão: Um pedaço grande e firme para desenhar e recortar o molde da mão.",
          "Canudos (plásticos ou de papel rígido): Para passar os fios por dentro dos dedos (funcionam como as \"articulações\" dos tendões).",
          "Barbante ou fio de nylon resistente: Para fazer os \"tendões\" que puxam os dedos.",
          "Elásticos de borracha: Para ajudar os dedos a voltarem à posição original após serem puxados.",
          "Caneta ou Lápis: Para contornar a mão da criança no papelão.",
          "Estilete ou Tesoura: Para recortar o molde com precisão.",
          "Cola Quente: Para fixar os pedaços de canudo nos dedos de papelão.",
          "Fita adesiva: Para prender bem os barbantes na ponta de cada dedo."
        ],
        cognitiveGoal: "Mapeamento biomecânico rústico, conversão de tração manual em flexão de articulações e calibração fina de tendões."
      }
    ]
  },
  {
    id: "m3",
    num: 3,
    name: "Nível Avançado",
    objective: "Grandes projetos de alta retenção que deixam a criança concentrada por até 1 hora.",
    lessonsCount: 5,
    reward: "Troféu Virtual de Arquiteto do Foco + Projeto Secreto Desbloqueado.",
    blockCondition: "Bloqueado por padrão. Conclua todas as 5 aulas do Módulo 2 para destravar.",
    isUnlocked: false,
    lessons: [
      {
        id: "l11",
        num: 11,
        title: "Máquina de Pinball",
        duration: "50 min",
        action: "Construa seu próprio jogo de pinball mecânico em uma caixa de papelão, calibrando os flippers de palito para rebater a bolinha.",
        materials: [
          "Caixa ou placas de papelão: Para a base inclinada e as laterais do pinball.",
          "Palitos de sorvete e de churrasco: Para construir os flippers e os eixos.",
          "Elásticos de borracha (de dinheiro): Para dar a pressão e o impulso nos botões.",
          "1 Bolinha de gude (ou esfera de plástico): A bola do jogo.",
          "Canetinhas ou tintas: Para decorar a pista e desenhar os alvos de pontuação.",
          "Cola quente.",
          "Régua, lápis, tesoura e estilete."
        ],
        cognitiveGoal: "Mapeamento tridimensional de colisão, física de elasticidade e retenção de foco em calibração mecânica."
      },
      {
        id: "l12",
        num: 12,
        title: "A Máquina de Garra Hidráulica",
        duration: "60 min",
        action: "Construa e opere uma garra robótica real alimentada pela água sob seringas conectadas.",
        materials: [
          "Placas de Papelão grosso e resistente: Para fazer a estrutura da cabine grande, o braço articulado e o painel de controlo.",
          "Seringas plásticas comuns (sem agulha): Cerca de 4 a 6 unidades (elas funcionam em pares: uma no painel e outra no braço mecânico para empurrar o movimento).",
          "Tubos/Mangueiras finas de plástico transparente: (Estilo mangueira de aquário ou de soro) para conectar uma seringa à outra.",
          "Água (pode usar corante alimentar colorido): Para encher as mangueiras e seringas, tornando o movimento visível e divertido.",
          "Palitos de churrasco e de sorvete: Para servir de eixos e reforços nas articulações da garra.",
          "Fio de nylon ou barbante firme: Para ajudar a puxar o mecanismo da garra.",
          "Pequenos peluches ou brinquedos leves: Para colocar dentro da máquina como prémios.",
          "Folha de acetato transparente (ou plástico firme): Para fazer o vidro da frente da máquina.",
          "Pistola de Cola Quente (com bastantes bastões).",
          "Régua, Lápis e Tesoura/Estilete: Para cortar as janelas do papelão e medir os braços articulados.",
          "Broca manual ou objeto pontiagudo: Para furar o papelão e os palitos onde passam os eixos."
        ],
        cognitiveGoal: "Coordenação tridimensional avançada, hidrostática experimental prática e calibração de fluidos."
      },
      {
        id: "l13",
        num: 13,
        title: "Robô Articulado de Papelão",
        duration: "45 min",
        action: "Construa um robô articulado de papelão com eixos giratórios e divirta-se criando movimentos mecânicos realistas.",
        materials: [
          "Placas de Papelão: Para recortar os segmentos estruturais do robô.",
          "Palitos de churrasco: Para servir como pinos e eixos das articulações.",
          "Miçangas ou pequenos pedaços de plástico/canudo: Para usar como travadores nos eixos.",
          "Régua e lápis: Indispensáveis para marcar as medidas exatas das peças.",
          "Cola quente.",
          "Estilete ou xis-ato de precisão.",
          "Objeto pontiagudo: Para perfurar o papelão onde passam os eixos."
        ],
        cognitiveGoal: "Noções de simetria geométrica, rotação de eixos mecânicos tridimensionais e coordenação de corte preciso."
      },
      {
        id: "l14",
        num: 14,
        title: "Lançador de Teia do Homem-Aranha",
        duration: "40 min",
        action: "Construa um lançador de teia preso ao seu pulso e acione o mecanismo de gatilho para disparar o fio de nylon ou de barbante.",
        materials: [
          "Papel ou cartolina (ou restos de papelão fino): Para criar a base da braçadeira que vai no pulso e os mecanismos de suporte.",
          "Elástico de borracha: Para criar a tensão necessária para o \"disparo\".",
          "Barbante ou fio de nylon: Para ser a \"teia\" que é lançada.",
          "Fita adesiva: Para prender o dispositivo ao pulso de forma segura e confortável.",
          "Tesoura: Para cortar o papel e a braçadeira.",
          "Cola (escolar ou quente): Para fixar as partes."
        ],
        cognitiveGoal: "Engenharia física aplicada de disparo, customização de adereços de super-herói e calibração fina de gatilhos resilientes."
      },
      {
        id: "l15",
        num: 15,
        title: "Cofre Secreto com Senha",
        duration: "45 min",
        action: "Construa um cofre secreto que só abre com a combinação correta de números alinhados, calibrando os discos internos.",
        materials: [
          "Papelão: Placas resistentes para a estrutura do cofre e os discos da senha.",
          "Palitos de churrasco: Para servir como eixos centrais dos botões.",
          "Tampinhas de garrafa ou discos de papelão: Para compor os botões rotativos com os números.",
          "Pedaço de papelão rígido: Para a trava interna (o \"trinco\" do cofre).",
          "Cola quente.",
          "Estilete e régua: Para cortes precisos nos discos e nos encaixes da tampa.",
          "Caneta: Para marcar os números de 0 a 9 nos discos."
        ],
        cognitiveGoal: "Lógica matemática espacial abstrata aplicada em segurança física e orgulho de conclusão de engenharia analógica."
      }
    ]
  }
];

export const TARGET_METRICS: SuccessMetric[] = [
  {
    name: "Taxa de Conclusão Alvo",
    value: 94,
    target: 90,
    unit: "%",
    description: "Percentual de crianças matriculadas que concluem todas as 15 lições sem retornar ao vício agudo de celular."
  },
  {
    name: "Tempo Médio Concentrado",
    value: 42,
    target: 45,
    unit: "min",
    description: "Tempo que a criança permanece em estado físico focado na montagem sem solicitar ou buscar telas."
  }
];

export const INITIAL_TROPHIES: Trophy[] = [
  {
    id: "t1",
    title: "Primeira Faísca",
    description: "Derrubou a primeira torre de copos usando o Sopro do Aprendiz",
    iconName: "Zap",
    unlockedAt: null
  },
  {
    id: "t2",
    title: "Mestre da Tensão",
    description: "Concluiu e calibrou o lançador de Gatilho de Elásticos do Módulo 1",
    iconName: "Wrench",
    unlockedAt: null
  },
  {
    id: "t3",
    title: "Engenheiro Sincronizado",
    description: "Ajustou o carrinho elástico a andar mais de 3 metros livres",
    iconName: "Award",
    unlockedAt: null
  },
  {
    id: "t4",
    title: "O Alquimista Focado",
    description: "Atingeu e cadastrou a primeira sessão de 45 minutos seguidos de foco no app",
    iconName: "Eye",
    unlockedAt: null
  },
  {
    id: "t5",
    title: "Arquiteto de Foco Supremo",
    description: "Concluiu o circuito completo das 15 lições analógicas e gerou sua receita IA personalizada",
    iconName: "Flame",
    unlockedAt: null
  }
];
