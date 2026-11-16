# Gala

App móvil en español para el cuidado de perros: mascotas, cartilla de vacunación, registro de cuidados (paseos, comida, tiempo juntos), historial médico (consultas, medicamentos, exámenes, archivos) y tips. Los datos viven en Supabase; cada usuario solo ve los suyos.

Las reglas de Expo están en [AGENTS.md](AGENTS.md) y aplican siempre (leer la doc versionada del SDK antes de tocar APIs de Expo; instalar con `npx expo install`).

## Documentación

| Documento | Para qué |
|---|---|
| [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) | Qué existe hoy: carpetas, flujo de datos, pantallas, modelo de datos, deuda técnica |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Mejoras pendientes con plan, prioridad y criterios de terminado |
| [docs/DECISIONES.md](docs/DECISIONES.md) | Por qué se hizo cada cosa y qué se descartó |

**Mantenimiento (obligatorio):** al implementar una mejora, actualiza en el mismo cambio `ROADMAP.md` (estado), `ARQUITECTURA.md` (si cambió estructura, rutas, datos o integraciones) y `DECISIONES.md` (si se tomó una decisión relevante).

## Stack

| Pieza | Versión |
|---|---|
| Expo SDK | 58 (`expo ~58.0.25`), React Native 0.88.1, React 19.3 |
| TypeScript | ~6.0 (`strict`), alias `@/*` → `src/*` |
| Navegación | expo-router ~58 (rutas en `src/app`, `typedRoutes` activo) |
| Estilos | NativeWind 4.2 + Tailwind 3.4 |
| Backend | Supabase (`@supabase/supabase-js` 2.x): Postgres + Auth + Storage |
| Otros | lucide-react-native (íconos), expo-notifications, expo-image-picker, expo-document-picker, AsyncStorage |
| Experimentos | React Compiler activo (`app.json`) |

Gestor de paquetes: **npm** (`package-lock.json`). Repositorio git local, rama `main`, sin remoto. No hay tests.

## Comandos

```bash
npm install                 # instalar
npx expo start              # servidor de desarrollo (Expo Go: escanear QR)
npx expo start -c           # igual, limpiando caché (tras cambiar app.json o tailwind.config.js)
npx expo start --tunnel     # si el teléfono no alcanza la red local
npx tsc --noEmit            # tipos
npx eslint src              # lint (`npx expo lint` falla con ESLint 9: usar este)
npx expo-doctor             # diagnóstico de dependencias y configuración
npx expo export -p web      # comprobar que el bundle compila
npx expo install <paquete>  # agregar dependencias (nunca npm install <paquete>)
```

Antes de dar una tarea por terminada: `npx tsc --noEmit` y `npx eslint src` sin errores.

## Variables de entorno

`.env.local` (ignorado por git; plantilla en [.env.example](.env.example)), leído en [src/lib/supabase.ts](src/lib/supabase.ts):

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_KEY` (llave publicable `sb_publishable_…`; nunca la `service_role`)

Proyecto Supabase: "Gala", ref `ghutqhbwloshufiavyhz`, región us-east-1.

## Convenciones

**Idioma.** Todo en español: nombres de archivos, componentes, variables, funciones, tablas, columnas y textos de la interfaz. Sin acentos ni `ñ` en identificadores y nombres de archivo (`contrasena`, `LayoutPestanas`).

**Carpetas.**
- `src/app/` solo rutas (cada archivo es una pantalla). Nada de componentes, hooks ni utilidades ahí.
- `src/components/` componentes de interfaz, uno por archivo, `PascalCase`, export con nombre. Reflejan los componentes de Figma.
- `src/<dominio>/proveedor.tsx` estado y acceso a Supabase de cada dominio (`mascotas`, `vacunas`, `cuidados`, `consultas`), más `src/auth/sesion.tsx`.
- `src/data/<dominio>.ts` tipos y funciones puras: tipo `Fila…` (como viene de la base), tipo de pantalla (ya formateado) y el conversor `a…()`.
- `src/lib/` utilidades sin React (`fechas`, `confirmar`, cliente `supabase`).

**Estado.** React Context por dominio, sin librería de estado. Las pantallas nunca llaman a Supabase directamente: usan `useSesion()`, `useMascotas()`, `useVacunas()`, `useCuidados()`, `useConsultas()`.

**Acciones de los proveedores.** Devuelven `Promise<{ error?: string }>` con el mensaje ya en español; no lanzan. Tras escribir, vuelven a leer de la base (no hay actualización optimista).

**Carga y errores de lectura.** Toda pantalla que lista datos usa `useCarga()` de [src/datos/carga.ts](src/datos/carga.ts): devuelve `<PantallaCarga>` mientras `carga.cargando` (o si hay error y no hay datos), muestra `<ErrorCarga>` si hay error con datos, y pasa `onRecargar={carga.recargar}` a `<Pantalla>`. Nunca mostrar un estado vacío sin comprobar antes `carga`.

**Formularios.** Un mismo archivo crea y edita: sin parámetro `id` crea, con `id` edita y muestra "Eliminar". Estado local con `useState`, error en un `<Texto color="peligro">` sobre el botón, botón deshabilitado mientras guarda. Borrar siempre pasa por `confirmar()` de [src/lib/confirmar.ts](src/lib/confirmar.ts).

**Estilos.** Clases de NativeWind con los tokens de [tailwind.config.js](tailwind.config.js): `bg-fondo`, `bg-superficie`, `bg-marca`, `bg-acento`, `text-tinta`, `text-enlace`, `border-borde`, `border-borde-suave`, `bg-verde|azul|amarillo|rosa`; radios `rounded-sm|md|lg` (8/16/24). No usar colores hex en clases.

**Fechas.** En la base, `date` como `"aaaa-mm-dd"`. En formularios, texto `dd / mm / aaaa`. Convertir y formatear siempre con [src/lib/fechas.ts](src/lib/fechas.ts); nunca `new Date("aaaa-mm-dd")` (desfasa un día por zona horaria).

## Reglas

Siempre:
- Usar `<Texto variante="…">` en lugar de `<Text>`, e `<Icono nombre="…" color="…">` en lugar de importar de lucide. Un ícono nuevo se agrega al mapa de [src/components/Icono.tsx](src/components/Icono.tsx).
- Usar `<Pantalla>` como raíz de cada pantalla (`conBarra` en las pestañas).
- Toda tabla nueva: columna `usuario_id` con `default auth.uid()`, RLS activo y política por `usuario_id`. Los archivos de Storage van en `<uid>/…`.
- Todo cambio de esquema: aplicarlo en Supabase **y** guardar el SQL en `supabase/migrations/NNNN_nombre.sql`.
- Registrar cada ruta nueva en el `Stack.Protected` que corresponda en [src/app/_layout.tsx](src/app/_layout.tsx) (con sesión o sin sesión).
- Subir archivos a Storage solo con `subirArchivo()` de [src/lib/almacenamiento.ts](src/lib/almacenamiento.ts). No usar `fetch(uri)` para leer archivos locales: en Android devuelve contenido vacío.
- Al borrar filas con archivos (consultas, mascotas), borrar también los objetos de Storage: la cascada de Postgres no los elimina.

Nunca:
- Crear o editar `ios/` ni `android/` (se generan; configurar en `app.json`).
- Tocar "Page 1" del archivo de Figma (diseño original del usuario).
- Volver a agregar datos de ejemplo en `src/data/` (solo `tips.ts` es contenido fijo).
- Programar notificaciones desde las pantallas: lo hace [src/recordatorios/Recordatorios.tsx](src/recordatorios/Recordatorios.tsx) al cambiar los datos. Las pantallas solo piden permiso con `pedirPermiso()`.
- Guardar "vencida" en `vacunas.estado`: se calcula por fecha en `aVacuna()`.

## Diseño

Figma: https://www.figma.com/design/zrRByO6DRmXsPgBHIp0zSv/Gala-app — páginas "Gala v2 · Componentes" y "Gala v2 · Pantallas" (20 pantallas, numeradas en los comentarios `/** NN Nombre */` de cada ruta). Paleta activa: Terracota. Tipografía: Inria Serif. Las diferencias conocidas entre código y Figma están en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md#diferencias-con-figma).
