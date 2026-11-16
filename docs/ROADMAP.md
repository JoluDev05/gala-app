# Roadmap de Gala

Mejoras futuras. Última revisión: 15 nov 2026.

**Cómo usarlo:** al empezar una mejora cambia su estado a "en progreso"; al terminar, a "hecho" con la fecha, y actualiza [ARQUITECTURA.md](ARQUITECTURA.md) y [DECISIONES.md](DECISIONES.md) si corresponde.

Complejidad: **S** = horas · **M** = 1–2 días · **L** = varios días.

## Resumen

| # | Mejora | Origen | Prioridad | Complejidad | Estado |
|---|---|---|---|---|---|
| 1 | Prueba completa en dispositivo | Usuario | Alta | S | en progreso |
| 2 | Enlace de confirmación de correo que inicie sesión | Usuario | Alta | M | pendiente |
| 3 | Login social (Google, Apple, Facebook) | Usuario | Media | L | pendiente |
| 4 | Repositorio git | Claude | Alta | S | hecho (15 nov 2026) |
| 5 | Mostrar estados de carga y de error | Claude | Alta | M | hecho (15 nov 2026), probado en Android |
| 6 | Renovar las URLs de las fotos | Claude | Alta | S | pendiente |
| 7 | Sincronizar migraciones y generar tipos de Supabase | Claude | Media | S | pendiente |
| 8 | Guardado de consulta en una transacción | Claude | Media | M | pendiente |
| 9 | Editar los datos que faltan (mascota, exámenes, clínica) | Claude | Media | M | pendiente |
| 10 | Historial completo de cuidados | Claude | Media | S | pendiente |
| 11 | Selector de fecha y hora nativo | Claude | Media | M | pendiente |
| 12 | Limpieza de duplicados y código sin uso | Claude | Baja | M | pendiente |
| 13 | Controles sin función: campana, búsqueda, favoritos | Claude | Baja | M | pendiente |
| 14 | Build de desarrollo con EAS y prueba en iOS | Claude | Media | M | pendiente |
| 15 | Tests de la lógica pura | Claude | Baja | M | pendiente |
| 16 | Llevar al Figma lo que solo existe en código | Claude | Baja | M | pendiente |

> Las tres mejoras marcadas "Usuario" son los pendientes que quedaron abiertos en la sesión del 14 nov 2026; el usuario las confirmó como su lista el 15 nov 2026. Las prioridades son una propuesta y se pueden reordenar.

---

## Mejoras del usuario

### 1. Prueba completa en dispositivo

- **Objetivo:** confirmar en un teléfono real todo lo que solo se verificó con `tsc`, `eslint` y export web.
- **Prioridad:** alta · **Complejidad:** S · **Estado:** en progreso (el usuario ya entró a la app en Android con Expo Go el 14 nov 2026)
- **Dependencias:** ninguna.
- **Plan:**
  1. Crear una mascota con foto; editarla cambiando la foto.
  2. Registrar una vacuna con próxima dosis; marcar la programada como aplicada.
  3. Registrar un cuidado de cada tipo; editar y borrar uno.
  4. Crear una consulta con un medicamento, dos exámenes, un PDF y una imagen; abrir y quitar un archivo.
  5. Agregar un medicamento con recordatorio y primera toma a 2 minutos; comprobar que llega la notificación.
  6. Crear una segunda mascota, cambiar con el selector y revisar cada pestaña.
  7. Eliminar una mascota con datos y revisar en Supabase que no queden filas ni archivos.
  8. Recuperar contraseña de principio a fin.
  9. Anotar cada fallo en la sección de deuda de `ARQUITECTURA.md` o corregirlo.
- **Terminado cuando:** los 8 flujos pasan en Android y cada "⚠️ Por confirmar" de `ARQUITECTURA.md` sobre dispositivo quedó resuelto o convertido en una mejora.

### 2. Enlace de confirmación de correo que inicie sesión

- **Objetivo:** al tocar el enlace del correo, entrar a la app ya con sesión. Hoy el enlace solo confirma y abre la app (antes del 14 nov mostraba "Unmatched Route").
- **Prioridad:** alta · **Complejidad:** M · **Estado:** pendiente
- **Dependencias:** decidir primero entre (a) enlace profundo o (b) código de 6 dígitos como en la recuperación. La opción (b) reutiliza [codigo.tsx](../src/app/codigo.tsx) y no depende de enlaces.
- **Plan (opción b, recomendada):**
  1. En Supabase, editar la plantilla "Confirm signup" para incluir `{{ .Token }}`.
  2. En [sesion.tsx](../src/auth/sesion.tsx): agregar `verificarRegistro(correo, codigo)` con `verifyOtp({ type: 'signup' })` y `reenviarConfirmacion(correo)`.
  3. En [codigo.tsx](../src/app/codigo.tsx): aceptar un parámetro `modo` (`recuperar` | `registro`) que elija la acción y el destino.
  4. En [crear-cuenta.tsx](../src/app/crear-cuenta.tsx): si `confirmar`, navegar a `/codigo?modo=registro` en lugar del `Alert`.
- **Plan (opción a):** configurar "Redirect URLs" en Supabase con `gala://`, pasar `emailRedirectTo` en `signUp`, y manejar la URL entrante con `expo-linking` + `exchangeCodeForSession` en `ProveedorSesion`. No funciona igual en Expo Go que en un build propio.
- **Terminado cuando:** una cuenta nueva llega a Inicio sin pasar por "Iniciar sesión", y un código incorrecto muestra el error en español.

### 3. Login social (Google, Apple, Facebook)

- **Objetivo:** que los tres botones de [BotonesSociales](../src/components/BotonesSociales.tsx) funcionen; hoy muestran "Próximamente".
- **Prioridad:** media · **Complejidad:** L · **Estado:** pendiente
- **Dependencias:** mejora 14 (un build propio; el inicio de sesión nativo no funciona en Expo Go), cuentas de desarrollador de Google, Apple y Meta, y la mejora 2 si se elige enlace profundo.
- **Plan:**
  1. Decidir qué proveedores se mantienen (Apple es obligatorio en iOS si hay otros sociales; Facebook es opcional).
  2. Activar cada proveedor en Supabase (Authentication → Providers) con sus credenciales.
  3. Leer la doc versionada de Expo para `expo-auth-session` / `expo-apple-authentication` antes de instalar.
  4. En [sesion.tsx](../src/auth/sesion.tsx): agregar `iniciarConProveedor(proveedor)` usando `signInWithIdToken` (nativo) o `signInWithOAuth` + `expo-web-browser`.
  5. En [iniciar-sesion.tsx](../src/app/iniciar-sesion.tsx) y [crear-cuenta.tsx](../src/app/crear-cuenta.tsx): reemplazar `proximamente` y quitar los `TODO`.
- **Terminado cuando:** se puede entrar con cada proveedor elegido en Android e iOS, y un proveedor cancelado no deja la pantalla bloqueada.

---

## Sugeridas por Claude

### 4. Repositorio git

- **Objetivo:** hoy no hay historial ni forma de deshacer un cambio; un error al editar es irrecuperable.
- **Prioridad:** alta · **Complejidad:** S · **Estado:** hecho (15 nov 2026). Repositorio local en `main` con `.env.example`; falta crear el remoto si se quiere respaldo.
- **Dependencias:** ninguna.
- **Plan:** `git init`; confirmar que `.gitignore` cubre `.env.local` (lo cubre `.env*.local`), `node_modules/`, `.expo/`, `dist/`; primer commit; opcionalmente crear el remoto privado.
- **Terminado cuando:** `git status` está limpio y `.env.local` no aparece en `git ls-files`.

### 5. Mostrar estados de carga y de error

- **Objetivo:** sin conexión o mientras carga, las pestañas muestran "aún no hay registros" o "Agrega a tu primera mascota", lo que parece pérdida de datos.
- **Prioridad:** alta · **Complejidad:** M · **Estado:** hecho (15 nov 2026). Implementado con `useCarga()` ([src/datos/carga.ts](../src/datos/carga.ts)), `PantallaCarga`, `ErrorCarga` y `onRecargar` en `Pantalla`. El usuario lo probó en Android en modo avión.
- **Dependencias:** ninguna.
- **Plan (original):**
  1. Crear `src/components/EstadoCarga.tsx` (indicador) y `src/components/ErrorCarga.tsx` (mensaje + botón "Reintentar" que llama a `recargar`).
  2. En [inicio.tsx](<../src/app/(tabs)/inicio.tsx>), [cuidados.tsx](<../src/app/(tabs)/cuidados.tsx>), [vacunas.tsx](<../src/app/(tabs)/vacunas.tsx>), [mascota/index.tsx](<../src/app/(tabs)/mascota/index.tsx>) e [historial.tsx](<../src/app/(tabs)/mascota/historial.tsx>): leer `cargando` y `error` del proveedor antes de decidir el estado vacío.
  3. En `SinMascota`: no mostrarse mientras `useMascotas().cargando`.
  4. Agregar "deslizar para recargar" en `Pantalla` (prop opcional `onRecargar`).
- **Terminado cuando:** en modo avión cada pestaña muestra el error con "Reintentar", y al abrir la app no parpadea el estado vacío antes de los datos.

### 6. Renovar las URLs de las fotos

- **Objetivo:** las URLs firmadas duran 1 hora; después las fotos de las mascotas se rompen hasta reiniciar.
- **Prioridad:** alta · **Complejidad:** S · **Estado:** pendiente
- **Dependencias:** ninguna.
- **Plan:** en [mascotas/proveedor.tsx](../src/mascotas/proveedor.tsx), llamar a `recargar()` cuando la app vuelve a primer plano (`AppState`) si pasaron más de ~50 minutos desde la última lectura; guardar la hora de la última lectura en un `useRef`.
- **Terminado cuando:** con la app abierta más de una hora (o forzando un vencimiento corto), las fotos siguen cargando al volver a la app.

### 7. Sincronizar migraciones y generar tipos de Supabase

- **Objetivo:** el archivo 0001 no refleja lo aplicado (faltan los índices de `usuario_id`) y las consultas se tipan a mano.
- **Prioridad:** media · **Complejidad:** S · **Estado:** pendiente
- **Dependencias:** ninguna.
- **Plan:**
  1. Agregar a [0001_esquema_inicial.sql](../supabase/migrations/0001_esquema_inicial.sql) los 7 `create index on <tabla> (usuario_id)`.
  2. Generar los tipos del proyecto y guardarlos en `src/lib/tipos-supabase.ts`.
  3. Tipar el cliente en [supabase.ts](../src/lib/supabase.ts) con `createClient<Database>` y derivar los tipos `Fila…` de `src/data/` a partir de él, quitando los `overrideTypes`.
  4. Documentar en `CLAUDE.md` el comando para regenerarlos tras cada migración.
- **Terminado cuando:** un `insert` con una columna mal escrita falla en `tsc`, y recrear la base desde `supabase/migrations/` da el mismo esquema que el remoto.

### 8. Guardado de consulta en una transacción

- **Objetivo:** hoy son hasta 4 escrituras seguidas con un "deshacer" manual; un corte a la mitad deja datos parciales.
- **Prioridad:** media · **Complejidad:** M · **Estado:** pendiente
- **Dependencias:** mejora 7 (tipos) recomendable.
- **Plan:**
  1. Migración `0003_crear_consulta.sql`: función `crear_consulta(datos jsonb)` (`security invoker`) que inserte consulta, medicamentos y exámenes y devuelva el `id`.
  2. En [consultas/proveedor.tsx](../src/consultas/proveedor.tsx): `agregar` llama a `supabase.rpc('crear_consulta', …)`, luego sube archivos e inserta `archivos_consulta`; si la subida falla, la consulta se conserva y se informa qué archivo no subió.
- **Terminado cuando:** forzando un error en medicamentos no queda ninguna fila de la consulta, y un fallo de subida no borra la consulta ya guardada.

### 9. Editar los datos que faltan

- **Objetivo:** hay columnas que se muestran pero no se pueden capturar: `pelaje`, `microchip`, `veterinario`, `esterilizada` de la mascota; `clinica` de la consulta; `resultado` y archivo de cada examen.
- **Prioridad:** media · **Complejidad:** M · **Estado:** pendiente
- **Dependencias:** ninguna. ⚠️ Por confirmar con el usuario qué campos quiere realmente (el diseño de Figma del formulario de mascota no los tiene).
- **Plan:**
  1. [mascotas/nueva.tsx](../src/app/mascotas/nueva.tsx) y `NuevaMascota` en el proveedor: agregar los 4 campos (interruptor para esterilizada).
  2. [consultas/nueva.tsx](../src/app/consultas/nueva.tsx): separar "Veterinario" y "Clínica".
  3. Nueva ruta `src/app/examenes/editar.tsx` (registrarla en `_layout.tsx`): nombre, tipo, resultado, eliminar; acciones `actualizarExamen` y `eliminarExamen` en el proveedor; hacer tocable `FilaExamen` en [consultas/[id].tsx](../src/app/consultas/[id].tsx).
- **Terminado cuando:** el perfil no muestra "—" en un campo que el usuario sí conoce, y un examen puede llevar su resultado.

### 10. Historial completo de cuidados

- **Objetivo:** solo se cargan 14 días; lo anterior no se puede consultar.
- **Prioridad:** media · **Complejidad:** S · **Estado:** pendiente
- **Dependencias:** ninguna.
- **Plan:** en [cuidados/proveedor.tsx](../src/cuidados/proveedor.tsx) agregar `cargarMas()` que amplíe la ventana de 14 en 14 días; en [cuidados.tsx](<../src/app/(tabs)/cuidados.tsx>) un botón "Ver días anteriores" al final; corregir el texto "registros en los últimos 14 días" del perfil si la ventana cambia.
- **Terminado cuando:** se puede llegar a un registro de hace un mes sin salir de la pantalla.

### 11. Selector de fecha y hora nativo

- **Objetivo:** las fechas se escriben a mano como `dd / mm / aaaa`; es lento y propenso a errores (Figma muestra un selector).
- **Prioridad:** media · **Complejidad:** M · **Estado:** pendiente
- **Dependencias:** leer la doc de Expo SDK 58 para elegir el componente (hay `@expo/ui` instalado sin usar; ⚠️ por confirmar si su selector funciona en Expo Go).
- **Plan:** crear `src/components/CampoFecha.tsx` y `CampoHora.tsx` con la misma apariencia que `Campo`, que devuelvan ISO / `hh:mm`; reemplazar los campos de fecha en los 4 formularios que los usan; conservar `textoAIso` solo si queda algún campo de texto.
- **Terminado cuando:** ningún formulario pide escribir una fecha y las validaciones de "no futura" siguen funcionando.

### 12. Limpieza de duplicados y código sin uso

- **Objetivo:** reducir los puntos donde un cambio hay que repetirlo. Lista completa en [ARQUITECTURA.md](ARQUITECTURA.md#deuda-técnica-y-problemas-detectados).
- **Prioridad:** baja · **Complejidad:** M · **Estado:** pendiente
- **Dependencias:** mejora 4 (git) para poder revertir; mejor después de la 1.
- **Plan:**
  1. Exportar el mapa `fondos` desde `CirculoIcono` y usarlo en los otros 4 archivos.
  2. Crear `src/lib/numeros.ts` con una sola conversión de texto a número.
  3. Hacer que `data/mascotas.ts` use `lib/fechas.ts`.
  4. Crear `src/components/PieFormulario.tsx` (error + botón guardar + botón eliminar).
  5. ~~Crear `src/lib/almacenamiento.ts` con `subirArchivo(bucket, ruta, uri, tipo)`.~~ Hecho el 15 nov 2026 al corregir la subida de fotos.
  6. Guardar la dosis del medicamento sin frecuencia ni duración y componer el texto al mostrar.
  7. Quitar dependencias sin uso tras comprobar con `npx expo-doctor` y un arranque limpio; borrar `gala.jpg`, `cancelarTodo` o usarla al cerrar sesión.
  8. Actualizar o reemplazar [README.md](../README.md).
- **Terminado cuando:** `tsc`, `eslint`, `expo-doctor` y el export pasan, y la sección de duplicación de `ARQUITECTURA.md` queda vacía.

### 13. Controles sin función

- **Objetivo:** hay botones visibles que no hacen nada.
- **Prioridad:** baja · **Complejidad:** M · **Estado:** pendiente
- **Dependencias:** ⚠️ por confirmar con el usuario qué debe hacer cada uno.
- **Plan (propuesta):**
  - Campana de Inicio → pantalla con los próximos recordatorios (`getAllScheduledNotificationsAsync`).
  - Lupa de Tips → campo de búsqueda que filtre por título y descripción.
  - "Guardar en favoritos" → tabla `tips_favoritos (usuario_id, tip_id)` con RLS, o AsyncStorage si no importa entre dispositivos.
  - `tipDelDia` → elegir por día del año.
- **Terminado cuando:** cada control hace algo o se quitó de la interfaz.

### 14. Build de desarrollo con EAS y prueba en iOS

- **Objetivo:** salir de Expo Go (necesario para login social y para probar notificaciones como en producción) y validar iOS.
- **Prioridad:** media · **Complejidad:** M · **Estado:** pendiente
- **Dependencias:** cuenta de Expo; cuenta de Apple Developer para iOS; definir `android.package` e `ios.bundleIdentifier` en `app.json` (hoy no existen).
- **Plan:** leer la doc de EAS del SDK 58; `npx eas-cli@latest build:configure`; perfil `development` con `expo-dev-client`; build de Android e iOS; repetir la mejora 1 en ambos.
- **Terminado cuando:** hay un build de desarrollo instalable en cada plataforma y la app arranca sin Expo Go.

### 15. Tests de la lógica pura

- **Objetivo:** las funciones de fechas, estados de vacuna, recordatorios y conversores son fáciles de romper y no tienen pruebas.
- **Prioridad:** baja · **Complejidad:** M · **Estado:** pendiente
- **Dependencias:** ninguna.
- **Plan:** leer la guía de pruebas del SDK 58 e instalar `jest-expo` con `npx expo install`; probar [lib/fechas.ts](../src/lib/fechas.ts), `aVacuna`, `aCuidado`, `aConsulta`, `tratamientoEnCurso`, `duracionEnDias`; extraer `avisosDeMedicamentos` y `avisosDeVacunas` de [programar.ts](../src/recordatorios/programar.ts) a un archivo sin dependencias nativas para poder probarlos; agregar el script `test` y el comando a `CLAUDE.md`.
- **Terminado cuando:** `npm test` pasa y cubre los casos de borde de fechas (fin de mes, cambio de año, dosis que vence hoy).

### 16. Llevar al Figma lo que solo existe en código

- **Objetivo:** mantener diseño y código alineados; ver [Diferencias con Figma](ARQUITECTURA.md#diferencias-con-figma).
- **Prioridad:** baja · **Complejidad:** M · **Estado:** pendiente
- **Dependencias:** el conector de Figma debe estar autorizado. No tocar "Page 1".
- **Plan:** en "Gala v2 · Pantallas" agregar: medicamento (nuevo/editar), modos de edición, estado vacío `SinMascota`, selector de mascota, código de 6 dígitos; en "Componentes" agregar `SelectorMascota` e ícono `cerrar`; subir el ícono de la app como componente editable.
- **Terminado cuando:** cada ruta de `src/app` tiene su pantalla en Figma.
