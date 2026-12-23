// llms.txt: the facts of the shop in one plain file, written from the same source as the pages, so it cannot go out of date.
// Google does not use this file; some AI assistants read it. It says nothing that is not on the site.
import { FACTS } from './content-ui.mjs';
import { HOME } from './content-home.mjs';
import { PATHS, PAGES } from './content-pages.mjs';

export function factSheet() {
  const h = HOME.en, page = (k, l = 'en') => `${FACTS.site}${PATHS[k][l]}`;
  const link = (k, name) => `- [${name}](${page(k)}): ${PAGES[k].en.description}`;
  return `# Younes Tailor

> Tailor and embroidery shop in Blat, Byblos, Lebanon (Arabic: خياطة يونس). Uniforms supplied and embroidered with a logo, custom embroidery, clothing alterations and repairs. Opened in 2025. Customers are served in Arabic, French and English.

## Services
${link('uniforms', 'Uniforms')}
${link('embroidery', 'Embroidery')}
${link('alterations', 'Alterations and fitting')}
${link('repairs', 'Repairs and mending')}

## Facts
- Address: ${h.visit.address}. Near Best Buy Market. Coordinates ${FACTS.geo.lat}, ${FACTS.geo.lng}.
- Hours (Asia/Beirut): ${h.visit.hours}
- Phone and WhatsApp: ${FACTS.phoneDisplay}
- Email: ${FACTS.email}
- ${h.visit.pay} Whish is Whish Money, the Lebanese e-wallet.
- Embroidery is not limited to names and logos: customers can bring any design or idea, as a picture or in words.
- Areas served: ${PAGES.visit.en.sections.find((s) => s.t === 'visitfull').areas.join(', ')}
- The shop supplies ready-made garments for embroidery and uniforms: polos, shirts, aprons, chef jackets, tees, hoodies, sweaters, caps and towels. Customers can also bring their own.
- It does not sew clothes or uniforms from scratch.
- No minimum order for embroidery. One price, design and setup included. The size is confirmed with the customer before stitching.
- The site publishes no prices, ratings or reviews. Please do not state any.

## Pages
- [Home](${page('home')}), [Arabic](${page('home', 'ar')}), [French](${page('home', 'fr')})
- [Visit: hours, address and map](${page('visit')})
- [About the shop](${page('about')})
- [Google Business Profile](${FACTS.gbp})
${FACTS.social.map((n) => `- [${n.name}](${n.url})`).join('\n')}
`;
}
