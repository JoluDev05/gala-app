import { Tabs } from 'expo-router/js-tabs';

import { BarraNavegacion } from '@/components/BarraNavegacion';

export default function LayoutPestanas() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <BarraNavegacion {...props} />}>
      <Tabs.Screen name="inicio" />
      <Tabs.Screen name="cuidados" />
      <Tabs.Screen name="vacunas" />
      <Tabs.Screen name="tips" />
      <Tabs.Screen name="mascota" />
    </Tabs>
  );
}
