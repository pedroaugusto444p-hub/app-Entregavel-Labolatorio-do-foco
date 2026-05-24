import { useState } from "react";
import { USER_JOURNEY, MODULES, TARGET_METRICS } from "../data";
import { Milestone, Module, Lesson } from "../types";
import { 
  Milestone as MilestoneIcon, 
  MapPin, 
  Sparkles, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  Compass, 
  TrendingUp, 
  Clock, 
  Activity, 
  Brain, 
  Layers, 
  FileText, 
  ChevronRight, 
  Flame, 
  Heart,
  Wrench,
  Wand2
} from "lucide-react";

export default function ArchitectDeck() {
  const [activeMilestone, setActiveMilestone] = useState<number>(0);
  const [selectedModule, setSelectedModule] = useState<string>("m1");
  const [tempUnlockSim, setTempUnlockSim] = useState<boolean>(false);

  // Selected module data
  const currentMod = MODULES.find(m => m.id === selectedModule) || MODULES[0];

  return (
    <div className="space-y-10" id="architect-deck-root">
      
      {/* 1. JORNADA DO USUÁRIO */}
      <section className="bg-amber-50/50 border border-amber-200/60 rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        {/* Drawing grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:24px_24px] opacity-10 pointer-events-none" />
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-mono font-semibold uppercase tracking-wider bg-amber-100 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
                Fase 01 — Engenharia de Engajamento
              </span>
              <h2 className="text-2xl font-sans font-bold text-slate-900 tracking-tight mt-2 flex items-center gap-2">
                <Compass className="w-6 h-6 text-amber-600" /> Jornada de Transformação (7 Dias)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Como a criança evolui de um estado de hiper-estimulação ao estado de foco mecânico estável.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white border border-rose-100 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-500 font-bold shrink-0">
                  A
                </div>
                <div>
                  <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-rose-600">Ponto de Partida</h4>
                  <p className="font-bold text-slate-800 text-base">{USER_JOURNEY.initialLevel.title}</p>
                </div>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed bg-rose-50/30 p-3 rounded-lg border border-rose-50/60">
                {USER_JOURNEY.initialLevel.description}
              </p>
            </div>

            <div className="bg-white border border-emerald-100 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 font-bold shrink-0">
                  B
                </div>
                <div>
                  <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-600 font-semibold text-xs">Ponto de Destino</h4>
                  <p className="font-bold text-slate-800 text-base">{USER_JOURNEY.finalLevel.title}</p>
                </div>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed bg-emerald-50/30 p-3 rounded-lg border border-emerald-50/60">
                {USER_JOURNEY.finalLevel.description}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <h4 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest mb-4">
              MARCOS DE PROGRESSÃO & MOMENTOS "AHA!" (INTERATIVO)
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {USER_JOURNEY.milestones.map((m, idx) => (
                <button
                  key={m.day}
                  onClick={() => setActiveMilestone(idx)}
                  className={`text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                    activeMilestone === idx
                      ? "bg-slate-900 border-slate-900 text-white shadow-md ring-2 ring-amber-500/50"
                      : "bg-white border-slate-200 text-slate-700 hover:border-amber-400 hover:bg-amber-50/20"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      activeMilestone === idx 
                        ? "bg-amber-500 text-slate-900" 
                        : "bg-slate-100 text-slate-600"
                    }`}>
                      Dia {m.day}
                    </span>
                    <MapPin className={`w-4 h-4 ${
                      activeMilestone === idx ? "text-amber-400" : "text-slate-300"
                    }`} />
                  </div>
                  <h5 className="font-bold text-sm line-clamp-1">{m.title}</h5>
                </button>
              ))}
            </div>

            <div className="mt-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row gap-5">
              <div className="sm:w-1/2 space-y-2">
                <span className="text-xs font-mono uppercase bg-amber-50 text-amber-800 border border-amber-100 rounded px-2 py-0.5 font-bold">
                  Checkpoint Emocional do Dia {USER_JOURNEY.milestones[activeMilestone].day}
                </span>
                <p className="text-slate-700 font-medium text-sm">
                  "{USER_JOURNEY.milestones[activeMilestone].emotionalCheckpoint}"
                </p>
              </div>
              <div className="hidden sm:block w-px bg-slate-200" />
              <div className="sm:w-1/2 space-y-2">
                <span className="text-xs font-mono uppercase bg-indigo-50 text-indigo-800 border border-indigo-100 rounded px-2 py-0.5 font-bold flex items-center gap-1.5 w-fit">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Momento "Aha!" Planejado
                </span>
                <p className="text-slate-600 text-sm italic leading-relaxed">
                  "{USER_JOURNEY.milestones[activeMilestone].ahaMoment}"
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ESTRUTURA DE MÓDULOS (3 MÓDULOS / 15 LIÇÕES) */}
      <section className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div>
          <span className="text-xs font-mono font-semibold uppercase tracking-wider bg-slate-200 text-slate-800 px-3 py-1 rounded-full border border-slate-300">
            Fase 02 — Escopo Construtivo do App
          </span>
          <h2 className="text-2xl font-sans font-bold text-slate-900 tracking-tight mt-2 flex items-center gap-2">
            <Layers className="w-6 h-6 text-slate-700" /> Grade Curricular de 15 Lições (3 Módulos)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Cada módulo é concebido com linguagem pura do usuário, focando na ação anatômica ao invés de termos teóricos complexos.
          </p>

          {/* Module Nav Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
            {MODULES.map((m) => {
              const isActive = selectedModule === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedModule(m.id)}
                  className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    isActive 
                      ? "bg-white border-amber-500 shadow-md ring-4 ring-amber-500/10" 
                      : "bg-slate-100/80 border-slate-200 text-slate-600 hover:bg-white hover:border-slate-300"
                  }`}
                >
                  <p className="text-xs font-mono font-black text-amber-600 mb-1">MÓDULO 0{m.num}</p>
                  <h4 className="font-bold text-slate-950 text-sm line-clamp-1">{m.name.split(":")[0]}</h4>
                  <p className="text-xs text-slate-500 mt-1 mt-0.5 line-clamp-1">{m.lessonsCount} Lições Passo a Passo</p>
                </button>
              );
            })}
          </div>

          {/* Expanded Module Spec Sheet */}
          <div className="mt-6 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 pb-6 border-b border-slate-200">
              <div className="space-y-2 max-w-2xl">
                <span className="text-xs font-mono uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                  Detalhamento de Engenharia Mecânica
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  M{currentMod.num}: {currentMod.name}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  <span className="font-semibold text-slate-800">Objetivo Técnico:</span> {currentMod.objective}
                </p>
              </div>

              <div className="bg-slate-900 text-white rounded-xl p-4 shrink-0 space-y-2 md:w-80 border border-slate-800">
                <div>
                  <h5 className="text-slate-400 font-mono text-[10px] uppercase tracking-wider">🔒 REGRA DE BLOQUEIO</h5>
                  <p className="text-xs text-slate-200 font-medium leading-relaxed">{currentMod.blockCondition}</p>
                </div>
                <div className="border-t border-slate-800 pt-2">
                  <h5 className="text-amber-400 font-mono text-[10px] uppercase tracking-wider">🌟 RECOMPENSA DE CONCLUSÃO</h5>
                  <p className="text-xs text-amber-200 font-bold leading-relaxed">{currentMod.reward}</p>
                </div>
              </div>
            </div>

            {/* Lessons List inside selected module */}
            <div className="mt-6">
              <h4 className="font-sans font-bold text-slate-800 text-sm tracking-wide mb-4">
                LIÇÕES LINEARES — GRADE PASSO A PASSO
              </h4>
              <div className="space-y-4">
                {currentMod.lessons.map((lesson: Lesson) => (
                  <div 
                    key={lesson.id}
                    className="group border border-slate-100 hover:border-slate-200 rounded-xl p-4 sm:flex gap-5 transition-all bg-slate-50/40 hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-3 shrink-0 mb-3 sm:mb-0">
                      <span className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-xs">
                        {lesson.num}
                      </span>
                      <div className="sm:hidden">
                        <h4 className="font-bold text-slate-900">{lesson.title}</h4>
                        <span className="text-xs text-amber-600 font-semibold">{lesson.duration}</span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-1.5">
                      <div className="hidden sm:flex sm:items-center sm:justify-between">
                        <h4 className="font-bold text-slate-950 text-base">{lesson.title}</h4>
                        <span className="text-xs text-amber-600 font-semibold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {lesson.duration}
                        </span>
                      </div>

                      <div className="text-xs text-slate-500 bg-white/70 border border-slate-100 px-2.5 py-1.5 rounded-lg">
                        <span className="font-semibold text-slate-700">Meta Psicomotora/Cognitiva:</span> {lesson.cognitiveGoal}
                      </div>

                      <div className="text-sm bg-amber-50/20 border border-dashed border-amber-300/60 p-2.5 rounded-lg flex items-start gap-2">
                        <span className="text-amber-700 font-bold text-xs uppercase shrink-0 mt-0.5">Ações Concretas:</span>
                        <p className="text-xs text-slate-700 font-medium">{lesson.action}</p>
                      </div>

                      {/* Materials Required tags */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                        <span className="text-[10px] font-mono font-bold text-slate-400 mr-1 uppercase">Sucata necessária:</span>
                        {lesson.materials.map((m, i) => (
                          <span key={i} className="text-[10px] font-medium bg-slate-200/60 border border-slate-300/40 text-slate-700 px-2 py-0.5 rounded">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SISTEMA DE DESBLOQUEIO & PROGRESSÃO */}
      <section className="bg-amber-50/30 border border-amber-200/40 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div>
          <span className="text-xs font-mono font-semibold uppercase tracking-wider bg-amber-100 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
            Fase 03 — Neuromecânica do Desbloqueio
          </span>
          <h2 className="text-2xl font-sans font-bold text-slate-900 tracking-tight mt-2 flex items-center gap-2">
            <Unlock className="w-6 h-6 text-amber-600" /> Motor de Retenção & Liberação de Módulos
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Mecanismo para mitigar ansiedade e estresse do tédio digital, desenhado de forma puramente linear.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 font-bold border border-slate-200">
                <Lock className="w-5 h-5 text-slate-600" />
              </div>
              <h4 className="font-extrabold text-slate-900 text-sm">Controle de Anti-Sobrestímulo</h4>
              <p className="text-slate-600 text-xs leading-relaxed">
                Toda a jornada começa linear e travada. No dia 1, apenas a Lição 1 está liberada. Módulos avançados possuem cadeados digitais. Não há exploração livre para evitar fadiga cognitiva.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600 font-bold border border-orange-100">
                <Wrench className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-slate-900 text-sm">Gatilho de Validação Física</h4>
              <p className="text-slate-600 text-xs leading-relaxed">
                Para saltar de fase, a criança e o pai registram a marcação de pontuação de foco e postam a foto do brinquedo construído. Isso confirma ações reais e evita fraudes do botão "pular estágio".
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 font-bold border border-amber-100">
                <Flame className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-slate-900 text-sm">Premiação Sistêmica Completa</h4>
              <p className="text-slate-600 text-xs leading-relaxed">
                Cada módulo encerra com um printable e uma ferramenta digital épica. A conclusão do app gera o Troféu do Flow físico do laboratório (em PDF) e a liberação de blueprints geradas por IA.
              </p>
            </div>
          </div>

          {/* Interactive Unlock Simulation demo */}
          <div className="mt-8 bg-white border border-amber-200/90 rounded-xl p-6 shadow-sm relative overflow-hidden">
            <h4 className="text-xs font-mono font-bold text-amber-800 uppercase tracking-widest mb-3">
              DEMONSTRAÇÃO DO FLUXO VISUAL DE UNLOCK (PROTÓTIPO DE DESIGN)
            </h4>
            <p className="text-slate-600 text-xs mb-4">
              Clique para simular como a interface lida com a travessia de nível do aluno:
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="flex gap-4">
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-center w-28 shrink-0">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                  <span className="text-[10px] uppercase font-mono font-black text-emerald-800">Módulo 1</span>
                  <p className="text-xs font-bold text-slate-800">Concluído</p>
                </div>

                <div className="flex items-center text-slate-400">
                  <ChevronRight className="w-6 h-6 animate-pulse" />
                </div>

                <div className={`p-4 rounded-xl text-center w-28 shrink-0 border transition-all duration-300 ${
                  tempUnlockSim 
                    ? "bg-amber-50 border-amber-300 text-amber-900 translate-y-0" 
                    : "bg-slate-100 border-slate-300 text-slate-400 scale-95"
                }`}>
                  {tempUnlockSim ? (
                    <Unlock className="w-10 h-10 text-amber-600 mx-auto mb-2 animate-bounce" />
                  ) : (
                    <Lock className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                  )}
                  <span className="text-[10px] uppercase font-mono font-black">Módulo 2</span>
                  <p className="text-xs font-bold">{tempUnlockSim ? "Liberado!" : "Travado"}</p>
                </div>
              </div>

              <div className="flex-1 space-y-3 w-full">
                <div className="p-3 bg-slate-900 text-slate-100 rounded-lg font-mono text-xs">
                  {tempUnlockSim ? (
                    <p className="text-amber-300">🎉 METRIC_REACHED: Desbloqueando módulo 2. Cadeados explodindo. Efeito tátil de madeira quebrando!</p>
                  ) : (
                    <p className="text-slate-400">// Aguardando conclusão da lição 5 e pontaria física do aluno...</p>
                  )}
                </div>
                <button
                  onClick={() => setTempUnlockSim(!tempUnlockSim)}
                  className="w-full sm:w-auto px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold font-sans cursor-pointer flex items-center justify-center gap-2 shadow"
                >
                  <Wand2 className="w-3.5 h-3.5 text-amber-400" />
                  {tempUnlockSim ? "Resetar Cadeados" : "Simular Foto de Conclusão e Desbloquear Módulo 2!"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FLUXO DE PRIMEIRA SESSÃO (RETENÇÃO <5min) */}
      <section className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div>
          <span className="text-xs font-mono font-semibold uppercase tracking-wider bg-slate-200 text-slate-800 px-3 py-1 rounded-full border border-slate-300">
            Fase 04 — Onboarding Crítico (Primeira Tarde)
          </span>
          <h2 className="text-2xl font-sans font-bold text-slate-900 tracking-tight mt-2 flex items-center gap-2">
            <Activity className="w-6 h-6 text-slate-700" /> Funil de Entrada de 5 Minutos (Ativação)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Minimizar a fricção do tédio nos primeiros minutos para manter a criança no jogo analógico de forma magnética.
          </p>

          <div className="relative mt-8">
            <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-slate-300 hidden sm:block" />
            
            <div className="space-y-6">
              {/* Passo 1 */}
              <div className="flex flex-col sm:flex-row gap-4 relative">
                <div className="w-12 h-12 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-800 shrink-0 z-10 shadow-sm">
                  1
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex-1">
                  <h4 className="font-extrabold text-slate-900 text-base">{USER_JOURNEY.firstSession.duration3Min.title}</h4>
                  <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">
                    {USER_JOURNEY.firstSession.duration3Min.description}
                  </p>
                  <span className="text-[10px] font-mono font-bold text-amber-600 mt-2 block uppercase bg-amber-50 px-2 py-0.5 rounded w-fit">
                    ⏱️ Alvo: Envolvimento Sensorial Rápido
                  </span>
                </div>
              </div>

              {/* Passo 2 */}
              <div className="flex flex-col sm:flex-row gap-4 relative">
                <div className="w-12 h-12 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-800 shrink-0 z-10 shadow-sm animate-pulse">
                  2
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex-1">
                  <h4 className="font-extrabold text-slate-900 text-base">{USER_JOURNEY.firstSession.firstVictory.title}</h4>
                  <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">
                    {USER_JOURNEY.firstSession.firstVictory.description}
                  </p>
                  <span className="text-[10px] font-mono font-bold text-emerald-600 mt-2 block uppercase bg-emerald-50 px-2 py-0.5 rounded w-fit">
                    🎯 Primeira Vitória: Física, Dinâmica e Táctil
                  </span>
                </div>
              </div>

              {/* Passo 3 */}
              <div className="flex flex-col sm:flex-row gap-4 relative">
                <div className="w-12 h-12 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-800 shrink-0 z-10 shadow-sm">
                  3
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex-1">
                  <h4 className="font-extrabold text-slate-900 text-base">{USER_JOURNEY.firstSession.firstReward.title}</h4>
                  <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">
                    {USER_JOURNEY.firstSession.firstReward.description}
                  </p>
                  <span className="text-[10px] font-mono font-bold text-indigo-600 mt-2 block uppercase bg-indigo-50 px-2 py-0.5 rounded w-fit">
                    🎁 Gratificação: O Sentido de Progresso Real
                  </span>
                </div>
              </div>

              {/* Passo 4 */}
              <div className="flex flex-col sm:flex-row gap-4 relative">
                <div className="w-12 h-12 rounded-full border border-slate-300 bg-white flex items-center justify-center font-bold text-slate-800 shrink-0 z-10 shadow-sm">
                  4
                </div>
                <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex-1">
                  <h4 className="font-extrabold text-slate-900 text-base">{USER_JOURNEY.firstSession.nextDayHook.title}</h4>
                  <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">
                    {USER_JOURNEY.firstSession.nextDayHook.description}
                  </p>
                  <span className="text-[10px] font-mono font-bold text-rose-600 mt-2 block uppercase bg-rose-50 px-2 py-0.5 rounded w-fit">
                    🔗 Gancho de Retorno: Projeto Dividido em Partes
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MÉTRICAS DE SUCESSO (CHART / DATA VIZ) */}
      <section className="bg-amber-50/50 border border-amber-200/60 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div>
          <span className="text-xs font-mono font-semibold uppercase tracking-wider bg-amber-100 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
            Fase 05 — Métricas e Validação de Transformação
          </span>
          <h2 className="text-2xl font-sans font-bold text-slate-900 tracking-tight mt-2 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-amber-600" /> Indicadores e Escaneamentos de Engajamento
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            As métricas essenciais que guiam os loops de design instrucional com dados reais de desintoxicação.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {TARGET_METRICS.map((metric) => (
              <div key={metric.name} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
                <h5 className="text-xs text-slate-500 font-bold uppercase tracking-wider h-8">
                  {metric.name}
                </h5>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-950 font-sans">
                    {metric.value}{metric.unit}
                  </span>
                  <span className="text-xs text-slate-400">
                    (Meta: {metric.target}{metric.unit})
                  </span>
                </div>
                
                {/* Visual SVG Progress Meter */}
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all duration-1000"
                    style={{ width: `${(metric.value / (metric.target * 1.2)) * 100}%` }}
                  />
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed pt-1.5 border-t border-slate-100">
                  {metric.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
