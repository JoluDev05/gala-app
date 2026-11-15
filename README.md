# Gala

App para el cuidado de tu perro: mascotas, cartilla de vacunación, registro de cuidados, historial médico y tips. Hecha con Expo (SDK 58), TypeScript, expo-router y NativeWind (Tailwind), a partir del diseño "Gala v2" en Figma.

## Cómo correrla

```bash
npm install
npx expo start
```

Escanea el QR con Expo Go, o presiona `a` (Android), `i` (iOS) o `w` (web).

Otros comandos:

```bash
npm run typecheck   # revisar tipos
npx expo start -c   # arrancar limpiando la caché (útil tras cambiar tailwind.config.js)
```

## Estructura

```
src/
  app/                  Pantallas (expo-router: cada archivo es una ruta)
    index.tsx           01 Bienvenida
    iniciar-sesion.tsx  02 … contrasena-actualizada.tsx 07 (acceso)
    (tabs)/             Pestañas: inicio, cuidados, vacunas, tips, mascota
      mascota/          Mis mascotas, perfil ([id]) e historial médico
    mascotas/nueva.tsx  Formularios y detalles que cubren las pestañas:
    vacunas/nueva.tsx   nueva mascota, vacuna, cuidado, consulta,
    cuidados/nuevo.tsx  detalle de consulta y detalle de tip
    consultas/  tips/
  components/           Los mismos componentes que en Figma (Boton, Campo, TarjetaRegistro…)
  data/                 Datos de ejemplo (mascotas, vacunas, cuidados, consultas, tips)
  theme/                Paletas de color y proveedor del tema
tailwind.config.js      Tokens de diseño: colores, radios y tipografía
```

## Tema y paletas

Los colores son las variables de Figma. En las clases se usan por nombre:
`bg-fondo`, `bg-superficie`, `bg-marca`, `text-tinta`, `text-enlace`, `border-borde`…

Hay dos paletas, igual que los modos de Figma: **terracota** y **original**.

- Para cambiar la paleta por defecto, edita `PALETA_INICIAL` en `src/theme/paletas.ts`.
- Para cambiarla mientras la app corre: `const { cambiarPaleta } = useTema()`.
- Los íconos no aceptan clases; reciben el nombre del color: `<Icono nombre="vacuna" color="enlace" />`.

La tipografía es Inria Serif. Usa siempre `<Texto variante="…">` en lugar de `<Text>` para respetar los estilos de texto del diseño.

## Qué falta conectar

La app navega y los formularios funcionan, pero todavía no guarda nada: los datos vienen de `src/data/`.
Busca `TODO` en `src/app/` para ver dónde conectar autenticación, guardado, selector de fotos y archivos.
