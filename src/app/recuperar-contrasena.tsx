import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '@/auth/sesion';
import { Boton } from '@/components/Boton';
import { BotonAtras } from '@/components/BotonAtras';
import { Campo } from '@/components/Campo';
import { Pantalla } from '@/components/Pantalla';
import { Texto } from '@/components/Texto';
import { TextoConEnlace } from '@/components/TextoConEnlace';
import { TituloAcceso } from '@/components/TituloAcceso';

/** 04 Recuperar contraseña */
export default function RecuperarContrasena() {
  const router = useRouter();
  const [correo, setCorreo] = useState('');
  const { enviarCodigo } = useSesion();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    if (!correo.trim()) return setError('Escribe tu correo.');
    setError('');
    setEnviando(true);
    const r = await enviarCodigo(correo);
    setEnviando(false);
    if (r.error) return setError(r.error);
    router.push({ pathname: '/codigo', params: { correo: correo.trim() } });
  };

  return (
    <Pantalla className="gap-6 px-6">
      <BotonAtras />
      <TituloAcceso
        titulo="¿Olvidaste tu contraseña?"
        descripcion="No te preocupes. Escribe el correo con el que te registraste y te enviaremos un código."
      />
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
      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton texto={enviando ? 'Enviando…' : 'Enviar código'} disabled={enviando} onPress={enviar} />
      <View className="flex-1" />
      <TextoConEnlace
        texto="¿La recordaste?"
        enlace="Inicia sesión"
        onPress={() => router.replace('/iniciar-sesion')}
      />
    </Pantalla>
  );
}
