# Carpeta de Skills

El contenido de esta carpeta está **ignorado por Git** (`.gitignore`) para evitar subir repositorios externos de skills al proyecto.

## Skills configuradas en `skills.manifest.json`

| Skill | Carpeta local (ignorada) | Repositorio oficial |
| :--- | :--- | :--- |
| **HyperFrames** | `skills/hyperframes` | https://github.com/heygen-com/hyperframes.git |
| **Three.js Skills** | `skills/threejs-skills` | https://github.com/CloudAI-X/threejs-skills.git |
| **Cinematic Skills** | `skills/cinematic-skills` | https://github.com/AustinZ21/cinematic-skills.git |
| **Web App Testing** | `skills/anthropic-skills` | https://github.com/anthropics/skills.git |
| **Efectos Converzzo** | `skills/efectos-converzzo` | https://github.com/productoraudiovisual-droid/efectos-converzzo.git |

## ¿Clonaste el proyecto en otra PC?

Verifica si tienes todas las skills requeridas ejecutando en la raíz del proyecto:

```bash
npm run check-skills
```

Para descargarlas automáticamente desde sus repositorios oficiales:

```bash
npm run setup:skills
```
