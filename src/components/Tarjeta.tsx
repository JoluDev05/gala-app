import { View, type ViewProps } from 'react-native';

/** Contenedor base de tarjeta: superficie, borde y radio grande. */
export function Tarjeta({ className = '', ...resto }: ViewProps & { className?: string }) {
  return (
    <View className={`rounded-lg border border-borde bg-superficie p-4 ${className}`} {...resto} />
  );
}

export function Divisor() {
  return <View className="h-px bg-borde-suave" />;
}
