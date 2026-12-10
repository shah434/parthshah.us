# PRD — Personal Experience Site (Draft v0.1)

## Goal
A fast, lightweight, single-page site presenting my experience, results, and story.
Layout inspired by hiartem.com; color palette from michaelpumo.com. All copy and assets are my own.

## Audience
TBD — recruiters / freelance clients / general network.

## Sections (single page, anchor nav)
1. **Hero** — availability pill, name + title, one-line headline, location, CTAs.
2. **Work** — stat tiles (results first), "What I do", "How I work", experience timeline, companies list.
3. **Kind words** — 3–5 testimonials (drop if none).
4. **Story** — short narrative, 3–5 paragraphs.
5. **Contact CTA** — email, LinkedIn, GitHub.
6. **Footer** — © + back to top.

## Design
| Token | Dark (default) | Light |
|---|---|---|
| Background | `#000` | `#fff` |
| Surface | `#111` | `#f6f6f6` |
| Text | `#fff` | `#000` |
| Muted | `#808080` | `#808080` |
| Accent | `#fb8989` (peach) | `#0c8ce9` (blue) |
| Status dot | `#c1ffa5` (green) | same |

- Type: system font stack, light (300) display weights, fluid sizes.
- Theme toggle, persisted in localStorage.
- Subtle reveal-on-scroll; respects `prefers-reduced-motion`.

## Non-functional
- No framework, no build step: `index.html`, `styles.css`, `script.js`.
- Target total weight < 50 KB (no images yet).
- Accessible: semantic HTML, skip link, visible focus, AA contrast.
- Responsive down to 360 px.

## Open questions
- Final copy (name/title/headline, roles, stats, testimonials, story).
- Photo or text-only?
- Extra sections (Projects, Writing, Inspiration)?
- Hosting (GitHub Pages / Netlify / Vercel), analytics, résumé PDF, OG image.
