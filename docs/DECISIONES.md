# Registro de decisiones

Una entrada por decisión: fecha, qué se decidió, por qué y qué se descartó. Las más recientes van al final. Agregar una entrada cada vez que se elija entre alternativas con consecuencias (estructura, datos, dependencias, comportamiento visible).

Las entradas "antes del 14 nov 2026" se dedujeron del código que ya existía; su motivo original es ⚠️ por confirmar con el usuario cuando no consta.

## Base del proyecto (antes del 14 nov 2026)

| # | Decisión | Por qué | Descartado |
|---|---|---|---|
| D1 | Expo SDK 58 con expo-router y rutas en `src/app` | Plantilla estándar de Expo; navegación por archivos y rutas tipadas | React Navigation a mano |
| D2 | NativeWind 4 + Tailwind 3.4 para estilos | Tokens de Figma como clases; mismo estilo en nativo y web | `StyleSheet` por componente |
| D3 | Colores como variables CSS por paleta (`terracota`, `original`) | Reflejan los modos de la colección "Color" de Figma; cambiar de paleta sin tocar clases | Colores fijos en `tailwind.config.js` |
| D4 | Paleta inicial Terracota | Elegida por el usuario | Paleta Original |
| D5 | Todo el código y la interfaz en español | La app y el diseño son en español; mismos nombres que en Figma | Código en inglés |
| D6 | Envoltorios `<Texto>` e `<Icono>` obligatorios | Garantizan los estilos de texto "Gala/…" y los nombres de ícono de Figma | Usar `<Text>` y lucide directamente |
| D7 | Barra de pestañas propia y flotante (`expo-router/js-tabs`) | El diseño pide una barra flotante con forma de píldora | Barra nativa |
| D8 | Formularios y detalles fuera de `(tabs)` | Deben cubrir la barra inferior | Pilas dentro de cada pestaña |
| D9 | React Compiler y `typedRoutes` activos | ⚠️ Por confirmar (venían en la configuración) | — |

## 14 nov 2026 — Backend y autenticación

| # | Decisión | Por qué | Descartado |
|---|---|---|---|
| D10 | Supabase como backend (Postgres, Auth, Storage) | El usuario ya tenía el conector; cubre datos, sesión y archivos sin servidor propio | Firebase; backend propio |
| D11 | Proyecto Supabase nuevo "Gala" en us-east-1 | Elegido por el usuario; costo $0 | Reactivar el proyecto pausado existente |
| D12 | Tablas y columnas en español | Coherencia con D5 | Esquema en inglés |
| D13 | `usuario_id` en **todas** las tablas, también en las hijas, con una política RLS idéntica | Políticas simples y rápidas, sin subconsultas a la tabla padre | RLS por `join` con `mascotas` |
| D14 | Buckets privados con carpeta por usuario y URLs firmadas | Fotos e historial médico son datos personales | Buckets públicos |
| D15 | Llave publicable `sb_publishable_…` en `.env.local` | Recomendada por Supabase para clientes nuevos; rotación independiente | Llave `anon` heredada |
| D16 | Sesión en AsyncStorage; renovación solo en primer plano | Patrón recomendado por Supabase para React Native | `expo-secure-store` |
| D17 | Rutas protegidas con `Stack.Protected` según la sesión | La redirección es automática al cambiar la sesión; sin `router.replace` repartidos | Redirecciones manuales en cada pantalla |
| D18 | Recuperación de contraseña con código de 6 dígitos (`verifyOtp`) | Respeta el flujo de Figma (pantalla de código) y evita enlaces profundos | Enlace mágico; 4 dígitos como en Figma (Supabase envía 6) |
| D19 | Tras cambiar la contraseña se cierra la sesión temporal | El diseño termina en "Volver a iniciar sesión" | Entrar directo a la app |
| D20 | Botones sociales muestran "Próximamente" | Antes entraban a la app sin credenciales; requieren configurar proveedores | Ocultarlos (se alejaría del diseño) |

## 14 nov 2026 — Datos y estado

| # | Decisión | Por qué | Descartado |
|---|---|---|---|
| D21 | Un proveedor de React Context por dominio, sin librería de estado ni de caché | Volumen de datos pequeño; cero dependencias nuevas | TanStack Query, Zustand, Redux |
| D22 | Tras cada escritura se vuelve a leer la lista completa | Simplicidad y datos siempre iguales a la base | Actualización optimista; parches locales |
| D23 | Separar tipo `Fila…` (base) de tipo de pantalla (formateado) con conversores `a…()` en `src/data/` | Los componentes ya esperaban textos formateados; el formato queda en un solo lugar | Formatear en cada componente |
| D24 | Las acciones devuelven `{ error?: string }` en español y no lanzan | Los formularios muestran el mensaje tal cual | Excepciones con `try/catch` en cada pantalla |
| D25 | Se eliminaron todos los datos de ejemplo; `tips.ts` queda como contenido fijo | Evitar mezclar datos reales con ficticios | Mantener ejemplos como respaldo |
| D26 | "Vencida" no se guarda: una dosis programada con fecha pasada se muestra vencida | No hace falta un proceso que actualice estados | Tarea programada en la base |
| D27 | Una vacuna con próxima dosis crea dos filas (aplicada + programada) | La cartilla lista pendientes e historial por separado | Una fila con dos fechas |
| D28 | El título del cuidado se genera por tipo y hora ("Paseo matutino", "Cena") | El formulario de Figma no tiene campo de título | Pedir el título al usuario |
| D29 | Cuidados: cantidades numéricas (km, min, g), no texto libre | Permite sumar los totales del día | Texto libre como en el placeholder de Figma |
| D30 | Cuidados: solo se cargan los últimos 14 días (máx. 500) | Es la tabla que más crece | Cargar todo; paginación (pendiente, mejora 10) |
| D31 | Fechas como texto `dd / mm / aaaa` con `lib/fechas.ts` | No agregar un selector nativo todavía | Selector de fecha (pendiente, mejora 11) |
| D32 | Guardar consulta: inserciones en secuencia con "deshacer" manual | Rápido de implementar sin funciones SQL | Función RPC transaccional (pendiente, mejora 8) |
| D33 | En el formulario de consulta, la duración del medicamento se extrae del texto libre de la dosis | Mantener el formulario de Figma (un solo campo "Dosis y duración") | Campos separados en ese formulario |
| D34 | Cada tipo de examen marcado crea un examen sin resultado; los archivos son de la consulta, no del examen | El formulario de Figma solo tiene píldoras de tipo y un único adjunto | Un formulario por examen (pendiente, mejora 9) |
| D35 | Un solo archivo de ruta para crear y editar (parámetro `id`) | Reutiliza campos y validaciones | Pantallas `editar` separadas |
| D36 | Borrar exige confirmación y limpia Storage desde el cliente | La cascada de Postgres no borra objetos de Storage | Disparadores en la base; borrado lógico |
| D37 | Editar una consulta solo cambia sus datos básicos; hijos y archivos se gestionan desde el detalle | Evita reconciliar listas en el formulario | Edición completa en una pantalla |

## 14 nov 2026 — Recordatorios, mascota activa e ícono

| # | Decisión | Por qué | Descartado |
|---|---|---|---|
| D38 | Notificaciones **locales** con `expo-notifications` | Sin servidor ni tokens push; funcionan sin conexión | Push desde Supabase (Edge Function + cron) |
| D39 | Cancelar y reprogramar todo en cada cambio de datos, desde un único componente | Nunca hay avisos duplicados ni de registros borrados | Guardar el id de cada notificación por registro |
| D40 | Máximo 60 avisos programados, los más próximos | iOS admite 64 pendientes | Notificaciones repetitivas (no permiten fecha de fin) |
| D41 | Aviso de vacuna 3 días antes a las 9:00 | Es lo que promete el texto del formulario de Figma | Hora configurable |
| D42 | El permiso de notificaciones se pide al guardar el primer recordatorio | Pedirlo con contexto mejora la aceptación | Pedirlo al abrir la app |
| D43 | Recordatorio de medicamento solo desde su pantalla propia (frecuencia 6/8/12/24 h, duración en días, primera toma) | Necesita datos estructurados que el formulario de consulta no tiene | Interpretar la frecuencia del texto libre |
| D44 | Columna `medicamentos.primera_toma` (migración 0002) | Hace falta la hora de inicio para calcular las tomas | Usar la hora de creación |
| D45 | Mascota activa guardada en AsyncStorage por usuario; selector de píldoras bajo el encabezado | Preferencia del dispositivo; no requiere cambios de esquema | Columna en la base; selector dentro del encabezado |
| D46 | Las pestañas muestran siempre a la mascota activa; el perfil la elige al abrir sus secciones | Un solo concepto de "de quién estoy viendo datos" | Parámetro de mascota en cada ruta |
| D47 | Ícono: huella crema con contorno oscuro sobre terracota, generado con un script | Usa la marca y el estilo de contorno de las tarjetas; no había ícono en Figma | Ícono de Expo; foto de la mascota |
| D48 | Se quitó `ios.icon` (`assets/expo.icon`) y se usa `icon.png` | Era el ícono de la plantilla de Expo | Rehacer el ícono en formato Icon Composer |
| D49 | `+not-found` redirige según la sesión | El enlace de confirmación abría `gala:///`, ruta no disponible con sesión | Dejar la pantalla "Unmatched Route" |

## 15 nov 2026 — Documentación

| # | Decisión | Por qué | Descartado |
|---|---|---|---|
| D50 | `CLAUDE.md` como entrada y `docs/` con arquitectura, roadmap y decisiones; se actualizan con cada mejora | Que el usuario y futuras sesiones entiendan el proyecto sin releer todo el código | Un único README largo |
| D51 | `AGENTS.md` se conserva y `CLAUDE.md` lo referencia | Contiene las reglas de Expo de la plantilla | Fusionarlos |
| D52 | Repositorio git local; `.env.local` fuera del repo y `.env.example` como plantilla | Historial para deshacer cambios; la llave publicable no es secreta pero no se fija en el código | Versionar `.env.local` |
| D53 | Un solo estado de carga para toda la app (`useCarga()` combina los cuatro dominios) | Una regla simple para todas las pantallas; los datos se leen juntos al iniciar sesión | Estado de carga por dominio en cada pantalla (más preciso, más código) |
| D54 | Error de lectura: pantalla completa si no hay datos, aviso superior si ya hay datos en memoria | No ocultar datos válidos por un fallo de recarga | Bloquear siempre la pantalla |
| D55 | Cada proveedor marca de qué usuario son sus datos (`cargadoDe`) en vez de un booleano `cargando` | El booleano quedaba en falso al cambiar de cuenta y dejaba ver un instante los datos del usuario anterior | Remontar los proveedores con `key` (reiniciaría también la navegación) |
| D56 | Los archivos locales se leen con `expo-file-system` (`new File(uri).bytes()`) y se suben desde una sola función que rechaza archivos vacíos | `fetch(uri).arrayBuffer()` subía fotos de 14 bytes en Android sin dar error | Pedir la imagen en base64 al selector (no sirve para documentos) |
