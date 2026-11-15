import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { supabase } from '@/lib/supabase';

/** Resultado de una acción de acceso: `error` ya viene en español para mostrarlo tal cual. */
type Resultado = { error?: string };

type Sesion = {
  sesion: Session | null;
  /** true mientras se lee la sesión guardada al abrir la app. */
  cargando: boolean;
  /** true entre verificar el código de recuperación y guardar la nueva contraseña. */
  recuperando: boolean;
  iniciarSesion: (correo: string, contrasena: string) => Promise<Resultado>;
  /** `confirmar` indica que el proyecto exige confirmar el correo antes de entrar. */
  registrar: (nombre: string, correo: string, contrasena: string) => Promise<Resultado & { confirmar?: boolean }>;
  cerrarSesion: () => Promise<void>;
  enviarCodigo: (correo: string) => Promise<Resultado>;
  verificarCodigo: (correo: string, codigo: string) => Promise<Resultado>;
  cambiarContrasena: (contrasena: string) => Promise<Resultado>;
};

const Contexto = createContext<Sesion | null>(null);

function traducir(mensaje: string) {
  const m = mensaje.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.';
  if (m.includes('email not confirmed')) return 'Confirma tu correo antes de iniciar sesión.';
  if (m.includes('already registered')) return 'Ya existe una cuenta con ese correo.';
  if (m.includes('password should be at least')) return 'La contraseña es demasiado corta.';
  if (m.includes('different from the old password')) return 'La nueva contraseña debe ser diferente a la anterior.';
  if (m.includes('token') && (m.includes('expired') || m.includes('invalid'))) return 'El código es incorrecto o ya venció.';
  if (m.includes('rate limit') || m.includes('security purposes')) return 'Demasiados intentos. Espera un momento e inténtalo de nuevo.';
  if (m.includes('network') || m.includes('fetch')) return 'No hay conexión. Revisa tu internet.';
  return 'Algo salió mal. Inténtalo de nuevo.';
}

const aResultado = (error: { message: string } | null): Resultado =>
  error ? { error: traducir(error.message) } : {};

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [cargando, setCargando] = useState(true);
  const [recuperando, setRecuperando] = useState(false);
  // Evita que un evento de sesión tardío pise el estado de recuperación.
  const recuperandoRef = useRef(false);
  const fijarRecuperando = (v: boolean) => {
    recuperandoRef.current = v;
    setRecuperando(v);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setCargando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_evento, nueva) => setSesion(nueva));
    return () => data.subscription.unsubscribe();
  }, []);

  const valor = useMemo<Sesion>(
    () => ({
      sesion,
      cargando,
      recuperando,
      iniciarSesion: async (correo, contrasena) =>
        aResultado((await supabase.auth.signInWithPassword({ email: correo.trim(), password: contrasena })).error),
      registrar: async (nombre, correo, contrasena) => {
        const { data, error } = await supabase.auth.signUp({
          email: correo.trim(),
          password: contrasena,
          options: { data: { nombre: nombre.trim() } },
        });
        if (error) return aResultado(error);
        return { confirmar: !data.session };
      },
      cerrarSesion: async () => {
        await supabase.auth.signOut();
      },
      enviarCodigo: async (correo) =>
        aResultado((await supabase.auth.resetPasswordForEmail(correo.trim())).error),
      verificarCodigo: async (correo, codigo) => {
        fijarRecuperando(true);
        const { error } = await supabase.auth.verifyOtp({ email: correo.trim(), token: codigo, type: 'recovery' });
        if (error) fijarRecuperando(false);
        return aResultado(error);
      },
      cambiarContrasena: async (contrasena) => {
        const { error } = await supabase.auth.updateUser({ password: contrasena });
        if (error) return aResultado(error);
        // Tras cambiarla se cierra la sesión temporal: el usuario inicia sesión con la nueva.
        await supabase.auth.signOut();
        fijarRecuperando(false);
        return {};
      },
    }),
    [sesion, cargando, recuperando],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSesion() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useSesion debe usarse dentro de <ProveedorSesion>');
  return ctx;
}
