# Younes Tailor website — rules for Claude Code

Static hand-built site (HTML/CSS/JS, no build step), hosted on Netlify, deployed automatically from `main` of GitHub `Anthony-Younes/younestailor-website`. Three languages: EN (root), AR (`/ar/`, same slugs as EN, RTL), FR (`/fr/`, French slugs).

## Order of authority (highest first)
1. The owner's direct instructions in chat.
2. This CLAUDE.md.
3. The approved decision records in `docs/decisions/` (including the launch brief).
4. The Claude Design handoff, **only** as a source of visual assets: logo SVG files, exact colour and font values, component styling.

If the Claude Design handoff says anything that conflicts with 1–3 — facts, address, location, services, page list, wording, buttons, contrast, fonts loading, media — follow 1–3 and ignore the design text. Known outdated text in the design system: "Mastita" (correct: Blat), "repair shop … rather than producing new ones" (we now do embroidery), placeholder phone/hours in the mockup. Never copy those.

## How work happens here
- Lead agent (Claude, in the owner's "Younes Tailor - website" project) plans; GPT reviews in ChatGPT; the owner approves. You are the builder.
- **Never commit to `main`, never merge, never deploy.** Work on a branch, push it, open a pull request. Netlify builds a Deploy Preview for every PR; post the preview URL in the PR.
- Build only what an approved decision record says (`docs/decisions/`). If something isn't covered, stop and ask instead of inventing.
- Don't use Netlify Drop or Netlify's built-in agent.

## Facts — use exactly, never invent others
- Name: **Younes Tailor**
- Address line: **Blat, Jbeil (Byblos) District, Mount Lebanon, Lebanon**
- Phone: **+961 3 128 413** · Email: **info@younestailor.com** · Instagram: https://www.instagram.com/younestailor/ (@younestailor) · Facebook: https://www.facebook.com/profile.php?id=61571488297091 · TikTok: https://www.tiktok.com/@younes.tailor (@younes.tailor). The old handle @younestailormestita is retired
- Hours: **Mon–Sat 09:00–19:00, Sunday closed**
- Parking: **available**. Payment: **cash or Whish** (Whish Money; owner, 23 Dec 2026). Landmark: **near Best Buy Market**.
- Arabic register: simple formal Arabic (فصحى مبسّطة) with a warm tone — no Lebanese dialect in site copy.
- Location in running copy: say **Byblos** (not Jbeil). Arabic: جبيل. Keep Blat visible. Keep "Jbeil" only in the address line and structured data.
- Embroidery: **whatever the customer can imagine, not only names and logos** (owner, 23 Dec 2026); blanks supplied (tees, hoodies, sweaters, caps, towels, uniforms) or customer brings their own; caps stitched in-house; designs digitised in-house; **no minimum order**; **one all-in price, no separate design or digitising charge**; **preview before stitching on request**.
- Never write prices, ratings, reviews, customer quotes or turnaround promises that aren't listed here. Speed lines ("most alterations in 2–3 days") at most once per page.

## Copy rules
- The shop is run by the Younes family. Say it once at most (About page, one line). No heritage, family history, "our story", "passion" or origin-story copy anywhere.
- Copy is practical: what we do, how to ask (send a photo on WhatsApp), how it works, how to reach us. No anecdotes, no "what customers love", no filler about values.
Short, specific, plain, dry. Sentence case. No AI filler: no "not just X, it's Y", "passion", "crafted", "elevate", "journey", "bespoke experience", "seamless", "we pride ourselves". No exclamation marks. Arabic and French must read as native, not translated word by word.

## Brand (Decisions 09 and 10, approved 23 Dec 2026: "the page sews"; Decision 11, the shop window as real cloth)
The full rules are in `docs/decisions/decision-09-10-the-page-sews.md` and `decision-11-the-real-cloth.md`. In short:
- Colours: red cloth `#6f1c24` (first screen, shop window), black `#1a1516`, navy `#1f305d`, unbleached cotton `#e6e3dc`, white. No cream with navy and gold.
- Letters, self-hosted WOFF2 in `/assets/fonts/` (CSP is `font-src 'self'`): Besley (headlines) and Hanken Grotesk (text, 18px); Arabic: Lalezar (headlines) and IBM Plex Sans Arabic (text). No letter-spacing on Arabic. The other letterings (Oleo Script, Graduate, Aref Ruqaa, Reem Kufi, Amiri) are for the shop window only.
- A stitched underline means "press here" and is used for nothing else. Square buttons and photos. No small labels above headings, no pills, no arches, no slanted or coloured words in a headline, nothing fades in on scroll.
- Photos: real work and the real shop only, true colours, never the same picture twice on a page.
- Every text colour pair at least 4.5:1.
- Logo: the SVG as it is (`assets/sewn/logo*.svg`, `assets/logo/`). Never retype it, never add Arabic to it. Slogan "Tailoring · Embroidery · Uniforms".

## How the site is made
- `node src/build.mjs` writes all pages, `sitemap.xml`, `404.html` and `llms.txt`. `node src/check.mjs` must pass before every commit. Never edit the written files by hand.
- Words: `src/content-home.mjs` (Home, visit scene, WhatsApp messages; approved text in `docs/decisions/home-copy.md`), `src/content-pages.mjs` and `src/content-launch2.mjs` (other pages), `src/content-ui.mjs` (facts, form).
- Words of the shop window: `src/content-tool.mjs`; approved text in `home-copy.md`, rows `tool.*`.
- Looks: `css/fonts.css`, `css/site.css` (all pages), `css/home.css`, `css/visit.css`, `css/tools.css` (shop window, team order, trousers; only where they stand). Movement: `js/sew/`. No library, no inline scripts (the CSP blocks them).
- Shop window (Decision 11): `js/sew/tool.js`, with `cloth.js` (draws the pieces), `digit.js` + `worker.js` (stitches), `design.js` (letterings and pictures). Pieces: `assets/pieces/*.cloth`, made by `src/cloth/` (README there). A link `<a href="#tool" data-show="cap,text,front">` puts a piece in the window. `#sew=…` in an address opens a customer's design. Devices without a graphics chip get the drawn window; `?gl=soft` forces the real cloth in tests.
- What a customer types or chooses stays on his device: nothing is sent, stored or counted. Never change that without the owner's yes.
- Browsers keep `/assets/` for a month: give a changed picture, film or `.cloth` file a new file name. Scripts are asked for each time.

## Technical guardrails
- Keep `_headers` (CSP etc.) and every existing redirect in `_redirects`. Self-hosted media only (CSP has no external img/media sources; map iframe from google.com is allowed).
- Every page: unique title + meta description, one H1, canonical to itself, reciprocal hreflang (en, ar, fr, x-default=en), language switcher that keeps the current page.
- Structured data: keep `@type ["LocalBusiness","ProfessionalService"]`, one business identity on every page, exact facts above, `Service` entries for each live service. No ratings/reviews/prices.
- Images/video: reserved width/height, poster frames, `loading="lazy"` below the fold, hero image eager. Videos muted, `playsinline`, pause control, no autoplay when `prefers-reduced-motion`.
- Mobile first. The bar on phones (WhatsApp, Call, Directions) leaves while someone types.
- Every WhatsApp link carries the first line of the message in the page's language.
