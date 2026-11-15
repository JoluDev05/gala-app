import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '@/auth/sesion';
import { Boton } from '@/components/Boton';
import { BotonAtras } from '@/components/BotonAtras';
import { Campo } from '@/components/Campo';
import { Icono } from '@/components/Icono';
import { Pantalla } from '@/components/Pantalla';
import { Texto } from '@/components/Texto';
import { TituloAcceso } from '@/components/TituloAcceso';

/** 06 Nueva contraseña */
export default function NuevaContrasena() {
  const router = useRouter();
  const [contrasena, setContrasena] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const cumple = contrasena.length >= 8 && /\d/.test(contrasena);
  const { cambiarContrasena } = useSesion();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const guardar = async () => {
    if (!cumple) return setError('La contraseña debe tener al menos 8 caracteres y un número.');
    if (contrasena !== confirmacion) return setError('Las contraseñas no coinciden.');
    setError('');
    setEnviando(true);
    const r = await cambiarContrasena(contrasena);
    setEnviando(false);
    if (r.error) return setError(r.error);
    router.replace('/contrasena-actualizada');
  };

  return (
    <Pantalla className="gap-6 px-6">
      <BotonAtras />
      <TituloAcceso
        titulo="Crea una nueva contraseña"
        descripcion="Debe ser diferente a la anterior."
      />
      <View className="gap-4">
        <Campo
          etiqueta="Nueva contraseña"
          icono="candado"
          placeholder="Mínimo 8 caracteres"
          secreto
          autoComplete="new-password"
          value={contrasena}
          onChangeText={setContrasena}
        />
        <Campo
          etiqueta="Confirmar contraseña"
          icono="candado"
          placeholder="Repite tu contraseña"
          secreto
          autoComplete="new-password"
          value={confirmacion}
          onChangeText={setConfirmacion}
        />
        <View className="flex-row items-center gap-2">
          <Icono nombre="check" tamano={16} color={cumple ? 'exito' : 'tinta-suave'} />
          <Texto variante="nota" color={cumple ? 'exito' : 'tinta-suave'}>
            Al menos 8 caracteres y un número
          </Texto>
        </View>
      </View>
      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton texto={enviando ? 'Guardando…' : 'Guardar contraseña'} disabled={enviando} onPress={guardar} />
    </Pantalla>
  );
}
