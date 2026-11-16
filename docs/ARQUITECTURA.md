# Arquitectura de Gala

Lo que existe hoy. Última revisión: 15 nov 2026. Los puntos sin verificar llevan "⚠️ Por confirmar".

## Estado de verificación

| Qué | Estado |
|---|---|
| `tsc`, `eslint`, `expo-doctor` (20/20), export web | Pasan |
| Arranque en Expo Go (Android), registro e inicio de sesión | Probado por el usuario el 14 nov 2026 |
| Fotos, archivos, notificaciones, borrados en cascada, varias mascotas | ⚠️ Por confirmar en dispositivo |
| iOS | ⚠️ Por confirmar (nunca se ha corrido) |
| Tests automatizados | No existen |

## Estructura de carpetas

```
gala-app/
├── app.json                  Configuración de Expo: nombre, ícono, splash, plugins, experimentos
├── tailwind.config.js        Tokens de diseño (colores por variable CSS, radios, fuentes)
├── babel.config.js / metro.config.js / nativewind-env.d.ts   Integración de NativeWind
├── eslint.config.js          ESLint 9 con eslint-config-expo
├── .env.local                URL y llave publicable de Supabase (no versionado)
├── .env.example              Plantilla de las variables, sin valores
├── AGENTS.md                 Reglas de Expo para agentes
├── CLAUDE.md                 Entrada para Claude: convenciones y reglas
├── docs/                     Esta documentación
├── assets/images/            Ícono, ícono adaptativo, splash, favicon, bienvenida.jpg, gala.jpg
├── supabase/migrations/      SQL del esquema (ya aplicado en el proyecto remoto)
└── src/
    ├── app/                  Rutas de expo-router (solo pantallas y layouts)
    ├── auth/                 Sesión: proveedor y acciones de autenticación
    ├── mascotas/ vacunas/ cuidados/ consultas/   Un proveedor de datos por dominio
    ├── datos/                useCarga(): estado de carga combinado de los cuatro dominios
    ├── recordatorios/        Cálculo y programación de notificaciones locales
    ├── data/                 Tipos, conversores fila → pantalla y contenido fijo de tips
    ├── components/           Componentes de interfaz (reflejan Figma)
    ├── lib/                  Utilidades sin React: supabase, fechas, confirmar
    ├── theme/                Paletas y proveedor del tema
    └── global.css            Directivas de Tailwind
```

## Flujo de la información

```
Pantalla (src/app)
   │  useMascotas() / useVacunas() / useCuidados() / useConsultas() / useSesion()
   ▼
Proveedor (src/<dominio>/proveedor.tsx)      estado en memoria (React Context)
   │  supabase.from(...).select/insert/update/delete   ·   supabase.storage
   ▼
Supabase (Postgres con RLS · Auth · Storage)
   │  filas (tipo Fila…)
   ▼
Conversor a…() (src/data/<dominio>.ts)       fila → objeto con textos ya formateados
   ▼
Proveedor guarda la lista → las pantallas se redibujan
```

- **Lectura:** cada proveedor lee todo lo del usuario al iniciar sesión (efecto sobre `usuarioId`). RLS filtra por usuario; el código no agrega `where usuario_id`.
- **Escritura:** la acción escribe en Supabase y luego vuelve a leer la lista completa. Sin actualización optimista ni caché en disco.
- **Errores de escritura:** las acciones devuelven `{ error?: string }` en español y el formulario lo muestra.
- **Carga y errores de lectura:** cada proveedor expone `cargando` y `error`. [useCarga()](../src/datos/carga.ts) los combina (los cuatro dominios) y da un `recargar` conjunto. Las pestañas, el perfil y el detalle de consulta muestran [PantallaCarga](../src/components/PantallaCarga.tsx) mientras carga o si falló sin datos; si falló pero hay datos en memoria, muestran el aviso [ErrorCarga](../src/components/ErrorCarga.tsx) arriba. Todas permiten deslizar para recargar (`onRecargar` de `Pantalla`).
- **Datos por usuario:** cada proveedor recuerda de qué usuario son los datos en memoria (`cargadoDe`). Si no coincide con la sesión, expone listas vacías y `cargando = true`: al cambiar de cuenta nunca se ven los datos de la anterior.
- **Recordatorios:** `<Recordatorios/>` observa consultas, vacunas y mascotas; en cada cambio cancela todas las notificaciones locales y las vuelve a programar.

### Árbol de proveedores ([src/app/_layout.tsx](../src/app/_layout.tsx))

```
ProveedorTema → ProveedorSesion → ProveedorMascotas → ProveedorVacunas
  → ProveedorCuidados → ProveedorConsultas → [StatusBar, Recordatorios, Rutas]
```

El orden importa: todos dependen de `ProveedorSesion`; `Recordatorios` necesita los tres de datos.

## Navegación

Definida en [src/app/_layout.tsx](../src/app/_layout.tsx) con `Stack.Protected`. `dentro = hay sesión y no se está recuperando contraseña`.

| Grupo | Guard | Rutas |
|---|---|---|
| App | `dentro` | `(tabs)`, `mascotas/nueva`, `vacunas/nueva`, `cuidados/nuevo`, `consultas/[id]`, `consultas/nueva`, `medicamentos/nuevo`, `tips/[id]` |
| Acceso | `!dentro` | `index`, `iniciar-sesion`, `crear-cuenta`, `recuperar-contrasena`, `codigo`, `nueva-contrasena`, `contrasena-actualizada` |
| Sin guard | — | `+not-found` (redirige a `/inicio` o `/` según la sesión) |

- Al cambiar la sesión, expo-router mueve al usuario al grupo disponible; las pantallas de acceso no navegan a mano tras iniciar sesión.
- Pestañas ([src/app/(tabs)/_layout.tsx](<../src/app/(tabs)/_layout.tsx>)): `Tabs` de `expo-router/js-tabs` con barra propia [BarraNavegacion](../src/components/BarraNavegacion.tsx). Orden: inicio, cuidados, vacunas, tips, mascota.
- La pestaña `mascota` es una pila ([_layout](<../src/app/(tabs)/mascota/_layout.tsx>)): lista → perfil `[id]` → `historial`.
- Los formularios y detalles viven fuera de `(tabs)` para cubrir la barra inferior.
- El esquema de enlaces es `gala://` (`app.json`). ⚠️ Por confirmar: no hay manejo de enlaces profundos de Supabase (confirmación de correo); hoy solo abren la app.

## Pantallas

El número es el de la pantalla en Figma ("Gala v2 · Pantallas").

### Acceso

| Ruta | Archivo | Qué hace | Depende de |
|---|---|---|---|
| `/` | [index.tsx](../src/app/index.tsx) | 01 Bienvenida con foto y dos botones | — |
| `/iniciar-sesion` | [iniciar-sesion.tsx](../src/app/iniciar-sesion.tsx) | 02 Correo y contraseña. Botones sociales muestran "Próximamente" | `useSesion().iniciarSesion` |
| `/crear-cuenta` | [crear-cuenta.tsx](../src/app/crear-cuenta.tsx) | 03 Registro; si Supabase exige confirmar correo avisa y manda a iniciar sesión | `registrar` |
| `/recuperar-contrasena` | [recuperar-contrasena.tsx](../src/app/recuperar-contrasena.tsx) | 04 Envía el código al correo | `enviarCodigo` |
| `/codigo` | [codigo.tsx](../src/app/codigo.tsx) | 05 Código de **6** dígitos y reenvío | `verificarCodigo` |
| `/nueva-contrasena` | [nueva-contrasena.tsx](../src/app/nueva-contrasena.tsx) | 06 Nueva contraseña (8+ caracteres y un número) | `cambiarContrasena` |
| `/contrasena-actualizada` | [contrasena-actualizada.tsx](../src/app/contrasena-actualizada.tsx) | 07 Confirmación | — |

### Pestañas

| Ruta | Archivo | Qué hace | Depende de |
|---|---|---|---|
| `/inicio` | [inicio.tsx](<../src/app/(tabs)/inicio.tsx>) | 08 Saludo por hora, tarjeta de la mascota activa, próxima vacuna, cuidados de hoy (máx. 3) | mascotas, vacunas, cuidados |
| `/cuidados` | [cuidados.tsx](<../src/app/(tabs)/cuidados.tsx>) | 14 Filtro por tipo, resumen de hoy, registros agrupados por día (últimos 14 días) | mascotas, cuidados |
| `/vacunas` | [vacunas.tsx](<../src/app/(tabs)/vacunas.tsx>) | 12 Conteos, pendientes e historial | mascotas, vacunas |
| `/tips` | [tips.tsx](<../src/app/(tabs)/tips.tsx>) | 16 Tip del día y lista filtrable por categoría (contenido fijo) | `data/tips` |
| `/mascota` | [mascota/index.tsx](<../src/app/(tabs)/mascota/index.tsx>) | 09 Lista de mascotas, agregar, **cerrar sesión** | mascotas, sesión |
| `/mascota/[id]` | [mascota/[id].tsx](<../src/app/(tabs)/mascota/[id].tsx>) | 11 Perfil; sus tarjetas eligen la mascota como activa y abren cartilla, historial o cuidados | los cuatro dominios |
| `/mascota/historial` | [mascota/historial.tsx](<../src/app/(tabs)/mascota/historial.tsx>) | 18 Aviso de tratamiento en curso, filtros, consultas por año | mascotas, consultas |

Inicio, Cuidados y Vacunas muestran [SinMascota](../src/components/SinMascota.tsx) si la cuenta no tiene mascotas. Inicio, Cuidados, Vacunas e Historial incluyen [SelectorMascota](../src/components/SelectorMascota.tsx) (visible con 2+ mascotas).

### Formularios y detalles

Todos los formularios crean sin `id` y editan con `?id=`.

| Ruta | Archivo | Qué hace |
|---|---|---|
| `/mascotas/nueva` | [mascotas/nueva.tsx](../src/app/mascotas/nueva.tsx) | 10 Crear o editar mascota con foto; eliminar (borra todo lo suyo) |
| `/vacunas/nueva` | [vacunas/nueva.tsx](../src/app/vacunas/nueva.tsx) | 13 Registrar vacuna aplicada (+ próxima dosis opcional). Con `id`: editar, "Marcar como aplicada hoy", eliminar. Son dos componentes internos: `RegistrarVacuna` y `EditarVacuna` |
| `/cuidados/nuevo` | [cuidados/nuevo.tsx](../src/app/cuidados/nuevo.tsx) | 15 Crear o editar un cuidado; el campo extra cambia según el tipo |
| `/consultas/nueva` | [consultas/nueva.tsx](../src/app/consultas/nueva.tsx) | 20 Crear consulta con medicamentos, exámenes y archivos. Con `id` solo edita datos básicos |
| `/consultas/[id]` | [consultas/[id].tsx](../src/app/consultas/[id].tsx) | 19 Detalle: datos, medicamentos (tocar = editar), exámenes, archivos (abrir / quitar), próxima cita, compartir resumen |
| `/medicamentos/nuevo` | [medicamentos/nuevo.tsx](../src/app/medicamentos/nuevo.tsx) | Sin número en Figma. Con `?consultaId=` crea; con `?id=` edita, termina o elimina. Dosis, frecuencia (6/8/12/24 h), duración, primera toma, recordatorio |
| `/tips/[id]` | [tips/[id].tsx](../src/app/tips/[id].tsx) | 17 Detalle del tip; "Guardar en favoritos" es estado local, no se guarda |

## Módulos de lógica

### Sesión — [src/auth/sesion.tsx](../src/auth/sesion.tsx)

- `ProveedorSesion` + `useSesion()`: `sesion`, `cargando`, `recuperando` y las acciones `iniciarSesion`, `registrar`, `cerrarSesion`, `enviarCodigo`, `verificarCodigo`, `cambiarContrasena`.
- `traducir()` convierte los mensajes de error de Supabase al español por coincidencia de texto.
- `recuperando` es true entre verificar el código y guardar la contraseña: evita que la sesión temporal de recuperación abra la app. Tras cambiar la contraseña se cierra la sesión.
- El nombre del registro se guarda en los metadatos del usuario (`options.data.nombre`). No se muestra en ninguna pantalla.

### Proveedores de datos

| Proveedor | Hook | Lee | Acciones |
|---|---|---|---|
| [mascotas/proveedor.tsx](../src/mascotas/proveedor.tsx) | `useMascotas()` | `mascotas` + URLs firmadas (1 h) de las fotos | `agregar`, `actualizar`, `eliminar`, `elegir`, `recargar`; expone `activa` |
| [vacunas/proveedor.tsx](../src/vacunas/proveedor.tsx) | `useVacunas()` | todas las `vacunas` | `agregar`, `actualizar`, `eliminar`, `recargar`, `vacunasDe(id)` |
| [cuidados/proveedor.tsx](../src/cuidados/proveedor.tsx) | `useCuidados()` | `cuidados` de los últimos 14 días (máx. 500) | `agregar`, `actualizar`, `eliminar`, `recargar`, `cuidadosDe(id)` |
| [consultas/proveedor.tsx](../src/consultas/proveedor.tsx) | `useConsultas()` | `consultas` con `medicamentos`, `examenes` y `archivos_consulta` anidados | `agregar`, `actualizar`, `eliminar`, `agregarMedicamento`, `actualizarMedicamento`, `terminarMedicamento`, `eliminarMedicamento`, `eliminarArchivo`, `urlArchivo`, `recargar`, `consultasDe(id)` |

Detalles que no son obvios:

- **Mascota activa:** se guarda en AsyncStorage con la clave `gala.mascota-activa.<usuarioId>`. Si no existe, es la primera creada. Una mascota recién agregada pasa a ser la activa.
- **Formularios de vacuna, cuidado y consulta** registran siempre a la mascota activa.
- **Vacuna con próxima dosis:** `agregar` inserta dos filas (la aplicada y la programada con `recordatorio = true`).
- **Consulta nueva:** inserta la consulta y luego sus hijos; si algo falla, borra la consulta y los archivos ya subidos (`deshacer`). No es una transacción.
- **Medicamentos desde el formulario de consulta:** la duración se extrae del texto libre con `duracionEnDias()` ("5 días", "1 semana"); no llevan frecuencia ni recordatorio.
- **Eliminar mascota:** consulta primero las rutas de `archivos_consulta` de sus consultas, borra la fila (cascada) y luego los objetos de Storage. Después la pantalla llama a `recargar()` de los otros tres proveedores. ⚠️ Por confirmar: el filtro anidado `consultas!inner(mascota_id)` no se ha probado.

### Conversores y tipos — `src/data/`

| Archivo | Tipos | Funciones |
|---|---|---|
| [mascotas.ts](../src/data/mascotas.ts) | `Mascota`, `FilaMascota` | `aMascota`, `calcularEdad`, `formatearFecha` |
| [vacunas.ts](../src/data/vacunas.ts) | `Vacuna`, `FilaVacuna`, `EstadoVacuna` | `aVacuna` (calcula "vencida"), `resumir`, `proximaDosis` |
| [cuidados.ts](../src/data/cuidados.ts) | `Cuidado`, `FilaCuidado`, `TipoCuidado` | `aCuidado`, `tituloAutomatico`, `resumenDelDia`, `horaDe`; mapa `tiposCuidado` |
| [consultas.ts](../src/data/consultas.ts) | `Consulta`, `Medicamento`, `Examen`, `Archivo`, `FilaConsulta`, `TipoExamen` | `aConsulta`, `lugarDe`, `tratamientoEnCurso`, `duracionEnDias`, `nombreExamen` |
| [tips.ts](../src/data/tips.ts) | `Tip`, `CategoriaTip` | 6 tips fijos, `tipDelDia` (siempre el primero), `buscarTip` |

### Recordatorios — `src/recordatorios/`

- [programar.ts](../src/recordatorios/programar.ts): `pedirPermiso()` (crea el canal Android `recordatorios` y pide permiso), `tienePermiso()`, `reprogramar()`, `cancelarTodo()`.
- **Medicamentos:** una notificación por toma, desde `inicio` + `primera_toma`, cada `frecuencia_horas`, durante `duracion_dias`. Solo si `recordatorio`, estado "En curso" y los cuatro datos existen.
- **Vacunas:** un aviso a las 9:00, tres días antes de cada dosis programada (o el mismo día si falta menos).
- Límite de 60 avisos pendientes (iOS admite 64): se programan los más próximos y el resto se repone al abrir la app.
- En web no hace nada. ⚠️ Por confirmar: comportamiento real en Expo Go y en iOS.

### Utilidades — `src/lib/`

| Archivo | Contenido |
|---|---|
| [supabase.ts](../src/lib/supabase.ts) | Cliente con sesión en AsyncStorage; renueva el token solo con la app en primer plano. Lanza error si faltan las variables de entorno |
| [fechas.ts](../src/lib/fechas.ts) | `deIso`, `aIsoLocal`, `hoyIso`, `fechaCorta`, `fechaLarga`, `fechaLargaConAnio`, `diaYMes`, `diasHasta`, `sumarDias`, `textoAIso`, `isoATexto`, `textoAHora`, `dosDigitos` |
| [almacenamiento.ts](../src/lib/almacenamiento.ts) | `subirArchivo(bucket, ruta, uri, tipo)` → `Promise<boolean>`: lee el archivo local con `expo-file-system` (en web, `fetch`), rechaza archivos vacíos y lo sube. Único punto de subida a Storage |
| [confirmar.ts](../src/lib/confirmar.ts) | `confirmar(titulo, mensaje, textoConfirmar?)` → `Promise<boolean>`; `Alert` en móvil, `window.confirm` en web |

### Tema — `src/theme/`

- [paletas.ts](../src/theme/paletas.ts): paletas `terracota` y `original` (modos de Figma); `PALETA_INICIAL = 'terracota'`.
- [tema.tsx](../src/theme/tema.tsx): `ProveedorTema` publica los colores como variables CSS (`vars` de NativeWind); `useTema()` da los hex para props que no aceptan clases (íconos, `Switch`, placeholders) y `cambiarPaleta`.
- Los fondos de los `Stack` usan `paletas[PALETA_INICIAL].fondo` fijo: no siguen a `cambiarPaleta` (hoy el fondo es igual en ambas paletas).

## Componentes — `src/components/`

| Grupo | Componentes |
|---|---|
| Base | `Pantalla` (área segura + scroll + teclado), `Texto`, `Icono`, `Boton`, `BotonIcono`, `BotonAtras`, `Campo`, `Tarjeta` (+ `Divisor`) |
| Encabezados | `Encabezado` (`principal` / `detalle`, acción opcional), `TituloSeccion`, `TituloAcceso` |
| Selección | `Pildora`, `Opcion`, `SelectorMascota` |
| Indicadores | `Estado`, `Etiqueta`, `CirculoIcono`, `Dato`, `ResumenDato` |
| Tarjetas de dominio | `TarjetaRegistro`, `TarjetaVacuna`, `TarjetaConsulta`, `TarjetaTip`, `MascotaEnLista`, `FotoMascota`, `FilaMedicamento`, `FilaExamen` |
| Acceso | `BotonesSociales` (+ `logos.ts` con los SVG), `TextoConEnlace` |
| Navegación | `BarraNavegacion` (exporta `ESPACIO_BARRA = 120`) |
| Estados vacíos, carga y error | `SinMascota`, `PantallaCarga`, `ErrorCarga` |

Colores de categoría (`CirculoIcono`): verde = salud, azul = paseo, amarillo = comida, rosa = tiempo juntos, acento = vacunas.

## Modelo de datos (Supabase)

SQL en [supabase/migrations/](../supabase/migrations/). Verificado contra el proyecto remoto el 15 nov 2026: existen las 7 tablas, todas con RLS activo.

```
auth.users ─┬─< mascotas ─┬─< vacunas
            │             ├─< cuidados
            │             └─< consultas ─┬─< medicamentos
            │                            ├─< examenes
            │                            └─< archivos_consulta
            └── (todas las tablas tienen usuario_id → auth.users, on delete cascade)
```

| Tabla | Columnas principales |
|---|---|
| `mascotas` | `nombre`, `raza`, `sexo` (enum), `nacimiento` date, `peso_kg`, `altura_cm`, `pelaje`, `microchip`, `esterilizada`, `veterinario`, `color` (enum), `foto_path`, `creada_en` |
| `vacunas` | `mascota_id`, `nombre`, `estado` (enum), `fecha` date, `detalle`, `recordatorio` |
| `cuidados` | `mascota_id`, `tipo` (enum), `titulo`, `ocurrido_en` timestamptz, `detalle`, `distancia_km`, `duracion_min`, `cantidad_g` |
| `consultas` | `mascota_id`, `fecha` date, `motivo`, `veterinario`, `clinica`, `peso_kg`, `diagnostico`, `proxima_cita_titulo`, `proxima_cita_en` timestamptz |
| `medicamentos` | `consulta_id`, `nombre`, `dosis`, `frecuencia_horas`, `duracion_dias`, `inicio` date, `primera_toma` time, `estado` (enum), `recordatorio` |
| `examenes` | `consulta_id`, `nombre`, `tipo` (enum), `resultado`, `archivo_path` |
| `archivos_consulta` | `consulta_id`, `nombre`, `path` |

- **Enums:** `sexo_mascota` (Hembra, Macho), `color_circulo` (verde, azul, amarillo, rosa, acento), `estado_vacuna` (aplicada, proxima, vencida), `tipo_cuidado` (paseo, comida, juntos), `tipo_examen` (Sangre, Orina, Heces, Rayos X, Ultrasonido, Otro), `estado_medicamento` (En curso, Terminado).
- **RLS:** una política `propios` por tabla, `for all to authenticated`, `usuario_id = auth.uid()`.
- **Storage:** buckets privados `fotos-mascotas` y `documentos`. Rutas `<uid>/<archivo>` y `<uid>/<consultaId>/<archivo>`. Política `archivos propios`: la primera carpeta debe ser el `uid`.
- **Columnas sin uso en la app:** `mascotas.pelaje`, `microchip`, `veterinario`, `esterilizada` (se muestran en el perfil pero ningún formulario las edita), `consultas.clinica` (el formulario guarda todo en `veterinario`), `examenes.resultado` y `examenes.archivo_path` (nunca se escriben).

## Integraciones y configuración

| Integración | Dónde | Configuración necesaria |
|---|---|---|
| Supabase Auth | [src/auth/sesion.tsx](../src/auth/sesion.tsx) | Correo + contraseña. ⚠️ Por confirmar si "Confirm email" sigue activo. Para recuperar contraseña la plantilla "Reset password" debe incluir `{{ .Token }}` (⚠️ por confirmar que se editó) |
| Supabase Postgres | proveedores | `.env.local` con URL y llave publicable |
| Supabase Storage | mascotas y consultas | Buckets y políticas de la migración 0001 |
| Notificaciones locales | [src/recordatorios/](../src/recordatorios/) | Plugin `expo-notifications` en `app.json`. No hay notificaciones push ni servidor |
| Selector de fotos | [mascotas/nueva.tsx](../src/app/mascotas/nueva.tsx) | Plugin `expo-image-picker` con texto de permiso |
| Selector de archivos | [consultas/nueva.tsx](../src/app/consultas/nueva.tsx) | `expo-document-picker` (PDF e imágenes, varios a la vez) |
| Fuentes | [_layout.tsx](../src/app/_layout.tsx) | `@expo-google-fonts/inria-serif` (400 y 700) |
| Figma | — | Solo referencia de diseño; no hay Code Connect |

No hay EAS configurado (`eas.json` no existe): la app solo se ha corrido en Expo Go.

## Diferencias con Figma

| Pantalla | Diferencia |
|---|---|
| 05 Código | 6 dígitos en lugar de 4 (Supabase envía 6) |
| 12 Vacunas | Sin enlace "Ver todo" en el historial |
| 14 Cuidados | El resumen de comidas muestra cuántas hubo hoy, no "1 de 2" |
| 15 Nuevo cuidado | Fecha como texto `dd / mm / aaaa` en vez de selector; cantidad solo en gramos |
| 09 Mis mascotas | Botón "Cerrar sesión" añadido |
| 19 Consulta | Secciones "Archivos adjuntos" y enlace "Agregar" medicamento añadidos |
| — | Pantalla de medicamento, `SelectorMascota`, `SinMascota` y todos los modos de edición no existen en Figma |
| Ícono | Huella generada por script; no hay fuente editable |

## Deuda técnica y problemas detectados

Anotado, sin corregir.

### Riesgos funcionales

| # | Problema | Dónde |
|---|---|---|
| 1 | Resuelto el 15 nov 2026 (mejora 5), probado por el usuario en Android. Los formularios de edición abiertos directamente (sin pasar por una lista) aún muestran "No encontramos…" mientras carga | formularios con `?id=` |
| 2 | Las URLs firmadas de las fotos vencen en 1 hora y solo se renuevan al recargar mascotas: tras una sesión larga las fotos dejan de verse | [mascotas/proveedor.tsx](../src/mascotas/proveedor.tsx) |
| 3 | Guardar una consulta no es transaccional: si la app se cierra a mitad, puede quedar una consulta sin hijos o archivos huérfanos | [consultas/proveedor.tsx](../src/consultas/proveedor.tsx) |
| 4 | Corregido el 15 nov 2026: `fetch(uri).arrayBuffer()` subía archivos vacíos en Android (la foto de la mascota pesaba 14 bytes). Ahora se lee con `expo-file-system`; la foto de mascota quedó probada en Android. ⚠️ Por confirmar con PDF y archivos grandes | [lib/almacenamiento.ts](../src/lib/almacenamiento.ts) |
| 5 | Cuidados solo carga 14 días: los anteriores existen en la base pero no se pueden ver | [cuidados/proveedor.tsx](../src/cuidados/proveedor.tsx) |
| 6 | `traducir()` depende del texto en inglés de los errores de Supabase; un cambio de redacción cae en "Algo salió mal" | [sesion.tsx](../src/auth/sesion.tsx) |
| 7 | El enlace de confirmación de correo no inicia sesión; solo abre la app | Auth |
| 8 | `reprogramar()` cancela y reprograma todo en cada cambio de datos, sin espera entre llamadas | [programar.ts](../src/recordatorios/programar.ts) |

### Controles sin función

- Campana "Notificaciones" en Inicio y lupa "Buscar tips" en Tips: no tienen `onPress`.
- "Guardar en favoritos" del tip: estado local que se pierde al salir.
- Botones de Google, Apple y Facebook: muestran "Próximamente".
- `tipDelDia` es siempre el primer tip.

### Código muerto o sin uso

- `cancelarTodo()` en [programar.ts](../src/recordatorios/programar.ts): exportada, nunca llamada (al cerrar sesión las notificaciones solo se limpian porque los datos quedan vacíos).
- `cambiarPaleta` de `useTema()`: ninguna pantalla lo usa.
- Dependencias instaladas y no importadas en `src/`: `@expo/ui`, `expo-device`, `expo-glass-effect`, `expo-image`, `expo-symbols`, `expo-web-browser`. ⚠️ Por confirmar antes de quitarlas: `expo-constants`, `expo-linking`, `expo-system-ui`, `react-native-gesture-handler`, `react-native-reanimated` y `react-native-worklets` tampoco se importan, pero expo-router o NativeWind pueden requerirlas.
- `assets/images/gala.jpg`: era la foto de la mascota de ejemplo; ya no se referencia.

### Duplicación

- El mapa color → clase `bg-…` está repetido en 5 archivos: `CirculoIcono`, `FotoMascota`, `TarjetaTip`, `mascota/[id].tsx`, `tips/[id].tsx`.
- Conversión de texto a número repetida con reglas distintas: `aNumero` (mascotas), `aDecimal`/`aEntero` (cuidados) y una versión en línea (consultas).
- [data/mascotas.ts](../src/data/mascotas.ts) tiene su propio `MESES`, `fechaDe` y `formatearFecha`, equivalentes a `deIso` y `fechaCorta` de `lib/fechas.ts`.
- El bloque de error + botón "Guardando…" se repite en 10 pantallas con formulario.
- El texto de la dosis ("1 tableta cada 8 h · 5 días") se compone en dos sitios del proveedor y se descompone con una expresión regular en la pantalla.

### Inconsistencias

- [0001_esquema_inicial.sql](../supabase/migrations/0001_esquema_inicial.sql) **no coincide con lo aplicado**: en Supabase se crearon además índices sobre `usuario_id` en las 7 tablas, que faltan en el archivo.
- [README.md](../README.md) está desactualizado: dice que la app no guarda nada y que los datos vienen de `src/data/`.
- `npx expo lint` falla ("requires ESLint 8.57 or greater") aunque hay ESLint 9 instalado; `npx eslint src` funciona.
- `estado_vacuna` incluye `vencida` en la base, pero la app nunca lo escribe.
- La carpeta `src/data/` ya no contiene datos (salvo tips) sino tipos y conversores; el nombre confunde.
- `mascota/[id].tsx` usa `router.navigate` para cambiar de pestaña y `router.push` para el historial; `vacunas.tsx` es una pestaña pero usa encabezado de tipo `detalle` con "atrás" a Inicio.
- No hay tipos generados de Supabase: las consultas se tipan a mano con `overrideTypes` y los `insert`/`update` no se validan contra el esquema.
