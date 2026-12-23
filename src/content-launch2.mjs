// Launch 2 — Decision 06 (owner approved 14 Nov 2026): new logo, slogan, Uniforms as the first main service.
// Facts (owner, 14 Nov): the shop supplies uniform garments (polos, shirts, aprons, chef jackets, caps,
// tees, hoodies, sweaters) and embroiders them; it does not sew uniforms. Pieces can be added to an order later.
// This file layers the Launch 2 text over the Launch 1 content; approved Launch 1 strings are reused as they are.
// The Home page has its own file since 23 Dec 2026: content-home.mjs.

// Uniforms quote form: optional size list (GPT review, 14 Nov).
export const SIZES = {
  en: ['Sizes and quantities (optional)', 'For example: polos 4 M, 6 L; aprons 5. You can also send the list in WhatsApp.'],
  fr: ['Tailles et quantités (facultatif)', 'Par exemple : polos 4 M, 6 L ; tabliers 5. Vous pouvez aussi envoyer la liste dans WhatsApp.'],
  ar: ['المقاسات والكميات (اختياري)', 'مثلاً: بولو 4 M و6 L، مراييل 5. يمكنكم أيضاً إرسال اللائحة عبر واتساب.'],
};

const UNI = {
  en: {
    title: 'Embroidered uniforms in Byblos, Lebanon | Younes Tailor',
    description: 'We supply polos, shirts, aprons, chef jackets and caps and embroider your logo on them, for restaurants, schools, clubs and companies around Byblos. No minimum order.',
    eyebrow: 'Uniforms', h1: 'Uniforms with your logo',
    lede: 'We supply the garments and stitch your logo on them in our shop in Blat, Byblos. For one new employee or a whole team.',
    supply: { eyebrow: 'Garments', h2: 'What we supply', items: ['Polos', 'Shirts', 'Aprons', 'Chef jackets', 'Caps', 'Tees, hoodies and sweaters'], note: 'Already have your uniforms? Bring them and we stitch your logo on those.' },
    place: { eyebrow: 'Placement', h2: 'Where the logo goes', items: ['Chest, left or right', 'Sleeve', 'Back', 'Cap front'], note: 'Not sure? Send a photo of the garment and we suggest a placement.' },
    cols: [
      { eyebrow: 'Reorders', h2: 'Add pieces later', p: 'New staff, or two more hoodies than planned? You can add pieces later, even one at a time. We’ll quote the extra pieces. No minimum order.' },
      { eyebrow: 'Fit', h2: 'Uniforms that fit', p: 'We do not sew uniforms from scratch. We supply ready-made garments, and our tailoring side hems, shortens and takes in the pieces that need it.' },
    ],
    faq: {
      supply: ['Do you supply the uniforms?', 'Yes. We supply polos, shirts, aprons, chef jackets, caps, tees, hoodies and sweaters, and stitch your logo on them. You can also bring garments you already have.'],
      sew: ['Do you sew uniforms from scratch?', 'No. We supply ready-made garments and embroider them. We can alter them if the fit needs it.'],
      add: ['Can we add pieces later?', 'Yes. You can add pieces later, even one at a time. We’ll quote the extra pieces.'],
      time: ['How long does an order take?', 'It depends on the quantity. We give you a date with the quote.'],
      pay: ['How do we pay?', 'Cash or Whish.'],
    },
    links: { h2: 'Related services', items: [['alterations', 'Alterations & fitting'], ['embroidery', 'Embroidery: names, logos, caps, towels'], ['visit', 'Find the shop and opening hours']] },
  },
  fr: {
    title: 'Uniformes brodés à Byblos, Liban | Younes Tailor',
    description: 'Polos, chemises, tabliers, vestes de cuisine et casquettes fournis et brodés avec votre logo, pour restaurants, écoles, clubs et entreprises à Byblos. Sans minimum.',
    eyebrow: 'Uniformes', h1: 'Uniformes à votre logo',
    lede: 'Nous fournissons les vêtements et brodons votre logo à l’atelier, à Blat, Byblos. Pour un nouvel employé comme pour toute une équipe.',
    supply: { eyebrow: 'Vêtements', h2: 'Ce que nous fournissons', items: ['Polos', 'Chemises', 'Tabliers', 'Vestes de cuisine', 'Casquettes', 'T-shirts, sweats à capuche et pulls'], note: 'Vous avez déjà vos uniformes ? Apportez-les, nous brodons votre logo dessus.' },
    place: { eyebrow: 'Emplacement', h2: 'Où placer le logo', items: ['Poitrine, à gauche ou à droite', 'Manche', 'Dos', 'Devant de casquette'], note: 'Un doute ? Envoyez une photo du vêtement et nous vous proposons un emplacement.' },
    cols: [
      { eyebrow: 'Réassort', h2: 'Ajouter des pièces plus tard', p: 'Un nouvel employé, ou deux sweats de plus que prévu ? Vous pouvez ajouter des pièces plus tard, même une seule à la fois. Nous établissons un devis pour les pièces supplémentaires. Sans minimum de commande.' },
      { eyebrow: 'Ajustement', h2: 'Des uniformes à la bonne taille', p: 'Nous ne confectionnons pas d’uniformes. Nous fournissons des vêtements prêts à porter, et notre atelier de couture raccourcit, reprend et ajuste les pièces qui en ont besoin.' },
    ],
    faq: {
      supply: ['Fournissez-vous les uniformes ?', 'Oui. Nous fournissons polos, chemises, tabliers, vestes de cuisine, casquettes, t-shirts, sweats et pulls, et nous y brodons votre logo. Vous pouvez aussi apporter vos propres vêtements.'],
      sew: ['Confectionnez-vous des uniformes ?', 'Non. Nous fournissons des vêtements prêts à porter et nous les brodons. Nous pouvons les retoucher si la taille l’exige.'],
      add: ['Peut-on ajouter des pièces plus tard ?', 'Oui. Vous pouvez ajouter des pièces plus tard, même une seule à la fois. Nous établissons un devis pour les pièces supplémentaires.'],
      time: ['Quel est le délai ?', 'Cela dépend de la quantité. Nous vous donnons une date avec le devis.'],
      pay: ['Comment payer ?', 'En espèces ou par Whish.'],
    },
    links: { h2: 'Services liés', items: [['alterations', 'Retouches et ajustements'], ['embroidery', 'Broderie : noms, logos, casquettes, serviettes'], ['visit', 'Trouver l’atelier et les horaires']] },
  },
  ar: {
    title: 'زيّ موحّد مطرّز بشعاركم في جبيل، لبنان | خياطة يونس',
    description: 'نؤمّن قمصان البولو والقمصان والمراييل وسترات الطهاة والقبّعات ونطرّز شعاركم عليها، للمطاعم والمدارس والنوادي والشركات في جبيل وجوارها. من دون حدّ أدنى للطلب.',
    eyebrow: 'الزيّ الموحّد', h1: 'زيّ موحّد بشعاركم',
    lede: 'نؤمّن الملابس ونطرّز شعاركم عليها في محلّنا في بلاط، جبيل. لموظّف جديد واحد أو لفريق كامل.',
    supply: { eyebrow: 'الملابس', h2: 'ما نؤمّنه', items: ['قمصان بولو', 'قمصان', 'مراييل', 'سترات طهاة', 'قبّعات', 'تيشيرتات وهوديات وكنزات'], note: 'عندكم زيّكم الموحّد؟ أحضروه ونطرّز شعاركم عليه.' },
    place: { eyebrow: 'مكان الشعار', h2: 'أين نضع الشعار', items: ['الصدر، يميناً أو يساراً', 'الكمّ', 'الظهر', 'مقدّمة القبّعة'], note: 'لستم متأكدين؟ أرسلوا صورة القطعة ونقترح عليكم المكان المناسب.' },
    cols: [
      { eyebrow: 'طلبات إضافية', h2: 'أضيفوا قطعاً لاحقاً', p: 'موظّف جديد، أو هوديان أكثر من المتوقّع؟ يمكنكم إضافة قطع لاحقاً، ولو قطعة واحدة في كل مرة. ونعطيكم سعر القطع الإضافية. من دون حدّ أدنى للطلب.' },
      { eyebrow: 'القياس', h2: 'تعديلات على الزيّ الموحّد', p: 'لا نخيّط الزيّ الموحّد من الصفر. نؤمّن ملابس جاهزة، وقسم الخياطة عندنا يقصّر ويضيّق ويعدّل القطع التي تحتاج إلى ذلك.' },
    ],
    faq: {
      supply: ['هل تؤمّنون الزيّ الموحّد؟', 'نعم. نؤمّن قمصان البولو والقمصان والمراييل وسترات الطهاة والقبّعات والتيشيرتات والهوديات والكنزات، ونطرّز شعاركم عليها. ويمكنكم أيضاً إحضار ملابسكم.'],
      sew: ['هل تخيّطون الزيّ الموحّد من الصفر؟', 'لا. نؤمّن ملابس جاهزة ونطرّزها. ويمكننا تعديلها إذا احتاج القياس إلى ذلك.'],
      add: ['هل يمكن إضافة قطع لاحقاً؟', 'نعم. يمكنكم إضافة قطع لاحقاً، ولو قطعة واحدة في كل مرة. ونعطيكم سعر القطع الإضافية.'],
      time: ['كم يستغرق الطلب؟', 'بحسب الكمية. نعطيكم موعداً مع السعر.'],
      pay: ['كيف ندفع؟', 'نقداً أو عبر Whish.'],
    },
    links: { h2: 'خدمات مرتبطة', items: [['alterations', 'تعديل وضبط القياس'], ['embroidery', 'التطريز: أسماء وشعارات وقبّعات ومناشف'], ['visit', 'موقع المحل وساعات العمل']] },
  },
};

const SVC = {
  en: { title: 'Services — uniforms, embroidery and tailoring in Byblos | Younes Tailor', description: 'Uniforms with your logo, embroidery, alterations and repairs at Younes Tailor in Blat, Byblos. Pick the closest service or tell us what you need.', h1: 'Uniforms, embroidery and tailoring', lede: 'Three kinds of work in one shop in Blat, Byblos. Pick the closest one, or just tell us what you need.', gTitle: 'Uniforms', gIntro: 'Garments supplied by us, stitched with your logo.' },
  fr: { title: 'Services — uniformes, broderie et couture à Byblos | Younes Tailor', description: 'Uniformes à votre logo, broderie, retouches et réparations chez Younes Tailor à Blat, Byblos. Choisissez le service le plus proche ou dites-nous ce qu’il vous faut.', h1: 'Uniformes, broderie et couture', lede: 'Trois métiers dans un même atelier à Blat, Byblos. Choisissez le service qui vous convient, ou dites-nous simplement ce qu’il vous faut.', gTitle: 'Uniformes', gIntro: 'Des vêtements fournis par l’atelier, brodés avec votre logo.' },
  ar: { title: 'الخدمات — زيّ موحّد وتطريز وخياطة في جبيل | خياطة يونس', description: 'زيّ موحّد بشعاركم، تطريز، تعديل وتصليح الملابس في خياطة يونس في بلاط، جبيل. اختاروا الخدمة الأقرب أو أخبرونا بما تحتاجون.', h1: 'زيّ موحّد وتطريز وخياطة', lede: 'ثلاثة أنواع من العمل في محل واحد في بلاط، جبيل. اختاروا الأقرب، أو أخبرونا بما تحتاجون.', gTitle: 'الزيّ الموحّد', gIntro: 'ملابس نؤمّنها ونطرّز شعاركم عليها.' },
};

const CROSS = {
  embroidery: { en: ['Ordering for a team or a business?', 'Uniforms with your logo'], fr: ['Une commande pour une équipe ou une entreprise ?', 'Uniformes à votre logo'], ar: ['طلب لفريق أو شركة؟', 'زيّ موحّد بشعاركم'] },
  alterations: { en: ['Need uniforms too?', 'Uniforms with your logo'], fr: ['Besoin d’uniformes aussi ?', 'Uniformes à votre logo'], ar: ['تحتاجون إلى زيّ موحّد أيضاً؟', 'زيّ موحّد بشعاركم'] },
};

/** Embroidery page: name, text, link and what the link puts in the shop window (piece,kind,place). */
const SORTS = {
  en: { h2: 'Names, logos, caps and towels', items: [
    ['Names and initials', 'One name on one piece is enough. Latin or Arabic letters, in the lettering you choose.', 'Try a name', 'hoodie,text,chest'],
    ['Logo embroidery', 'Send the file or a clear photo. We prepare it for the machine here, and the price includes it.', 'See your logo sewn', 'polo,picture,left'],
    ['Cap embroidery', 'On the front. One cap for you, or one for everyone on the team.', 'Try it on a cap', 'cap,text,front'],
    ['Towel embroidery', 'A name for a gift, initials for home, a logo for work.', 'Try it on a towel', 'towel,text,front'],
  ] },
  ar: { h2: 'أسماء وشعارات وقبّعات ومناشف', items: [
    ['تطريز الأسماء', 'اسم واحد على قطعة واحدة يكفي. بأحرف عربية أو لاتينية، وبالخطّ الذي تختارونه.', 'جرّبوا اسماً', 'hoodie,text,chest'],
    ['تطريز الشعارات', 'أرسلوا الملف أو صورة واضحة. نجهّز الشعار للماكينة في المحل، والسعر يشمل ذلك.', 'شاهدوا شعاركم مطرّزاً', 'polo,picture,left'],
    ['تطريز القبّعات', 'على مقدّمة القبّعة. قبّعة واحدة لكم، أو واحدة لكلّ شخص في الفريق.', 'جرّبوا على قبّعة', 'cap,text,front'],
    ['تطريز المناشف', 'اسم لهدية، أو أحرف أولى للبيت، أو شعار للعمل.', 'جرّبوا على منشفة', 'towel,text,front'],
  ] },
  fr: { h2: 'Noms, logos, casquettes et serviettes', items: [
    ['Noms et initiales', 'Un seul nom sur une seule pièce suffit. En lettres latines ou arabes, dans le style de votre choix.', 'Essayer un nom', 'hoodie,text,chest'],
    ['Broderie de logos', 'Envoyez le fichier ou une photo nette. Nous le préparons pour la machine sur place, et c’est compris dans le prix.', 'Voir votre logo brodé', 'polo,picture,left'],
    ['Casquettes brodées', 'Sur le devant. Une casquette pour vous, ou une pour chaque personne de l’équipe.', 'Essayer sur une casquette', 'cap,text,front'],
    ['Serviettes brodées', 'Un prénom pour un cadeau, des initiales pour la maison, un logo pour le travail.', 'Essayer sur une serviette', 'towel,text,front'],
  ] },
};
/** Uniforms page: each place in the list shows itself on the piece. Same order as `place.items`. */
const SHOWN = ['polo,picture,left', 'polo,picture,sleeve', 'polo,picture,back', 'cap,picture,front'];

export function applyPages(PAGES) {
  for (const lang of ['en', 'fr', 'ar']) {
    // Uniforms page: keep the approved Launch 1 blocks (who it is for, what to tell us, process, 3 answers), add the rest.
    const old = PAGES.uniforms[lang], n = UNI[lang];
    const by = (t) => old.sections.find((s) => s.t === t);
    const of = by('faq');
    PAGES.uniforms[lang] = {
      title: n.title, description: n.description, ctaLabel: old.ctaLabel,
      sections: [
        { ...by('pagehead'), eyebrow: n.eyebrow, h1: n.h1, lede: n.lede },
        { t: 'tool', piece: 'polo', kind: 'picture' },
        { t: 'order' },
        by('chips'),
        { t: 'list', ...n.supply },
        { t: 'list', ...n.place, show: SHOWN },
        by('list'),
        by('process'),
        { t: 'twocol', cols: n.cols },
        { ...of, items: [of.items[0], n.faq.supply, n.faq.sew, of.items[1], of.items[3], n.faq.add, n.faq.time, n.faq.pay] },
        { t: 'links', ...n.links },
        { t: 'visit' },
      ],
    };
    // Services overview: three groups, Uniforms first.
    const sp = PAGES.services[lang], s = SVC[lang];
    sp.title = s.title; sp.description = s.description;
    Object.assign(sp.sections.find((x) => x.t === 'pagehead'), { h1: s.h1, lede: s.lede });
    const g = sp.sections.find((x) => x.t === 'groups');
    const emb = g.groups.find((x) => x.id === 'embroidery'), tail = g.groups.find((x) => x.id === 'tailoring');
    const uCard = emb.cards.find((c) => c.key === 'uniforms');
    emb.cards = emb.cards.filter((c) => c.key !== 'uniforms');
    g.groups = [{ id: 'uniforms', title: s.gTitle, intro: s.gIntro, cards: [uCard] }, emb, tail];
    // The tools stand right after the head of the page people come to from Google.
    PAGES.embroidery[lang].sections.splice(1, 0, { t: 'tool', piece: 'hoodie', kind: 'text' });
    PAGES.embroidery[lang].sections.splice(3, 0, { t: 'sorts', ...SORTS[lang] });
    PAGES.alterations[lang].sections.splice(1, 0, { t: 'hem' });
    // Cross links to Uniforms from Embroidery and Alterations.
    for (const k of ['embroidery', 'alterations']) {
      const secs = PAGES[k][lang].sections, i = secs.findIndex((x) => x.t === 'faq');
      secs.splice(i < 0 ? secs.length : i, 0, { t: 'links', h2: CROSS[k][lang][0], items: [['uniforms', CROSS[k][lang][1]]] });
    }
  }
}
