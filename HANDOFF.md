# Handoff — Parth Shah personal experience site

_Last updated: 2026-12-10_

A single-page personal site covering experience, results, side projects, talks, testimonials, a personal story, and life outside work.
- **Layout and feel:** inspired by hiartem.com.
- **Colours:** from michaelpumo.com.
- **Copy and assets:** all original. Live at **https://parthshah.us** (Cloudflare). Real content is in; see §10 for what is still missing.

---

## 1. Files

| File | What it is |
|---|---|
| `index.html` | All markup and content (~16 KB) |
| `styles.css` | All styles: theme tokens, layout, motion, responsive rules (~31 KB) |
| `script.js` | Progressive enhancements: theme toggle, reveals, count-up, scroll effects, tilt, nav state (~9 KB) |
| `fonts/` | Self-hosted Inter, Satoshi and Instrument Sans italic (variable), latin subset (~122 KB) |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `site.webmanifest` | Peach "PS" icon set in Satoshi (browser tab, Google, iPhone, Android). Rebuild with `tools/make-icon.py` |
| `og.jpg` | 1200×630 social share image (name + "Work, talks & things I build") |
| `tools/optimize-images.py` | Turns a photo into AVIF/WebP/JPEG in two sizes under `images/`, strips GPS/metadata, prints the `<picture>` HTML |
| `tools/make-icon.py` | Builds the icon set from the site font (needs Pillow + fontTools + skia-pathops) |
| `wrangler.jsonc`, `.assetsignore`, `_headers` | Cloudflare deploy config, the list of files that never upload, and security/caching headers (CSP, HSTS…) |
| `images/` | All site photos (headshot, stage-*, ofs-*, app-*) plus `logos/` |
| `robots.txt`, `sitemap.xml` | Crawl rules and the single-URL sitemap |
| `PRD.md` | Original product brief (v0.1). **Out of date**: this handoff supersedes it |
| `HANDOFF.md` | This document |
| `.claude/launch.json` | Local preview config for Claude Code: attaches to a server already running on :8080 |

- No framework, build step, or npm. Open it, edit it, ship it.
- Total ~56 KB uncompressed (roughly 15 KB gzipped), plus web fonts.

## 2. Running it locally

```bash
cd ~/Desktop/Claude/Web/parth-shah-site && python3 -m http.server 8080
```

Then open http://localhost:8080.

> **Why `launch.json` only attaches:** macOS privacy protection stops Claude Code's preview launcher (and any Python it starts) from reading `~/Desktop`.
> So the server is started from a shell (or by Claude with the Bash tool), and `launch.json` just points the preview at http://localhost:8080.

## 3. Deploying (Cloudflare)

- Hosted on **Cloudflare Workers static assets**, project `parthshah-site`, custom domain **parthshah.us** (registered at Cloudflare Registrar on 2026-11-19).
- Deploy from the site folder: `npx wrangler deploy` (logged in to the site owner's Cloudflare account; `npx wrangler whoami` to check).
- **Rule:** change locally first, preview, and deploy only when Parth says "ship".
- `.assetsignore` keeps HANDOFF.md, PRD.md, tools/, .claude/ and config files from being uploaded (they 404 on the live site).
- `_headers` sets the security headers. The **CSP pins the inline theme script in `<head>` by its sha256 hash**: if you edit that script, recompute the hash (command in `_headers`) or the light theme stops loading before paint. Cloudflare Web Analytics is allowed in the CSP.
- DNS: `www.parthshah.us` redirects to the root (redirect rule in the dashboard). Email: SPF `-all`, DMARC `p=reject`, null MX, so nobody can send mail as @parthshah.us.

---

## 4. Page structure (top → bottom)

| # | Section | `id` | Background | Notes |
|---|---|---|---|---|
| — | Header | — | blurred, sticky | Logo "PS", nav (6 links), theme toggle |
| — | Hero | `#top` | plain | Name + italic title, lede, location, 2 CTAs, headshot, **3 hero cards**. The "How I got here" card has two lines: STUDY (Ohio State · Engineering → UCLA · MBA) and WORK (Dow → Swift → Salesforce) |
| 01 | Work | `#work` | plain | 4 count-up stats, What I do / How I work, experience timeline, logo row. Work items without a URL are plain text (`.t-plain`) |
| 02 | Vibe coded apps | `#apps` | alt | 3 cards: **Food Label Check** (In progress, Try it → isitjain.us, Code), **Samta, a faith & food assistant** (Live, Code), **Reps & Recipes** (Live, demo link + click-to-reveal demo password) |
| 03 | Talks | `#talks` | plain | 4-photo grid + 5 main keynotes. Event line ends with a Salesforce/MuleSoft logo; city pill turns peach as each row scrolls in |
| — | Kind words | `#words` | — | **Hidden** (commented out in index.html) until there are real quotes |
| 04 | Story | `#story` | plain | Curiosity opener + 4 paragraphs, scroll-lit word by word; 6 key phrases (`span.key`) turn peach as they light |
| 05 | Life off-screen | `#offscreen` | alt | Stand-up, Museums/art/yoga, Giving back (no photo yet). Compact: 4:3 tiles on desktop, list rows on phones |
| — | Contact | `#contact` | plain | "Let's **build and market** something *together*." + Email / Call or text (revealed only on hover/focus/tap) / LinkedIn / GitHub |
| — | Footer | — | — | © year (auto) + Back to top |

The hero cards link to:
- "Where I help" → `#work`
- "How I got here" → `#story`
- "Life off-screen" → `#offscreen`

---

## 5. Design system

### Colour tokens (in `:root` / `html.theme-light` in `styles.css`)

| Token | Dark (default) | Light | Used for |
|---|---|---|---|
| `--bg` | `#000` | `#fff` | Page background |
| `--surface` | `#111` | `#f6f6f6` | Alt sections, cards |
| `--text` | `#fff` | `#000` | Body text |
| `--muted` | `#808080` | `#666` | Secondary text (darkened in light mode for AA contrast) |
| `--accent` | `#fb8989` peach | `#0c8ce9` blue | Fills: buttons, dots, lines, borders |
| `--ink` | = accent | `#0568b8` | **Accent used as text**: eyebrows, links on hover, serif heading words. Darker blue to pass AA |
| `--line` | white 10% | black 10% | Borders and dividers |

- Palette extras: pink `#ffa4d2`, purple `#f1a3ff`, green `#c1ffa5`. They're used in gradients and the status dot.
- The theme is saved in `localStorage` and applied before first paint, so there's no flash. Switching animates as a circular wipe from the toggle (View Transitions API).

### Typography

- **Inter** (variable, 300–600): all UI and body text (`--font`).
- **Satoshi** (variable weight, optical size fixed at 72): headlines and numbers (`--display`). Kept light on purpose; the owner liked it "but less bold":
  - the name `.display` at 400, section headings `.h2` and stat numbers at 350
- **Accent words** (`--italic` now points at `--display`): the peach words in headings are upright Bricolage; colour alone sets them apart. No italics. Tried and rejected Dec 2026: Instrument Sans italic (original), Caveat (handwritten, clashed). A side-by-side comparison lives at `.claude/font-preview.html` (local only).
- The name is weight 500 and much bigger; `.h2` headings are weight 500.
- Both are **self-hosted** in `/fonts` (`@font-face` at the top of `styles.css`, `display: swap`) and preloaded (~122 KB total). No requests go to Google. Metric-matched Arial fallbacks (`Inter Fallback`, `Bricolage Fallback`, `Italic Fallback`, measured with `size-adjust`/`ascent-override`) keep text the same size before and after the fonts load. Only the latin subset is included.
- Rejected: Geist + Instrument Serif italic (owner disliked it). Other options compared: Inter Tight, Plus Jakarta Sans, Space Grotesk + JetBrains Mono, Fraunces + Inter.

### Spacing and motion tokens

- `--gutter`: `clamp(1.25rem, 4vw, 3rem)`
- `--max`: `72rem`
- `--spring`: `cubic-bezier(.34,1.56,.64,1)` (overshoot)
- `--ease-out`: `cubic-bezier(.2,.8,.2,1)`

---

## 6. Motion inventory

| Effect | Where | How |
|---|---|---|
| Headline word reveal | Hero `h1` | JS splits words → CSS staggered slide-up |
| Section reveal | Every direct child of `.section .wrap` | IntersectionObserver adds `.in` |
| Hero card entrance | 3 cards | `card-in` keyframes (from-only, so each lands on its own tilt `--rot`) |
| Card idle loops | Chips bob, photos sway. The "How I got here" card stays still until hovered | CSS infinite animations, **paused when the hero is off-screen** (`.hero.paused`) |
| Card hover | Desktop only | Straightens, lifts, cursor spotlight, label rolls up, arrow rotates, chips scatter, path fills node by node and the last node pulses, photos fan out |
| 3D tilt | Hero cards + photo | Pointer position → `--rx` / `--ry`. Only on a fine pointer (mouse) |
| Photo entrance | Hero photo | CSS |
| Count-up stats | Work stats | JS, eased over 1.6s. Keeps prefix/suffix (`$`, `+`, `%`) |
| Timeline draw-in | Experience | Scroll-driven line (`--p`). Dots light up as you pass |
| Scroll-lit story | Story prose | Words go from 18% to 100% opacity with scroll |
| Progress bar | Top of page | 2px gradient bar tied to scroll position |
| Theme wipe | Toggle | View Transitions circle clip |
| App card hover | Apps | Card lifts, mock window slides up |
| Talk row hover | Talks | Accent bar grows, text nudges right, type tag highlights |
| Work links | Experience roles | Links cascade in just after their role slides in. "+ N more" reveals the rest with the same cascade. Hover: tinted wash sweeps in, accent bar, text nudges right, arrow fills |
| Inline video | Talks | Player fades/slides in under the talk when "Watch" is clicked |

**Hover rules and reduced motion**
- All hover effects are wrapped in `@media (hover: hover)`, so they don't stick after a tap on phones.
- `prefers-reduced-motion` turns off every animation and transition and shows final states. Count-up shows final numbers, the story is fully lit, and the timeline is drawn.

### 6a. Talks → YouTube at a specific time

Paste the YouTube URL into a talk's Video link. `script.js` handles the rest.

- **Accepted formats:**
  - `youtu.be/ID?t=754`
  - `youtube.com/watch?v=ID&t=12m34s` (also `1h2m3s` and `754s`)
  - `/live/ID?t=…`
  - `/embed/ID?start=…`
  - `#t=2m`
  - `m.` and `www.` hosts
- **Link label:** becomes **"▶ Watch · 12:34"**, with the screen-reader label "Watch from 12:34". With no time it reads "▶ Watch".
- **Click:** a 16:9 player opens inside that talk row, starting at that second. It uses `youtube-nocookie.com` and loads only on click, so there's no page-weight or tracking cost until then.
  - Only one player is open at a time.
  - The link changes to "✕ Close video".
  - An "Open on YouTube ↗" link sits under the player.
- **Opening in a new tab:** Cmd/Ctrl/Shift-click or middle-click still opens YouTube in a new tab, at the same time.
- **Without JavaScript:** it's a normal link to YouTube at that time.
- **Other links:** non-YouTube links (slides, Vimeo, event pages) are left as plain links.
- **Several moments from one talk:** add another `<a>` with a different `t=` in the same `.talk-links`.

The example links in `index.html` use fake IDs (`VIDEO_ID_1`, …), so the player opens but shows nothing until real IDs go in. URL parsing was unit-tested against all the formats above.

---

## 7. Responsive behaviour

| Width | Behaviour |
|---|---|
| ≥ 940px | Hero: text + photo side by side. Cards in an overlapping, rotated pile. Full nav in header |
| 761–939px | Hero still two columns (smaller photo). Cards in a loose row of three. Full nav |
| ≤ 760px | Nav becomes a **swipeable second row** under the logo. The active link auto-scrolls into view. Talks rows stack |
| ≤ 639px | Hero single column, shorter, photo 13.5rem. Cards become a **horizontal swipe row** that bleeds to the screen edges (scroll-snap) |
| ≤ 560px | Experience timeline stacks date over role |

**Checked** at 320, 375, 660, 768 and 1280px, in dark and light themes:
- no horizontal scrolling
- all links and buttons ≥ 44px tall
- no console errors

## 8. Accessibility work done

- Skip link, semantic landmarks, visible focus ring (`--ink`).
- AA contrast for text in both themes.
- Theme toggle exposes `aria-pressed`. The nav marks the current section with `aria-current`. The logo has an accessible name.
- The split headline keeps its full text in `aria-label`, and the decorative visuals are `aria-hidden`.
- Anchor links clear the sticky header (`scroll-margin-top`).
- `color-scheme` set for native controls. iOS tap highlight removed.

---

## 8a. SEO

What's in place:
- **Head:** `<title>` in "Name — Role" form, meta description, `rel=canonical`, author, SVG favicon + apple-touch-icon.
- **Social:** Open Graph `profile` tags with `og.jpg` (1200×630, with alt text) and a `summary_large_image` Twitter card.
- **Structured data:** JSON-LD `ProfilePage` → `Person` (name, job title, employer, city, skills, photo, `sameAs` LinkedIn/GitHub). Google uses this to connect the page to your profiles.
- **Crawling:** `robots.txt` (allow all) + `sitemap.xml`.
- **Speed:** self-hosted, preloaded fonts; no third-party requests on load. YouTube only loads when a video is clicked.
- **Semantics:** one `h1`, ordered `h2`/`h3`, landmarks, and all content is in the HTML (JS only animates it).

**Before launch (required):**
1. Replace `https://www.example.com/` with your domain in `index.html` (canonical, og:url, og:image, JSON-LD), `robots.txt` and `sitemap.xml`.
2. Fill the placeholders in the title, meta description, og:description and the JSON-LD block. Keep them matching the visible page.
3. Add your photo with `python3 tools/optimize-images.py photo.jpg hero`. The JSON-LD already points to `images/me-800.jpg`.
4. Update `dateModified` (JSON-LD) and `lastmod` (sitemap) when you make big changes.

**After launch:** add the site to Google Search Console and submit the sitemap. Link to it from LinkedIn, GitHub and speaker/app pages. Test the share card with LinkedIn Post Inspector, and the JSON-LD with Google's Rich Results Test.

**Later:** to rank for individual talks or projects, give each its own page (e.g. `/talks/slug`) and add it to the sitemap.

---

## 8b. Spam protection for email and phone

- The address and number are **not in the HTML at all**. They live in `CONTACT` in `script.js`, split into pieces so regex scrapers don't match them.
- The links start as `#contact`. The real `mailto:` / `tel:` link and the visible address/number are built only when a person hovers, focuses or touches a link. Bots that only read the HTML never see them, and bots that run JS but never interact still see `#contact`.
- Without JavaScript, a `<noscript>` note points people to LinkedIn.
- This stops the vast majority of harvesters, not a determined human. For extra safety:
  - Use an alias that forwards to your inbox (e.g. hello@yourdomain), so you can change it if it gets spam.
  - Consider leaving the phone off (`phone: []`) and sharing it after first contact. A public phone number attracts robocalls more than email attracts spam.
  - Don't add email or phone to the JSON-LD block.

## 9. Changelog (what was built, in order)

1. **Draft:** hero, work (stats, what/how, timeline, logos), testimonials, story, contact, footer; dark/light themes.
2. **Hero cards:** "Where I help / How I got here / Life off-screen", with hiartem-style motion and an overlapping pile layout.
3. **Motion pass:**
   - headline reveal
   - count-up stats
   - timeline draw-in
   - scroll-lit story
   - progress bar
   - circular theme wipe
4. **Photo placeholder** on the right of the hero, with spinning badge.
5. **Expert audit and mobile fixes:**
   - removed horizontal overflow
   - grids safe at 320px
   - mobile nav added (previously hidden)
   - 44px tap targets
   - touch-safe hover
   - light-mode contrast tokens (`--ink`, darker `--muted`)
   - anchor offset under the sticky header
   - tablet two-column hero
   - pausing off-screen loops
   - ARIA states
6. **Design refinement:**
   - Geist + Instrument Serif type pairing with serif accent words
   - tablet card row and phone swipe row (fixes overlapping cards hiding content)
   - shorter phone hero
   - favicon (inline SVG "PS")
   - Open Graph / Twitter tags
7. **New sections:** Vibe coded apps (`#apps`) and Talks (`#talks`); the sections were renumbered 01–06 and the alternating backgrounds rebalanced. The swipeable mobile nav now starts below 760px, so the 7-link nav fits.
8. **Talks video:** YouTube links with a start time play inline from that moment (§6a).
9. **Bolder hero (tried, then reverted):** a bigger name, gradient title, glow aura and a tilted skills ticker band were added and then fully removed at the owner's request. The owner disliked the ticker band and wants the hero cards visible on the first screen. Don't reintroduce either.
10. **Hero cleanup:** removed the spinning "open to work" badge from the photo. The "How I got here" card no longer animates on its own; it plays only on hover.
11. **Hero fits the first screen:** on desktop (≥940px), headline size, spacing, photo size and the card pile scale with the window height, so all three cards are fully visible down to about 1000×700. Checked at 1000×698, 1280×720 and 1440×900. The owner wants the cards fully visible, not cut off.
12. **Experience work links:** stacked links under each role (kind tag · title · ↗) with a hover animation. They were first built behind a "Selected work +" toggle, which was then removed so the links always show. Roles with more than 3 links show the first 3 plus a "+ N more" button (`SHOW` in `script.js`).
13. **SEO pass:** self-hosted fonts, canonical/OG/Twitter tags, share image, favicon files, ProfilePage/Person JSON-LD, robots.txt and sitemap.xml (§8a).
14. **Speed + privacy:** metric-matched fallback fonts (no text jump on load), image optimizer script and `<picture>` setup (hero loads first, the rest lazy-load), email/phone moved out of the HTML and revealed on interaction (§8b).
15. **Resume copy:** page filled from the PMM resume; hero headline kept to 2 lines so the cards still fit at 1280×720.
16. **Photo, chips, fonts, pill:** headshot added via the optimizer; "Where I help" chips grouped under Product (AI agents, Search, Data, Automation) and PMM (Launches, Positioning, GTM); fonts switched to Inter + Satoshi at light weights; pill reworded to a subtle "Exploring what's next" with a static dot (owner wanted it subtle, not "Open to new opportunities").
17. **Italic accents, spacing, contact:** accent words switched to Instrument Sans italic; section padding and large margins cut ~40% (owner asked to remove extra spacing); contact briefly rebuilt as large cards, then reverted to the original buttons (owner: "too much space"); email and phone show only on hover, focus or tap, as before. Hero pill removed entirely; "Where I help" hover now just brightens all chips together (the owner disliked several chips lighting up at once).
18. **Tighter page, smaller photo, bigger cards:** section padding, heading margins, stat boxes, timeline/talk rows, quotes, story paragraphs and footer all tightened again (owner: "remove the extra spaces everywhere"). Contact back to hover-only reveal. Hero photo capped at 18rem desktop / 14rem tablet / 11rem phone (`sizes` updated); desktop hero cards widened 20rem → 23rem and taller (`--card-h` up to 12.5rem), fanned out at 21.5% / 50% / 78.5% so chips are not covered. Still fits the first screen at 1280×720.
19. **Buttons + LinkedIn:** new `--on-accent` token (black in dark mode, white in light mode) so filled buttons ("Get in touch", "Email me") have white text on blue in light mode. Contact-row outline buttons stay plain and fill with the accent on hover/keyboard focus. The nav "Contact ↗" link and the hero "Get in touch ↗" button now open LinkedIn in a new tab (nav highlighter skips non-`#` links); the bottom contact section is unchanged.
20. **Real logos:** the text-only logo row is now SVG logos in `images/logos/` (Salesforce, AT&T, DirecTV, Dow, UCLA Anderson, Ohio State from Wikimedia Commons, all public domain; MuleSoft icon from Simple Icons, CC0, recolored #00A0DF and paired with a text label). They show in one muted tone via a CSS filter that keeps knocked-out lettering readable; on hover each sits on a white chip in its real colors. Heights are tuned per logo with `--h` on `.logo-*`. Trademarks belong to their owners; used only to show where Parth worked or studied.

---

21. **Hosting:** moved to `~/Desktop`, deployed to Cloudflare at parthshah.us; private files excluded; CSP/HSTS/security headers; www redirect; email-spoofing DNS records.
22. **Icon:** peach "PS" tile drawn from the site font, full icon set + web manifest.
23. **Contact buttons:** all outlined; fill peach and show the email/number only while hovered or focused, then revert.
24. **On stage:** 4-photo grid (keynote, sharks moment, in-the-round hall, group with Parker Harris) and the 5 real main keynotes (Data 360 titles, cities in pills, brand logos).
25. **Story:** rewritten in Parth's voice, curiosity opener, paying-it-forward close, highlighted key phrases; unlit text at 35% (was 18%) so it reads before it lights up.
26. **Life off-screen:** real photos (stand-up, eye painting), regrouped tiles, compact layout.
27. **Apps:** three real apps from GitHub (shah434) with screenshots; short one-line blurbs; demo password kept out of the HTML (`DEMO_PASS` in script.js, shown + copied on click).
28. **Cleanup:** Kind words hidden, dead `#` links removed, GitHub button → github.com/shah434 (also in JSON-LD `sameAs`).
29. **Tried and rejected:** logos inside the "How I got here" card (wordmarks unreadable at that size). Keep text labels.
30. **Polish:** career card shows the degree under each school (Ohio State / Engineering, UCLA / MBA), all labels under the dots with more space between the lines; MuleSoft no longer highlighted in the story; stand-up photo background blurred (Apple Vision person mask, background-only blur so there is no halo).

31. **Simplify pass (Dec 2026, inspired by hiartem.com):**
    - Nav: PS | Work · Talks · Story … Get in touch! | LinkedIn, GitHub icons, theme toggle (icons hide on phones).
    - Hero: big bold name, one sentence ("AI product marketer with 10 years of…"), location line under it; bigger hero cards: My expertise · My experience (Dow → Swift → Salesforce) · My foundation (Ohio State → UCLA logos). My experience links to `#receipts`.
    - Headlines tell one story: Let's talk results. → And the receipts… → Because I'm a marketer and a builder. → It's how I tell the product story on stage. → How a chemical engineer got here. → And what keeps me curious. → Let's build and market something together.
    - Results: one intro paragraph (formula sentence lights up peach on scroll via `.scroll-lit`), then 3 stats with one-line explanations. Quote carousel removed. Salesforce pipeline numbers removed (proprietary).
    - Experience: one row per launch with asset chips (Keynote, Demo, Press…); company logos inline after each company; Swift links to swifteducation.com.
    - Keynote titles rewritten in plain language. Phone number removed from the site entirely; only email remains behind the "Email me" button.
    - Footer: "Built with Claude and human judgment".

32. **Stage + polish (Dec 2026):**
    - Stage now sits right under "And the receipts…" (no eyebrow number): heading "All told on the main stage as a product story, 5+ times.", the original 4-photo grid, then a panel with the keynote list and a small outline map (`tools/make-outline.py` prints the path and pin %s). Hover/focus/tap a city in the list or on the map to show its talk title and event. Photos are deliberately not tied to cities.
    - Nav: Work · Apps · Story · Life (Stage is reached from Work) (scrolls sideways on phones). Sections open with a faint pink wash; "And the receipts…" is its own band (`#experience`).
    - Salesforce logo only on the Director role. UCLA logo shows its colours on hover. Samta has a Website link (asksamta.com); app tags updated.
    - Local-only comparison pages live in `.claude/*.html` (never deployed, not committed).

## 10. Content checklist (still open)

- [ ] **Quotes:** the Results quote carousel was removed (Dec 2026). The old Kind words section is still commented out in `index.html` if real quotes arrive.
- [ ] **Giving back photo** (cat / shelter), 4:5 or square.
- [ ] **Talk videos:** YouTube links with a start time if any keynote recordings are public (they play inline, see §6a).
- [ ] **Résumé PDF:** save as `Parth-Shah-Resume.pdf` in the site folder and un-comment the two résumé buttons (the phone number is no longer on the site; keep it off the PDF too).
- [ ] **Samta (faith & food) Try link** if it has its own public number/page.
- [x] hello@parthshah.us via Cloudflare Email Routing (forwards to the owner's inbox); the site shows only this address.

## 11. Known gaps and ideas

- **Real content** is the biggest remaining item. Placeholders make it read like a template.
- **Not tested on a real phone or touch device.** Testing so far was in an emulated browser, so hover states could only be partly checked. Check the swipe rows and nav on an actual iPhone/Android.
- **Optional:**
  - add a résumé PDF link
  - add analytics (Plausible / Umami are lightweight)
- **Optional:** a "featured talk" with an embedded video thumbnail at the top of Talks, if there's a strong one.
- **Not yet built (optional):** the other ten motion ideas from earlier, e.g. magnetic buttons, marquee logos, custom cursor.
- `PRD.md` hasn't been updated for later features; treat this file as the source of truth.
