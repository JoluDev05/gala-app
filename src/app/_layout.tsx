import '../global.css';

import { InriaSerif_400Regular, InriaSerif_700Bold, useFonts } from '@expo-google-fonts/inria-serif';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ProveedorSesion, useSesion } from '@/auth/sesion';
import { ProveedorMascotas } from '@/mascotas/proveedor';
import { Recordatorios } from '@/recordatorios/Recordatorios';
import { ProveedorConsultas } from '@/consultas/proveedor';
import { ProveedorCuidados } from '@/cuidados/proveedor';
import { ProveedorVacunas } from '@/vacunas/proveedor';
import { PALETA_INICIAL, paletas } from '@/theme/paletas';
import { ProveedorTema } from '@/theme/tema';

SplashScreen.preventAutoHideAsync();

function Rutas() {
  const { sesion, cargando, recuperando } = useSesion();
  const dentro = !!sesion && !recuperando;

  useEffect(() => {
    if (!cargando) SplashScreen.hideAsync();
  }, [cargando]);

  if (cargando) return null;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: paletas[PALETA_INICIAL].fondo },
      }}>
      <Stack.Protected guard={dentro}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="mascotas/nueva" />
        <Stack.Screen name="vacunas/nueva" />
        <Stack.Screen name="cuidados/nuevo" />
        <Stack.Screen name="consultas/[id]" />
        <Stack.Screen name="consultas/nueva" />
        <Stack.Screen name="medicamentos/nuevo" />
        <Stack.Screen name="tips/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={!dentro}>
        <Stack.Screen name="index" />
        <Stack.Screen name="iniciar-sesion" />
        <Stack.Screen name="crear-cuenta" />
        <Stack.Screen name="recuperar-contrasena" />
        <Stack.Screen name="codigo" />
        <Stack.Screen name="nueva-contrasena" />
        <Stack.Screen name="contrasena-actualizada" />
      </Stack.Protected>
    </Stack>
  );
}

export default function LayoutRaiz() {
  const [fuentesListas, errorFuentes] = useFonts({ InriaSerif_400Regular, InriaSerif_700Bold });

  if (!fuentesListas && !errorFuentes) return null;

  return (
    <ProveedorTema>
      <ProveedorSesion>
        <ProveedorMascotas>
          <ProveedorVacunas>
            <ProveedorCuidados>
              <ProveedorConsultas>
                <StatusBar style="dark" />
                <Recordatorios />
                <Rutas />
              </ProveedorConsultas>
            </ProveedorCuidados>
          </ProveedorVacunas>
        </ProveedorMascotas>
      </ProveedorSesion>
    </ProveedorTema>
  );
}
