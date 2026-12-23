# Home page text, approved

The owner saw this text in the concept (version 2) and approved it on 23 December 2026 at 14:02. It replaces the Home text of 26 October and 14 November 2026.
Changed on 23 December 2026 at 15:56 on the owner's instruction: payment is cash or Whish; embroidery is whatever the customer can imagine, not only names and logos (`services.list.1`, `tool.note`, `visit.pay`, `faq.4.1`, `faq.7.1`).
New with Decision 11, approved 23 December 2026, 19:02: all rows `tool.*`, `team.again`, `team.date`, `say.again`, `say.trousers`, `say.each`, and the Arabic `tailoring.title`.
New on the real site, not in the concept: `services.list.*.pages` (links to the detail pages) and the Arabic and French picture descriptions (`*Alt`, `main`, `contactBar`, `fewer`, `more`, `piece`).
Page title and description (`title`, `description`) are the ones that were live before; Decision 10 changes them in step 2.

`src/content-home.mjs` holds the same text. `src/check.mjs` fails when the two differ: change a word here only with the owner's yes, then in the content file.
Words in curly brackets are filled in by the page: {n} number or name, {d} date or day, {t} time or thread, {k} pieces, {p} piece, {c} cloth, {j} job.

| Where | English | العربية | Français |
|---|---|---|---|
| `title` | Younes Tailor — Uniforms, embroidery and tailoring in Blat, Byblos | خياطة يونس — زيّ موحّد وتطريز وخياطة في بلاط، جبيل | Younes Tailor — Uniformes, broderie et couture à Blat, Byblos |
| `description` | Uniforms supplied and embroidered with your logo, custom embroidery, alterations and repairs in Blat, Byblos. No minimum order. Open Mon–Sat 9:00–19:00. | زيّ موحّد نؤمّنه ونطرّز شعاركم عليه، وتطريز حسب الطلب، وتعديل الملابس وتصليحها في بلاط، جبيل. من دون حدّ أدنى للطلب. مفتوح من الاثنين إلى السبت، ٩:٠٠–١٩:٠٠. | Uniformes fournis et brodés avec votre logo, broderie personnalisée, retouches et réparations à Blat, Byblos. Sans minimum de commande. Ouvert du lundi au samedi, 9 h–19 h. |
| `line` | Mon to Sat, 09:00 to 19:00 | الاثنين إلى السبت، 09:00–19:00 | Lun. au sam., 9 h à 19 h |
| `whatsapp` | WhatsApp us | راسلونا على واتساب | Écrire sur WhatsApp |
| `call` | Call | اتّصل | Appeler |
| `directions` | Directions | الاتجاهات | Itinéraire |
| `ask` | Ask on WhatsApp | اسألونا على واتساب | Demander sur WhatsApp |
| `h1` | Tailor and embroidery shop in Blat, Byblos | خيّاط ومحلّ تطريز في بلاط، جبيل | Tailleur et atelier de broderie à Blat, Byblos |
| `heroAlt` | Younes Tailor, the shop's logo, sewn in white thread on red cloth | شعار Younes Tailor مطرّز بخيط أبيض على قماش أحمر | Le logo Younes Tailor, brodé en fil blanc sur un tissu rouge |
| `main` | Main | القائمة الرئيسية | Principal |
| `contactBar` | Contact | تواصل | Contact |
| `services.title` | What can we sew for you? | ماذا تحتاجون؟ | Que vous faut-il ? |
| `services.list.0.key` | uniforms | uniforms | uniforms |
| `services.list.0.name` | Uniforms | الزيّ الموحّد | Uniformes |
| `services.list.0.short` | Your logo on polos, shirts, aprons and caps | شعاركم على البولو والقمصان والمراييل والقبّعات | Votre logo sur polos, chemises, tabliers et casquettes |
| `services.list.0.text` | Polos, shirts, aprons, chef jackets and caps with your logo. We supply them. You can add pieces later, even one at a time. | بولو وقمصان ومراييل وسترات طهاة وقبّعات مع شعاركم. نؤمّنها لكم، ويمكنكم إضافة قطع لاحقاً، ولو قطعة واحدة في كل مرة. | Polos, chemises, tabliers, vestes de cuisine et casquettes avec votre logo. Nous les fournissons. Vous pouvez ajouter des pièces plus tard, même une seule à la fois. |
| `services.list.0.link.0` | #team | #team | #team |
| `services.list.0.link.1` | Order for a team | اطلبوا لفريقكم | Commander pour une équipe |
| `services.list.0.pages.0.0` | uniforms | uniforms | uniforms |
| `services.list.0.pages.0.1` | More about uniforms | المزيد عن الزيّ الموحّد | Les uniformes en détail |
| `services.list.1.key` | embroidery | embroidery | embroidery |
| `services.list.1.name` | Embroidery | التطريز | Broderie |
| `services.list.1.short` | Names, logos, or anything you can imagine | أسماء وشعارات، أو أيّ شيء تتخيّلونه | Noms, logos, ou tout ce que vous imaginez |
| `services.list.1.text` | A name, a logo, a drawing: whatever you can imagine, we can embroider it on tees, hoodies, caps and towels. Bring your own piece or we supply it. One piece is enough. | اسم أو شعار أو رسمة: كلّ ما تتخيّلونه نطرّزه لكم على التيشيرت والهودي والقبّعات والمناشف. أحضروا قطعتكم أو نؤمّنها لكم. قطعة واحدة تكفي. | Un nom, un logo, un dessin : ce que vous imaginez, nous le brodons sur t-shirts, sweats, casquettes et serviettes. Apportez votre pièce ou nous la fournissons. Une seule suffit. |
| `services.list.1.link.0` | #tool | #tool | #tool |
| `services.list.1.link.1` | Try a name | جرّبوا اسماً | Essayer un nom |
| `services.list.1.pages.0.0` | embroidery | embroidery | embroidery |
| `services.list.1.pages.0.1` | More about embroidery | المزيد عن التطريز | La broderie en détail |
| `services.list.2.key` | alterations | alterations | alterations |
| `services.list.2.name` | Tailoring | الخياطة | Couture |
| `services.list.2.short` | Hems, zips, linings and repairs | تقصير وسحّابات وبطانات وتصليح | Ourlets, fermetures, doublures et réparations |
| `services.list.2.text` | Hems, take-ins, zips, linings and tears on the clothes you already own. You get the price before we start. | تقصير وتضييق وسحّابات وبطانات وتصليح تمزّقات للملابس التي تملكونها. تعرفون السعر قبل أن نبدأ. | Ourlets, ajustements, fermetures, doublures et accrocs sur les vêtements que vous avez déjà. Vous avez le prix avant que nous commencions. |
| `services.list.2.link.0` | #tailoring | #tailoring | #tailoring |
| `services.list.2.link.1` | Shorten trousers | جرّبوا التقصير | Essayer un ourlet |
| `services.list.2.pages.0.0` | alterations | alterations | alterations |
| `services.list.2.pages.0.1` | More about alterations | المزيد عن تعديل الملابس | Les retouches en détail |
| `services.list.2.pages.1.0` | repairs | repairs | repairs |
| `services.list.2.pages.1.1` | More about repairs | المزيد عن تصليح الملابس | Les réparations en détail |
| `logo.title` | How your logo gets sewn | كيف يُطرَّز شعاركم | Comment votre logo est brodé |
| `logo.steps.0.0` | Send us your logo | أرسلوا لنا شعاركم | Envoyez votre logo |
| `logo.steps.0.1` | A picture on WhatsApp is enough to start. | صورة على واتساب تكفي للبدء. | Une photo sur WhatsApp suffit pour commencer. |
| `logo.steps.1.0` | We turn it into stitches | نحوّله إلى غرز | Nous le traduisons en points |
| `logo.steps.1.1` | The design is prepared for the machine in our own shop. | نحضّر التصميم للماكينة في محلّنا. | Le motif est préparé pour la machine dans notre atelier. |
| `logo.steps.2.0` | The machine sews it | والماكينة تطرّزه | La machine le brode |
| `logo.steps.2.1` | On our own machine, here in Blat. | على ماكينتنا الخاصة، هنا في بلاط. | Sur notre propre machine, ici à Blat. |
| `logo.steps.3.0` | Then it goes on your shirts | ثم يصبح على قمصانكم | Il rejoint vos vêtements |
| `logo.steps.3.1` | Polos, shirts, aprons, chef jackets and caps. No minimum order. | بولو وقمصان ومراييل وسترات طهاة وقبّعات. من دون حدّ أدنى للطلب. | Polos, chemises, tabliers, vestes de cuisine et casquettes. Sans minimum de commande. |
| `logo.skip` | Skip this | تخطّي | Passer |
| `logo.word` | Your logo | شعاركم | Votre logo |
| `team.title` | Uniforms for your team | زيّ موحّد لفريقكم | Des uniformes pour votre équipe |
| `team.text` | We supply the garments and embroider your logo on them. One price, design and setup included. No minimum order. | نؤمّن القطع ونطرّز شعاركم عليها. سعر واحد يشمل التصميم والتجهيز. من دون حدّ أدنى للطلب. | Nous fournissons les vêtements et y brodons votre logo. Un seul prix, création et préparation comprises. Sans minimum de commande. |
| `team.pieces` | Which pieces? | أيّ قطع؟ | Quelles pièces ? |
| `team.many` | How many? | كم قطعة؟ | Combien ? |
| `team.by` | Needed by | التاريخ المطلوب | Pour le |
| `team.date` | Choose a date | اختاروا التاريخ | Choisir une date |
| `team.past` | That date has already passed. | هذا التاريخ مضى. | Cette date est déjà passée. |
| `team.again` | Already have pieces from us? Order more of the same | لديكم قطع من عندنا؟ اطلبوا المزيد منها | Vous avez déjà des pièces de chez nous ? Commandez-en d’autres |
| `team.send` | Ask for a team price | اطلبوا سعراً لفريقكم | Demander un prix pour l’équipe |
| `team.note` | WhatsApp opens with your request already written. You get the price and a date before we start. | يُفتح واتساب وطلبكم مكتوب. تعرفون السعر والموعد قبل أن نبدأ. | WhatsApp s’ouvre avec votre demande déjà écrite. Vous avez le prix et une date avant que nous commencions. |
| `team.fewer` | Fewer | أقلّ | Moins |
| `team.more` | More | أكثر | Plus |
| `team.kinds.0.0` | polos | polos | polos |
| `team.kinds.0.1` | Polos | بولو | Polos |
| `team.kinds.1.0` | shirts | shirts | shirts |
| `team.kinds.1.1` | Shirts | قمصان | Chemises |
| `team.kinds.2.0` | tees | tees | tees |
| `team.kinds.2.1` | T-shirts | تيشيرت | T-shirts |
| `team.kinds.3.0` | hoodies | hoodies | hoodies |
| `team.kinds.3.1` | Hoodies | هودي | Sweats à capuche |
| `team.kinds.4.0` | aprons | aprons | aprons |
| `team.kinds.4.1` | Aprons | مراييل | Tabliers |
| `team.kinds.5.0` | jackets | jackets | jackets |
| `team.kinds.5.1` | Chef jackets | سترات طهاة | Vestes de cuisine |
| `team.kinds.6.0` | caps | caps | caps |
| `team.kinds.6.1` | Caps | قبّعات | Casquettes |
| `work.title` | From artwork to embroidery | من الرسم إلى التطريز | Du dessin à la broderie |
| `work.text` | We prepare your drawing for the machine here in the shop, and we sew it here too. | نحضّر رسمكم للماكينة هنا في المحلّ، ونطرّزه هنا أيضاً. | Nous préparons votre dessin pour la machine ici, dans l’atelier, et nous le brodons ici aussi. |
| `work.send` | Send us your logo | أرسلوا لنا شعاركم | Envoyez votre logo |
| `work.film` | Under the needle | تحت الإبرة | Sous l’aiguille |
| `work.filmAlt` | The embroidery machine in the shop sewing coloured letters on a striped shirt | ماكينة التطريز في المحلّ تطرّز أحرفاً ملوّنة على قميص مخطّط | La machine à broder de l’atelier brode des lettres de couleur sur une chemise rayée |
| `work.caps` | One cap with a name, or a shelf full with your logo. We supply them, or you bring your own. | قبّعة واحدة باسم، أو رفّ كامل بشعاركم. نؤمّنها لكم أو تحضرونها معكم. | Une casquette avec un nom ou toute une série avec votre logo. Nous les fournissons, ou vous apportez les vôtres. |
| `work.capsLink` | Try a name on a cap | جرّبوا اسماً على قبّعة | Essayer un nom sur une casquette |
| `work.capsAlt` | Green caps with an embroidered letter D on a shelf in the shop, above cones of thread | قبّعات خضراء مطرّزة بحرف D على رفّ في المحلّ، فوق بكرات الخيط | Casquettes vertes avec la lettre D brodée sur une étagère de l’atelier, au-dessus de cônes de fil |
| `tool.title` | Your name, logo or drawing, on the piece you choose | اسمكم أو شعاركم أو رسمتكم على القطعة التي تختارونها | Votre nom, logo ou dessin, sur la pièce de votre choix |
| `tool.piece` | Piece | القطعة | Pièce |
| `tool.pieces.0.0` | cap | cap | cap |
| `tool.pieces.0.1` | Cap | قبّعة | Casquette |
| `tool.pieces.0.2` | a cap | قبّعة | une casquette |
| `tool.pieces.1.0` | polo | polo | polo |
| `tool.pieces.1.1` | Polo | بولو | Polo |
| `tool.pieces.1.2` | a polo | بولو | un polo |
| `tool.pieces.2.0` | hoodie | hoodie | hoodie |
| `tool.pieces.2.1` | Hoodie | هودي | Hoodie |
| `tool.pieces.2.2` | a hoodie | هودي | un sweat à capuche |
| `tool.pieces.3.0` | towel | towel | towel |
| `tool.pieces.3.1` | Towel | منشفة | Serviette |
| `tool.pieces.3.2` | a towel | منشفة | une serviette |
| `tool.pieces.4.0` | apron | apron | apron |
| `tool.pieces.4.1` | Apron | مريول | Tablier |
| `tool.pieces.4.2` | an apron | مريول | un tablier |
| `tool.kind` | What do we sew? | ماذا نطرّز؟ | Que brodons-nous ? |
| `tool.kinds.0.0` | text | text | text |
| `tool.kinds.0.1` | Name or text | اسم أو نصّ | Nom ou texte |
| `tool.kinds.1.0` | picture | picture | picture |
| `tool.kinds.1.1` | Your logo or drawing | شعاركم أو رسمتكم | Votre logo ou dessin |
| `tool.type` | Type a name | اكتبوا اسماً | Écrivez un nom |
| `tool.sample` | Maya | ليلى | Élodie |
| `tool.stand` | Your logo | شعاركم | Votre logo |
| `tool.look` | Lettering | الخطّ | Style d’écriture |
| `tool.looks.0` | Classic | كلاسيكي | Classique |
| `tool.looks.1` | Script | يدوي | Cursive |
| `tool.looks.2` | College | جامعي | Universitaire |
| `tool.looks.3` | Plain | بسيط | Simple |
| `tool.looksAr.0` | Bold | عريض | Gras |
| `tool.looksAr.1` | Ruqaa | رقعة | Ruqaa |
| `tool.looksAr.2` | Kufi | كوفي | Koufi |
| `tool.looksAr.3` | Naskh | نسخ | Naskh |
| `tool.place` | Placement | موضع التطريز | Emplacement |
| `tool.places.front` | Front | الأمام | Devant |
| `tool.places.left` | Left chest | الصدر، يساراً | Poitrine, à gauche |
| `tool.places.right` | Right chest | الصدر، يميناً | Poitrine, à droite |
| `tool.places.chest` | Centre chest | وسط الصدر | Poitrine, au centre |
| `tool.places.sleeve` | Left sleeve | الكمّ الأيسر | Manche gauche |
| `tool.places.sleeveR` | Right sleeve | الكمّ الأيمن | Manche droite |
| `tool.places.back` | Back | الظهر | Dos |
| `tool.size` | Size | مقاس التطريز | Taille |
| `tool.sizes.0.0` | s | s | s |
| `tool.sizes.0.1` | Small | صغير | Petit |
| `tool.sizes.1.0` | m | m | m |
| `tool.sizes.1.1` | Medium | وسط | Moyen |
| `tool.sizes.2.0` | l | l | l |
| `tool.sizes.2.1` | Large | كبير | Grand |
| `tool.about` | About {w} × {h} cm | حوالى {w} × {h} سم | Environ {w} × {h} cm |
| `tool.tight` | These letters would be very small. Send the text as it is: we suggest the size and the place. | ستكون الأحرف صغيرة جداً. أرسلوا لنا النصّ كما هو، ونقترح عليكم المقاس والموضع. | Les lettres seraient très petites. Envoyez-nous le texte tel quel : nous vous proposons la taille et l’emplacement. |
| `tool.cloth` | Cloth | القماش | Tissu |
| `tool.cloths.0.0` | #1c2b52 | #1c2b52 | #1c2b52 |
| `tool.cloths.0.1` | Navy | كحلي | bleu marine |
| `tool.cloths.1.0` | #223526 | #223526 | #223526 |
| `tool.cloths.1.1` | Green | أخضر | vert |
| `tool.cloths.2.0` | #6f1c24 | #6f1c24 | #6f1c24 |
| `tool.cloths.2.1` | Red | أحمر | rouge |
| `tool.cloths.3.0` | #262123 | #262123 | #262123 |
| `tool.cloths.3.1` | Black | أسود | noir |
| `tool.cloths.4.0` | #dedcd7 | #dedcd7 | #dedcd7 |
| `tool.cloths.4.1` | White | أبيض | blanc |
| `tool.thread` | Thread | الخيط | Fil |
| `tool.threads.0.0` | #f7f5f0 | #f7f5f0 | #f7f5f0 |
| `tool.threads.0.1` | White | أبيض | blanc |
| `tool.threads.1.0` | #d49a2f | #d49a2f | #d49a2f |
| `tool.threads.1.1` | Gold | ذهبي | or |
| `tool.threads.2.0` | #b3202c | #b3202c | #b3202c |
| `tool.threads.2.1` | Red | أحمر | rouge |
| `tool.threads.3.0` | #2f62b8 | #2f62b8 | #2f62b8 |
| `tool.threads.3.1` | Blue | أزرق | bleu |
| `tool.threads.4.0` | #201c1d | #201c1d | #201c1d |
| `tool.threads.4.1` | Black | أسود | noir |
| `tool.threads.5.0` | #2f6f45 | #2f6f45 | #2f6f45 |
| `tool.threads.5.1` | Green | أخضر | vert |
| `tool.threads.6.0` | #a7abb1 | #a7abb1 | #a7abb1 |
| `tool.threads.6.1` | Silver | فضّي | argent |
| `tool.threads.7.0` | #d8748e | #d8748e | #d8748e |
| `tool.threads.7.1` | Pink | زهري | rose |
| `tool.choose` | Choose a picture | اختاروا صورة | Choisir une image |
| `tool.other` | Choose another picture | اختاروا صورة أخرى | Choisir une autre image |
| `tool.try` | No picture at hand? Try this drawing | لا صورة معكم الآن؟ جرّبوا هذه الرسمة | Pas d’image sous la main ? Essayez ce dessin |
| `tool.pick` | A logo, a drawing, a photo: PNG or JPG. It stays on this device. | شعار أو رسمة أو صورة، PNG أو JPG. تبقى على جهازكم. | Un logo, un dessin, une photo : PNG ou JPG. Elle reste sur cet appareil. |
| `tool.colours` | Shown with {n} thread colours. The picture stays on this device; send it to us on WhatsApp. | عدد ألوان الخيط هنا: {n}. تبقى الصورة على جهازكم، أرسلوها لنا على واتساب. | Montrée avec {n} couleurs de fil. L’image reste sur cet appareil ; envoyez-la-nous sur WhatsApp. |
| `tool.wrong.type` | We cannot read this file. Please choose a PNG or JPG picture. | تعذّرت قراءة هذا الملف. اختاروا صورة PNG أو JPG. | Nous ne pouvons pas lire ce fichier. Choisissez une image PNG ou JPG. |
| `tool.wrong.big` | This picture is too large. Please choose one under 25 MB. | هذه الصورة كبيرة جداً. اختاروا صورة أصغر من 25 ميغابايت. | Cette image est trop lourde. Choisissez-en une de moins de 25 Mo. |
| `tool.wrong.empty` | We could not find a shape in this picture. Try one with a plain background. | لم نجد شكلاً في هذه الصورة. جرّبوا صورة بخلفية موحّدة. | Nous n’avons pas trouvé de forme dans cette image. Essayez-en une sur fond uni. |
| `tool.turn` | Turn it around | أديروا القطعة | Tourner la pièce |
| `tool.far` | See the whole piece | شاهدوا القطعة كاملة | Voir la pièce entière |
| `tool.near` | Come closer | شاهدوا التطريز عن قرب | Voir de près |
| `tool.keep` | Save the picture | احفظوا الصورة | Enregistrer l’image |
| `tool.wait` | One moment | لحظة | Un instant |
| `tool.send` | Ask for this on WhatsApp | اطلبوه على واتساب | Demander sur WhatsApp |
| `tool.preview` | Computer preview. Details can differ. | معاينة بالكمبيوتر. قد تختلف التفاصيل. | Aperçu par ordinateur. Les détails peuvent varier. |
| `tool.note` | This is a computer preview, not a photo of finished work: colours, shine and fine details can differ. We confirm the size with you before stitching. We supply the piece, or you bring your own; ask us which colours we have. We can embroider anything else you imagine too: send us a picture. | هذه معاينة بالكمبيوتر وليست صورة لعمل منجز: قد تختلف الألوان واللمعة والتفاصيل الدقيقة. نؤكّد معكم المقاس قبل التطريز. نؤمّن القطعة لكم أو تحضرون قطعتكم، واسألونا عن الألوان المتوفّرة. ويمكننا تطريز أيّ شيء آخر تتخيّلونه: أرسلوا لنا صورة. | Ceci est un aperçu par ordinateur, pas la photo d’un travail fini : les couleurs, la brillance et les petits détails peuvent varier. Nous confirmons la taille avec vous avant de broder. Nous fournissons la pièce, ou vous apportez la vôtre ; demandez-nous les couleurs disponibles. Nous brodons aussi tout ce que vous imaginez d’autre : envoyez-nous une image. |
| `tool.alt` | {p}, {c}, with “{n}” sewn in {t} thread | {p}، {c}، مع «{n}» بخيط {t} | {p}, {c}, avec « {n} » brodé en fil {t} |
| `tool.altPicture` | {p}, {c}, with your logo or drawing sewn on it | {p}، {c}، مع شعاركم أو رسمتكم بالخيط | {p}, {c}, avec votre logo ou dessin brodé |
| `tool.say.text` | Hello, I'd like {p} with "{n}" embroidered: {w}. Lettering: {l}. Cloth: {c}. Thread: {t}. How much is it? | مرحباً، أريد {p} مع تطريز «{n}»: {w}. الخطّ: {l}. القماش: {c}. الخيط: {t}. كم السعر؟ | Bonjour, je voudrais {p} avec « {n} » brodé : {w}. Style d’écriture : {l}. Tissu : {c}. Fil : {t}. Combien cela coûte-t-il ? |
| `tool.say.picture` | Hello, I'd like {p} with my logo or drawing embroidered: {w}. Cloth: {c}. I will send it here. How much is it? | مرحباً، أريد {p} مع تطريز شعاري أو رسمتي: {w}. القماش: {c}. سأرسل الصورة هنا. كم السعر؟ | Bonjour, je voudrais {p} avec mon logo ou mon dessin brodé : {w}. Tissu : {c}. Je l’envoie ici. Combien cela coûte-t-il ? |
| `tool.say.where` | {a}, {m} | {a}، {m} | {a}, {m} |
| `tool.say.size` | {m} | {m} | {m} |
| `tool.say.about` | about {w} × {h} cm | حوالى {w} × {h} سم | environ {w} × {h} cm |
| `tool.say.link` | My design: {u} | التصميم: {u} | Mon motif : {u} |
| `tailoring.title` | Clothes you already own | تعديل ملابسكم وتصليحها | Les vêtements que vous avez déjà |
| `tailoring.text` | Bring the piece as it is. We check the fit on you when it needs it, and agree the price before we start. | أحضروا القطعة كما هي. نقيسها عليكم عند الحاجة، ونتّفق على السعر قبل أن نبدأ. | Apportez la pièce telle quelle. Essayage si nécessaire, puis accord sur le prix avant de commencer. |
| `tailoring.label` | How much shorter? | كم نقصّره؟ | De combien raccourcir ? |
| `tailoring.cm` | cm | سم | cm |
| `tailoring.send` | Ask for this on WhatsApp | اسألونا على واتساب | Demander sur WhatsApp |
| `tailoring.note` | Not sure how much? We check the length on you in the shop. | غير متأكّدين كم؟ نتأكّد من الطول عليكم في المحلّ. | Vous hésitez ? Nous vérifions la longueur sur vous à l’atelier. |
| `tailoring.jobs.0` | Hems | تقصير | Ourlets |
| `tailoring.jobs.1` | Take-ins | تضييق | Ajustements |
| `tailoring.jobs.2` | Zips | سحّابات | Fermetures |
| `tailoring.jobs.3` | Linings | بطانات | Doublures |
| `tailoring.jobs.4` | Tears | تمزّقات | Accrocs |
| `tailoring.photoAlt` | Hands guiding denim under the sewing machine in the shop | يدان توجّهان قماش الجينز تحت ماكينة الخياطة في المحلّ | Des mains guident un jean sous la machine à coudre de l’atelier |
| `visit.title` | Come by the shop | زورونا في المحلّ | Passez à l’atelier |
| `visit.nav` | Visit | زورونا | Nous trouver |
| `visit.open` | Open six days a week | مفتوح ستّة أيام في الأسبوع | Ouvert six jours sur sept |
| `visit.hours` | Monday to Saturday, 09:00 to 19:00. Closed Sunday. | من الاثنين إلى السبت، 09:00 حتى 19:00. الأحد مغلق. | Du lundi au samedi, 9 h à 19 h. Fermé le dimanche. |
| `visit.near` | Blat, near Best Buy Market | بلاط، قرب Best Buy Market | Blat, près de Best Buy Market |
| `visit.address` | Blat, Jbeil (Byblos) District, Mount Lebanon, Lebanon | بلاط، قضاء جبيل، جبل لبنان، لبنان | Blat, caza de Jbeil (Byblos), Mont-Liban, Liban |
| `visit.pay` | Parking available. Cash or Whish. | يتوفّر موقف للسيارات. الدفع نقداً أو عبر Whish. | Parking disponible. Paiement en espèces ou par Whish. |
| `visit.go` | Get directions | افتحوا الاتجاهات | Ouvrir l’itinéraire |
| `visit.copy` | Copy the address | انسخوا العنوان | Copier l’adresse |
| `visit.google` | See it on Google Maps | شاهدوه على خرائط Google | Voir sur Google Maps |
| `visit.town` | Byblos old town | جبيل القديمة | Vieux Byblos |
| `visit.shop` | Younes Tailor | خياطة يونس | Younes Tailor |
| `visit.sea` | Mediterranean | البحر المتوسّط | Méditerranée |
| `visit.credit` | Map data: OpenStreetMap contributors | بيانات الخريطة: مساهمو OpenStreetMap | Données de la carte : contributeurs OpenStreetMap |
| `visit.mapAlt` | Map of the way from Byblos old town to the shop in Blat, 3.4 km by road | خريطة الطريق من جبيل القديمة إلى المحلّ في بلاط، 3.4 كم | Plan du trajet du vieux Byblos à l’atelier de Blat, 3,4 km par la route |
| `contact.title` | Message us, or follow us | راسلونا أو تابعونا | Écrivez-nous ou suivez-nous |
| `contact.phone` | Phone | الهاتف | Téléphone |
| `contact.email` | Email | البريد الإلكتروني | E-mail |
| `contact.signAlt` | The shop sign in Blat, in Arabic and English | لافتة المحلّ في بلاط بالعربية والإنكليزية | L’enseigne de l’atelier à Blat, en arabe et en anglais |
| `questions` | Questions people ask | أسئلة يطرحها الناس | Les questions qu’on nous pose |
| `faq.0.0` | Where is the shop? | أين يقع المحلّ؟ | Où se trouve l’atelier ? |
| `faq.0.1` | In Blat, near Best Buy Market, a few minutes from Byblos old town. Parking is available. | في بلاط، قرب Best Buy Market، على بعد دقائق من جبيل القديمة. يتوفّر موقف للسيارات. | À Blat, près de Best Buy Market, à quelques minutes du vieux Byblos. Parking disponible. |
| `faq.1.0` | Do I need an appointment? | هل أحتاج إلى موعد؟ | Faut-il prendre rendez-vous ? |
| `faq.1.1` | No. Walk in during opening hours. For a wedding outfit or a big order, message us first so we set time aside. | لا. تفضّلوا خلال ساعات العمل. لملابس العرس أو الطلبيات الكبيرة، راسلونا مسبقاً لنخصّص لكم الوقت. | Non. Passez aux heures d’ouverture. Pour une tenue de mariage ou une grosse commande, écrivez-nous avant pour qu’on réserve du temps. |
| `faq.2.0` | How do I get a price? | كيف أعرف السعر؟ | Comment obtenir un prix ? |
| `faq.2.1` | Send a photo on WhatsApp with what you need. You get the price before any work starts. | أرسلوا صورة على واتساب مع ما تحتاجونه. تعرفون السعر قبل أن نبدأ العمل. | Envoyez une photo sur WhatsApp avec ce qu’il vous faut. Vous avez le prix avant qu’on commence. |
| `faq.3.0` | How long does it take? | كم يستغرق العمل؟ | Quels sont les délais ? |
| `faq.3.1` | It depends on the job. We give you a date when you bring it in, or with the quote. | يعتمد على العمل. نعطيكم موعداً عندما تحضرون القطعة، أو مع السعر. | Cela dépend du travail. On vous donne une date au dépôt, ou avec le devis. |
| `faq.4.0` | What can you embroider? | ماذا يمكنكم أن تطرّزوا؟ | Que pouvez-vous broder ? |
| `faq.4.1` | Whatever you can imagine, not only names and logos: a drawing, a symbol, a pattern or a few words, in Arabic too. We stitch on tees, polos, hoodies, caps, towels and uniforms. | كلّ ما تتخيّلونه، لا الأسماء والشعارات فقط: رسمة أو رمز أو نقشة أو بضع كلمات، بالعربية أيضاً. نطرّز على التيشيرت والبولو والهودي والقبّعات والمناشف والزيّ الموحّد. | Tout ce que vous imaginez, pas seulement des noms et des logos : un dessin, un symbole, un motif ou quelques mots, en arabe aussi. Nous brodons sur t-shirts, polos, sweats, casquettes, serviettes et uniformes. |
| `faq.5.0` | Is there a minimum order for embroidery? | هل هناك حدّ أدنى لطلب التطريز؟ | Y a-t-il un minimum de commande pour la broderie ? |
| `faq.5.1` | No. One piece is fine. | لا. قطعة واحدة تكفي. | Non. Une seule pièce suffit. |
| `faq.6.0` | Do you make clothes from scratch? | هل تفصّلون ملابس جديدة؟ | Confectionnez-vous des vêtements ? |
| `faq.6.1` | No, we work on clothes you already own. For embroidery and uniforms we supply ready-made items: polos, shirts, aprons, chef jackets, tees, hoodies, caps and towels. | لا، نعمل على الملابس التي عندكم. للتطريز والزيّ الموحّد نؤمّن قطعاً جاهزة: قمصان بولو وقمصان ومراييل وسترات طهاة وتيشيرتات وهوديات وقبّعات ومناشف. | Non, nous travaillons sur les vêtements que vous avez déjà. Pour la broderie et les uniformes, nous fournissons des articles prêts à porter : polos, chemises, tabliers, vestes de cuisine, t-shirts, sweats, casquettes et serviettes. |
| `faq.7.0` | How do I pay? | ما طرق الدفع؟ | Quels moyens de paiement acceptez-vous ? |
| `faq.7.1` | Cash or Whish. | نقداً أو عبر Whish. | En espèces ou par Whish. |
| `slogan` | Tailoring · Embroidery · Uniforms | خياطة · تطريز · زيّ موحّد | Couture · Broderie · Uniformes |
| `days.0` | Monday | الاثنين | Lundi |
| `days.1` | Tuesday | الثلاثاء | Mardi |
| `days.2` | Wednesday | الأربعاء | Mercredi |
| `days.3` | Thursday | الخميس | Jeudi |
| `days.4` | Friday | الجمعة | Vendredi |
| `days.5` | Saturday | السبت | Samedi |
| `days.6` | Sunday | الأحد | Dimanche |
| `now.open` | Open now | مفتوح الآن | Ouvert |
| `now.shut` | Closed now | مغلق الآن | Fermé |
| `now.closed` | Closed | مغلق | Fermé |
| `now.range` | {a} to {b} | {a} حتى {b} | {a} à {b} |
| `now.until` | Closes at {t} | نغلق عند {t} | Ferme à {t} |
| `now.soon.one` | Closes in {n} minute | نغلق بعد دقيقة | Ferme dans {n} minute |
| `now.soon.two` |  | نغلق بعد دقيقتين |  |
| `now.soon.few` |  | نغلق بعد {n} دقائق |  |
| `now.soon.other` | Closes in {n} minutes | نغلق بعد {n} دقيقة | Ferme dans {n} minutes |
| `now.today` | Opens today at {t} | نفتح اليوم عند {t} | Ouvre aujourd’hui à {t} |
| `now.tomorrow` | Opens tomorrow at {t} | نفتح غداً عند {t} | Ouvre demain à {t} |
| `now.on` | Opens {d} at {t} | نفتح {d} عند {t} | Ouvre {d} à {t} |
| `now.copied` | Address copied | تمّ نسخ العنوان | Adresse copiée |
| `say.hello` | Hello Younes Tailor, I have a question. | مرحباً خياطة يونس، عندي سؤال. | Bonjour Younes Tailor, j’ai une question. |
| `say.uniforms` | Hello, I need uniforms with our logo. We are about __ people. | مرحباً، نحتاج إلى زيّ موحّد مع شعارنا. عددنا تقريباً __. | Bonjour, nous avons besoin d’uniformes avec notre logo. Nous sommes environ __. |
| `say.embroidery` | Hello, I would like something embroidered. Here is a photo: | مرحباً، أريد تطريز قطعة. هذه صورتها: | Bonjour, je voudrais faire broder une pièce. Voici une photo : |
| `say.tailoring` | Hello, I have a piece to alter or repair. Here is a photo: | مرحباً، عندي قطعة للتعديل أو التصليح. هذه صورتها: | Bonjour, j’ai une pièce à retoucher ou à réparer. Voici une photo : |
| `say.logo` | Hello, here is my logo. How much is it to embroider? | مرحباً، هذا شعاري. كم يكلّف تطريزه؟ | Bonjour, voici mon logo. Combien coûte la broderie ? |
| `say.trousers` | Hello, I have trousers to shorten. Here is a photo: | مرحباً، عندي بنطال أريد تقصيره. هذه صورته: | Bonjour, j’ai un pantalon à raccourcir. Voici une photo : |
| `say.hem` | Hello, I have trousers to shorten by about {n} cm. Here is a photo: | مرحباً، عندي بنطال أريد تقصيره حوالي {n} سم. هذه صورته: | Bonjour, j’ai un pantalon à raccourcir d’environ {n} cm. Voici une photo : |
| `say.job` | Hello, I have a piece for this: {j}. Here is a photo: | مرحباً، عندي قطعة تحتاج إلى: {j}. هذه صورتها: | Bonjour, j’ai une pièce pour ceci : {j}. Voici une photo : |
| `say.name` | Hello, I'd like {p} with the name "{n}" embroidered. Cloth: {c}. Thread: {t}. How much is it? | مرحباً، أريد {p} مع تطريز الاسم «{n}». القماش: {c}. الخيط: {t}. كم السعر؟ | Bonjour, je voudrais {p} avec le nom « {n} » brodé. Tissu : {c}. Fil : {t}. Combien cela coûte-t-il ? |
| `say.again` | Hello, we have embroidered pieces from you and need more of the same. Our name: __. Pieces: __. Here is a photo: | مرحباً، لدينا قطع مطرّزة من عندكم ونريد المزيد منها. اسمنا: __. عدد القطع: __. هذه صورة: | Bonjour, nous avons déjà des pièces brodées chez vous et il nous en faut d’autres. Notre nom : __. Pièces : __. Voici une photo : |
| `say.each` | {k} ({n}) | {k} ({n}) | {k} ({n}) |
| `say.piece` | Hello, I'd like {p} embroidered. Cloth: {c}. Thread: {t}. What I have in mind: | مرحباً، أريد تطريز {p}. القماش: {c}. الخيط: {t}. فكرتي: | Bonjour, je voudrais faire broder {p}. Tissu : {c}. Fil : {t}. Mon idée : |
| `say.team` | Hello, we need uniforms with our logo: {k}. {by}Can you confirm the price and the date? I will send our logo here. | مرحباً، نحتاج إلى زيّ موحّد مع شعارنا: {k}. {by}هل يمكنكم تأكيد السعر والموعد؟ سأرسل شعارنا هنا. | Bonjour, nous avons besoin d’uniformes avec notre logo : {k}. Pou{by}vez-vous confirmer le prix et le délai ? J’envoie notre logo ici. |
| `say.by` | Needed by: {d}. | التاريخ المطلوب: {d}. | r le : {d}. Pou |
