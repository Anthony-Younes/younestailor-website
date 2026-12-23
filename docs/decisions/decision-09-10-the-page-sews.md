# Decisions 09 and 10: the page sews, and be easy to find and reach

Approved by the owner on 23 December 2026 ("this is it, publish it", 14:02), after seeing the concept, version 2, in English, Arabic and French.
Reviewed by GPT: approve with changes, all main points built. Built as Launch 3.
Replaces the look of Decisions 02 and 03 and the Home text of 26 October and 14 November 2026. Site structure, addresses and redirects stay as they are.

## The look
1. **One idea: the page sews.** The logo is sewn on red cloth on opening. A needle sews "Your logo" while the visitor scrolls. A name is sewn on a piece while the customer types it. Our own small program (`js/shop/`), no library.
2. **Home, in this order:** first screen, three services as objects made of thread, how a logo gets sewn, uniforms for a team, real film and caps, shop window, tailoring with trousers and tape measure, hours and map, contact, questions.
3. **All other pages** use the same colours, letters, buttons and scenes. Their texts did not change, except the titles below and the message each WhatsApp button starts with.
4. **3D for the three service objects only.** Starts when the visitor scrolls, stops when idle, a still picture where the device has no WebGL2.
5. **Google's own map** stays on the Visit page and loads on request. The sewn map carries the credit "OpenStreetMap contributors".
6. Buttons lean a few pixels toward the mouse. Not on touch, not with reduced motion.

## Rules
| Item | Value |
|---|---|
| Red cloth | `#6f1c24`: first screen, shop window |
| Black, navy, cotton, white | `#1a1516`, `#1f305d`, `#e6e3dc`, `#ffffff` |
| Headlines | Besley 700; Arabic Lalezar |
| Text | Hanken Grotesk; Arabic IBM Plex Sans Arabic |
| Links | A stitched underline means "press here" and is used for nothing else |
| Buttons and photos | Square corners. One main button per scene |
| Photos | Real work and the real shop, true colours. The same picture never twice on a page |
| Numbers | Only for steps that happen in that order |
| Words | Every text visible to a visitor stands in the HTML; scripts add movement, not content |

Not allowed: slanted or coloured words in a headline, small labels above headings, pills and arches, boxes with soft shadows, decorative thread or waves, moving word strips, sections that fade in, the same layout twice in a row, sentences any other shop could use, made-up pictures of work.

## Be found, be easy to reach
1. **Titles, step 1 (in this launch):** Embroidery and Uniforms in three languages, Repairs in English. **Step 2, later, after Search Console numbers:** Home and Alterations, see below.
2. Home H1: "Tailor and embroidery shop in Blat, Byblos", «خيّاط ومحلّ تطريز في بلاط، جبيل», "Tailleur et atelier de broderie à Blat, Byblos".
3. **Every WhatsApp link starts the message** in the page's language. `src/check.mjs` fails if one opens an empty chat.
4. **One set of facts:** `src/content-ui.mjs` (`FACTS`) feeds the pages, the data for search engines and `llms.txt`.
5. **Closed days** go into `FACTS.closed` as dates, only after the owner confirms them. They change the live hours and the data for Google.
6. No prices, delivery or time promises, cart, "coming soon", page per village, or star ratings until the owner confirms facts.

| Step 2 | English | العربية | Français |
|---|---|---|---|
| Home | Younes Tailor \| Tailoring, embroidery and uniforms in Byblos | خياطة يونس \| خياطة وتطريز وزيّ موحّد في جبيل | Younes Tailor \| Couture, broderie et uniformes à Byblos |
| Alterations | Clothing alterations in Byblos \| Younes Tailor | خيّاط لتقصير الملابس وتعديلها في جبيل \| خياطة يونس | Tailleur et retouches à Blat, Byblos \| Younes Tailor |

## Open
- The owner has seen Home in this look, not the other pages, before launch.
- Not tested: a real iPhone and Android phone; a really sewn "Maya" and «ليلى» beside the screen.
- Areas served, delivery, usual time for a uniform order, starting price: waiting for the owner.
