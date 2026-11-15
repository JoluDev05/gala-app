import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { TextInput, View } from 'react-native';

import { useSesion } from '@/auth/sesion';
import { Boton } from '@/components/Boton';
import { BotonAtras } from '@/components/BotonAtras';
import { Pantalla } from '@/components/Pantalla';
import { Texto } from '@/components/Texto';
import { TextoConEnlace } from '@/components/TextoConEnlace';
import { TituloAcceso } from '@/components/TituloAcceso';

// Supabase envía códigos de 6 dígitos por defecto.
const DIGITOS = 6;

/** 05 Código de verificación */
export default function Codigo() {
  const router = useRouter();
  const { correo } = useLocalSearchParams<{ correo?: string }>();
  const [codigo, setCodigo] = useState<string[]>(Array(DIGITOS).fill(''));
  const [enfocado, setEnfocado] = useState(0);
  const { verificarCodigo, enviarCodigo } = useSesion();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const entradas = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);

  const escribir = (i: number, texto: string) => {
    const digito = texto.replace(/\D/g, '').slice(-1);
    setCodigo((c) => c.map((v, j) => (j === i ? digito : v)));
    if (digito && i < DIGITOS - 1) entradas.current[i + 1]?.focus();
  };

  const borrar = (i: number, tecla: string) => {
    if (tecla === 'Backspace' && !codigo[i] && i > 0) entradas.current[i - 1]?.focus();
  };

  const verificar = async () => {
    const texto = codigo.join('');
    if (texto.length < DIGITOS) return setError(`Escribe los ${DIGITOS} dígitos del código.`);
    setError('');
    setEnviando(true);
    const r = await verificarCodigo(correo ?? '', texto);
    setEnviando(false);
    if (r.error) return setError(r.error);
    router.push('/nueva-contrasena');
  };

  const reenviar = async () => {
    const r = await enviarCodigo(correo ?? '');
    setError(r.error ?? 'Te enviamos un código nuevo.');
  };

  return (
    <Pantalla className="gap-6 px-6">
      <BotonAtras />
      <TituloAcceso
        titulo="Revisa tu correo"
        descripcion={`Enviamos un código de ${DIGITOS} dígitos a ${correo || 'tu correo'}.`}
      />
      <View className="flex-row gap-3">
        {codigo.map((digito, i) => (
          <TextInput
            key={i}
            ref={(ref) => {
              entradas.current[i] = ref;
            }}
            accessibilityLabel={`Dígito ${i + 1} de ${DIGITOS}`}
            value={digito}
            onChangeText={(t) => escribir(i, t)}
            onKeyPress={(e) => borrar(i, e.nativeEvent.key)}
            onFocus={() => setEnfocado(i)}
            keyboardType="number-pad"
            maxLength={1}
            autoFocus={i === 0}
            className={`h-16 min-w-0 flex-1 rounded-md bg-superficie text-center font-serif-bold text-[22px] text-tinta ${
              enfocado === i ? 'border-[1.5px] border-borde' : 'border-[1.25px] border-borde-suave'
            }`}
          />
        ))}
      </View>
      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton texto={enviando ? 'Verificando…' : 'Verificar'} disabled={enviando} onPress={verificar} />
      <TextoConEnlace texto="¿No te llegó?" enlace="Reenviar código" onPress={reenviar} />
    </Pantalla>
  );
}
