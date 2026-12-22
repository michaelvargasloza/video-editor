# Video Editor con Google Antigravity + HyperFrames

Workspace multiproyecto para crear, editar y renderizar videos de forma automatizada usando **Google Antigravity** junto con **[HyperFrames](https://github.com/heygen-com/hyperframes)**, **Three.js** y dirección cinematográfica.

Inspirado en el flujo del video: [Google Antigravity now CREATES and EDITS videos for FREE](https://www.youtube.com/watch?v=whXvNH1cXv4).

---

## Requisitos previos

| Herramienta | Versión / Estado | Uso |
| :--- | :--- | :--- |
| **Node.js** | `>= 22.19` (requerido) | Ejecutar scripts del proyecto y CLI de HyperFrames |
| **Git** | Cualquiera reciente (requerido) | Clonar el proyecto y descargar skills externas |
| **FFmpeg y FFprobe** | Requerido para renderizar MP4 | Exportación de video y procesamiento de audio |
| **yt-dlp** | Opcional | Descargar videos de referencia en `projects/<project-slug>/references/` |

### Instalación rápida de FFmpeg en Windows

```powershell
winget install Gyan.FFmpeg
```

*(Luego reinicia la terminal para que `ffmpeg` y `ffprobe` queden disponibles en el `PATH`.)*

---

## Configuración en una PC nueva (después de clonar)

La carpeta `skills/` **no sube su contenido a Git** (está ignorada en `.gitignore`) para mantener el repositorio limpio y evitar duplicar proyectos externos.

Al clonar este repositorio en otra computadora:

1. **Verifica las skills y herramientas del entorno:**
   ```bash
   npm run check-skills
   ```
2. **Descarga todas las skills desde sus repositorios oficiales:**
   ```bash
   npm run setup:skills
   ```
3. **Prepara el navegador headless de renderizado (una única vez):**
   ```bash
   npx hyperframes browser ensure
   ```

> **Nota sobre Antigravity:** El archivo `AGENTS.md` indica al agente que verifique automáticamente si falta alguna skill al abrir el proyecto en otra PC y te avise para descargarla, mientras que `.agents/skills.json` registra automáticamente todas las skills una vez descargadas.

---

## Comandos disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run check-skills` | Verifica herramientas del sistema y que las skills de `skills.manifest.json` estén instaladas |
| `npm run setup:skills` | Descarga automáticamente las skills faltantes desde sus repositorios oficiales |
| `npm run new:project -- <project-slug>` | Crea la estructura aislada de un proyecto nuevo en `projects/<project-slug>/` |

---

## Skills utilizadas (no versionadas en Git)

Todas se declaran en `skills.manifest.json`, se descargan con `npm run setup:skills` y se registran en Antigravity vía `.agents/skills.json`:

| Skill | Uso | Repositorio oficial |
| :--- | :--- | :--- |
| **HyperFrames** | Motor HTML-a-video, timelines, vista previa y renderizado MP4 | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) |
| **Three.js Skills** | Escenas 3D, iluminación, materiales, shaders, animación y postprocesado | [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) |
| **Cinematic Skills** | Dirección de planos (`shot-director`) y pipeline `still-to-film` | [AustinZ21/cinematic-skills](https://github.com/AustinZ21/cinematic-skills) |
| **Web App Testing** | Verificación automatizada y pruebas visuales de apps/previews web locales | [anthropics/skills](https://github.com/anthropics/skills) (`webapp-testing`) |

---

## Estructura multiproyecto y estándar en inglés

Solo las herramientas de la raíz son compartidas. Cada proyecto/marca tiene su propia carpeta aislada dentro de `projects/`, siguiendo **inglés estándar** para carpetas, archivos (`kebab-case`), variables (`camelCase`) y tokens CSS (`--brand-*`).

```text
video-editor/
├── .agents/
│   └── skills.json                  # Registro compartido de skills para Antigravity
├── scripts/
│   ├── check-skills.mjs             # Verifica entorno y descarga skills faltantes
│   └── create-project.mjs           # Crea un nuevo proyecto aislado bajo projects/
├── skills/                          # Contenido ignorado por Git (solo se versiona README.md)
│   ├── README.md
│   ├── hyperframes/                 # (Ignorado) heygen-com/hyperframes
│   ├── threejs-skills/              # (Ignorado) CloudAI-X/threejs-skills
│   ├── cinematic-skills/            # (Ignorado) AustinZ21/cinematic-skills
│   └── anthropic-skills/            # (Ignorado) anthropics/skills (webapp-testing)
├── projects/                        # Proyectos independientes (uno por marca/cliente/canal)
│   ├── README.md
│   └── <project-slug>/              # Ej.: acme-brand/, documentary-lab/
│       ├── project.config.json      # Configuración del proyecto (name, resolution, fps)
│       ├── brand/                   # Identidad visual aislada del proyecto
│       │   ├── logos/               # Logos (SVG/PNG)
│       │   ├── fonts/               # Tipografías propias (.woff2 / .ttf)
│       │   └── styles/
│       │       ├── tokens.css       # Variables CSS del proyecto (--brand-primary, etc.)
│       │       └── theme.css        # Estilos base del proyecto
│       ├── references/              # Videos/capturas de referencia (binarios pesados ignorados)
│       ├── shared-assets/           # Recursos compartidos solo dentro de este proyecto
│       └── videos/                  # Composiciones HyperFrames de este proyecto
│           └── <video-slug>/        # Ej.: tech-evolution/
│               ├── index.html
│               ├── hyperframes.json
│               ├── package.json
│               ├── SPEC.md
│               ├── REVIEW.md
│               ├── compositions/
│               ├── src/
│               ├── assets/
│               └── output/          # (Ignorado por Git) Renders .mp4
├── .gitignore
├── AGENTS.md                        # Reglas del workspace y estándar en inglés
├── package.json
├── skills.manifest.json
└── README.md
```
