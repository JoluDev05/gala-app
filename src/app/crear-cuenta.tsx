import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { useSesion } from '@/auth/sesion';

import { Boton } from '@/components/Boton';
import { BotonAtras } from '@/components/BotonAtras';
import { BotonesSociales } from '@/components/BotonesSociales';
import { Campo } from '@/components/Campo';
import { Pantalla } from '@/components/Pantalla';
import { Texto } from '@/components/Texto';
import { TextoConEnlace } from '@/components/TextoConEnlace';
import { TituloAcceso } from '@/components/TituloAcceso';

/** 03 Crear cuenta */
export default function CrearCuenta() {
  const router = useRouter();
  const [datos, setDatos] = useState({ nombre: '', correo: '', contrasena: '', confirmacion: '' });
  const cambiar = (campo: keyof typeof datos) => (valor: string) =>
    setDatos((d) => ({ ...d, [campo]: valor }));

  const { registrar: crearCuenta } = useSesion();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const registrar = async () => {
    const { nombre, correo, contrasena, confirmacion } = datos;
    if (!nombre.trim() || !correo.trim()) return setError('Escribe tu nombre y tu correo.');
    if (contrasena.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.');
    if (contrasena !== confirmacion) return setError('Las contraseñas no coinciden.');
    setError('');
    setEnviando(true);
    const r = await crearCuenta(nombre, correo, contrasena);
    setEnviando(false);
    if (r.error) return setError(r.error);
    if (r.confirmar) {
      Alert.alert('Revisa tu correo', 'Te enviamos un enlace para confirmar tu cuenta.', [
        { text: 'Ir a iniciar sesión', onPress: () => router.replace('/iniciar-sesion') },
      ]);
    }
    // Sin confirmación de correo ya hay sesión y el layout raíz entra a la app.
  };

  // TODO: registro con Google/Apple/Facebook (requiere configurar los proveedores en Supabase).
  const proximamente = () => Alert.alert('Próximamente', 'Por ahora regístrate con tu correo.');

  return (
    <Pantalla className="gap-4 px-6">
      <BotonAtras />
      <TituloAcceso
        titulo="Crea tu cuenta"
        descripcion="Registra a tus perros y lleva su cuidado al día."
      />
      <View className="gap-3">
        <Campo
          etiqueta="Nombre"
          icono="usuario"
          placeholder="Tu nombre"
          autoComplete="name"
          value={datos.nombre}
          onChangeText={cambiar('nombre')}
        />
        <Campo
          etiqueta="Correo electrónico"
          icono="correo"
          placeholder="tu@correo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={datos.correo}
          onChangeText={cambiar('correo')}
        />
        <Campo
          etiqueta="Contraseña"
          icono="candado"
          placeholder="Mínimo 8 caracteres"
          secreto
          autoComplete="new-password"
          value={datos.contrasena}
          onChangeText={cambiar('contrasena')}
        />
        <Campo
          etiqueta="Confirmar contraseña"
          icono="candado"
          placeholder="Repite tu contraseña"
          secreto
          autoComplete="new-password"
          value={datos.confirmacion}
          onChangeText={cambiar('confirmacion')}
        />
      </View>
      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton texto={enviando ? 'Creando…' : 'Crear cuenta'} disabled={enviando} onPress={registrar} />
      <BotonesSociales texto="o regístrate con" onPress={proximamente} />
      <View className="flex-1" />
      <TextoConEnlace
        texto="¿Ya tienes cuenta?"
        enlace="Inicia sesión"
        onPress={() => router.replace('/iniciar-sesion')}
      />
    </Pantalla>
  );
}
