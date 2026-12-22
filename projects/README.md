# Projects Directory

Each subfolder under `projects/` is a self-contained project (brand, client, or channel) with its own identity, styles, references, shared assets, and HyperFrames videos. Projects only share the root tooling (`scripts/`, `skills/`, `.agents/`).

## Naming Standard (English)

- Folder and file names: `kebab-case` in English (e.g. `acme-brand`, `tech-evolution`, `brand/styles/tokens.css`).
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
- Brand logos, palettes, and media inside each `projects/<project-slug>/brand/` folder belong exclusively to that project; do not distort proportions, alter approved colors, or reuse them across unrelated projects.

## Create a New Project

```bash
npm run new:project -- my-project-slug
```

This creates:

```text
projects/my-project-slug/
├── project.config.json
├── brand/
│   ├── logos/
│   ├── fonts/
│   └── styles/
│       ├── tokens.css
│       └── theme.css
├── references/
├── shared-assets/
└── videos/
```
