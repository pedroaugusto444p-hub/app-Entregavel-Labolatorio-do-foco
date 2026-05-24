import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  MapPin, 
  ChevronRight, 
  Hammer, 
  Flame, 
  Unlock, 
  Lock, 
  User,
  CheckCircle2, 
  Compass, 
  TrendingUp, 
  Award, 
  Wrench, 
  Upload, 
  RotateCcw, 
  BookOpen, 
  Smartphone, 
  Check, 
  Info,
  Calendar,
  Zap,
  Printer,
  Play,
  Share2,
  Trash2,
  Smile,
  ShieldCheck,
  Video,
  Download,
  Database,
  Wifi
} from "lucide-react";
import { USER_JOURNEY, MODULES, TARGET_METRICS, INITIAL_TROPHIES } from "./data";
import { Lesson, Module, Milestone, SuccessMetric, Trophy } from "./types";
import AIGenerator from "./components/AIGenerator";
import { 
  getSupabaseConfig, 
  getSupabaseClient, 
  syncProgressToSupabase, 
  fetchProgressFromSupabase, 
  saveSubmissionToSupabase, 
  fetchSubmissionsFromSupabase,
  UserProgressData,
  SupabaseSubmission
} from "./lib/supabase";

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<"laboratory" | "ai_generator" | "trophies" | "parent_manifesto" | "supabase">("laboratory");
  
  // Gamification State
  const [completedLessons, setCompletedLessons] = useState<string[]>(["l1"]); // l1 completed by default to simulate early victory
  const [focusScore, setFocusScore] = useState<number>(150); // Starts at 150 points as requested
  const [streakDays, setStreakDays] = useState<number>(4); // Starts at 4 days as requested
  const [showCertificateModal, setShowCertificateModal] = useState<boolean>(false);
  const [childName, setChildName] = useState<string>("");
  const [certTheme, setCertTheme] = useState<"gold" | "emerald" | "purple">("gold");
  const [parentName, setParentName] = useState<string>("Pai Responsável");
  const [selectedCertLevel, setSelectedCertLevel] = useState<"m1" | "m2" | "m3">("m1");
  
  // Custom interactive video playing state
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  
  // Submission Photos Simulation State
  const [submissions, setSubmissions] = useState<Array<{
    id: string;
    lessonNum: number;
    lessonTitle: string;
    score: number;
    photoUrl: string;
    timestamp: string;
    feedback: string;
  }>>([
    {
      id: "sub-1",
      lessonNum: 1,
      lessonTitle: "A Pistola de Sopro Detona-Copos",
      score: 150,
      photoUrl: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
      timestamp: "Há 4 horas por Arthur (Filho) e Pedro (Pai)",
      feedback: "Ele soltou uma gargalhada enorme quando o primeiro copo voou longe! Ficou concentrado cortando e grudando fita crepe por quase 15 minutos seguidos. Sem sequer citar o tablet."
    }
  ]);
  
  const [uploadLessonId, setUploadLessonId] = useState<string>("l2");
  const [uploadFeedback, setUploadFeedback] = useState<string>("");
  const [simulatingUpload, setSimulatingUpload] = useState<boolean>(false);

  // Supabase Configuration State
  const [supabaseUserId, setSupabaseUserId] = useState<string>("familia-foco-default");
  const [supaConfig, setSupaConfig] = useState(getSupabaseConfig());
  const [supaConnected, setSupaConnected] = useState<boolean>(false);
  const [isSyncingSupa, setIsSyncingSupa] = useState<boolean>(false);
  const [supaStatusMsg, setSupaStatusMsg] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  // Supabase Auth State
  const [session, setSession] = useState<any>(null);
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [hasEnteredApp, setHasEnteredApp] = useState<boolean>(true);
  const [showSqlSchema, setShowSqlSchema] = useState<boolean>(false);

  // Auto-check Supabase connection & Auth on load
  useEffect(() => {
    const config = getSupabaseConfig();
    setSupaConfig(config);
    if (config.isValid) {
      const client = getSupabaseClient();
      if (client) {
        setSupaConnected(true);

        // Get initial auth session
        client.auth.getSession().then(({ data: { session } }) => {
          setSession(session);
          if (session?.user) {
            setSupabaseUserId(session.user.id);
          }
        });

        // Listen for auth state changes
        const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
          setSession(session);
          if (session?.user) {
            setSupabaseUserId(session.user.id);
          } else {
            setSupabaseUserId("familia-foco-default");
          }
        });

        return () => {
          subscription.unsubscribe();
        };
      }
    }
  }, []);

  // Sync with Supabase on user changes
  useEffect(() => {
    if (!supaConnected || supabaseUserId === "familia-foco-default") return;

    const pullUserData = async () => {
      setIsSyncingSupa(true);
      try {
        const progress = await fetchProgressFromSupabase(supabaseUserId);
        if (progress) {
          setCompletedLessons(progress.completed_lessons);
          setFocusScore(progress.focus_score);
          setStreakDays(progress.streak_days);
          if (progress.child_name) setChildName(progress.child_name);
          if (progress.parent_name) setParentName(progress.parent_name);
        }

        const remoteSubs = await fetchSubmissionsFromSupabase(supabaseUserId);
        if (remoteSubs && remoteSubs.length > 0) {
          setSubmissions(remoteSubs.map(rs => ({
            id: rs.id,
            lessonNum: rs.lesson_num,
            lessonTitle: rs.lesson_title,
            score: rs.score,
            photoUrl: rs.photo_url,
            timestamp: rs.timestamp,
            feedback: rs.feedback
          })));
        }
      } catch (e) {
        console.warn("Could not automatically fetch user data on user ID change:", e);
      } finally {
        setIsSyncingSupa(false);
      }
    };

    pullUserData();
  }, [supabaseUserId, supaConnected]);

  // Handle email login & signup submission
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getSupabaseClient();
    if (!client) {
      setAuthError("Supabase não configurado. Por favor, adicione as chaves no environment.");
      return;
    }

    setAuthLoading(true);
    setAuthError(null);

    try {
      if (isSignUp) {
        // Sign up with Supabase Email password auth
        const { data, error } = await client.auth.signUp({
          email: authEmail,
          password: authPassword,
        });

        if (error) throw error;
        
        if (data.user) {
          // Sync current local progress to their brand new profile record!
          try {
            await syncProgressToSupabase(data.user.id, {
              child_name: childName,
              parent_name: parentName,
              completed_lessons: completedLessons,
              focus_score: focusScore,
              streak_days: streakDays
            });

            // Upload current local submissions to remote user database
            for (const s of submissions) {
              await saveSubmissionToSupabase({
                id: s.id,
                lesson_num: s.lessonNum,
                lesson_title: s.lessonTitle,
                score: s.score,
                photo_url: s.photoUrl,
                timestamp: s.timestamp,
                feedback: s.feedback
              }, data.user.id);
            }

            setSupaStatusMsg({
              type: "success",
              text: "Conta criada com sucesso! Conectado e progresso local sincronizado."
            });
          } catch (syncErr: any) {
            console.warn("Could not sync local progress with newly created user.", syncErr);
            // Non-blocking sync warning -- they are still logged in but tables are missing in this DB
            setSupaStatusMsg({
              type: "info",
              text: "Conta de autenticação criada com sucesso! No entanto, as tabelas não foram encontradas no banco de dados. Siga o guia de setup SQL abaixo para criá-las."
            });
          }
          
          setSupabaseUserId(data.user.id);
          
          // Verify if session exists or if email verification is required
          const { data: sessionData } = await client.auth.getSession();
          if (sessionData && sessionData.session) {
            setSession(sessionData.session);
            setHasEnteredApp(true);
          } else {
            // Display friendly onboarding assistance for email confirmation
            setSupaStatusMsg({
              type: "info",
              text: "cadastro_pendente_confirmacao"
            });
            setAuthError("Sua conta foi criada, mas requer confirmação por e-mail! Verifique sua caixa de entrada para confirmá-la ou desative 'Confirm email' nas configurações de Auth do Supabase para logar instantaneamente.");
            setIsSignUp(false);
          }
          
          setAuthEmail("");
          setAuthPassword("");
        }
      } else {
        // Sign in with Supabase credentials
        const { data, error } = await client.auth.signInWithPassword({
          email: authEmail,
          password: authPassword,
        });

        if (error) throw error;

        if (data.user) {
          setSupaStatusMsg({
            type: "success",
            text: `Seja muito bem-vindo! Conectado com sucesso como ${data.user.email}`
          });
          setSupabaseUserId(data.user.id);
          setHasEnteredApp(true);
          setAuthEmail("");
          setAuthPassword("");
        }
      }
    } catch (err: any) {
      console.error("Auth submit error details:", err);
      let errMsg = err.message || "Erro de autenticação.";
      if (errMsg.includes("relation") && errMsg.includes("does not exist")) {
        errMsg = "Erro do banco de dados: as tabelas 'user_progress' ou 'submissions' não existem no seu projeto Supabase. Use o assistente de script SQL abaixo para criá-las.";
      } else if (errMsg.includes("Email not confirmed") || errMsg.includes("email_not_confirmed")) {
        errMsg = "E-mail cadastrado, mas ainda não confirmado! Verifique sua caixa de entrada para confirmar a conta pelo link recebido, ou vá até seu painel do Supabase > Authentication > Providers > Email e desative a opção 'Confirm email' para acessar instantaneamente.";
      } else if (errMsg.includes("provider is not configured") || errMsg.includes("Email link provider") || errMsg.includes("SMTP") || errMsg.includes("smtp")) {
        errMsg = "Provedor de SMTP do Supabase ausente! O Supabase tentou enviar um e-mail de confirmação de conta, mas o provedor de e-mail não está configurado. Solução: Acesse seu painel do Supabase › Authentication › Providers › Email e DESATIVE a chave 'Confirm email' para criar contas imediatamente sem confirmação.";
      } else if (errMsg.includes("User already registered") || errMsg.includes("already registered")) {
        errMsg = "Este e-mail já está cadastrado! Se você já tentou criar esta conta anteriormente e ela requer confirmação de e-mail, fale com o administrador ou use o comando SQL para confirmar todas as contas no banco de dados, ou simplesmente use outro e-mail.";
      }
      setAuthError(errMsg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
      setSession(null);
      setSupabaseUserId("familia-foco-default");
      setHasEnteredApp(false);
      setSupaStatusMsg({
        type: "info",
        text: "Sessão encerrada com sucesso. Modo local ativado."
      });
    }
  };

  // Handle saving submissions and syncing progress when status updates
  const syncLocalToSupabaseCloud = async (customId?: string) => {
    const targetUserId = customId || supabaseUserId;
    const client = getSupabaseClient();
    if (!client) {
      setSupaStatusMsg({
        type: "error",
        text: "Supabase não configurado. Adicione VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env ou Secrets da plataforma."
      });
      return;
    }

    setIsSyncingSupa(true);
    setSupaStatusMsg({ type: "info", text: "Enviando seus dados para o Supabase..." });

    try {
      // 1. Sync User progress (score, streak, names, completed lessons)
      const successProgress = await syncProgressToSupabase(targetUserId, {
        child_name: childName,
        parent_name: parentName,
        completed_lessons: completedLessons,
        focus_score: focusScore,
        streak_days: streakDays
      });

      // 2. Sync all current local submissions to database
      let successSubs = true;
      for (const sub of submissions) {
        const successSub = await saveSubmissionToSupabase({
          id: sub.id,
          lesson_num: sub.lessonNum,
          lesson_title: sub.lessonTitle,
          score: sub.score,
          photo_url: sub.photoUrl,
          timestamp: sub.timestamp,
          feedback: sub.feedback
        }, targetUserId);
        if (!successSub) successSubs = false;
      }

      if (successProgress && successSubs) {
        setSupaStatusMsg({
          type: "success",
          text: `Sucesso! Progresso da família e ${submissions.length} validações foram sincronizados com a nuvem do Supabase.`
        });
      } else if (successProgress) {
        setSupaStatusMsg({
          type: "success",
          text: "Sucesso parcial! Progresso sincronizado, mas houve falha ao salvar algumas fotos de validações na tabela 'submissions'."
        });
      } else {
        setSupaStatusMsg({
          type: "error",
          text: "Erro de permissão ou de tabela. Verifique se você executou a query SQL de tabelas no Painel do Supabase."
        });
      }
    } catch (err: any) {
      setSupaStatusMsg({
        type: "error",
        text: `Erro ao conectar: ${err.message || err}`
      });
    } finally {
      setIsSyncingSupa(false);
    }
  };

  const pullFromSupabaseCloud = async () => {
    const client = getSupabaseClient();
    if (!client) {
      setSupaStatusMsg({
        type: "error",
        text: "Supabase não configurado. Conecte primeiro!"
      });
      return;
    }

    setIsSyncingSupa(true);
    setSupaStatusMsg({ type: "info", text: "Puxando dados do Supabase..." });

    try {
      const progress = await fetchProgressFromSupabase(supabaseUserId);
      const remoteSubs = await fetchSubmissionsFromSupabase(supabaseUserId);

      if (progress || (remoteSubs && remoteSubs.length > 0)) {
        if (progress) {
          setCompletedLessons(progress.completed_lessons);
          setFocusScore(progress.focus_score);
          setStreakDays(progress.streak_days);
          if (progress.child_name) setChildName(progress.child_name);
          if (progress.parent_name) setParentName(progress.parent_name);
        }
        if (remoteSubs && remoteSubs.length > 0) {
          setSubmissions(remoteSubs.map(rs => ({
            id: rs.id,
            lessonNum: rs.lesson_num,
            lessonTitle: rs.lesson_title,
            score: rs.score,
            photoUrl: rs.photo_url,
            timestamp: rs.timestamp,
            feedback: rs.feedback
          })));
        }
        setSupaStatusMsg({
          type: "success",
          text: `Sucesso! Dados atualizados localmente com o que estava salvo no Supabase.`
        });
      } else {
        setSupaStatusMsg({
          type: "info",
          text: "Nenhum dado remoto foi encontrado para esta ID de Usuário. Você pode enviar seus dados locais atuais agora clicando em 'Enviar Progresso Local'."
        });
      }
    } catch (err: any) {
      setSupaStatusMsg({
        type: "error",
        text: `Falha ao buscar dados: ${err.message || err}`
      });
    } finally {
      setIsSyncingSupa(false);
    }
  };

  // Check progress
  const m1Ids = ["l1", "l2", "l3", "l4", "l5"];
  const m2Ids = ["l6", "l7", "l8", "l9", "l10"];
  const m3Ids = ["l11", "l12", "l13", "l14", "l15"];

  const isM1Completed = m1Ids.every(id => completedLessons.includes(id));
  const isM2Completed = m2Ids.every(id => completedLessons.includes(id)) && isM1Completed;
  const isM3Completed = m3Ids.every(id => completedLessons.includes(id)) && isM2Completed;

  // Level dynamically calculated
  let currentLevel = "Jovem Aprendiz 🛠️";
  if (isM3Completed) {
    currentLevel = "Arquiteto do Foco 🏅";
  } else if (isM2Completed) {
    currentLevel = "Mestre Engenheiro ⚙️";
  } else if (isM1Completed) {
    currentLevel = "Engenheiro Caseiro 🔩";
  }

  // Handle lesson click checklist
  const toggleLesson = (lessonId: string) => {
    let newLessons: string[];
    let newScore: number;
    let newStreak = streakDays;

    if (completedLessons.includes(lessonId)) {
      newLessons = completedLessons.filter(id => id !== lessonId);
      newScore = Math.max(0, focusScore - 150);
      setCompletedLessons(newLessons);
      setFocusScore(newScore);
    } else {
      newLessons = [...completedLessons, lessonId];
      newScore = focusScore + 150;
      setCompletedLessons(newLessons);
      setFocusScore(newScore);
      
      // Auto increment streak slightly
      if (completedLessons.length % 3 === 0) {
        newStreak = streakDays + 1;
        setStreakDays(newStreak);
      }
    }

    // Auto Sync to Supabase if connected
    const client = getSupabaseClient();
    if (client) {
      syncProgressToSupabase(supabaseUserId, {
        child_name: childName,
        parent_name: parentName,
        completed_lessons: newLessons,
        focus_score: newScore,
        streak_days: newStreak
      }).catch(err => console.warn("Background auto sync progress failed:", err));
    }
  };

  // Skip simulation buttons for testing transitions
  const cheatM1 = () => {
    const updated = Array.from(new Set([...completedLessons, ...m1Ids]));
    setCompletedLessons(updated);
    setFocusScore(m1Ids.length * 150 + 150);
  };

  const cheatM2 = () => {
    const updated = Array.from(new Set([...completedLessons, ...m1Ids, ...m2Ids]));
    setCompletedLessons(updated);
    setFocusScore((m1Ids.length + m2Ids.length) * 150 + 150);
  };

  const cheatFull = () => {
    const all = [...m1Ids, ...m2Ids, ...m3Ids];
    setCompletedLessons(all);
    setFocusScore(15 * 150 + 150);
    setStreakDays(7);
  };

  const resetAll = () => {
    setCompletedLessons(["l1"]);
    setFocusScore(150);
    setStreakDays(4);
    setActiveVideoId(null);
    setSubmissions([
      {
        id: "sub-1",
        lessonNum: 1,
        lessonTitle: "A Pistola de Sopro Detona-Copos",
        score: 150,
        photoUrl: "https://images.unsplash.com/photo-1513258496099-48168024aec0?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        timestamp: "Há 4 horas por Arthur (Filho) e Pedro (Pai)",
        feedback: "Ele soltou uma gargalhada enorme quando o primeiro copo voou longe! Ficou concentrado cortando e grudando fita crepe por quase 15 minutos seguidos. Sem sequer citar o tablet."
      }
    ]);
  };

  // Photo submission uploads simulation
  const handlePhotoUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFeedback.trim()) return;

    setSimulatingUpload(true);
    setTimeout(() => {
      // Find corresponding lesson
      const allLessons = MODULES.flatMap(m => m.lessons);
      const targetLesson = allLessons.find(l => l.id === uploadLessonId);
      if (!targetLesson) return;

      const randomPhotos = [
        "https://images.unsplash.com/photo-1537655780520-1e392edd816a?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1564424224827-cd24b891427a?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3"
      ];

      const newSub = {
        id: `sub-${Date.now()}`,
        lessonNum: targetLesson.num,
        lessonTitle: targetLesson.title,
        score: 150,
        photoUrl: randomPhotos[Math.floor(Math.random() * randomPhotos.length)],
        timestamp: `Agora mesmo por ${childName || "Arthur"} (Filho) e ${parentName || "Pedro"} (Pai)`,
        feedback: uploadFeedback
      };

      // Auto update list and metrics
      const newCompleted = completedLessons.includes(uploadLessonId) 
        ? completedLessons 
        : [...completedLessons, uploadLessonId];
      const newScore = completedLessons.includes(uploadLessonId) ? focusScore : focusScore + 150;

      setSubmissions(prev => [newSub, ...prev]);
      if (!completedLessons.includes(uploadLessonId)) {
        setCompletedLessons(newCompleted);
        setFocusScore(newScore);
      }
      
      // Auto Sync with Supabase in the background if connected!
      const client = getSupabaseClient();
      if (client) {
        saveSubmissionToSupabase({
          id: newSub.id,
          lesson_num: newSub.lessonNum,
          lesson_title: newSub.lessonTitle,
          score: newSub.score,
          photo_url: newSub.photoUrl,
          timestamp: newSub.timestamp,
          feedback: newSub.feedback
        }, supabaseUserId).then(() => {
          syncProgressToSupabase(supabaseUserId, {
            child_name: childName,
            parent_name: parentName,
            completed_lessons: newCompleted,
            focus_score: newScore,
            streak_days: streakDays
          });
        });
      }

      setUploadFeedback("");
      setSimulatingUpload(false);
    }, 1000);
  };

  // Trigger browser print
  const triggerPrint = () => {
    window.print();
  };

  const isLoggedInOrEntered = !!session || hasEnteredApp;

  if (!isLoggedInOrEntered) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 font-sans antialiased flex items-center justify-center p-4 relative overflow-hidden" id="auth-portal-root">
        {/* Modern glowing ambient background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/30 via-slate-950 to-slate-950 opacity-100 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-gradient-to-b from-indigo-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full bg-slate-900/50 border border-slate-800/80 rounded-[28px] p-8 sm:p-10 shadow-2xl relative z-10 backdrop-blur-xl">
          <div className="text-center space-y-6">
            
            {/* Header Identity */}
            <div className="space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 mb-2">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-black tracking-tight text-white leading-none">
                Laboratório do Foco
              </h1>
              <p className="text-xs text-slate-400 px-4">
                Acesse sua conta para criar regras de foco, monitorar atividades e sincronizar conquistas na nuvem.
              </p>
            </div>

            {/* Custom Tab Toggler */}
            <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-xl border border-slate-800/60">
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(false);
                  setAuthError(null);
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  !isSignUp 
                    ? "bg-indigo-600 border border-indigo-500/30 text-white shadow-md shadow-indigo-600/10" 
                    : "text-slate-400 hover:text-white"
                }`}
              >
                🔐 Entrar na Conta
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(true);
                  setAuthError(null);
                }}
                className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  isSignUp 
                    ? "bg-indigo-600 border border-indigo-500/30 text-white shadow-md shadow-indigo-600/10" 
                    : "text-slate-400 hover:text-white"
                }`}
              >
                🚀 Criar Nova Conta
              </button>
            </div>

            {/* Main Auth Form */}
            <form onSubmit={handleAuthSubmit} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  E-mail da sua Família:
                </label>
                <input 
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all font-sans"
                  placeholder="exemplo@familia.com"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Sua Senha de Acesso:
                </label>
                <input 
                  type="password"
                  required
                  minLength={6}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all font-sans"
                  placeholder="Mínimo de 6 dígitos"
                />
              </div>

              {authError && (
                <div className="p-4.5 bg-rose-550/15 border border-rose-500/30 rounded-2xl space-y-4">
                  <p className="text-[11px] text-rose-400 font-bold leading-relaxed">
                    ⚠ {authError}
                  </p>
                  
                  {/* Custom cloud fallback info */}
                  <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2 text-left">
                    <p className="text-[10px] text-amber-400 font-bold font-mono uppercase tracking-wider">💡 Burlar Cadastro (Alternativa Sem Senha):</p>
                    <p className="text-[10px] text-slate-300 leading-normal">
                      Evite erros de SMTP e confirmação de e-mail do Supabase! Você pode simplesmente digitar um <strong className="text-white">ID exclusivo</strong> de família abaixo para sincronizar seus dados na nuvem instantaneamente sem se registrar!
                    </p>
                    <div className="flex flex-col gap-2 pt-1">
                      <div className="flex gap-2">
                        <input 
                          type="text"
                          required={false}
                          placeholder="Ex: familia-silva"
                          value={supabaseUserId === "familia-foco-default" ? "" : supabaseUserId}
                          onChange={(e) => setSupabaseUserId(e.target.value.trim().toLowerCase() || "familia-foco-default")}
                          className="bg-slate-900 border border-slate-800 text-white rounded-xl px-2.5 py-1.5 text-xs w-full focus:outline-none focus:border-indigo-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (supabaseUserId === "familia-foco-default" || !supabaseUserId.trim()) {
                              alert("Escreva um ID exclusivo para sua família primeiro!");
                              return;
                            }
                            setHasEnteredApp(true);
                            setActiveTab("supabase");
                            setSupaStatusMsg({
                              type: "success",
                              text: `Conectado com o ID em nuvem: "${supabaseUserId}". Agora você pode salvar seus pontos na aba Supabase!`
                            });
                          }}
                          className="bg-indigo-600 hover:bg-indigo-505 active:scale-98 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-xl transition-all shrink-0 cursor-pointer"
                        >
                          Conectar ID
                        </button>
                      </div>
                      <p className="text-[9px] text-slate-500 italic leading-none">Seu progresso será sincronizado no ID digitado.</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/40 text-center flex items-center justify-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setHasEnteredApp(true);
                        setSupaStatusMsg({
                          type: "info",
                          text: "Você entrou no Modo Local (seus dados serão guardados apenas no navegador)."
                        });
                      }}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 underline font-bold cursor-pointer"
                    >
                      Burlar e entrar no Modo Local normal
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 active:scale-98 text-white rounded-xl font-bold text-xs shadow-lg shadow-indigo-600/10 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {authLoading ? (
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    Autenticando...
                  </span>
                ) : (
                  <span>{isSignUp ? "Criar Minha Conta & Sincronizar" : "Acessar o Laboratório"}</span>
                )}
              </button>
            </form>

            {/* Real-time Connection Status Indicator */}
            <div className="pt-2 text-center text-[10px] text-slate-500 leading-relaxed font-mono flex flex-col items-center gap-2 border-t border-slate-800/40">
              <div className="flex items-center justify-center gap-1.5">
                <span className={`w-2 h-2 rounded-full shrink-0 ${supaConnected ? "bg-emerald-500 animate-pulse" : "bg-rose-500 animate-pulse"}`} />
                <span>{supaConnected ? "Conexão ativa com Supabase" : "Supabase desconfigurado ou desconectado"}</span>
              </div>
              {!supaConnected && (
                <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl text-left text-[10px] text-amber-400/90 leading-relaxed space-y-1.5">
                  <p className="font-bold">⚠️ Credenciais Não Detectadas!</p>
                  <p>Adicione as variáveis nos Inputs/Configurações (Settings) do seu Workspace:</p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    <li><code className="bg-slate-900 border border-slate-800 text-slate-300 px-1 py-0.5 rounded text-[9px]">VITE_SUPABASE_URL</code></li>
                    <li><code className="bg-slate-900 border border-slate-800 text-slate-300 px-1 py-0.5 rounded text-[9px]">VITE_SUPABASE_ANON_KEY</code></li>
                  </ul>
                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setHasEnteredApp(true);
                        setSupaStatusMsg({
                          type: "info",
                          text: "Modo Local Ativado! Seus dados serão guardados apenas no navegador."
                        });
                      }}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold underline cursor-pointer"
                    >
                      Entrar pelo Modo Local do Navegador ›
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible Supabase First Time Setup Assistant */}
            <div className="pt-2 border-t border-slate-800/30 text-left">
              <button
                type="button"
                onClick={() => setShowSqlSchema(!showSqlSchema)}
                className="w-full flex items-center justify-between py-2 text-slate-400 hover:text-indigo-400 text-[11px] font-mono font-bold transition-colors cursor-pointer"
              >
                <span>🛠️ Guia de Configuração do Supabase</span>
                <span className="text-xs transition-transform duration-200">{showSqlSchema ? "▼" : "▶"}</span>
              </button>

              {showSqlSchema && (
                <div className="mt-2.5 p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-3.5 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-indigo-400 font-mono tracking-wider uppercase">
                      1. Confirmar Email no Supabase
                    </p>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Por padrão, o Supabase exige confirmação de e-mail. Para desativar essa exigência e poder criar contas instantaneamente, acesse no painel Supabase: <strong className="text-slate-300">Authentication › Providers › Email</strong> e desative a chave <strong className="text-slate-300">Confirm email</strong>.
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold text-indigo-400 font-mono tracking-wider uppercase">
                        2. Bypass de Email via SQL (Ativar conta criada)
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const sql = `-- Copie e rode no SQL Editor do Supabase se o seu login pedir confirmacao de email\nUPDATE auth.users \nSET email_confirmed_at = NOW(), \n    confirmed_at = NOW() \nWHERE email_confirmed_at IS NULL;`;
                          navigator.clipboard.writeText(sql);
                          alert("SQL de confirmação copiado! Execute-o no SQL Editor para ativar todas as contas.");
                        }}
                        className="text-[9px] bg-indigo-950 hover:bg-indigo-600 text-indigo-300 hover:text-white px-2 py-0.5 rounded transition-all cursor-pointer font-bold border border-indigo-850"
                      >
                        📋 Copiar SQL Confirmação
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Se você já criou a conta e está recebendo erro de "E-mail não confirmado", execute o comando abaixo no <strong className="text-slate-300">SQL Editor</strong> para liberar o acesso instantâneo:
                    </p>
                    <pre className="text-[9px] font-mono text-slate-400 bg-slate-900 border border-slate-850 p-2.5 rounded-lg overflow-x-auto select-all">
{`UPDATE auth.users 
SET email_confirmed_at = NOW(), 
    confirmed_at = NOW() 
WHERE email_confirmed_at IS NULL;`}
                    </pre>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold text-indigo-400 font-mono tracking-wider uppercase">
                        3. Tabelas SQL (Execute no Supabase)
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const sql = `-- Criar tabelas robustas compatíveis com IDs normais e UUIDs de login\nCREATE TABLE IF NOT EXISTS public.user_progress (\n  id TEXT NOT NULL PRIMARY KEY,\n  child_name TEXT,\n  parent_name TEXT,\n  completed_lessons TEXT[],\n  focus_score INTEGER DEFAULT 150,\n  streak_days INTEGER DEFAULT 4,\n  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL\n);\n\nCREATE TABLE IF NOT EXISTS public.submissions (\n  id TEXT NOT NULL PRIMARY KEY,\n  user_id TEXT,\n  lesson_num INTEGER NOT NULL,\n  lesson_title TEXT NOT NULL,\n  score INTEGER DEFAULT 0,\n  photo_url TEXT,\n  timestamp TEXT,\n  feedback TEXT,\n  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL\n);\n\nALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;\nALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;\n\nDROP POLICY IF EXISTS "Permitir tudo para progresso próprio ou livre" ON public.user_progress;\nDROP POLICY IF EXISTS "Permitir tudo para submissions próprias ou livre" ON public.submissions;\n\nCREATE POLICY "Permitir tudo para progresso próprio ou livre" ON public.user_progress FOR ALL USING (true) WITH CHECK (true);\nCREATE POLICY "Permitir tudo para submissions próprias ou livre" ON public.submissions FOR ALL USING (true) WITH CHECK (true);`;
                          navigator.clipboard.writeText(sql);
                          alert("Código SQL Unificado e Corrigido copiado com sucesso! Execute-o no SQL Editor do seu Supabase.");
                        }}
                        className="text-[9px] bg-indigo-950 hover:bg-indigo-600 text-indigo-300 hover:text-white px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold border border-indigo-805"
                      >
                        📋 Copiar SQL Unificado
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed mb-1.5">
                      Copie o script com compatibilidade híbrida (<code className="text-indigo-400 font-mono">id TEXT</code>) para evitar conflitos de casts em IDs convidados ou contas novas e execute no SQL Editor:
                    </p>
                    <pre className="text-[9px] font-mono text-slate-400 bg-slate-900 border border-slate-850 p-2.5 rounded-lg overflow-x-auto max-h-40 leading-normal select-all">
{`CREATE TABLE IF NOT EXISTS public.user_progress (
  id TEXT NOT NULL PRIMARY KEY,
  child_name TEXT,
  parent_name TEXT,
  completed_lessons TEXT[],
  focus_score INTEGER DEFAULT 150,
  streak_days INTEGER DEFAULT 4,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.submissions (
  id TEXT NOT NULL PRIMARY KEY,
  user_id TEXT,
  lesson_num INTEGER NOT NULL,
  lesson_title TEXT NOT NULL,
  score INTEGER DEFAULT 0,
  photo_url TEXT,
  timestamp TEXT,
  feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Políticas de acesso livre para facilitar testes e sincronização rápida de dados
CREATE POLICY "Permitir tudo para progresso próprio ou livre" ON public.user_progress 
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir tudo para submissions próprias ou livre" ON public.submissions 
  FOR ALL USING (true) WITH CHECK (true);`}
                    </pre>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased" id="foco-app-root">
      
      {/* HEADER BANNER - Pure Swiss Elegance & High-Contrast Design */}
      <div className="bg-slate-900 border-b border-slate-800 text-slate-100 py-3 px-4 sm:px-6 relative z-30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-mono">
            <span className="bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded text-[10px] tracking-wider">MÉTODO ATIVO</span>
            <span className="text-slate-300 font-bold">Laboratório do Foco — Desintoxicação Digital Infantil</span>
          </div>
          
          <div className="flex flex-wrap items-center gap-4 font-mono text-slate-400">
            <span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-emerald-400" /> Sem Telas, Mais Coordenação</span>
          </div>
        </div>
      </div>

      {/* DYNAMIC HERO BOARD */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="relative mb-8 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:16px_16px] opacity-40 pointer-events-none" />
          
          <div className="relative z-10 space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-800 border border-amber-200/50 px-3 py-1 rounded-full text-xs font-mono font-bold animate-gentle-float">
              <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>CIRCUITO ANALÓGICO INFANTIL DE 7 DIAS</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight leading-none">
              Laboratório do Foco<span className="text-amber-500">_</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-semibold max-w-2xl">
              Tire seu filho do ciclo do celular e ative o foco profundo em uma tarde com engenharia lúdica caseira. Brinquedos mecânicos passo a passo usando garrafa pet, elásticos e papelão.
            </p>
          </div>

          {/* SIMULATION TEST PANEL - Easily cheat to show unlock rules */}
          <div className="relative z-10 bg-slate-900 text-white border border-slate-800 rounded-2xl p-4 shrink-0 w-full lg:w-80">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3 text-[10px] font-mono text-slate-400 font-extrabold uppercase">
              <span>🎛️ CONTROLES DO SIMULADOR</span>
              <button onClick={resetAll} className="text-rose-400 font-bold hover:underline flex items-center gap-1 cursor-pointer">
                <RotateCcw className="w-3 h-3" /> Resetar
              </button>
            </div>

            <p className="text-[10px] text-slate-300 leading-relaxed mb-3">
              Use estes botões rápidos para testar as travas mecânicas automáticas e desbloqueio do circuito!
            </p>

            <div className="grid grid-cols-1 gap-1.5 text-xs">
              <button 
                onClick={cheatM1}
                className="bg-slate-800 hover:bg-slate-750 text-slate-200 text-left px-2.5 py-1.5 rounded font-mono font-medium flex items-center justify-between cursor-pointer border border-slate-700 hover:border-slate-600"
              >
                <span>🔓 Liberar Nível Intermediário</span>
                <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1 py-0.2 rounded font-bold">M1 Completo</span>
              </button>
              
              <button 
                onClick={cheatM2}
                className="bg-slate-800 hover:bg-slate-750 text-slate-200 text-left px-2.5 py-1.5 rounded font-mono font-medium flex items-center justify-between cursor-pointer border border-slate-700 hover:border-slate-600"
              >
                <span>🔓 Liberar Nível Avançado</span>
                <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1 py-0.2 rounded font-bold">M2 Completo</span>
              </button>

              <button 
                onClick={cheatFull}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-left px-2.5 py-1.5 rounded font-mono font-black flex items-center justify-between cursor-pointer border border-amber-600"
              >
                <span>🏆 Liberar Tudo (15 Aulas)</span>
                <span className="text-[9px] bg-slate-950 text-amber-300 px-1 py-0.2 rounded font-bold">Flow Total</span>
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================
            📱 TELA INICIAL: O DASHBOARD DO ALUNO (Sempre Visível no Topo)
           ======================================================== */}
        <section className="bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-md text-white mb-8 relative overflow-hidden" id="dashboard-aluno">
          {/* Neon orange gradient mesh back */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

          {/* Title and Badge */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-5 relative z-10">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold tracking-widest text-slate-400 uppercase">
                PAINEL OPERACIONAL DA CRIANÇA
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-100 flex items-center gap-2">
                📱 Dashboard do Aluno <span className="text-[11px] font-mono text-amber-400 font-bold bg-white/5 border border-white/10 px-2 py-0.5 rounded-md">STATUS EM TEMPO REAL</span>
              </h2>
            </div>
            <div className="text-xs font-mono text-slate-400 flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Conexão Física Ativa</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
            
            {/* FOCO POINTS CARD */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-inner group hover:border-amber-500/50 transition-all duration-300">
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-mono text-slate-400 font-bold tracking-wider">🏆 Seus FocoPoints</p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl sm:text-4xl font-extrabold text-amber-400 tracking-tight">{focusScore}</span>
                  <span className="text-xs font-mono text-amber-500 font-bold">PONTOS</span>
                </div>
                <p className="text-[10px] text-slate-500">Ganhos no esforço manual real</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-all">
                <span className="text-xl font-bold">🪙</span>
              </div>
            </div>

            {/* STREAK DAYS CARD */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-inner group hover:border-indigo-500/50 transition-all duration-300">
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-mono text-slate-400 font-bold tracking-wider">🔥 Dias Seguidos no Lab</p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl sm:text-4xl font-extrabold text-indigo-400 tracking-tight">{streakDays}</span>
                  <span className="text-xs font-mono text-indigo-450 font-bold">DIAS DE CONEXÃO</span>
                </div>
                <p className="text-[10px] text-slate-500">Média de 40min/dia síncronos</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-all">
                <Flame className="w-6 h-6 text-indigo-400" />
              </div>
            </div>

            {/* LEVEL CARD */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-inner group hover:border-emerald-500/50 transition-all duration-300">
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-mono text-slate-400 font-bold tracking-wider">🏅 Seu Nível Atual</p>
                <div className="flex items-baseline">
                  <span className="text-lg sm:text-xl font-extrabold text-emerald-400 tracking-tight">{currentLevel}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  {completedLessons.length} de 15 lições carimbadas
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center group-hover:scale-105 transition-all">
                <span className="text-xl font-bold">🛠️</span>
              </div>
            </div>

          </div>

          {/* Progress bar inside Dashboard */}
          <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10 text-xs">
            <div className="space-y-1 flex-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span className="font-mono">Progresso total rumo à Medalha Suprema de Foco</span>
                <span className="font-mono font-bold text-amber-400">{Math.round((completedLessons.length / 15) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-950 h-3 rounded-full border border-slate-800 p-0.5 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-amber-500 via-indigo-500 to-emerald-500 h-full rounded-full transition-all duration-300" 
                  style={{ width: `${(completedLessons.length / 15) * 100}%` }}
                />
              </div>
            </div>
            
            {/* Quick Reward printable alerts */}
            <div className="flex items-center gap-2 shrink-0">
              {isM1Completed ? (
                <button
                  onClick={() => {
                    setChildName("Arthur");
                    setShowCertificateModal(true);
                  }}
                  className="bg-amber-500 hover:bg-amber-450 text-slate-950 font-black font-sans px-3 py-2 rounded-xl text-[11px] flex items-center gap-1 cursor-pointer transition-all shrink-0 shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Imprimir Certificado M1</span>
                </button>
              ) : (
                <span className="text-[10px] font-mono text-slate-500 border border-slate-800/80 px-2.5 py-2 rounded-xl bg-slate-950 w-full text-center">
                  🔒 Conclua o Módulo 1 para ganhar Certificado
                </span>
              )}
            </div>
          </div>
        </section>

        {/* MAIN NAVIGATION TABS */}
        <div className="flex border-b border-rose-50/10 overflow-x-auto gap-2 mb-8 no-scrollbar">
          
          <button
            onClick={() => setActiveTab("laboratory")}
            className={`py-3.5 px-5 font-sans font-black text-xs sm:text-sm uppercase tracking-wider rounded-t-2xl transition-all shrink-0 cursor-pointer border-t border-x ${
              activeTab === "laboratory"
                ? "bg-white border-slate-200 border-b-white text-slate-950 shadow-[0_-3px_0_0_#d97706] -mb-px"
                : "bg-slate-100 border-transparent text-slate-500 hover:text-slate-800"
            } flex items-center gap-2`}
          >
            <Compass className="w-4 h-4 text-amber-500" /> 
            <span>1. Circuito Laboratório (15 Lições)</span>
          </button>

          <button
            onClick={() => setActiveTab("ai_generator")}
            className={`py-3.5 px-5 font-sans font-black text-xs sm:text-sm uppercase tracking-wider rounded-t-2xl transition-all shrink-0 cursor-pointer border-t border-x ${
              activeTab === "ai_generator"
                ? "bg-white border-slate-200 border-b-white text-slate-950 shadow-[0_-3px_0_0_#ef4444] -mb-px"
                : "bg-slate-100 border-transparent text-slate-500 hover:text-slate-800"
            } flex items-center gap-2`}
          >
            <Sparkles className="w-4 h-4 text-rose-500 animate-pulse" /> 
            <span className="text-rose-600">2. Faltou Material? Pergunte à IA</span>
          </button>

          <button
            onClick={() => setActiveTab("trophies")}
            className={`py-3.5 px-5 font-sans font-black text-xs sm:text-sm uppercase tracking-wider rounded-t-2xl transition-all shrink-0 cursor-pointer border-t border-x ${
              activeTab === "trophies"
                ? "bg-white border-slate-200 border-b-white text-slate-950 shadow-[0_-3px_0_0_#3b82f6] -mb-px"
                : "bg-slate-100 border-transparent text-slate-500 hover:text-slate-800"
            } flex items-center gap-2`}
          >
            <Award className="w-4 h-4 text-indigo-500" /> 
            <span>3. Mural de Fotos & Troféus</span>
          </button>

          <button
            onClick={() => setActiveTab("parent_manifesto")}
            className={`py-3.5 px-5 font-sans font-black text-xs sm:text-sm uppercase tracking-wider rounded-t-2xl transition-all shrink-0 cursor-pointer border-t border-x ${
              activeTab === "parent_manifesto"
                ? "bg-white border-slate-200 border-b-white text-slate-950 shadow-[0_-3px_0_0_#10b981] -mb-px"
                : "bg-slate-100 border-transparent text-slate-500 hover:text-slate-800"
            } flex items-center gap-2`}
          >
            <BookOpen className="w-4 h-4 text-emerald-500" /> 
            <span>4. Metodologia Antiprivação</span>
          </button>

          <button
            onClick={() => setActiveTab("supabase")}
            className={`py-3.5 px-5 font-sans font-black text-xs sm:text-sm uppercase tracking-wider rounded-t-2xl transition-all shrink-0 cursor-pointer border-t border-x ${
              activeTab === "supabase"
                ? "bg-white border-slate-200 border-b-white text-slate-950 shadow-[0_-3px_0_0_#6366f1] -mb-px"
                : "bg-slate-100 border-transparent text-slate-500 hover:text-slate-800"
            } flex items-center gap-2`}
          >
            <Database className="w-4 h-4 text-indigo-500" /> 
            <span>5. Integrar Supabase</span>
          </button>

        </div>

        {/* TAB CONTENTS */}
        <div className="space-y-10">
          
          {/* ========================================================
              TAB 1:  Circuito Laboratório (The Linear curriculum with strict locking)
             ======================================================== */}
          {activeTab === "laboratory" && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-amber-500/5 border border-amber-500/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1">
                    <Info className="w-4 h-4 text-amber-600" /> Guia de Progressão Linear do Aluno
                  </h3>
                  <p className="text-slate-600 leading-relaxed max-w-3xl">
                    Para garantir que seu filho não se frustre com tarefas complexas, o sistema impede a paralisia de escolha trancando os níveis superiores. O <strong>Nível Intermediário</strong> só destrava ao completar Módulo 1. O <strong>Nível Avançado</strong> exige o Módulo 2 concluído!
                  </p>
                </div>
                
                {/* Visual Lock status badge for Module 2 & 3 */}
                <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                  <span className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> M1: Liberado
                  </span>
                  
                  {isM1Completed ? (
                    <span className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold">
                      <Unlock className="w-3.5 h-3.5 text-emerald-600" /> M2: Desbloqueado!
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 bg-slate-150 text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg font-bold">
                      <Lock className="w-3.5 h-3.5 text-slate-400" /> M2: Trancado (Falta M1)
                    </span>
                  )}

                  {isM2Completed ? (
                    <span className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold">
                      <Unlock className="w-3.5 h-3.5 text-emerald-600" /> M3: Desbloqueado!
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 bg-slate-150 text-slate-500 border border-slate-200 px-3 py-1.5 rounded-lg font-bold">
                      <Lock className="w-3.5 h-3.5 text-slate-400" /> M3: Trancado (Falta M2)
                    </span>
                  )}
                </div>
              </div>

              {/* RENDER THE 3 PROGRESSIVE MODULES */}
              <div className="space-y-10">
                {MODULES.map((mod: Module) => {
                  // Lock evaluation
                  const isUnlocked = mod.num === 1 || 
                    (mod.num === 2 && isM1Completed) || 
                    (mod.num === 3 && isM2Completed);

                  // Reward check
                  const isModFinished = mod.num === 1 ? isM1Completed : mod.num === 2 ? isM2Completed : isM3Completed;

                  return (
                    <div 
                      key={mod.id}
                      className={`border rounded-3xl p-6 sm:p-8 relative overflow-hidden transition-all duration-300 ${
                        isUnlocked 
                          ? "bg-white border-slate-200 shadow-sm"
                          : "bg-slate-100/70 border-slate-200 opacity-80"
                      }`}
                    >
                      {/* Rigid locked screen barrier with interactive unlock explanation */}
                      {!isUnlocked && (
                        <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center p-6 text-center">
                          <div className="w-12 h-12 bg-slate-950 border border-slate-800 text-amber-500 rounded-full flex items-center justify-center shadow-md mb-2.5">
                            <Lock className="w-5 h-5" />
                          </div>
                          <h4 className="font-extrabold text-slate-950 text-base font-sans">Nível Inteiramente Bloqueado</h4>
                          <p className="text-xs text-slate-600 max-w-sm mt-1 leading-relaxed">
                            {mod.num === 2 
                              ? "Cadeado Biológico de Progresso. Conclua todas as 5 aulas iniciais do Módulo 1 para desintegrar esta barreira!" 
                              : "Cadeira Engenharia Avançada. Conclua todas as 5 aulas do Módulo 2 para liberar este patamar!"}
                          </p>
                        </div>
                      )}

                      {/* Level Heading */}
                      <div className="flex flex-col md:flex-row items-start justify-between gap-6 pb-6 border-b border-slate-150">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md">
                              ETAPA 0{mod.num} DO CIRCUITO DE DESINTOXICAÇÃO
                            </span>
                            {isModFinished && (
                              <span className="text-[9px] font-mono font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                                Concluído! ✓
                              </span>
                            )}
                          </div>

                          <h2 className="text-xl sm:text-2xl font-black text-slate-950">
                            {mod.num === 1 ? "🥉 Módulo 1: Jovem Aprendiz (Comece Aqui)" : mod.num === 2 ? "🥈 Módulo 2: Nível Intermediário" : "🥇 Módulo 3: Nível Avançado"}
                          </h2>
                          <p className="text-xs sm:text-sm text-slate-650 font-medium">
                            <span className="text-slate-900 font-bold">Foco de Atenção:</span> {mod.objective}
                          </p>
                        </div>

                        {/* REWARD OR BLOCK SPECIFICATIONS BOX */}
                        <div className="bg-slate-900 text-white rounded-2xl p-4 shrink-0 sm:w-80 border border-slate-800 space-y-3">
                          <div>
                            <span className="text-[9px] font-mono text-slate-450 block uppercase font-bold tracking-wider">★ PRÉ-REQUISITO</span>
                            <p className="text-[11px] text-slate-300">{mod.blockCondition}</p>
                          </div>
                          <div className="border-t border-slate-805 pt-2.5">
                            <span className="text-[9px] font-mono text-amber-400 block uppercase font-bold tracking-wider">🎁 RECOMPENSA DESTE ESTÁGIO</span>
                            <p className="text-[11px] text-amber-200 font-bold leading-relaxed">{mod.reward}</p>
                          </div>
                        </div>
                      </div>

                      {/* REWARD PANEL (Shows up when all 5 lessons of that stage are completed) */}
                      {isModFinished && (
                        <div className="mt-6 bg-gradient-to-r from-amber-50 to-indigo-50 border-2 border-dashed border-amber-300 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 animate-gentle-float">
                          <div className="flex items-center gap-3">
                            <div className="text-3xl">🎁</div>
                            <div className="space-y-0.5">
                              <h4 className="font-extrabold text-slate-900 text-sm">Parabéns! Recompensa Desbloqueada com Sucesso</h4>
                              <p className="text-xs text-slate-600">
                                Seu filho provou o mérito manual real ao concluir as 5 lições necessárias para este estágio.
                              </p>
                            </div>
                          </div>
                          {mod.num === 1 && (
                            <button
                              onClick={() => {
                                setChildName("Arthur");
                                setShowCertificateModal(true);
                              }}
                              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-sm border border-amber-600 shrink-0"
                            >
                              <Printer className="w-4 h-4" /> Imprimir Certificado de Jovem Aprendiz
                            </button>
                          )}
                          {mod.num === 2 && (
                            <div className="bg-indigo-600 text-white font-extrabold font-mono px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-default select-none shadow">
                              <span>🏅</span> Medalha de Engenheiro Caseiro unida à conta!
                            </div>
                          )}
                          {mod.num === 3 && (
                            <div className="bg-emerald-600 text-white font-extrabold font-mono px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 cursor-default select-none shadow">
                              <span>🏆</span> Troféu de Arquiteto do Foco guardado para sempre!
                            </div>
                          )}
                        </div>
                      )}

                      {/* LESSONS CONTAINER - "O vídeo curto + Lista de 3 materiais + Botão de Concluído" */}
                      <div className="mt-8 space-y-4">
                        <h4 className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block">
                          ESTRUTURA LIMPA DA LIÇÃO (Linear Passo a Passo)
                        </h4>

                        <div className="grid grid-cols-1 gap-4">
                          {mod.lessons.map((lesson: Lesson) => {
                            const isCompleted = completedLessons.includes(lesson.id);
                            const isPlayingVideo = activeVideoId === lesson.id;

                            return (
                              <div 
                                key={lesson.id}
                                className={`border rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row gap-5 items-start md:items-center justify-between transition-all duration-200 ${
                                  isCompleted 
                                    ? "bg-amber-50/20 border-amber-200 shadow-sm"
                                    : "bg-white border-slate-200 hover:border-slate-350"
                                }`}
                              >
                                
                                {/* 🎬 O VÍDEO CURTO (Interactive & Tactile Placeholder) */}
                                <div className={`shrink-0 relative rounded-xl overflow-hidden bg-slate-900 border border-slate-800 group ${
                                  lesson.id === "l1" || lesson.id === "l3" || lesson.id === "l8" || lesson.id === "l9" || lesson.id === "l10" || lesson.id === "l11"
                                    ? "w-full max-w-[280px] mx-auto md:w-56 md:max-w-none aspect-[9/16]" 
                                    : "w-full md:w-56 aspect-video"
                                }`}>
                                  {isPlayingVideo ? (
                                    lesson.id === "l1" || lesson.id === "l2" || lesson.id === "l3" || lesson.id === "l4" || lesson.id === "l5" || lesson.id === "l6" || lesson.id === "l7" || lesson.id === "l8" || lesson.id === "l9" || lesson.id === "l10" || lesson.id === "l11" || lesson.id === "l12" || lesson.id === "l13" || lesson.id === "l14" || lesson.id === "l15" ? (
                                      <div className="absolute inset-0 bg-slate-950 z-10 flex flex-col justify-between">
                                        <iframe 
                                          className="w-full h-full"
                                          src={lesson.id === "l1" 
                                            ? "https://www.youtube.com/embed/Q2zmeE8op0M?autoplay=1" 
                                            : lesson.id === "l2"
                                            ? "https://www.youtube.com/embed/8X4nhjOl6zM?autoplay=1"
                                            : lesson.id === "l3"
                                            ? "https://www.youtube.com/embed/f8RbpYzuwCA?autoplay=1"
                                            : lesson.id === "l4"
                                            ? "https://www.youtube.com/embed/OdT0fY840oo?autoplay=1"
                                            : lesson.id === "l5"
                                            ? "https://www.youtube.com/embed/cVel0q0vhec?autoplay=1"
                                            : lesson.id === "l6"
                                            ? "https://www.youtube.com/embed/REPst4t30Y4?autoplay=1"
                                            : lesson.id === "l7"
                                            ? "https://www.youtube.com/embed/K3JZRDkoZaQ?autoplay=1"
                                            : lesson.id === "l8"
                                            ? "https://www.youtube.com/embed/imFzg52iHo8?autoplay=1"
                                            : lesson.id === "l9"
                                            ? "https://www.youtube.com/embed/nYfUERJDOPg?autoplay=1"
                                            : lesson.id === "l10"
                                            ? "https://www.youtube.com/embed/YpFKUAscMrQ?autoplay=1"
                                            : lesson.id === "l11"
                                            ? "https://www.youtube.com/embed/5wGHzLsPNCY?autoplay=1"
                                            : lesson.id === "l13"
                                            ? "https://www.youtube.com/embed/2AV7iEFLIRI?autoplay=1"
                                            : lesson.id === "l14"
                                            ? "https://www.youtube.com/embed/jYKzYafPI5c?autoplay=1"
                                            : lesson.id === "l15"
                                            ? "https://www.youtube.com/embed/iSYkZzqvgXk?autoplay=1"
                                            : "https://www.youtube.com/embed/g8D2BC5J9t4?autoplay=1"
                                          }
                                          title={lesson.title}
                                          frameBorder="0"
                                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                          allowFullScreen
                                        ></iframe>
                                        <button 
                                          onClick={() => setActiveVideoId(null)}
                                          className="absolute top-2 right-2 bg-slate-950/80 hover:bg-slate-950 text-white font-mono text-[9px] font-bold px-2 py-1 rounded border border-slate-800 z-20 cursor-pointer shadow-md"
                                        >
                                          Fechar ✕
                                        </button>
                                      </div>
                                    ) : (
                                      /* Interactive video walkthrough simulator */
                                      <div className="absolute inset-0 bg-slate-950 flex flex-col justify-between p-3 z-10 text-slate-200 font-mono text-[9px]">
                                        <div className="flex items-center justify-between text-amber-400">
                                          <span className="flex items-center gap-1">🎥 PASSO-A-PASSO ATIVO</span>
                                          <span className="animate-pulse bg-rose-600 text-white px-1 py-0.1 rounded font-bold text-[8px]">LIVE</span>
                                        </div>
                                        
                                        <div className="text-center py-2 space-y-1.5 text-slate-100">
                                          <p className="font-bold font-sans text-xs line-clamp-1">Tutorial da Aula 0{lesson.num}</p>
                                          <div className="w-8 h-8 rounded-full border border-dashed border-amber-400 mx-auto flex items-center justify-center animate-spin">
                                            <Wrench className="w-4 h-4 text-amber-400" />
                                          </div>
                                          <p className="text-[10px] italic">Derrube com o ar!</p>
                                        </div>

                                        <div className="flex justify-between items-center text-slate-400 border-t border-slate-900 pt-1.5">
                                          <span>⚙️ 1 Minuto Curto</span>
                                          <button 
                                            onClick={() => setActiveVideoId(null)}
                                            className="text-rose-455 hover:underline cursor-pointer"
                                          >
                                            [Fechar]
                                          </button>
                                        </div>
                                      </div>
                                    )
                                  ) : (
                                    /* Video Static Thumbnail with Play Overlay */
                                    <>
                                      <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-slate-950/20 transition-all pointer-events-none" />
                                      {/* Tactile grid sketch lines */}
                                       <div className="absolute top-2 left-2 bg-slate-950/80 text-amber-500 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border border-slate-800 z-10">
                                         ⏱️ {lesson.id === "l1" || lesson.id === "l3" || lesson.id === "l8" || lesson.id === "l9" || lesson.id === "l10" || lesson.id === "l11" ? "Shorts" : "Vídeo Aula"}
                                       </div>
 
                                       {/* Main Project Vector Illustration Placeholder inside video frame */}
                                       <div className="w-full h-full bg-slate-900 border-b border-slate-800 flex flex-col items-center justify-center relative p-4 text-center">
                                         <span className="text-3xl mb-1">
                                           {lesson.id === "l1" ? "🎈" : lesson.id === "l2" ? "🌀" : lesson.id === "l3" ? "🎯" : lesson.id === "l4" ? "🏎️" : lesson.id === "l5" ? "🚀" : lesson.id === "l6" ? "🎮" : lesson.id === "l7" ? "🏀" : lesson.id === "l12" ? "🕹️" : lesson.id === "l8" ? "🚗" : lesson.id === "l9" ? "🛗" : lesson.id === "l10" ? "🤖" : lesson.id === "l11" ? "🎰" : lesson.id === "l13" ? "🤖" : lesson.id === "l14" ? "🕸️" : lesson.id === "l15" ? "🔐" : "🛠️"}
                                         </span>
                                         {(lesson.id === "l1" || lesson.id === "l3" || lesson.id === "l8" || lesson.id === "l9" || lesson.id === "l10" || lesson.id === "l11") && (
                                           <span className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-wider animate-pulse">
                                             ▶ Assistir Shorts
                                           </span>
                                         )}
                                         {(lesson.id === "l2" || lesson.id === "l4" || lesson.id === "l5" || lesson.id === "l6" || lesson.id === "l7" || lesson.id === "l12" || lesson.id === "l13" || lesson.id === "l15" || lesson.id === "l14") && (
                                           <span className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-wider animate-pulse">
                                             ▶ Assistir Vídeo
                                           </span>
                                         )}
                                       </div>

                                      <button
                                        onClick={() => setActiveVideoId(lesson.id)}
                                        className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 active:scale-95 transition-all cursor-pointer border border-amber-600"
                                        title="Assistir Vídeo Instrução Rápida"
                                      >
                                        <Play className="w-4 h-4 fill-slate-950 ml-0.5" />
                                      </button>
                                      
                                      <div className="absolute bottom-2 left-2 right-2 text-[10px] font-mono text-white flex justify-between truncate">
                                        <span>🎬 Aula 0{lesson.num} Blueprint</span>
                                      </div>
                                    </>
                                  )}
                                </div>

                                {/* LESSON TITLE & EXACTLY 3 MATERIALS LIST */}
                                <div className="flex-1 space-y-2 w-full">
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <h5 className="font-extrabold text-slate-950 text-base">
                                      Aula 0{lesson.num}: {lesson.title.replace("Aula 0" + lesson.num + ": ", "").replace("Aula " + lesson.num + ": ", "")}
                                    </h5>
                                    
                                    <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-500/10 border border-amber-400/20 px-2.5 py-0.5 rounded-full w-fit">
                                      ⏱️ {lesson.duration} (Foco Total)
                                    </span>
                                  </div>

                                  <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                                    {lesson.cognitiveGoal}
                                  </p>

                                  {/* 3 Material Badger Tags - STRICT MANDATE check */}
                                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                    <span className="text-[10px] font-mono font-bold text-slate-400 mr-1 uppercase">
                                      {lesson.id === "l1" || lesson.id === "l2" || lesson.id === "l3" || lesson.id === "l4" || lesson.id === "l5" || lesson.id === "l6" || lesson.id === "l7" || lesson.id === "l8" || lesson.id === "l9" || lesson.id === "l10" || lesson.id === "l11" || lesson.id === "l12" || lesson.id === "l13" || lesson.id === "l14" || lesson.id === "l15" ? "Materiais Necessários:" : "Lista de 3 Materiais:"}
                                    </span>
                                    {lesson.materials.map((mat, idx) => (
                                      <span 
                                        key={idx} 
                                        className="text-[11px] font-mono font-bold bg-slate-200/70 text-slate-700 px-2.5 py-1 rounded-xl border border-slate-300/30 shadow-none hover:bg-slate-300 transition-all cursor-default select-none"
                                      >
                                        📦 {mat}
                                      </span>
                                    ))}
                                  </div>

                                  {/* Mission Safety Alert Copy */}
                                  {lesson.id === "l1" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🚀</p>
                                        <p className="font-medium text-slate-700">
                                          Essa engenhoca usa ferramentas secretas (cola quente e objeto pontiagudo). Chame seu Supervisor Adulto para ajudar a furar e colar. Trabalho em equipe deixa nossa Pistola invencível!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l2" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 📐</p>
                                        <p className="font-medium text-slate-700">
                                          Montar as paredes e caminhos desse labirinto exige precisão de engenheiro! Como vamos usar cola quente e estilete para abrir os buracos no papelão, essa é mais uma missão em dupla. Peça para o seu Supervisor Adulto cortar as tiras e os círculos para você. Boa sorte no desafio!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l3" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🎯</p>
                                        <p className="font-medium text-slate-700">
                                          Para fabricar este lançador potente, vamos precisar de cortes precisos no plástico da garrafa. Como a tesoura pode ser um pouco dura nessa parte, essa é mais uma missão em dupla! Chame o seu Supervisor Adulto para cortar o gargalo e ajudar a fixar o elástico com fita de forma bem firme. Juntos, preparem a mira e que comece o desafio!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l4" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🏎️</p>
                                        <p className="font-medium text-slate-700">
                                          Construir o seu próprio videogame analógico do Mario Kart exige bastante atenção com as medidas! Como este projeto usa estilete para cortar o papelão e cola quente para montar a estrutura, essa é uma missão em equipe. Chame seu Supervisor Adulto para ajudar a cortar as peças nos tamanhos certos e furar os eixos. Juntos, vocês vão criar um jogo incrível!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l5" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🚀</p>
                                        <p className="font-medium text-slate-700">
                                          Preparar uma catapulta de verdade exige força e precisão! Como vamos prender os elásticos bem firmes e usar a cola quente para fixar o lançador, o trabalho em equipa vai ser fundamental. Chama o teu Supervisor Adulto para ajudar a colar a tampinha e segurar os palitos enquanto fixas os elásticos. Juntos, preparem a mira!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l6" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🎮</p>
                                        <p className="font-medium text-slate-700">
                                          Construir o seu próprio jogo do Super Mario em tamanho real exige habilidades de um verdadeiro engenheiro! Como este projeto precisa de medições certinhas na folha, furos nos rolos e uso de estilete e cola quente, o trabalho em equipa é obrigatório. Chama o teu Supervisor Adulto para ajudar a montar a estrutura interna enquanto tratas de desenhar e colorir o cenário do jogo!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l8" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🚀</p>
                                        <p className="font-medium text-slate-700">
                                          Esta engenhoca precisa de furos precisos no papelão e cola bem quente para os eixos não soltarem. Por isso, essa é uma Missão em Dupla! Chame o seu Supervisor Adulto para ajudar você a furar as rodas e usar a cola quente com segurança. Juntos, vocês vão construir um carro incrível!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l9" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🏗️</p>
                                        <p className="font-medium text-slate-700">
                                          Vamos usar o poder da água para fazer um elevador subir! Como este projeto precisa conectar o sistema de seringas e mangueiras com precisão para não vazar água, esta é uma Missão em Dupla! Chame seu Supervisor Adulto para ajudar a montar os pilares de papelão e vedar bem as mangueiras. Prepare o sistema hidráulico e veja a plataforma subir como mágica!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l10" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🤖</p>
                                        <p className="font-medium text-slate-700">
                                          Vamos criar uma mão robótica que se move de verdade! Como o projeto exige cortes precisos e colagem estratégica, chame seu Supervisor Adulto para ajudar na montagem. Trabalhando em equipe, sua mão mecânica ganhará vida!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l11" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🎯</p>
                                        <p className="font-medium text-slate-700">
                                          Construir uma máquina de Pinball real exige paciência e ajustes mecânicos de precisão! Como vamos precisar usar o estilete para cortar as rampas e a cola quente para fixar os elásticos bem firmes, chame seu Supervisor Adulto para entrar na oficina com você. Trabalho em equipe garante o recorde de pontos!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l7" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🏀</p>
                                        <p className="font-medium text-slate-700">
                                          Vamos montar uma arena de basquete de verdade! Como esse projeto exige cortes precisos no papelão para o mecanismo de lançamento e colagem firme para as cestas não caírem, essa é uma Missão em Dupla! Chame seu Supervisor Adulto para ajudar na construção do lançador e da estrutura das cestas. Trabalhando em equipe, o próximo arremesso de três pontos pode ser seu!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l12" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🕹️</p>
                                        <p className="font-medium text-slate-700">
                                          Construir uma máquina de garra real com o poder da água é um desafio de mestre engenheiro! Como este projeto usa muitas peças de papelão cortadas com estilete, furos precisos e conexões com cola quente, a ajuda do seu Supervisor Adulto é indispensável para montar a estrutura e encher o sistema hidráulico. Preparem-se para criar o projeto mais incrível do laboratório!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l13" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🤖</p>
                                        <p className="font-medium text-slate-700">
                                          Vamos construir um robô articulado com engenharia de verdade! Como precisamos medir os centímetros certinhos e fazer cortes milimétricos com o estilete, chame o seu Supervisor Adulto para comandar a oficina com você. Com trabalho em equipe, os braços mecânicos vão ganhar movimento!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l14" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🕸️</p>
                                        <p className="font-medium text-slate-700">
                                          Vamos construir um lançador de teia do Homem-Aranha de verdade! Como precisamos ajustar o tamanho das pulseiras e garantir que o gatilho funcione, chame seu Supervisor Adulto para ajudar na montagem e nos cortes de precisão. Com trabalho em equipe, o seu super-poder vai estar pronto para a ação!
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {lesson.id === "l15" && (
                                    <div className="mt-3 bg-indigo-50 border border-indigo-200 p-4 rounded-xl text-xs text-indigo-950 leading-relaxed flex items-start gap-2.5 shadow-sm">
                                      <span className="text-lg shrink-0">🤝</span>
                                      <div>
                                        <p className="font-black text-indigo-900 mb-0.5">Missão para Dois! 🔐</p>
                                        <p className="font-medium text-slate-700">
                                          Vamos construir um cofre secreto que só abre com a combinação certa! Como este projeto exige encaixes perfeitos nas engrenagens e montagem precisa da trava, esta é uma Missão em Dupla. Chame seu Supervisor Adulto para ajudar a alinhar os discos e garantir que o mecanismo gire sem travar. Trabalho em equipe garante que seu segredo esteja bem guardado!
                                        </p>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* BOTÃO DE CONCLUÍDO (Tactile Toggle Button) */}
                                <div className="shrink-0 w-full md:w-auto pt-3 md:pt-0">
                                  {isCompleted ? (
                                    <button
                                      onClick={() => toggleLesson(lesson.id)}
                                      className="w-full md:w-auto bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300 font-extrabold text-xs px-4 py-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                                    >
                                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                      <span>CONCLUÍDO (+150 pts de Foco)</span>
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => toggleLesson(lesson.id)}
                                      className="w-full md:w-auto bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-4 py-3 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow border border-amber-600"
                                    >
                                      <div className="w-4 h-4 rounded border-2 border-slate-950 shrink-0" />
                                      <span>Marcar Concluído (+150 pts)</span>
                                    </button>
                                  )}
                                </div>

                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================
              TAB 2: Faltou Material? Pergunte à IA (Gemini Forger integration)
             ======================================================== */}
          {activeTab === "ai_generator" && (
            <div className="space-y-6">
              <AIGenerator />
            </div>
          )}

          {/* ========================================================
              TAB 3: Conquistas & Mural de Fotos (Sandbox to upload real validation)
             ======================================================== */}
          {activeTab === "trophies" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
              
              {/* Submission Form simulation */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm h-fit space-y-6">
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Upload className="w-5 h-5 text-amber-500" /> Registrar Brinquedo Físico
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Para incentivar a honestidade e a comemoração real, os pais podem tirar uma foto do brinquedo construído pelo filho e registrar um relatório comportamental no app!
                  </p>
                </div>

                <form onSubmit={handlePhotoUploadSubmit} className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="block text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      Selecione a aula construída:
                    </label>
                    <select 
                      value={uploadLessonId}
                      onChange={(e) => setUploadLessonId(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-amber-500/50 text-slate-800"
                    >
                      {MODULES.map(m => (
                        <optgroup key={m.id} label={`Módulo ${m.num} - ${m.name.split(":")[0]}`}>
                          {m.lessons.map(l => (
                            <option key={l.id} value={l.id}>
                              Aula 0{l.num}: {l.title}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      Relatório do Pai (Como foi o foco?):
                    </label>
                    <textarea 
                      rows={4}
                      value={uploadFeedback}
                      onChange={(e) => setUploadFeedback(e.target.value)}
                      placeholder="Relate em uma frase curta a satisfação mecânica do seu filho ou quantos minutos ele se manteve com o smartphone desligado."
                      className="w-full border border-slate-300 rounded-xl p-2.5 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-amber-500/50 text-slate-850"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={simulatingUpload}
                    className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow"
                  >
                    {simulatingUpload ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5 animate-spin" /> Processando Foto...
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5 text-amber-400" /> Postar Registro & Somar FocoPoints!
                      </>
                    )}
                  </button>

                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-250/50 text-[10px] text-slate-600 flex gap-1.5 leading-relaxed">
                    <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>Postar a foto valida automaticamente a conclusão da aula correspondente na simulação acima!</span>
                  </div>
                </form>
              </div>

              {/* Trophies display and Feed */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Visual Cabinet */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 text-xs uppercase font-mono tracking-widest text-slate-500 mb-4 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-amber-600" /> Vitrine de Troféus virtuais do Foco
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {INITIAL_TROPHIES.map((t, idx) => {
                      // Check if unlocked based on progress points or complete length
                      let isUnlocked = false;
                      if (idx === 0 && completedLessons.length >= 1) isUnlocked = true;
                      if (idx === 1 && completedLessons.length >= 3) isUnlocked = true;
                      if (idx === 2 && completedLessons.length >= 6) isUnlocked = true;
                      if (idx === 3 && completedLessons.length >= 10) isUnlocked = true;
                      if (idx === 4 && completedLessons.length === 15) isUnlocked = true;

                      return (
                        <div 
                          key={t.id}
                          className={`border rounded-2xl p-4 text-center space-y-2 transition-all relative overflow-hidden ${
                            isUnlocked 
                              ? "bg-amber-50/50 border-amber-250 shadow-sm"
                              : "bg-slate-50/50 border-slate-100 text-slate-400"
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center text-sm ${
                            isUnlocked ? "bg-amber-400 text-slate-950 font-black animate-pulse" : "bg-slate-200 text-slate-400"
                          }`}>
                            🏆
                          </div>
                          <h5 className={`font-black text-[11px] leading-tight ${isUnlocked ? "text-slate-950" : "text-slate-500"}`}>
                            {t.title}
                          </h5>
                          <p className="text-[10px] text-slate-500 leading-snug line-clamp-2">
                            {t.description}
                          </p>
                          <span className={`inline-block text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                            isUnlocked ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-500"
                          }`}>
                            {isUnlocked ? "Liberado" : "Trancado"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Submissions Feed */}
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                  <h4 className="font-extrabold text-slate-900 text-xs uppercase font-mono tracking-widest text-slate-500 mb-4 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-amber-500" /> Mural de Conquistas das Famílias
                  </h4>

                  <div className="space-y-4">
                    {submissions.map((sub) => (
                      <div 
                        key={sub.id} 
                        className="border border-slate-150 rounded-2xl p-4 flex flex-col sm:flex-row gap-5 hover:border-slate-350 hover:bg-slate-50/50 transition-all duration-150"
                      >
                        <div className="w-full sm:w-28 h-28 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200 relative">
                          <img 
                            src={sub.photoUrl} 
                            alt={sub.lessonTitle}
                            className="w-full h-full object-cover referral-card"
                          />
                          <div className="absolute top-1.5 right-1.5 bg-amber-500 text-slate-950 font-mono text-[9px] font-black px-1.5 py-0.5 rounded-md">
                            +{sub.score} PTS
                          </div>
                        </div>

                        <div className="flex-1 space-y-2">
                          <div>
                            <span className="text-[9px] font-mono font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200/50">
                              Validação Real — Aula 0{sub.lessonNum}
                            </span>
                            <h4 className="font-extrabold text-slate-950 text-base mt-1">
                              {sub.lessonTitle}
                            </h4>
                            <p className="text-[10px] text-slate-400 font-mono">
                              📅 {sub.timestamp}
                            </p>
                          </div>
                          
                          <p className="text-xs text-slate-600 italic bg-white p-3 rounded-xl border border-slate-100 leading-relaxed">
                            "{sub.feedback}"
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ========================================================
              TAB 4: Metodologia Antiprivação (Rich Instruction Booklet for Parents)
             ======================================================== */}
          {activeTab === "parent_manifesto" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8 animate-fade-in">
              <div>
                <span className="text-xs font-mono font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-1 rounded">
                  A CIÊNCIA DA ENGENHARIA CASEIRA
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight mt-3">
                  Manifesto do Laboratório Antiprivação Digital
                </h3>
                <p className="text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
                  Celulares sequestram a mente da criança com raios constantes de dopamina rápida (curtidas, sons automáticos e scroll infinito). Para soltar esse ciclo, não adianta dar sermão. Precisamos de forças físicas equivalentes.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-150">
                <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3">
                  <h4 className="font-extrabold text-rose-700 text-sm flex items-center gap-1.5">
                    <span>🛑</span> Por que as telas saturam a mente infantil?
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Sua velocidade de entrega é maior do que o tempo de esforço. A criança clica, ganha luzes e comemora. Quando ela tenta ler um livro ou fazer um dever, o cérebro dela rejeita, pois o tempo de recompensa é muito maior. Isso destrói a paciência e gera irritabilidade aguda.
                  </p>
                </div>
                <div className="bg-amber-50/50 border border-amber-200 p-5 rounded-2xl space-y-3">
                  <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                    <span>⚡</span> O Poder do Feedback Tátil Mecânico
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    A garrafa pet amassando, o elástico que gera tensão invisível que rasga copos, a catraca do papelão que estala os dedos. Esses toques físicos reais reeducam as glândulas de dopamina natural da criança. Ela erra, calibra a pecinha, e quando atinge o alvo, o prazer gerado é profundo e duradouro.
                  </p>
                </div>
              </div>

              {/* Progress Tracker Day Milestones */}
              <div className="space-y-4">
                <h4 className="font-extrabold text-xs tracking-wider uppercase font-mono text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-emerald-500" /> Linha do Progresso Emocional de 7 Dias
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  {USER_JOURNEY.milestones.map((m, idx) => (
                    <div key={m.day} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                      <span className="text-[10px] bg-slate-900 text-white font-mono px-2 py-0.5 rounded uppercase font-bold">
                        Dia 0{m.day} — {m.title}
                      </span>
                      <p className="text-xs text-slate-700 font-bold leading-normal">
                        "{m.emotionalCheckpoint}"
                      </p>
                      <div className="pt-2 border-t border-slate-200 text-[10px] font-mono text-indigo-600 italic">
                        🌟 Momento Aha!: {m.ahaMoment}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scientific metrics */}
              <div className="pt-4 border-t border-slate-150">
                <h4 className="font-extrabold text-xs tracking-wider uppercase font-mono text-slate-500 mb-4">
                  🏆 Indicadores de Transformation Científica do App
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {TARGET_METRICS.map(met => (
                    <div key={met.name} className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 flex items-start justify-between gap-4">
                      <div className="space-y-2">
                        <span className="text-[9px] font-mono uppercase text-slate-455 bg-white/5 border border-white/10 px-2 py-0.5 rounded-md">Indicador Estratégico</span>
                        <h5 className="font-black text-sm text-slate-100">{met.name}</h5>
                        <p className="text-xs text-slate-400 leading-relaxed font-normal">{met.description}</p>
                      </div>
                      
                      <div className="text-right shrink-0">
                        <span className="text-2xl font-mono font-black text-amber-400 block">{met.value}{met.unit}</span>
                        <span className="text-[10px] text-slate-500 block">Meta: {met.target}{met.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ========================================================
              TAB 5: Supabase Integration Panel
             ======================================================== */}
          {activeTab === "supabase" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8 animate-fade-in text-left">
              <div>
                <span className="text-xs font-mono font-bold uppercase bg-indigo-100 text-indigo-800 border border-indigo-200 px-2.5 py-1 rounded">
                  BANCO DE DADOS EM TEMPO REAL
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight mt-3 flex items-center gap-2">
                  <Database className="w-6 h-6 text-indigo-600 shrink-0 animate-pulse" /> Sincronização Suprema com Supabase
                </h3>
                <p className="text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
                  Conecte seu Laboratório do Foco a uma instância real e gratuita do <strong>Supabase (PostgreSQL Cloud)</strong> para gravar de forma persistente o nome dos filhos, milissegundos de foco, pontuação acumulada, dias de streak e fotos enviadas de cada família.
                </p>
              </div>

              {/* 🔌 SUPABASE STATUS PROFILE */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* CONNECTION CONTROL PANEL */}
                <div className="lg:col-span-2 space-y-5 bg-slate-900 text-slate-100 p-6 rounded-3xl border border-slate-800 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <h4 className="font-extrabold text-sm uppercase tracking-wider font-mono text-slate-300">
                      ⚡ Painel de Status de Sincronização
                    </h4>
                    {supaConnected ? (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold">
                        <Wifi className="w-3.5 h-3.5" /> CONECTADO À NUVEM
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold">
                        <span>🔌</span> LOCAL (OFFLINE)
                      </span>
                    )}
                  </div>

                  {supaStatusMsg && (
                    <div className={`p-4 rounded-xl text-xs border ${
                      supaStatusMsg.type === "success" 
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                        : supaStatusMsg.type === "error"
                        ? "bg-rose-500/10 border-rose-500/30 text-rose-305"
                        : "bg-indigo-500/10 border-indigo-500/30 text-indigo-300"
                    }`}>
                      <p className="font-bold flex items-center gap-1.5">
                        <span>{supaStatusMsg.type === "success" ? "✓" : supaStatusMsg.type === "error" ? "⚠" : "ℹ"}</span>
                        {supaStatusMsg.text}
                      </p>
                    </div>
                  )}

                  {!supaConnected ? (
                    <div className="space-y-4">
                      <p className="text-xs text-slate-400 leading-relaxed">
                        No momento, seu aplicativo está rodando de forma <strong>Local Simulada (Offline)</strong>. Para persistir na nuvem do Supabase, você precisa configurar duas chaves em seu arquivo de variáves de ambiente (.env) ou na aba de segredos do ambiente AI Studio (<strong>Secrets</strong>):
                      </p>
                      
                      <div className="bg-slate-950 p-4 rounded-xl font-mono text-xs border border-slate-850 space-y-2 text-indigo-300">
                        <p className="text-white font-bold mb-1">📝 Copie e Configure no seu arquivo .env:</p>
                        <p className="text-slate-400">VITE_SUPABASE_URL=<span className="text-amber-400">"sua_url_aqui"</span></p>
                        <p className="text-slate-400">VITE_SUPABASE_ANON_KEY=<span className="text-amber-400">"sua_chave_anonima_aqui"</span></p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSupaStatusMsg({
                              type: "info",
                              text: "Modo de simulação local ativado! Seus dados de progresso e uploads de fotos estão sendo salvos na memória local (React State / LocalStorage)."
                            });
                          }}
                          className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-750 text-slate-250 rounded-xl font-bold text-xs transition-all cursor-pointer text-center"
                        >
                          ⚙️ Testar Modo Local Offline
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="bg-slate-950 p-5 border border-slate-800 rounded-2xl">
                        <p className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-widest">🧬 Sincronização Sob Demanda</p>
                        <h5 className="text-sm font-bold text-white mt-1">Sincronização Instantânea via ID de Família</h5>
                        <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                          Não é necessário cadastro ou senha! Basta escolher um código exclusivo para sua família abaixo. Qualquer computador ou celular que usar este mesmo código terá acesso aos mesmos dados sincronizados de progresso e fotos!
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        {/* ID USUARIO CONFIG */}
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider">
                            Código / ID da Família na Nuvem:
                          </label>
                          <div className="relative">
                            <input 
                              type="text"
                              value={supabaseUserId}
                              onChange={(e) => {
                                // Strip whitespace and special characters to keep the sync ID safe and clean
                                const safeVal = e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '');
                                setSupabaseUserId(safeVal || "familia-foco-default");
                              }}
                              className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 text-white rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                              placeholder="familia-foco-default"
                            />
                          </div>
                          <p className="text-[10px] text-slate-400">
                            Digite um nome único (Ex: <code className="text-amber-400 font-mono">familia-goncalves</code>) para isolar seus dados.
                          </p>
                        </div>

                        {/* DATA SUMMARY CARD */}
                        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 flex flex-col justify-between">
                          <p className="font-bold text-[10px] uppercase font-mono text-slate-400">Dados Locais para Upload</p>
                          <div className="space-y-0.5 mt-2">
                            <p>🪙 FocoPoints: <strong className="text-amber-400">{focusScore} pts</strong></p>
                            <p>🔥 Streak Atual: <strong className="text-indigo-400">{streakDays} dias</strong></p>
                            <p>📸 Validações: <strong className="text-emerald-400">{submissions.length} itens</strong></p>
                          </div>
                        </div>

                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        
                        <button
                          type="button"
                          disabled={isSyncingSupa}
                          onClick={() => syncLocalToSupabaseCloud()}
                          className="py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1 shadow-md transition-all cursor-pointer disabled:opacity-50"
                        >
                          {isSyncingSupa ? "Sincronizando..." : "⬆ Enviar Progresso Local"}
                        </button>

                        <button
                          type="button"
                          disabled={isSyncingSupa}
                          onClick={pullFromSupabaseCloud}
                          className="py-3 px-4 bg-slate-850 hover:bg-slate-800 text-slate-100 rounded-xl font-bold text-xs flex items-center justify-center gap-1 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer disabled:opacity-50"
                        >
                          {isSyncingSupa ? "Sincronizando..." : "⬇ Carregar do Supabase"}
                        </button>

                      </div>
                    </div>
                  )}
                </div>

                {/* SUPABASE SQL CREATION SCRIPT CARD */}
                <div className="bg-slate-50 border border-slate-200 p-6 rounded-3xl space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-indigo-600 text-xl">📋</span>
                    <div>
                      <h4 className="font-extrabold text-slate-950 text-xs uppercase tracking-wider font-mono">
                        Estrutura do Banco SQL
                      </h4>
                      <p className="text-[10px] text-slate-500">Copie o SQL abaixo e execute no SQL Editor do Supabase.</p>
                    </div>
                  </div>

                  <hr className="border-slate-200" />

                  <div className="bg-slate-900 text-slate-300 p-3.5 rounded-xl font-mono text-[9px] overflow-x-auto max-h-[220px] border border-slate-800">
                    {`-- Criar tabelas de progresso e uploads compatíveis tanto com guest/offline quanto auth
CREATE TABLE IF NOT EXISTS public.user_progress (
  id TEXT NOT NULL PRIMARY KEY,
  child_name TEXT,
  parent_name TEXT,
  completed_lessons TEXT[],
  focus_score INTEGER DEFAULT 150,
  streak_days INTEGER DEFAULT 4,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.submissions (
  id TEXT NOT NULL PRIMARY KEY,
  user_id TEXT,
  lesson_num INTEGER NOT NULL,
  lesson_title TEXT NOT NULL,
  score INTEGER DEFAULT 0,
  photo_url TEXT,
  timestamp TEXT,
  feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Políticas universais de acesso livre para teste e desenvolvimento
CREATE POLICY "Permitir tudo para progresso próprio ou livre" ON public.user_progress 
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Permitir tudo para submissions próprias ou livre" ON public.submissions 
  FOR ALL USING (true) WITH CHECK (true);`}
                  </div>

                  <p className="text-[10px] text-slate-550 leading-relaxed italic">
                    💡 Certifique-se de executar as queries das duas tabelas acima para evitar erros de tabelas inexistentes ao enviar os dados!
                  </p>
                </div>

              </div>

              {/* DETAILED SETUP DIRECTIVE */}
              <div className="bg-indigo-50/50 border border-indigo-200 rounded-2xl p-6 space-y-3">
                <h4 className="font-extrabold text-indigo-950 text-sm flex items-center gap-1.5">
                  🛡️ Segurança & Diretrizes Recomendas na Integração
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-indigo-950 leading-relaxed">
                  <div className="space-y-1">
                    <p className="font-bold">1. Chaves de Acesso 🗝️</p>
                    <p className="text-slate-700">A chave anon do seu painel do Supabase é segura para uso no frontend ao trabalhar com Políticas de Segurança (Row Level Security) ativas na nuvem.</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold">2. Sincronização em Background 🔄</p>
                    <p className="text-slate-700">As marcações feitas no painel do laboratório e novos uploads de fotos síncronos são sincronizados em tempo real de forma automática quando conectado.</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold">3. Multi-dispositivos 📱</p>
                    <p className="text-slate-700">Usando a mesma ID de família em outro dispositivo (celulares, tablets), você pode puxar os dados salvos instantaneamente e manter o progresso no mesmo patamar.</p>
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* PRINTABLE CERTIFICATE MODAL */}
        {showCertificateModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-40 animate-fade-in overflow-y-auto" id="certificate-modal">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-5xl w-full p-6 sm:p-8 relative overflow-hidden shadow-2xl my-8">
              
              {/* Grid backdrop graph lines */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#f8fafc_1px,transparent_1px),linear-gradient(to_bottom,#f8fafc_1px,transparent_1px)] bg-[size:12px_12px] opacity-60 pointer-events-none" />
              
              <div className="relative z-10 flex flex-col lg:flex-row gap-8">
                
                {/* COLUMN 1: INTUITIVE CUSTOMIZER (Left) */}
                <div className="w-full lg:w-2/5 space-y-5 text-left border-b lg:border-b-0 lg:border-r border-slate-200 pb-6 lg:pb-0 lg:pr-8">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-amber-600 bg-amber-50 py-1 px-2.5 rounded-full uppercase tracking-wider">
                      Estúdio de Conquistas
                    </span>
                    <h3 className="text-xl font-black text-slate-950 tracking-tight mt-1.5">
                      Gere o Certificado Físico ✓
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Personalize, visualize em tempo real e salve o diploma original de desintoxicação digital do seu pequeno engenheiro.
                    </p>
                  </div>

                  <hr className="border-slate-100" />

                  {/* Field 1: Name */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                      Nome do Filho(a) Premiado:
                    </label>
                    <input 
                      type="text"
                      className="w-full border border-slate-300 focus:border-amber-500 rounded-xl px-3 py-2 text-xs bg-slate-50 text-slate-950 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                      placeholder="Ex: Arthur Martins Augusto"
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                    />
                  </div>

                  {/* Field 2: Parent Name */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                      Assinatura do Guardião (Seu Nome):
                    </label>
                    <input 
                      type="text"
                      className="w-full border border-slate-300 focus:border-amber-500 rounded-xl px-3 py-2 text-xs bg-slate-50 text-slate-950 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                      placeholder="Ex: Pedro Augusto Martins"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                    />
                  </div>

                  {/* Field 3: Title level based on progression */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                      Categoria do Certificado:
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCertLevel("m1")}
                        className={`text-left p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                          selectedCertLevel === "m1"
                            ? "border-amber-500 bg-amber-50/40 text-amber-950 shadow-sm font-bold"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">🥉</span>
                          <div>
                            <p className="font-bold">Jovem Aprendiz</p>
                            <p className="text-[10px] text-slate-500 font-normal">Módulo 1 Concluído</p>
                          </div>
                        </div>
                        <Check className={`w-4 h-4 text-amber-600 ${selectedCertLevel === "m1" ? "opacity-100" : "opacity-0"}`} />
                      </button>

                      <button
                        type="button"
                        disabled={!isM1Completed}
                        onClick={() => setSelectedCertLevel("m2")}
                        className={`text-left p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                          !isM1Completed 
                            ? "opacity-60 bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                            : selectedCertLevel === "m2"
                            ? "border-indigo-500 bg-indigo-50/40 text-indigo-950 shadow-sm font-bold"
                            : "border-slate-200 bg-white text-slate-650 hover:bg-slate-50 cursor-pointer"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{isM1Completed ? "🥈" : "🔒"}</span>
                          <div>
                            <p className="font-bold">Mestre Engenheiro</p>
                            <p className="text-[10px] text-slate-500 font-normal">Módulo 2 Concluído</p>
                          </div>
                        </div>
                        {isM1Completed ? (
                          <Check className={`w-4 h-4 text-indigo-600 ${selectedCertLevel === "m2" ? "opacity-100" : "opacity-0"}`} />
                        ) : (
                          <span className="text-[9px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded font-mono font-bold">Módulo 1</span>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={!isM2Completed}
                        onClick={() => setSelectedCertLevel("m3")}
                        className={`text-left p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                          !isM2Completed 
                            ? "opacity-60 bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
                            : selectedCertLevel === "m3"
                            ? "border-emerald-500 bg-emerald-50/40 text-emerald-950 shadow-sm font-bold"
                            : "border-slate-200 bg-white text-slate-650 hover:bg-slate-50 cursor-pointer"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{isM2Completed ? "🥇" : "🔒"}</span>
                          <div>
                            <p className="font-bold">Arquiteto do Foco</p>
                            <p className="text-[10px] text-slate-500 font-normal">Módulo 3 Concluído</p>
                          </div>
                        </div>
                        {isM2Completed ? (
                          <Check className={`w-4 h-4 text-emerald-600 ${selectedCertLevel === "m3" ? "opacity-100" : "opacity-0"}`} />
                        ) : (
                          <span className="text-[9px] bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded font-mono font-bold">Módulo 2</span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Field 4: Visual Theme palette */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                      Estilo de Cor da Moldura:
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setCertTheme("gold")}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs border transition-all cursor-pointer ${
                          certTheme === "gold"
                            ? "border-amber-500 bg-amber-500/10 font-bold text-amber-950"
                            : "border-slate-200 hover:bg-slate-50 text-slate-650"
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full bg-amber-500 border border-amber-600" />
                        <span>Ouro Imperial</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCertTheme("emerald")}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs border transition-all cursor-pointer ${
                          certTheme === "emerald"
                            ? "border-emerald-500 bg-emerald-500/10 font-bold text-emerald-950"
                            : "border-slate-200 hover:bg-slate-50 text-slate-650"
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-emerald-600" />
                        <span>Esmeralda</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setCertTheme("purple")}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs border transition-all cursor-pointer ${
                          certTheme === "purple"
                            ? "border-purple-500 bg-purple-500/10 font-bold text-purple-950"
                            : "border-slate-200 hover:bg-slate-50 text-slate-650"
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full bg-purple-600 border border-purple-700" />
                        <span>Cosmos Violeta</span>
                      </button>
                    </div>
                  </div>

                  <hr className="border-slate-100" />

                  {/* ACTION BUTTONS */}
                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const canvas = document.createElement("canvas");
                        canvas.width = 1600;
                        canvas.height = 1131; // Ratio elegant format
                        const ctx = canvas.getContext("2d");
                        if (!ctx) return;

                        let mainColor = "#d97706";
                        let borderLight = "#fef3c7";
                        let innerBorder = "#1e293b";
                        let cBg = "#fffdf9";
                        let markColor = "#b45309";

                        if (certTheme === "emerald") {
                          mainColor = "#059669";
                          borderLight = "#d1fae5";
                          innerBorder = "#091e13";
                          cBg = "#f9fffb";
                          markColor = "#047857";
                        } else if (certTheme === "purple") {
                          mainColor = "#7c3aed";
                          borderLight = "#f3e8ff";
                          innerBorder = "#160933";
                          cBg = "#fbf9ff";
                          markColor = "#6d28d9";
                        }

                        // Background
                        ctx.fillStyle = cBg;
                        ctx.fillRect(0, 0, canvas.width, canvas.height);

                        // Double Borders
                        ctx.strokeStyle = mainColor;
                        ctx.lineWidth = 16;
                        ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);

                        ctx.strokeStyle = innerBorder;
                        ctx.lineWidth = 4;
                        ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);

                        // Corner structures
                        const drawFancyCorner = (cx: number, cy: number, rot: number) => {
                          ctx.save();
                          ctx.translate(cx, cy);
                          ctx.rotate(rot);
                          ctx.fillStyle = mainColor;
                          ctx.fillRect(0, 0, 60, 8);
                          ctx.fillRect(0, 0, 8, 60);
                          ctx.fillRect(15, 15, 20, 4);
                          ctx.fillRect(15, 15, 4, 20);
                          ctx.beginPath();
                          ctx.arc(8, 8, 8, 0, Math.PI * 2);
                          ctx.fill();
                          ctx.restore();
                        };

                        drawFancyCorner(80, 80, 0);
                        drawFancyCorner(canvas.width - 80, 80, Math.PI / 2);
                        drawFancyCorner(canvas.width - 80, canvas.height - 80, Math.PI);
                        drawFancyCorner(80, canvas.height - 80, -Math.PI / 2);

                        ctx.textAlign = "center";
                        ctx.textBaseline = "middle";

                        // Flourish design divider
                        ctx.strokeStyle = mainColor;
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(canvas.width / 2 - 250, 160);
                        ctx.lineTo(canvas.width / 2 - 50, 160);
                        ctx.moveTo(canvas.width / 2 + 50, 160);
                        ctx.lineTo(canvas.width / 2 + 250, 160);
                        ctx.stroke();

                        ctx.fillStyle = mainColor;
                        ctx.font = "bold 32px Georgia, serif";
                        ctx.fillText("❦", canvas.width / 2, 158);

                        // Mini title
                        ctx.fillStyle = markColor;
                        ctx.font = "italic 400 32px Georgia, serif";
                        ctx.fillText("Certificado de Honra ao Mérito", canvas.width / 2, 220);

                        // Big main badge
                        ctx.fillStyle = innerBorder;
                        ctx.font = "900 48px sans-serif";
                        const displayTitle = (selectedCertLevel === "m3" ? "Arquiteto do Foco Supremo" : selectedCertLevel === "m2" ? "Mestre Engenheiro Caseiro" : "Jovem Aprendiz do Foco Analógico").toUpperCase();
                        ctx.fillText(displayTitle, canvas.width / 2, 310);

                        // Outorgado com distinção a:
                        ctx.fillStyle = "#64748b";
                        ctx.font = "bold 16px sans-serif";
                        ctx.fillText("ESTE TÍTULO É DEFERIDO COM GLÓRIA E HONRA A:", canvas.width / 2, 410);

                        // Kids Name
                        ctx.fillStyle = "#0f172a";
                        ctx.font = "bold 64px Georgia, serif";
                        ctx.fillText(childName || "[NOME DO ALUNO]", canvas.width / 2, 500);

                        // Underline
                        ctx.strokeStyle = mainColor;
                        ctx.lineWidth = 3;
                        ctx.beginPath();
                        ctx.moveTo(canvas.width / 2 - 300, 560);
                        ctx.lineTo(canvas.width / 2 + 300, 560);
                        ctx.stroke();

                        // Achievement text
                        ctx.fillStyle = "#334155";
                        ctx.font = "300 22px sans-serif";
                        let d1 = "Por demonstrar extraordinária dedicação, disciplina e foco ao desligar as telas e";
                        let d2 = "engajar-se de corpo e alma no Circuito Prático de Engenharia Caseira de 7 Dias,";
                        let d3 = "reestabelecendo sua coordenação motora fina, sua tolerância a frustrações e sua paciência.";
                        
                        if (selectedCertLevel === "m2") {
                          d1 = "Por dominar a engenharia e conexões de brinquedos dinâmicos de nível intermediário,";
                          d2 = "calibrando polias de tração física e realizando construções sinceras de forma concentrada,";
                          d3 = "provando que o feedback tátil real cura de forma espontânea a privação mental tecnológica.";
                        } else if (selectedCertLevel === "m3") {
                          d1 = "Pela coroação profissional na faculdade Maker de controle físico, completando com paciência";
                          d2 = "e destreza inabalável todas as 15 lições mecânicas da trilha do laboratório e robótica analógica,";
                          d3 = "alcançando a autonomia de atenção prolongada e libertando-se permanentemente da dependência móvel.";
                        }

                        ctx.fillText(d1, canvas.width / 2, 630);
                        ctx.fillText(d2, canvas.width / 2, 670);
                        ctx.fillText(d3, canvas.width / 2, 710);

                        // Star bursts Seal / Stamp
                        const sx = canvas.width / 2;
                        const sy = 875;
                        ctx.save();
                        ctx.translate(sx, sy);
                        ctx.fillStyle = "#fbbf24";
                        ctx.strokeStyle = "#b45309";
                        ctx.lineWidth = 3;
                        
                        const rays = 36;
                        ctx.beginPath();
                        for (let k = 0; k < rays; k++) {
                          const ang = (k * Math.PI * 2) / rays;
                          const radius = k % 2 === 0 ? 65 : 52;
                          ctx.lineTo(Math.cos(ang) * radius, Math.sin(ang) * radius);
                        }
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();

                        ctx.beginPath();
                        ctx.arc(0, 0, 48, 0, Math.PI * 2);
                        ctx.strokeStyle = "#78350f";
                        ctx.lineWidth = 1.5;
                        ctx.stroke();

                        ctx.fillStyle = "#78350f";
                        ctx.font = "900 11px sans-serif";
                        ctx.fillText("MÉTODO", 0, -16);
                        ctx.font = "bold 15px sans-serif";
                        ctx.fillText("FOCO", 0, 0);
                        ctx.font = "900 11px sans-serif";
                        ctx.fillText("100% REAL", 0, 16);
                        ctx.restore();

                        // Signatures
                        ctx.strokeStyle = "#94a3b8";
                        ctx.lineWidth = 1.5;
                        // Sign Left line
                        ctx.beginPath();
                        ctx.moveTo(150, 930);
                        ctx.lineTo(450, 930);
                        ctx.stroke();
                        ctx.fillStyle = "#0f172a";
                        ctx.font = "bold 18px Arial, sans-serif";
                        ctx.fillText("PEDRO MARTINS", 300, 955);
                        ctx.fillStyle = "#64748b";
                        ctx.font = "14px Arial, sans-serif";
                        ctx.fillText("Engenheiro Analógico Chefe", 300, 978);

                        // Sign Right line
                        ctx.beginPath();
                        ctx.moveTo(canvas.width - 450, 930);
                        ctx.lineTo(canvas.width - 150, 930);
                        ctx.stroke();
                        ctx.fillStyle = "#0f172a";
                        ctx.font = "bold 18px Arial, sans-serif";
                        ctx.fillText((parentName || "RESPONSÁVEL").toUpperCase(), canvas.width - 300, 955);
                        ctx.fillStyle = "#64748b";
                        ctx.font = "14px Arial, sans-serif";
                        ctx.fillText("Guardião Certificador", canvas.width - 300, 978);

                        // Elegant script blue overlapping signatures
                        ctx.fillStyle = "#1d4ed8";
                        ctx.font = "italic 28px Georgia, serif";
                        ctx.fillText("Pedro Martins", 300, 895);
                        ctx.fillText(parentName || "Responsável", canvas.width - 300, 895);

                        // Trigger Device PNG Download
                        const dataURL = canvas.toDataURL("image/png");
                        const link = document.createElement("a");
                        link.download = `Certificado_${displayTitle.toLowerCase().replace(/\s+/g, "_")}_${(childName || "aluno").toLowerCase().replace(/\s+/g, "_")}.png`;
                        link.href = dataURL;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="w-full bg-amber-500 hover:bg-amber-450 text-slate-950 font-black text-xs px-5 py-4 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all active:scale-95"
                    >
                      <Download className="w-5 h-5" />
                      <span>Baixar Certificado em Alta Resolução (PNG)</span>
                    </button>

                    <button
                      type="button"
                      onClick={triggerPrint}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-slate-100 font-extrabold text-xs px-5 py-3 rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer shadow transition-all active:scale-95"
                    >
                      <Printer className="w-4 h-4 text-amber-400" />
                      <span>Imprimir pelo Navegador (PDF / Papel)</span>
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setShowCertificateModal(false)}
                      className="w-full bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 font-extrabold text-xs px-5 py-2.5 rounded-2xl cursor-pointer"
                    >
                      Voltar ao Painel
                    </button>
                  </div>

                  <div className="bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 text-[11px] leading-relaxed text-slate-600 flex gap-2">
                    <Info className="w-5 h-5 shrink-0 text-indigo-500" />
                    <span>
                      <strong>Como baixar no celular?</strong> Toque no botão dourado de Baixar. A imagem PNG será armazenada na sua galeria ou arquivos de Downloads. Muito simples e funciona sem falhas!
                    </span>
                  </div>
                </div>

                {/* COLUMN 2: PREMIUM DYNAMIC LIVE PREVIEW (Right) */}
                <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 border border-slate-200 rounded-3xl p-4 sm:p-6 relative">
                  <span className="absolute top-3 right-4 font-mono text-[9px] text-slate-400 uppercase tracking-wider font-bold">
                    Visualização do Aluno
                  </span>
                  
                  {/* The interactive sheet element representing the Certificate frame */}
                  <div 
                    id="printable-area"
                    className={`w-full max-w-xl aspect-[1.414/1] border-8 rounded-2xl p-5 sm:p-8 flex flex-col justify-between text-center relative overflow-hidden transition-all duration-300 shadow bg-white ${
                      certTheme === "emerald"
                        ? "border-emerald-600 bg-emerald-50/5"
                        : certTheme === "purple"
                        ? "border-purple-600 bg-purple-50/5"
                        : "border-amber-500 bg-amber-50/5"
                    }`}
                  >
                    {/* Tiny draft squares background pattern */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.015)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.015)_1px,transparent_1px)] bg-[size:8px_8px] pointer-events-none" />
                    
                    {/* Gold leaf foil crest watermark inside */}
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center opacity-5 pointer-events-none select-none">
                      <Award className="w-36 h-36" />
                    </div>

                    <div className="space-y-1 relative z-10">
                      {/* Serif Flourish line */}
                      <span className={`font-serif text-xs italic font-extrabold block selection:bg-transparent ${
                        certTheme === "emerald" ? "text-emerald-750" : certTheme === "purple" ? "text-purple-750" : "text-amber-600"
                      }`}>
                        ❦ Certificado de Honra ao Mérito ❦
                      </span>

                      <h3 className="text-base sm:text-xl font-black text-slate-900 leading-none uppercase tracking-tight">
                        {selectedCertLevel === "m3" ? "Arquiteto do Foco Supremo" : selectedCertLevel === "m2" ? "Mestre Engenheiro Caseiro" : "Jovem Aprendiz do Foco Analógico"}
                      </h3>

                      <p className="text-[8px] font-mono font-bold text-slate-400 tracking-wider uppercase select-none">
                        Outorgado com orgulho e excelência a:
                      </p>
                    </div>

                    <div className="py-2 relative z-10">
                      {/* Child name field overlay within visual box */}
                      <p className="text-lg sm:text-2xl font-bold font-serif text-slate-950 border-b border-dashed border-slate-350 pb-1.5 inline-block px-6">
                        {childName || "[Nome do Construtor]"}
                      </p>
                    </div>

                    <div className="space-y-3 relative z-10">
                      <p className="text-[9px] sm:text-[10px] text-slate-650 max-w-sm mx-auto leading-relaxed select-none font-medium">
                        {selectedCertLevel === "m1" && (
                          "Por ter demonstrado bravura e determinação ao concluir a Etapa de Introdução da Engenharia Rústica, cortando papelão, esticando elásticos e calibrando suas primeiras 5 alavancas mecânicas para deter o ciclo do toque digital."
                        )}
                        {selectedCertLevel === "m2" && (
                          "Por dominar a engenharia de brinquedos dinâmicos de nível intermediário, calibrando polias e realizando construções sinceras de forma concentrada, provando que o feedback tátil real cura de forma espontânea a privação digital."
                        )}
                        {selectedCertLevel === "m3" && (
                          "Pela coroação profissional na faculdade Maker de controle físico, completando com destreza inabalável todas as 15 lições mecânicas da trilha do laboratório e robótica analógica, alcançando a autonomia permanente da atenção."
                        )}
                      </p>

                      {/* Signatures & Stamps block */}
                      <div className="grid grid-cols-3 items-center gap-2 pt-2 text-[8px] font-mono">
                        
                        {/* Signature 1 */}
                        <div className="text-left border-t border-slate-200 pt-1 text-slate-500">
                          <p className="font-bold text-blue-600 text-[10px] italic font-serif leading-none pb-0.5">Pedro Martins</p>
                          <p className="font-extrabold text-slate-900 leading-tight">PEDRO MARTINS</p>
                          <p className="scale-85 origin-left">Engenheiro Chefe</p>
                        </div>

                        {/* Stamp Icon wrapper */}
                        <div className="flex justify-center">
                          <div className={`w-11 h-11 rounded-full flex flex-col items-center justify-center font-bold text-[7px] uppercase select-none border shadow-inner ${
                            certTheme === "emerald"
                              ? "bg-emerald-500/10 border-emerald-500 text-emerald-800"
                              : certTheme === "purple"
                              ? "bg-purple-500/10 border-purple-500 text-purple-800"
                              : "bg-amber-50 border-amber-500 text-amber-950"
                          }`}>
                            <span className="scale-75 text-[6px] font-extrabold leading-none">MÉTODO</span>
                            <span className="text-[8px] font-black scale-100 leading-none">FOCO</span>
                            <span className="scale-75 text-[6px] font-extrabold leading-none">100% REAL</span>
                          </div>
                        </div>

                        {/* Signature 2 */}
                        <div className="text-right border-t border-slate-200 pt-1 text-slate-500">
                          <p className="font-bold text-blue-600 text-[10px] italic font-serif leading-none pb-0.5">{parentName || "Responsável"}</p>
                          <p className="font-extrabold text-slate-900 leading-tight uppercase truncate">{parentName || "Guardião"}</p>
                          <p className="scale-85 origin-right">Guardião Certificador</p>
                        </div>

                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* Injected Raw Print Styles block */}
              <style dangerouslySetInnerHTML={{__html: `
                @media print {
                  body * {
                    visibility: hidden !important;
                    background: none !important;
                  }
                  #certificate-modal, #printable-area, #printable-area * {
                    visibility: visible !important;
                  }
                  #certificate-modal {
                    position: fixed !important;
                    inset: 0 !important;
                    background: white !important;
                    padding: 0 !important;
                    margin: 0 !important;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    z-index: 99999 !important;
                  }
                  #printable-area {
                    border: 12px double #b45309 !important;
                    width: 100% !important;
                    max-width: 100% !important;
                    box-shadow: none !important;
                    margin: auto !important;
                    padding: 40px !important;
                    background-color: #fffdf9 !important;
                  }
                }
              `}} />

            </div>
          </div>
        )}

        {/* WATERMARK BRANDING FOOTER */}
        <footer className="mt-16 border-t border-slate-200 pt-8 pb-12 text-center space-y-4">
          <p className="text-xs text-slate-400 font-mono">
            <strong>Laboratório do Foco</strong> — Criado de pai para filho de forma artesanal. copyright e propriedade educativa.
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-[10px] font-mono text-slate-400">
            <span>🔧 Menos Telas</span>
            <span>•</span>
            <span>👶 Mais Foco Real</span>
            <span>•</span>
            <span>⚙️ Engenharia Orgânica</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
