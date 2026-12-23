# Reglas del Proyecto: Video Editor (Antigravity + HyperFrames)

## Verificación obligatoria de skills y modelos al iniciar

El contenido de la carpeta `skills/` está excluido en `.gitignore` para evitar subir repositorios externos a Git, y el modelo local de subtítulos **HyperFrames Parakeet** (`parakeet-tdt-0.6b-v3`) se instala a nivel de usuario en el sistema operativo.

**Antes de crear, editar o renderizar videos en este repositorio (especialmente en una PC nueva o recién clonada):**

1. Verifica si existen todas las skills declaradas en `skills.manifest.json` (`hyperframes`, `threejs-skills`, `cinematic-skills`, `webapp-testing` y `efectos-converzzo`) **y si el modelo local HyperFrames Parakeet (`parakeet-tdt-0.6b-v3`) para subtítulos está instalado**, ejecutando `npm run check-skills` (o `npx hyperframes models list`).
2. **Si falta alguna skill requerida o falta HyperFrames Parakeet**, detente y avisa inmediatamente al usuario:
   - Indica claramente qué skill(s) y/o modelo(s) faltan.
   - Para skills faltantes, muestra el enlace al repositorio oficial indicado en `skills.manifest.json` y ofrece ejecutar `npm run setup:skills`.
   - Para Parakeet faltante, ofrece ejecutar `npx hyperframes models install parakeet` (o `npm run setup:skills`, que también puede instalarlo).
3. No intentes crear ni subir manualmente los archivos internos de `skills/` ni los modelos de caché global al repositorio Git del proyecto.

## Gestión obligatoria de proyectos (existente vs. nuevo correlativo `proy_XXXX`)

**Antes de crear o editar cualquier video, consulta y valida siempre el proyecto de trabajo:**

1. **Analizar o preguntar al usuario** si la solicitud corresponde a un **proyecto ya existente** en `projects/` o a una **nueva petición (proyecto nuevo)**.
2. **Si es un proyecto ya existente**:
   - Verifica la carpeta indicada dentro de `projects/` (por ejemplo `projects/proy_0001/`) y trabaja exclusivamente dentro de ella.
3. **Si es un proyecto nuevo**:
   - **Consulta siempre** las carpetas existentes en `projects/` (por ejemplo con `npm run new:project -- --list`) para detectar el número correlativo más alto con formato `proy_XXXX`.
   - **Pregunta siempre al usuario la resolución de la pantalla** mostrando cada opción con un ejemplo de plataforma/uso entre paréntesis antes de crear el proyecto, por ejemplo:
     - `9:16 vertical — 1080x1920 (TikTok, Instagram Reels, YouTube Shorts)`
     - `16:9 horizontal — 1920x1080 (YouTube, web, presentaciones)`
     - `1:1 cuadrado — 1080x1080 (Feed de Instagram, LinkedIn)`
     - `4:5 vertical — 1080x1350 (Posts de Instagram, Facebook)`
     - `4K horizontal — 3840x2160 (YouTube 4K, pantalla grande)`
   - Asigna automáticamente el siguiente correlativo de 4 dígitos con ceros a la izquierda:
     - Si `projects/` no tiene carpetas de proyecto → `proy_0001`.
     - Si existe `proy_0089` como número más alto → `proy_0090`.
   - Crea la carpeta del proyecto nuevo con la resolución elegida usando `npm run new:project -- --resolution <9:16|16:9|1:1|4:5|4k|WxH>` (y opcionalmente `--name "Nombre descriptivo"`), lo cual genera automáticamente todas las carpetas y archivos por defecto (vacíos/base) con esa resolución guardada en `project.config.json`.
   - **Pausa obligatoria para archivos de referencia antes de crear el video**:
     - Inmediatamente después de crear el proyecto nuevo, **pregunta siempre al usuario si desea agregar archivos de referencia antes de crear el video** (paleta de colores, branding/logos, tipografías, videos de referencia, guiones, etc.), indicándole las rutas exactas dentro de `projects/proy_XXXX/` (`brand/logos/`, `brand/fonts/`, `brand/styles/tokens.css`, `references/`, `shared-assets/`).
     - **Si el usuario sí desea agregarlos**: detén por completo la creación del video y espera hasta que el usuario ingrese sus archivos y confirme explícitamente que ya fueron agregados. Al recibir confirmación, revísalos antes de iniciar la producción del video.
     - **Si el usuario no desea agregarlos**: conserva igualmente todas las carpetas y archivos por defecto ya creados (vacíos/base) y continúa directamente con la creación del video.

## Arquitectura multiproyecto, memoria y aislamiento estricto

Este repositorio es un **editor de videos multiproyecto**. Solo las herramientas de la raíz (`scripts/`, `skills/`, `.agents/`) son compartidas.

- Cada proyecto/marca/cliente vive completamente aislado en `projects/proy_XXXX/` (ej. `projects/proy_0001/`):
  - `project.config.json`: configuración por defecto del proyecto (`id`, `name`, resolución, fps, rutas de marca).
  - `brand/logos/`, `brand/fonts/`, `brand/styles/tokens.css`, `brand/styles/theme.css`: identidad visual exclusiva de ese proyecto.
  - `memory/`: documentos de memoria y aprendizajes individuales de ese proyecto:
    - `memory/SPEC.md`: especificación viva del proyecto (objetivo, resolución, tono, estilo, reglas visuales y autorizaciones).
    - `memory/CHANGELOG.md`: registro cronológico de todos los cambios, ajustes y versiones realizadas en el proyecto.
    - `memory/LEARNINGS.md`: observaciones del usuario, preferencias detectadas, correcciones y mejoras aprendidas para no repetir errores.
  - `references/` (con `references/README.md`): videos de referencia, guiones o capturas de estilo propios de ese proyecto.
  - `shared-assets/`: recursos reutilizables únicamente dentro de ese proyecto.
  - `videos/<video-slug>/`: cada composición HyperFrames independiente (con su `index.html`, `compositions/`, `src/`, `assets/`, `SPEC.md`, `REVIEW.md` y `output/`).
- **Exclusión obligatoria de GitHub (`projects/*` en `.gitignore`)**:
  - Ningún proyecto dentro de `projects/` (`proy_XXXX/`) debe subirse a GitHub (`.gitignore` excluye `projects/*` y conserva únicamente `projects/README.md`). Nunca fuerces `git add -f` sobre carpetas de `projects/`.
- **Uso obligatorio de la memoria del proyecto (`memory/`)**:
  - Al retomar un proyecto existente, **lee siempre** `memory/SPEC.md`, `memory/LEARNINGS.md` y las entradas recientes de `memory/CHANGELOG.md` antes de proponer o aplicar cambios.
  - Tras cada cambio relevante, corrección u observación del usuario, **actualiza** `memory/CHANGELOG.md` y `memory/LEARNINGS.md` (y `memory/SPEC.md` cuando cambie una definición base) dentro de ese mismo proyecto para no perder ningún aprendizaje.
- **Aislamiento individual obligatorio (salvo confirmación explícita del usuario)**:
  - Cada proyecto es 100% independiente por defecto: **nunca** mezcles ni reutilices logos, estilos, paletas, recursos ni aprendizajes de otro proyecto (`proy_YYYY`) de forma automática.
  - Solo se puede reutilizar un recurso o referencia de otro proyecto cuando el **usuario lo solicite o confirme explícitamente**. Cuando eso ocurra, deja constancia en `memory/SPEC.md` (sección de autorizaciones) y en `memory/CHANGELOG.md` del proyecto destino.
- Para consultar proyectos existentes y el próximo correlativo usa `npm run new:project -- --list`.
- Para crear un proyecto nuevo correlativo usa `npm run new:project -- --resolution <preset|WxH>` (o con `--name "Client Name"`).

## Estándar de nombres e idioma de comunicación

- **Carpetas raíz de proyecto**: correlativo obligatorio `projects/proy_XXXX/` (4 dígitos con ceros a la izquierda: `proy_0001`, `proy_0002`, ..., `proy_0090`).
- **Estándar técnico obligatorio en inglés (contenido interno)**:
  - Carpetas internas, videos y archivos en `kebab-case` en inglés (`projects/proy_0001/videos/tech-evolution`, `brand/styles/tokens.css`).
  - Todas las variables de código, identificadores JS/TS, claves JSON, variables de composición de HyperFrames (`mainTitle`, `subtitle`, `accentColor`) y propiedades CSS (`--brand-primary`, `--brand-accent`) en **inglés**.
- **Contenido en pantalla de cada video**: en el idioma que solicite el usuario para ese video específico (español, inglés, etc.).
- **Comunicación con el usuario**: en **español**.

## Convenciones técnicas

- Las skills externas se registran automáticamente para Antigravity mediante `.agents/skills.json`:
  - `skills/hyperframes/skills` (HyperFrames core)
  - `skills/threejs-skills/skills` (Three.js 3D)
  - `skills/cinematic-skills/skills` (dirección de cámara y planos)
  - `skills/anthropic-skills/skills` (solo `webapp-testing`)
  - `skills/efectos-converzzo/plugins/efectos-converzzo/skills` (Efectos Converzzo: cámara, color, transiciones, tracking y motion graphics)
- Antes de renderizar un video a MP4 con HyperFrames, verifica que `ffmpeg` y `ffprobe` estén disponibles en el sistema (`npx hyperframes doctor --json` o `npm run check-skills`).
