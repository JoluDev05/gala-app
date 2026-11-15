import { Redirect } from 'expo-router';

import { useSesion } from '@/auth/sesion';

/**
 * Cualquier ruta sin pantalla (por ejemplo `gala:///` al abrir la app desde el enlace de
 * confirmación del correo, cuando ya hay sesión y la bienvenida no está disponible)
 * lleva al lugar que corresponde.
 */
export default function NoEncontrada() {
  const { sesion, recuperando } = useSesion();
  return <Redirect href={sesion && !recuperando ? '/inicio' : '/'} />;
}
