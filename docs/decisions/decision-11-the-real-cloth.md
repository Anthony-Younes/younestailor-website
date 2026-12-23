# Decision 11: the shop window becomes real cloth, and tools stand where customers land

**Waiting for the owner's approval.** Asked for on 23 December 2026, 15:38 ("improve it. take it as far as it can go."). Built on branch `real-cloth`; the live site is unchanged until he approves.
Reviewed by GPT (Proposal 11, 15:53): approve with changes; see "GPT's points" below.
Extends Decisions 09 and 10. Addresses, page titles, menu, facts and approved texts stay as they are. No library is added.

## What a visitor gets
1. **First screen:** the red cloth moves a little and the light follows the mouse. The logo is sewn in white satin stitch. The logo picture stands there from the first moment; the sewing comes over it.
2. **Shop window** (`#tool`): cap, polo, hoodie, towel, apron as sewn cloth that can be turned by hand. Name or text in four Latin or four Arabic letterings, 5 cloth and 8 thread colours, small, medium or large, and the places the shop named: chest, sleeve, back, cap front. The size stands beside it in centimetres ("About 8.5 × 2 cm").
3. **Your own picture:** a logo, drawing or photo is shown in thread. It is read on the visitor's device and never sent anywhere; he sends it himself on WhatsApp. A sample drawing helps those without a picture at hand.
4. **WhatsApp message** says exactly what stands in the window, and for text a link that opens the same design at the shop. "Save the picture" keeps or shares what is on the screen.
5. **On the pages people come to from Google:** Uniforms opens with "Your logo" on a polo and the order for a team; Embroidery with a name on a hoodie; Alterations with the trousers and the tape measure.
6. **Embroidery page:** four short sections (names, logos, caps, towels) beside the real photo of the "D" caps. Agreed in Decision 06 and open since. Each one opens the window on its piece.
7. **Uniforms page:** each place in "Where the logo goes" shows itself on the piece. This is the placement picture of Decision 06.
8. **Order more of the same:** a link beside the team order for customers who already have pieces.
9. Moving between pages is one soft change instead of a white flash, where the browser can do it.

## New words on the Embroidery page
| | English | العربية | Français |
|---|---|---|---|
| Heading | Names, logos, caps and towels | أسماء وشعارات وقبّعات ومناشف | Noms, logos, casquettes et serviettes |
| Names | **Names and initials.** One name on one piece is enough. Latin or Arabic letters, in the lettering you choose. *Try a name* | **تطريز الأسماء.** اسم واحد على قطعة واحدة يكفي. بأحرف عربية أو لاتينية، وبالخطّ الذي تختارونه. *جرّبوا اسماً* | **Noms et initiales.** Un seul nom sur une seule pièce suffit. En lettres latines ou arabes, dans le style de votre choix. *Essayer un nom* |
| Logos | **Logo embroidery.** Send the file or a clear photo. We prepare it for the machine here, and the price includes it. *See your logo sewn* | **تطريز الشعارات.** أرسلوا الملف أو صورة واضحة. نجهّز الشعار للماكينة في المحل، والسعر يشمل ذلك. *شاهدوا شعاركم مطرّزاً* | **Broderie de logos.** Envoyez le fichier ou une photo nette. Nous le préparons pour la machine sur place, et c’est compris dans le prix. *Voir votre logo brodé* |
| Caps | **Cap embroidery.** On the front. One cap for you, or one for everyone on the team. *Try it on a cap* | **تطريز القبّعات.** على مقدّمة القبّعة. قبّعة واحدة لكم، أو واحدة لكلّ شخص في الفريق. *جرّبوا على قبّعة* | **Casquettes brodées.** Sur le devant. Une casquette pour vous, ou une pour chaque personne de l’équipe. *Essayer sur une casquette* |
| Towels | **Towel embroidery.** A name for a gift, initials for home, a logo for work. *Try it on a towel* | **تطريز المناشف.** اسم لهدية، أو أحرف أولى للبيت، أو شعار للعمل. *جرّبوا على منشفة* | **Serviettes brodées.** Un prénom pour un cadeau, des initiales pour la maison, un logo pour le travail. *Essayer sur une serviette* |

The words of the shop window are in `home-copy.md` (rows `tool.*`).

## GPT's points
| Point | What was done |
|---|---|
| First: own-logo preview, tools on the service pages, more embroidery content, save or share the picture | All built |
| Then: real garments and lettering styles | Built |
| Hold the design link: "the logo stays on the device" and "the link opens it" contradict each other | Kept, with a clear line: the link carries only piece, colours, lettering, place, size and the typed text, after the `#`, which browsers never send to a server. A picture is never in a link; the page says "send it to us on WhatsApp" |
| Living cloth only as an experiment, with the logo visible at once | The logo picture is there at once. Speed did not suffer (see below) |
| Page transitions are optional | Done by the browser alone, two lines of style, no script |
| A shortcut for repeat orders | Built |
| No WebGL needed to ask; not all five pieces loaded; nothing typed is lost | All true: a drawn version stands in where there is no graphics chip, each piece loads when chosen, text stays when the piece changes, the WhatsApp button works from the first moment |
| A gallery of real finished work with "ask for something similar" | Open: needs photos from the owner |
| Is "2 to 3 days" still right? | Open: owner |

## How it is made
- Five patterns in centimetres are sewn and draped by our own small simulator (`src/cloth/`, not served), saved with the light at every point as one file each (60 to 226 KB, loaded only when chosen).
- `js/sew/cloth.js` draws them (WebGL 2, no library). `digit.js` turns letters and shapes into satin and fill stitches, in a worker, so that typing stays smooth. `design.js` letters and pictures, `tool.js` the window, `flag.js` the first screen, `order.js` and `cut.js` the forms.
- Without WebGL 2 or a graphics chip the earlier drawn window appears. `?gl=soft` in the address forces the real cloth for tests.
- The stitches are a preview, not the machine file. The page says so: "A sketch, not the final design."
- Five letterings added, all under the SIL Open Font License; credits in `assets/fonts/LICENSE.txt`.

## Also repaired
Contact block between 900 and 1,320 px (phone number and email broke in the middle, live since today); empty shells without JavaScript; the phone bar no longer comes back under the finger right after typing; double line under some links.

## Measured (local test, phone settings, slow network)
| | Speed | Biggest picture | Layout shift |
|---|---|---|---|
| Home, English | 99 | 1.3 s | 0 |
| Home, Arabic | 100 | 1.7 s | 0.017 |
| Uniforms | 99 | 2.0 s | 0 |
| Embroidery | 99 | 2.0 s | 0 |
| Alterations | 100 | 1.7 s | 0 |

Access, best practice, SEO and "agentic browsing": 100 on all five. The test computer has no graphics chip, so it measures the drawn window. On a phone with one, the piece (60 to 226 KB) comes after the page has loaded.

## Not tested, open
- A real iPhone and a real Android phone; the speed of the cloth on their graphics chips.
- A really sewn "Maya" and «ليلى» beside the screen. The drape and colours are ours, not a photo of the shop's pieces.
- A native reader for the new Arabic and French words.

## How we will see whether it works
WhatsApp messages that carry "My design:" (counted in the chat, no tracking), orders for caps and towels, and from Search Console: clicks for embroidery, cap and logo searches on the Embroidery and Uniforms pages, compared 28 days before and after.

## Way back
Netlify: publish the previous deploy. GitHub: revert the merge.
