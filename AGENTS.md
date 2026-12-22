# Reglas del Proyecto: Video Editor (Antigravity + HyperFrames)

## Verificación obligatoria de skills al iniciar

El contenido de la carpeta `skills/` está excluido en `.gitignore` para evitar subir repositorios externos a Git.

**Antes de crear, editar o renderizar videos en este repositorio (especialmente en una PC nueva o recién clonada):**

1. Verifica si existen todas las skills declaradas en `skills.manifest.json` (`hyperframes`, `threejs-skills`, `cinematic-skills` y `webapp-testing`), o ejecuta `npm run check-skills`.
2. **Si falta alguna skill requerida**, detente y avisa inmediatamente al usuario:
   - Indica claramente qué skill(s) faltan.
   - Muestra el enlace al repositorio oficial indicado en `skills.manifest.json`.
   - Ofrécele ejecutar `npm run setup:skills` para descargarlas automáticamente desde sus repositorios oficiales.
3. No intentes crear ni subir manualmente los archivos internos de `skills/` al repositorio Git del proyecto.

## Arquitectura multiproyecto y aislamiento

Este repositorio es un **editor de videos multiproyecto**. Solo las herramientas de la raíz (`scripts/`, `skills/`, `.agents/`) son compartidas.

- Cada proyecto/marca/cliente vive completamente aislado en `projects/<project-slug>/`:
  - `project.config.json`: configuración por defecto del proyecto (resolución, fps, rutas de marca).
  - `brand/logos/`, `brand/fonts/`, `brand/styles/tokens.css`, `brand/styles/theme.css`: identidad visual exclusiva de ese proyecto.
  - `references/`: videos de referencia, guiones o capturas de estilo propios de ese proyecto (los archivos multimedia pesados son ignorados por Git).
  - `shared-assets/`: recursos reutilizables únicamente dentro de ese proyecto.
  - `videos/<video-slug>/`: cada composición HyperFrames independiente (con su `index.html`, `compositions/`, `src/`, `assets/`, `SPEC.md`, `REVIEW.md` y `output/`).
- No mezcles logos, estilos ni assets entre proyectos distintos.
- Para crear un proyecto nuevo usa `npm run new:project -- <project-slug>`.

## Estándar de nombres (Inglés) e idioma de comunicación

- **Estándar técnico obligatorio en inglés**:
  - Todas las carpetas y archivos en `kebab-case` en inglés (`projects/documentary-lab/videos/tech-evolution`, `brand/styles/tokens.css`).
  - Todas las variables de código, identificadores JS/TS, claves JSON, variables de composición de HyperFrames (`mainTitle`, `subtitle`, `accentColor`) y propiedades CSS (`--brand-primary`, `--brand-accent`) en **inglés**.
- **Contenido en pantalla de cada video**: en el idioma que solicite el usuario para ese video específico (español, inglés, etc.).
- **Comunicación con el usuario**: en **español**.

## Convenciones técnicas

- Las skills externas se registran automáticamente para Antigravity mediante `.agents/skills.json`:
  - `skills/hyperframes/skills` (HyperFrames core)
  - `skills/threejs-skills/skills` (Three.js 3D)
  - `skills/cinematic-skills/skills` (dirección de cámara y planos)
  - `skills/anthropic-skills/skills` (solo `webapp-testing`)
- Antes de renderizar un video a MP4 con HyperFrames, verifica que `ffmpeg` y `ffprobe` estén disponibles en el sistema (`npx hyperframes doctor --json` o `npm run check-skills`).
