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
| **yt-dlp** | Opcional | Descargar videos de referencia en `projects/proy_XXXX/references/` |

### Instalación rápida de FFmpeg en Windows

```powershell
winget install Gyan.FFmpeg
```

*(Luego reinicia la terminal para que `ffmpeg` y `ffprobe` queden disponibles en el `PATH`.)*

---

## Configuración en una PC nueva (después de clonar)

La carpeta `skills/` **no sube su contenido a Git** (está ignorada en `.gitignore`) para mantener el repositorio limpio y evitar duplicar proyectos externos.

Al clonar este repositorio en otra computadora:

1. **Verifica las skills, herramientas y el modelo de subtítulos Parakeet:**
   ```bash
   npm run check-skills
   ```
2. **Descarga todas las skills faltantes y el modelo HyperFrames Parakeet:**
   ```bash
   npm run setup:skills
   ```
   *(O si solo falta Parakeet: `npx hyperframes models install parakeet`)*
3. **Prepara el navegador headless de renderizado (una única vez):**
   ```bash
   npx hyperframes browser ensure
   ```

> **Nota sobre Antigravity:** El archivo `AGENTS.md` indica al agente que verifique automáticamente si falta alguna skill o el modelo local de subtítulos **HyperFrames Parakeet** (`parakeet-tdt-0.6b-v3`) al abrir el proyecto en otra PC y te avise para instalarlo, mientras que `.agents/skills.json` registra automáticamente todas las skills una vez descargadas.

---

## Comandos disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run check-skills` | Verifica herramientas del sistema, las skills de `skills.manifest.json` y el modelo local HyperFrames Parakeet |
| `npm run setup:skills` | Descarga automáticamente las skills faltantes e instala HyperFrames Parakeet si falta |
| `npm run new:project -- --resolution <preset\|WxH>` | Crea el siguiente proyecto correlativo (`proy_XXXX`) con la resolución indicada (`9:16`, `16:9`, `1:1`, `4:5`, `4k` o `WxH`) |
| `npm run new:project -- --resolution 9:16 --name "Nombre"` | Crea el siguiente proyecto correlativo con resolución y nombre descriptivo en `project.config.json` |
| `npm run new:project -- --list` | Lista los proyectos existentes y muestra cuál sería el próximo ID correlativo |

---

## Skills utilizadas (no versionadas en Git)

Todas se declaran en `skills.manifest.json`, se descargan con `npm run setup:skills` y se registran en Antigravity vía `.agents/skills.json`:

| Skill | Uso | Repositorio oficial |
| :--- | :--- | :--- |
| **HyperFrames** | Motor HTML-a-video, timelines, vista previa y renderizado MP4 | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) |
| **Three.js Skills** | Escenas 3D, iluminación, materiales, shaders, animación y postprocesado | [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) |
| **Cinematic Skills** | Dirección de planos (`shot-director`) y pipeline `still-to-film` | [AustinZ21/cinematic-skills](https://github.com/AustinZ21/cinematic-skills) |
| **Web App Testing** | Verificación automatizada y pruebas visuales de apps/previews web locales | [anthropics/skills](https://github.com/anthropics/skills) (`webapp-testing`) |
| **Efectos Converzzo** | Pack de 57 efectos de video, cámara, color, transiciones, tracking y motion graphics | [productoraudiovisual-droid/efectos-converzzo](https://github.com/productoraudiovisual-droid/efectos-converzzo) |

---

## Estructura multiproyecto y estándar en inglés

Solo las herramientas de la raíz son compartidas. Cada proyecto nuevo se crea con nombre correlativo `proy_XXXX` dentro de `projects/` (`proy_0001`, `proy_0002`, ..., `proy_0090`), manteniendo **inglés estándar** para carpetas internas, archivos (`kebab-case`), variables (`camelCase`) y tokens CSS (`--brand-*`).

> **Privacidad y GitHub:** Todo el contenido creado dentro de `projects/` (`projects/proy_XXXX/`) está **excluido en `.gitignore`** (`projects/*` + `!projects/README.md`) para garantizar que **ningún proyecto, recurso de cliente ni render se suba a GitHub**. Solo se versiona `projects/README.md` y la infraestructura compartida del editor.

```text
video-editor/
├── .agents/
│   └── skills.json                  # Registro compartido de skills para Antigravity
├── scripts/
│   ├── check-skills.mjs             # Verifica entorno y descarga skills faltantes
│   └── create-project.mjs           # Crea un nuevo proyecto correlativo (proy_XXXX) bajo projects/
├── skills/                          # Contenido ignorado por Git (solo se versiona README.md)
│   ├── README.md
│   ├── hyperframes/                 # (Ignorado) heygen-com/hyperframes
│   ├── threejs-skills/              # (Ignorado) CloudAI-X/threejs-skills
│   ├── cinematic-skills/            # (Ignorado) AustinZ21/cinematic-skills
│   ├── anthropic-skills/            # (Ignorado) anthropics/skills (webapp-testing)
│   └── efectos-converzzo/           # (Ignorado) productoraudiovisual-droid/efectos-converzzo
├── projects/                        # Contenido ignorado por Git (solo se versiona README.md; ningún proyecto sube a GitHub)
│   ├── README.md
│   └── proy_0001/                   # (Ignorado) Siguiente correlativo automático (ej. proy_0001, proy_0090)
│       ├── project.config.json      # Configuración del proyecto (id, name, resolution, fps)
│       ├── brand/                   # Identidad visual aislada del proyecto
│       │   ├── logos/               # Logos (SVG/PNG)
│       │   ├── fonts/               # Tipografías propias (.woff2 / .ttf)
│       │   └── styles/
│       │       ├── tokens.css       # Variables CSS del proyecto (--brand-primary, etc.)
│       │       └── theme.css        # Estilos base del proyecto
│       ├── memory/                  # Memoria, specs y aprendizajes exclusivos del proyecto
│       │   ├── SPEC.md              # Especificación viva, reglas visuales y autorizaciones
│       │   ├── CHANGELOG.md         # Historial cronológico de cambios del proyecto
│       │   └── LEARNINGS.md         # Observaciones, feedback y mejoras aprendidas
│       ├── references/              # Videos/capturas de referencia del proyecto
│       │   └── README.md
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
│               └── output/          # Renders .mp4 locales
├── .gitignore
├── AGENTS.md                        # Reglas del workspace y estándar de nombres
├── package.json
├── skills.manifest.json
└── README.md
```
