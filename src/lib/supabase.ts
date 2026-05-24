import { createClient, SupabaseClient } from "@supabase/supabase-js";

let supabaseInstance: SupabaseClient | null = null;

export const getSupabaseConfig = () => {
  // Use VITE_ prefix for client-safe environment variables with static lookup
  const url = (import.meta as any).env?.VITE_SUPABASE_URL || "";
  const anonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || "";
  return { url, anonKey, isValid: url.length > 0 && anonKey.length > 0 };
};

export const getSupabaseClient = (): SupabaseClient | null => {
  if (supabaseInstance) return supabaseInstance;

  const { url, anonKey, isValid } = getSupabaseConfig();
  if (!isValid) {
    return null;
  }

  try {
    supabaseInstance = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true
      }
    });
    return supabaseInstance;
  } catch (error) {
    console.error("Erro ao inicializar o cliente do Supabase:", error);
    return null;
  }
};

// Interface corresponding to App state to be synchronized
export interface UserProgressData {
  child_name: string;
  parent_name: string;
  completed_lessons: string[];
  focus_score: number;
  streak_days: number;
}

export interface SupabaseSubmission {
  id: string;
  lesson_num: number;
  lesson_title: string;
  score: number;
  photo_url: string;
  timestamp: string;
  feedback: string;
  user_id?: string; // Optional user key correlation
}

/**
 * Envia o progresso do usuário para a tabela 'user_progress' do Supabase
 */
export async function syncProgressToSupabase(userId: string, data: UserProgressData): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  try {
    const { error } = await supabase
      .from("user_progress")
      .upsert({
        id: userId,
        child_name: data.child_name,
        parent_name: data.parent_name,
        completed_lessons: data.completed_lessons,
        focus_score: data.focus_score,
        streak_days: data.streak_days,
        updated_at: new Date().toISOString()
      });

    if (error) {
      console.error("Erro do Supabase ao salvar progresso:", error);
      throw error;
    }
    return true;
  } catch (err) {
    console.error("Erro na sincronização de progresso:", err);
    return false;
  }
}

/**
 * Busca o progresso do usuário do Supabase
 */
export async function fetchProgressFromSupabase(userId: string): Promise<UserProgressData | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("user_progress")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // Registro não encontrado (comum para novos usuários)
        return null;
      }
      console.error("Erro do Supabase ao buscar progresso:", error);
      throw error;
    }

    return {
      child_name: data.child_name || "",
      parent_name: data.parent_name || "",
      completed_lessons: Array.isArray(data.completed_lessons) ? data.completed_lessons : [],
      focus_score: typeof data.focus_score === "number" ? data.focus_score : 150,
      streak_days: typeof data.streak_days === "number" ? data.streak_days : 4
    };
  } catch (err) {
    console.error("Erro na busca de progresso do Supabase:", err);
    return null;
  }
}

/**
 * Envia um novo envio de foto de lição (Submission) para o Supabase
 */
export async function saveSubmissionToSupabase(sub: SupabaseSubmission, userId: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  try {
    const { error } = await supabase
      .from("submissions")
      .upsert({
        id: sub.id,
        user_id: userId, // associate submission to specific user
        lesson_num: sub.lesson_num,
        lesson_title: sub.lesson_title,
        score: sub.score,
        photo_url: sub.photo_url,
        timestamp: sub.timestamp,
        feedback: sub.feedback,
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error("Erro do Supabase ao salvar submission:", error);
      throw error;
    }
    return true;
  } catch (err) {
    console.error("Erro ao salvar submission no Supabase:", err);
    return false;
  }
}

/**
 * Busca todas as submissions gravadas no Supabase para um usuário específico
 */
export async function fetchSubmissionsFromSupabase(userId: string): Promise<SupabaseSubmission[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("submissions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      // Fallback: see if table has "user_id" column. If error is PGRST204 or Column not found, 
      // we query without filter so existing databases don't break immediately
      const { data: dataFallback, error: errorFallback } = await supabase
        .from("submissions")
        .select("*")
        .order("created_at", { ascending: false });
        
      if (errorFallback) {
        console.error("Erro do Supabase na busca backup de submissions:", errorFallback);
        throw errorFallback;
      }
      return dataFallback.map((item) => ({
        id: item.id,
        lesson_num: item.lesson_num,
        lesson_title: item.lesson_title,
        score: item.score,
        photo_url: item.photo_url,
        timestamp: item.timestamp,
        feedback: item.feedback,
        user_id: item.user_id
      }));
    }

    return data.map((item) => ({
      id: item.id,
      lesson_num: item.lesson_num,
      lesson_title: item.lesson_title,
      score: item.score,
      photo_url: item.photo_url,
      timestamp: item.timestamp,
      feedback: item.feedback,
      user_id: item.user_id
    }));
  } catch (err) {
    console.error("Erro ao buscar submissions no Supabase:", err);
    return null;
  }
}
