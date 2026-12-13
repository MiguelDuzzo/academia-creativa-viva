import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { PerfilNoDisponibleError } from "@/lib/auth-helpers";
import { enviarBienvenida } from "@/lib/alumno.functions";

export type Perfil = Pick<Tables<"profiles">, "id" | "full_name" | "email" | "role">;

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  perfil: Perfil | null;
  cargando: boolean;
  cargandoPerfil: boolean;
  errorPerfil: string | null;
  refrescarPerfil: () => Promise<Perfil>;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export async function obtenerPerfil(userId: string): Promise<Perfil> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw new PerfilNoDisponibleError(
      "La sesión se ha establecido, pero no hemos podido cargar tu perfil. Inténtalo de nuevo.",
    );
  }
  if (!data) {
    throw new PerfilNoDisponibleError(
      "Tu cuenta no tiene un perfil disponible. Contacta con la academia para revisarlo.",
    );
  }
  return data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);
  const [cargandoPerfil, setCargandoPerfil] = useState(false);
  const [errorPerfil, setErrorPerfil] = useState<string | null>(null);
  const eventoSesion = useRef(0);
  const solicitudPerfil = useRef(0);
  const usuarioSesion = useRef<string | null>(null);
  const queryClient = useQueryClient();

  const aplicarSesion = useCallback((siguienteSesion: Session | null) => {
    const siguienteId = siguienteSesion?.user.id ?? null;
    if (usuarioSesion.current !== siguienteId) {
      usuarioSesion.current = siguienteId;
      solicitudPerfil.current += 1;
      setPerfil(null);
      setErrorPerfil(null);
      setCargandoPerfil(Boolean(siguienteId));
    }
    setSession(siguienteSesion);
  }, []);

  useEffect(() => {
    let activo = true;
    // Un único listener para toda la aplicación. Las lecturas del perfil se
    // hacen fuera del callback para no bloquear el cliente de Supabase Auth.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, siguienteSesion) => {
      if (event === "INITIAL_SESSION" || !activo) return;
      eventoSesion.current += 1;
      aplicarSesion(siguienteSesion);
      setCargando(false);
    });

    const eventoInicial = eventoSesion.current;
    void supabase.auth.getSession()
      .then(async ({ data }) => {
        if (!data.session) {
          if (activo && eventoSesion.current === eventoInicial) aplicarSesion(null);
          return;
        }
        // Una sesión recuperada del almacenamiento se revalida antes de abrir
        // cualquier ruta protegida; el perfil y RLS siguen siendo la autoridad.
        const { data: usuario, error } = await supabase.auth.getUser();
        if (error || !usuario.user) {
          if (activo && eventoSesion.current === eventoInicial) aplicarSesion(null);
          return;
        }
        if (activo && eventoSesion.current === eventoInicial) {
          aplicarSesion({ ...data.session, user: usuario.user });
        }
      })
      .catch(() => {
        if (activo) aplicarSesion(null);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, [aplicarSesion]);

  const cargarPerfil = useCallback(async (userId: string) => {
    const solicitud = ++solicitudPerfil.current;
    setCargandoPerfil(true);
    setErrorPerfil(null);
    try {
      const siguientePerfil = await obtenerPerfil(userId);
      if (solicitud === solicitudPerfil.current) setPerfil(siguientePerfil);
      return siguientePerfil;
    } catch (error) {
      if (solicitud === solicitudPerfil.current) {
        setPerfil(null);
        setErrorPerfil(error instanceof Error ? error.message : "No hemos podido cargar tu perfil.");
      }
      throw error;
    } finally {
      if (solicitud === solicitudPerfil.current) setCargandoPerfil(false);
    }
  }, []);

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) {
      solicitudPerfil.current += 1;
      setPerfil(null);
      setErrorPerfil(null);
      setCargandoPerfil(false);
      return;
    }
    void cargarPerfil(userId).catch(() => undefined);
  }, [userId, cargarPerfil]);

  // Bienvenida: una petición por usuario y carga de página. El servidor decide si ya se
  // envió (welcome_sent_at), así que llega en el primer acceso tras registrarse aunque
  // la cuenta se confirme por email. Si falla, no afecta a la sesión.
  const tokenSesion = session?.access_token;
  const bienvenidaPedida = useRef<string | null>(null);
  useEffect(() => {
    if (!userId || !tokenSesion || bienvenidaPedida.current === userId) return;
    bienvenidaPedida.current = userId;
    void enviarBienvenida({ headers: { Authorization: `Bearer ${tokenSesion}` } }).catch(
      () => undefined,
    );
  }, [userId, tokenSesion]);

  const refrescarPerfil = useCallback(() => {
    if (!userId) {
      return Promise.reject(new PerfilNoDisponibleError("No hay una sesión activa para cargar el perfil."));
    }
    return cargarPerfil(userId);
  }, [userId, cargarPerfil]);

  const cerrarSesion = useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    // Solo cierra la sesión de este dispositivo; las demás sesiones de la cuenta siguen activas.
    const { error } = await supabase.auth.signOut({ scope: "local" });
    if (error) throw error;
    eventoSesion.current += 1;
    aplicarSesion(null);
  }, [queryClient, aplicarSesion]);

  return (
    <AuthContext.Provider value={{
      session,
      user: session?.user ?? null,
      perfil,
      cargando,
      cargandoPerfil,
      errorPerfil,
      refrescarPerfil,
      cerrarSesion,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  return context;
}
