# Projects Directory

Each subfolder under `projects/` is a self-contained project (brand, client, or channel) with its own identity, styles, references, shared assets, and HyperFrames videos. Projects only share the root tooling (`scripts/`, `skills/`, `.agents/`).

> **Never committed to GitHub:** Everything inside `projects/` except this `projects/README.md` is ignored by `.gitignore` (`projects/*` + `!projects/README.md`). No individual project (`proy_XXXX/`), brand asset, memory file, or video render will be uploaded to GitHub.

## Naming Standard

- Project root folders: correlative format `proy_XXXX` (zero-padded 4 digits, starting at `proy_0001`; e.g. if `proy_0089` is the highest existing folder, the next one is `proy_0090`).
- Internal folders, video folders, and file names: `kebab-case` in English (e.g. `projects/proy_0001/videos/tech-evolution`, `brand/styles/tokens.css`).
- Variables, config keys, CSS custom properties, and code identifiers: English (`camelCase` in JS/JSON, `--brand-*` in CSS).
- On-screen video copy (titles, captions, narration): whatever language the video requires.

## Brand Logos Convention (`brand/logos/`)

Use vector `.svg` files whenever possible and follow standard lowercase `kebab-case` naming:

| File | Purpose |
| :--- | :--- |
| `logo-primary.svg` | Official full-color logo for light/neutral backgrounds |
| `logo-positive.svg` | Dark monochrome version for light backgrounds |
| `logo-negative.svg` | Pure white inverted version for dark backgrounds |
| `isotype-primary.svg` | Full-color brand mark/icon without text |
| `isotype-white.svg` | White monochrome brand mark/icon for dark backgrounds |

## Brand Tokens & Ownership

- Define colors in HEX format following the 60-30-10 balance (`--brand-bg`, `--brand-surface`, `--brand-ink`, `--brand-border`, `--brand-primary`, `--brand-accent`) plus semantic tokens (`--brand-success`, `--brand-warning`, `--brand-danger`, `--brand-info`).
- Keep typography to a maximum of two families by default (`--brand-font-display` and `--brand-font-sans`).
- Brand logos, palettes, memory docs, and media inside each `projects/proy_XXXX/` folder belong exclusively to that project; do not reuse assets or learnings across projects unless the user explicitly confirms it (and log any approved cross-project reuse in `memory/SPEC.md` and `memory/CHANGELOG.md`).

## Create a New Correlative Project

```bash
# Check existing projects and the next correlative ID
npm run new:project -- --list

# Create the next correlative project automatically (e.g. proy_0001)
npm run new:project -- --resolution 9:16

# Create the next correlative project with resolution and display name in project.config.json
npm run new:project -- --resolution 16:9 --name "Client Name"
```

Supported `--resolution` presets:

- `9:16` — `1080x1920` vertical (TikTok, Instagram Reels, YouTube Shorts)
- `16:9` — `1920x1080` horizontal (YouTube, web, presentations)
- `1:1` — `1080x1080` square (Instagram feed, LinkedIn)
- `4:5` — `1080x1350` vertical (Instagram/Facebook posts)
- `4k` — `3840x2160` horizontal (YouTube 4K, large screen)
- `<width>x<height>` — custom resolution (e.g. `1280x720`)

This creates:

```text
projects/proy_0001/
├── project.config.json
├── brand/
│   ├── logos/
│   │   └── .gitkeep
│   ├── fonts/
│   │   └── .gitkeep
│   └── styles/
│       ├── tokens.css
│       └── theme.css
├── memory/
│   ├── SPEC.md
│   ├── CHANGELOG.md
│   └── LEARNINGS.md
├── references/
│   └── README.md
├── shared-assets/
│   └── .gitkeep
└── videos/
    └── .gitkeep
```
