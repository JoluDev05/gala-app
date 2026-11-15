import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { useSesion } from '@/auth/sesion';

import { Boton } from '@/components/Boton';
import { BotonAtras } from '@/components/BotonAtras';
import { BotonesSociales } from '@/components/BotonesSociales';
import { Campo } from '@/components/Campo';
import { Pantalla } from '@/components/Pantalla';
import { Texto } from '@/components/Texto';
import { TextoConEnlace } from '@/components/TextoConEnlace';
import { TituloAcceso } from '@/components/TituloAcceso';

/** 02 Iniciar sesión */
export default function IniciarSesion() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');

  const { iniciarSesion } = useSesion();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Al iniciar sesión, el layout raíz lleva a las pestañas por sí solo.
  const entrar = async () => {
    if (!correo.trim() || !contrasena) return setError('Escribe tu correo y tu contraseña.');
    setError('');
    setEnviando(true);
    const r = await iniciarSesion(correo, contrasena);
    setEnviando(false);
    if (r.error) setError(r.error);
  };

  // TODO: acceso con Google/Apple/Facebook (requiere configurar los proveedores en Supabase).
  const proximamente = () => Alert.alert('Próximamente', 'Por ahora entra con tu correo.');

  return (
    <Pantalla className="gap-6 px-6">
      <BotonAtras />
      <TituloAcceso
        titulo="Bienvenido de vuelta"
        descripcion="Inicia sesión para seguir cuidando a tu mascota."
      />
      <View className="gap-4">
        <Campo
          etiqueta="Correo electrónico"
          icono="correo"
          placeholder="tu@correo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={correo}
          onChangeText={setCorreo}
        />
        <Campo
          etiqueta="Contraseña"
          icono="candado"
          placeholder="Tu contraseña"
          secreto
          autoComplete="current-password"
          value={contrasena}
          onChangeText={setContrasena}
        />
        <Pressable
          accessibilityRole="link"
          hitSlop={8}
          className="self-end"
          onPress={() => router.push('/recuperar-contrasena')}>
          <Texto variante="etiqueta" color="enlace">
            ¿Olvidaste tu contraseña?
          </Texto>
        </Pressable>
      </View>
      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton texto={enviando ? 'Entrando…' : 'Iniciar sesión'} disabled={enviando} onPress={entrar} />
      <BotonesSociales texto="o continúa con" onPress={proximamente} />
      <View className="flex-1" />
      <TextoConEnlace
        texto="¿No tienes cuenta?"
        enlace="Regístrate"
        onPress={() => router.replace('/crear-cuenta')}
      />
    </Pantalla>
  );
}
