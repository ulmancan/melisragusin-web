// The site's own pages, as the Studio shows them: every text, picture and link Melis can change, add or remove.
// Each page is one file in data/pages/ (the Oksijen interview is a Journal story). The build (content.mjs) writes them
// into the pages; nothing here changes how the pages look.
const L = (en, tr) => ({ en, tr });
// fields: k = where the value is kept in the file (a.b.c), l = label, h = help, ph = placeholder
const text = (k, l, o = {}) => ({ t: 'text', k, l, ...o });
const area = (k, l, o = {}) => ({ t: 'area', k, l, ...o });
const image = (k, l, o = {}) => ({ t: 'image', k, l, ...o });
const url = (k, l, o = {}) => ({ t: 'url', k, l, ...o });
const bool = (k, l, o = {}) => ({ t: 'bool', k, l, ...o });
const lines = (k, l, o = {}) => ({ t: 'lines', k, l, ...o });
const list = (k, l, item, o = {}) => ({ t: 'list', k, l, item, ...o });
const row = (...fields) => ({ t: 'row', fields });
const sec = (l, fields, h) => ({ l, fields, h });

export const ITALIC = L('Words between *stars* are shown in italics.', '*Yıldız* içindeki kelimeler italik görünür.');
const ITAL = { h: ITALIC };
const PARAS = L('Leave an empty line between paragraphs. [words](https://…) makes a link.', 'Paragraflar arasında bir boş satır bırakın. [kelimeler](https://…) link olur.');
const LINKH = L('A full address (https://…) opens in a new tab; a page of the site can be written as e.g. contact.html.', 'Tam adres (https://…) yeni sekmede açılır; sitenin bir sayfası örn. contact.html diye yazılabilir.');

export const PAGES = [
  {
    id: 'exhibitions', file: 'data/pages/exhibitions.json', site: '/exhibitions-interview/', seo: '/exhibitions-interview/',
    title: L('Exhibitions & Press', 'Sergiler ve Basın'),
    lead: L('The Exhibitions & Interview page: exhibitions by year, press, platforms and the online profiles.', 'Exhibitions & Interview sayfası: yıllara göre sergiler, basın, platformlar ve online profiller.'),
    sections: [
      sec(L('Opening', 'Giriş'), [
        text('hero.kicker', L('Small title', 'Üst başlık')),
        text('hero.title', L('Heading', 'Başlık'), ITAL),
        area('hero.lead', L('Text', 'Metin'), { rows: 2 }),
        image('hero.image', L('Background picture', 'Arka plan görseli')),
        row(text('stats.exhibitions', L('“Exhibitions” label', '“Exhibitions” etiketi'), { h: L('The number is counted from the list below.', 'Sayı aşağıdaki listeden otomatik sayılır.') }),
          text('stats.cities', L('“Cities” label', '“Cities” etiketi')), text('stats.citiesCount', L('Number of cities', 'Şehir sayısı'))),
        text('stats.since', L('“Since” label', '“Since” etiketi'), { h: L('The year is the earliest one in the list below.', 'Yıl, aşağıdaki listedeki en eski yıldır.') }),
      ]),
      sec(L('Selected exhibitions', 'Seçili sergiler'), [
        row(text('sections.exhibitions.title', L('Heading', 'Başlık'), ITAL), text('sections.exhibitions.nav', L('In the page index', 'Sayfa içeriğinde'))),
        list('exhibitions', L('Exhibitions', 'Sergiler'), [
          row(text('year', L('Year', 'Yıl'), { ph: '2026', w: 'xs' }), text('title', L('Exhibition', 'Sergi'))),
          text('place', L('Place or description', 'Yer ya da açıklama'), { ph: L('Venue · City, Country', 'Mekân · Şehir, Ülke') }),
          image('image', L('Picture (optional)', 'Görsel (isteğe bağlı)'), { alt: 'alt' }),
        ], { add: L('Add an exhibition', 'Sergi ekle'), first: true, h: L('Grouped by year on the page, newest year first. New ones are added at the top.', 'Sayfada yıllara göre gruplanır, en yeni yıl üstte. Yeniler listenin başına eklenir.') }),
      ]),
      sec(L('Press & media', 'Basın ve medya'), [
        row(text('sections.press.title', L('Heading', 'Başlık'), ITAL), text('sections.press.nav', L('In the page index', 'Sayfa içeriğinde'))),
        text('feature.name', L('Featured: publication', 'Öne çıkan: yayın')),
        row(image('feature.logo', L('Logo', 'Logo')), image('feature.image', L('Page picture', 'Sayfa görseli'), { alt: 'imageAlt' })),
        text('feature.meta', L('Line under the logo', 'Logonun altındaki satır'), { ph: 'Interview · 20 January 2026' }),
        area('feature.quote', L('Quote', 'Alıntı'), { rows: 2 }),
        row(text('feature.linkText', L('Link text', 'Link yazısı')), url('feature.link', L('Link', 'Link'), { h: LINKH })),
        list('press', L('More press', 'Diğer basın'), [
          row(text('name', L('Publication', 'Yayın')), image('logo', L('Logo (optional)', 'Logo (isteğe bağlı)'), { small: true })),
          text('title', L('Title', 'Başlık')),
          row(text('meta', L('Kind · year', 'Tür · yıl'), { ph: 'Feature · 2025' }), text('action', L('Action word', 'Eylem kelimesi'), { ph: 'Visit', w: 'xs' })),
          url('link', L('Link', 'Link')),
        ], { add: L('Add press', 'Basın ekle') }),
      ]),
      sec(L('Platforms', 'Platformlar'), [
        row(text('sections.platforms.title', L('Heading', 'Başlık'), ITAL), text('sections.platforms.nav', L('In the page index', 'Sayfa içeriğinde'))),
        list('platforms', L('Platforms', 'Platformlar'), [
          row(text('name', L('Name', 'Ad')), image('logo', L('Logo', 'Logo'), { small: true })),
          text('kicker', L('Small title', 'Üst başlık')),
          area('text', L('Text', 'Metin'), { rows: 2 }),
          row(text('button', L('Button text', 'Buton yazısı')), url('link', L('Link', 'Link'))),
        ], { add: L('Add a platform', 'Platform ekle') }),
      ]),
      sec(L('Online presence', 'Online varlık'), [
        row(text('sections.online.title', L('Heading', 'Başlık'), ITAL), text('sections.online.nav', L('In the page index', 'Sayfa içeriğinde'))),
        { t: 'note', l: L('The profiles listed here are edited under “Contact, links & footer”.', 'Burada listelenen profiller “İletişim, linkler ve alt bilgi” bölümünden düzenlenir.'), go: 'contact' },
      ]),
      sec(L('Closing', 'Kapanış'), [
        text('end.kicker', L('Small title', 'Üst başlık')),
        area('end.text', L('Text', 'Metin'), { rows: 2, ...ITAL }),
        row(text('end.button', L('Button', 'Buton')), url('end.buttonLink', L('Button link', 'Buton linki'))),
        row(text('end.link', L('Second link', 'İkinci link')), url('end.linkHref', L('Its address', 'Adresi'))),
      ]),
    ],
  },
  {
    id: 'bio', file: 'data/pages/bio.json', site: '/artist-bio/', seo: '/artist-bio/',
    title: L('Artist Bio', 'Biyografi'),
    lead: L('The Artist Bio page: the portrait, the story, education and certificates.', 'Biyografi sayfası: portre, hikâye, eğitim ve sertifikalar.'),
    sections: [
      sec(L('Opening', 'Giriş'), [
        image('hero.image', L('Portrait', 'Portre'), { alt: 'hero.alt', wide: true }),
        row(text('hero.first', L('First name', 'Ad')), text('hero.last', L('Last name', 'Soyad')), text('hero.kicker', L('Small title', 'Üst başlık'))),
        lines('hero.roles', L('Roles', 'Unvanlar'), { h: L('One per line.', 'Her satıra bir tane.'), rows: 2 }),
        area('hero.intro', L('Introduction', 'Giriş metni'), { rows: 3 }),
        text('hero.link', L('Link to the story', 'Hikâyeye link yazısı')),
      ]),
      sec(L('Statement', 'Sanatçı ifadesi'), [
        text('statement.kicker', L('Small title', 'Üst başlık')),
        area('statement.text', L('Sentence', 'Cümle'), { rows: 2, serif: true }),
      ]),
      sec(L('Story', 'Hikâye'), [
        image('story.image', L('Second portrait', 'İkinci portre'), { alt: 'story.alt' }),
        list('story.chapters', L('Chapters', 'Bölümler'), [
          text('label', L('Chapter title', 'Bölüm başlığı')),
          area('lead', L('Opening sentence (optional)', 'Açılış cümlesi (isteğe bağlı)'), { rows: 2, serif: true }),
          area('text', L('Text', 'Metin'), { rows: 6, h: PARAS }),
        ], { add: L('Add a chapter', 'Bölüm ekle'), h: L('Numbered on the page in this order. A chapter without an opening sentence starts with a large initial.', 'Sayfada bu sırayla numaralanır. Açılış cümlesi olmayan bölüm büyük bir ilk harfle başlar.') }),
      ]),
      sec(L('The practice', 'Pratik'), [
        row(text('practice.kicker', L('Small title', 'Üst başlık')), text('practice.title', L('Heading', 'Başlık'), ITAL), text('practice.link', L('Link text on the cards', 'Kartlardaki link yazısı'))),
        { t: 'note', l: L('The two cards show the categories: their names and texts are edited in Works → Category names.', 'İki kart kategorileri gösterir: adları ve metinleri Eserler → Kategori adları bölümünden düzenlenir.') },
      ]),
      sec(L('Exhibitions & media', 'Sergiler ve medya'), [
        text('record.title', L('Heading', 'Başlık')),
        row(text('record.exLabel', L('“Exhibitions” label', '“Exhibitions” etiketi')), text('record.mediaLabel', L('“Media” label', '“Media” etiketi'))),
        lines('record.exhibitions', L('Exhibitions', 'Sergiler'), { h: L('One per line.', 'Her satıra bir tane.'), rows: 5 }),
        list('record.media', L('Media', 'Medya'), [row(text('name', L('Name', 'Ad')), url('link', L('Link', 'Link')))], { add: L('Add', 'Ekle') }),
        text('record.allLink', L('Link to the Exhibitions page', 'Exhibitions sayfasına link yazısı')),
      ]),
      sec(L('Education', 'Eğitim'), [
        text('record.eduTitle', L('Heading', 'Başlık')),
        list('record.education', L('Education & training', 'Eğitim'), [
          row(text('year', L('Year', 'Yıl'), { ph: '—', w: 'xs' }), text('school', L('School', 'Okul'))),
          text('program', L('Programme', 'Program')),
        ], { add: L('Add', 'Ekle') }),
      ]),
      sec(L('Certificate', 'Sertifika'), [
        text('record.certTitle', L('Heading', 'Başlık')),
        image('record.certificate', L('Certificate', 'Sertifika'), { alt: 'record.certAlt', h: L('Without a picture the certificate is not shown.', 'Görsel yoksa sertifika gösterilmez.') }),
        text('record.certLabel', L('Caption', 'Alt yazı')),
      ]),
      sec(L('Closing', 'Kapanış'), [
        area('end.quote', L('Closing sentence', 'Kapanış cümlesi'), { rows: 2, serif: true, ...ITAL }),
        row(text('end.button', L('Button (to the works)', 'Buton (eserlere)')), text('end.link', L('Link (to contact)', 'Link (iletişime)'))),
      ]),
    ],
  },
  {
    id: 'contact', file: 'data/pages/contact.json', site: '/contact/', seo: '/contact/',
    title: L('Contact, links & footer', 'İletişim, linkler ve alt bilgi'),
    lead: L('The e-mail address and the profiles (Instagram, Vimeo …) are used everywhere on the site: the contact page, the footer of every page, the home page and the Exhibitions page.', 'E-posta adresi ve profiller (Instagram, Vimeo …) sitenin her yerinde kullanılır: iletişim sayfası, her sayfanın alt bilgisi, ana sayfa ve Exhibitions sayfası.'),
    sections: [
      sec(L('E-mail', 'E-posta'), [
        text('email', L('E-mail address', 'E-posta adresi'), { ph: 'melis@melisragusin.com', h: L('Shown on the contact page, in the footer and in the privacy policy.', 'İletişim sayfasında, alt bilgide ve gizlilik politikasında görünür.') }),
      ]),
      sec(L('Profiles', 'Profiller'), [
        list('links', L('Profiles', 'Profiller'), [
          row(text('name', L('Name', 'Ad'), { ph: 'Instagram' }), url('url', L('Address', 'Adres'))),
          text('handle', L('Shown as', 'Görünen'), { ph: '@melisragusin', h: L('On the Exhibitions page, next to the name.', 'Exhibitions sayfasında, adın yanında.') }),
          row(bool('footer', L('Footer & home page', 'Alt bilgi ve ana sayfa')), bool('contact', L('Contact page', 'İletişim sayfası')), bool('online', L('Exhibitions page', 'Exhibitions sayfası'))),
        ], { add: L('Add a profile', 'Profil ekle'), blank: { footer: true, contact: true, online: true } }),
      ]),
      sec(L('Contact page', 'İletişim sayfası'), [
        text('page.kicker', L('Small title', 'Üst başlık')),
        text('page.title', L('Heading', 'Başlık'), ITAL),
        area('page.text', L('Text', 'Metin'), { rows: 2 }),
        row(text('page.emailLabel', L('“Email” label', '“Email” etiketi')), text('page.elsewhereLabel', L('“Elsewhere” label', '“Elsewhere” etiketi'))),
        text('page.topicsLabel', L('Question above the topics', 'Konuların üstündeki soru')),
        lines('page.topics', L('Topics to choose from', 'Seçilebilecek konular'), { h: L('One per line. The chosen topic arrives with the message.', 'Her satıra bir tane. Seçilen konu mesajla birlikte gelir.'), rows: 5 }),
      ]),
      sec(L('Footer & newsletter', 'Alt bilgi ve bülten'), [
        text('footer.tag', L('Line under the name in the footer', 'Alt bilgide ismin altındaki satır')),
        row(text('newsletter.kicker', L('Newsletter: small title', 'Bülten: üst başlık')), text('newsletter.title', L('Newsletter: heading', 'Bülten: başlık'))),
      ]),
    ],
  },
  {
    id: 'homepage', file: 'data/pages/homepage.json', site: '/home.html', seo: '/',
    title: L('Home page texts', 'Ana sayfa yazıları'),
    lead: L('The words on the home page. The works on its screens and the Selected Series strips are arranged under Home.', 'Ana sayfadaki yazılar. Ekranlardaki eserler ve Selected Series şeritleri Ana Sayfa bölümünden düzenlenir.'),
    sections: [
      sec(L('Opening screen', 'Açılış ekranı'), [
        text('hero.kicker', L('Small title', 'Üst başlık')),
        area('hero.headline', L('Headline', 'Ana cümle'), { rows: 2, serif: true, ...ITAL }),
        area('hero.text', L('Text', 'Metin'), { rows: 3 }),
        text('hero.button', L('Button', 'Buton')),
      ]),
      sec(L('Motion Art wall', 'Motion Art duvarı'), [
        text('motion.kicker', L('Small title', 'Üst başlık'), { h: L('**Two stars** make a word bold.', '**İki yıldız** kelimeyi kalın yapar.') }),
        area('motion.text', L('Text', 'Metin'), { rows: 3, h: L('The heading is the category’s name (Works → Category names).', 'Başlık kategorinin adıdır (Eserler → Kategori adları).') }),
      ]),
      sec(L('Selected series', 'Seçili seriler'), [
        row(text('series.kicker', L('Small title', 'Üst başlık')), text('series.title', L('Heading', 'Başlık'), ITAL)),
        text('series.link', L('Link text', 'Link yazısı')),
      ]),
      sec(L('Exhibitions & press', 'Sergiler ve basın'), [
        row(text('shown.kicker', L('Small title', 'Üst başlık')), text('shown.title', L('Heading', 'Başlık'), ITAL)),
        area('shown.text', L('Text', 'Metin'), { rows: 2 }),
        text('shown.link', L('Link text', 'Link yazısı')),
        list('shown.cards', L('Cards', 'Kartlar'), [
          row(text('name', L('Name', 'Ad')), image('logo', L('Logo', 'Logo'), { small: true, alt: 'alt' })),
          row(text('label', L('Kind · year', 'Tür · yıl'), { ph: 'Press · 2026' }), text('meta', L('Detail', 'Detay'))),
          url('link', L('Link', 'Link'), { h: LINKH }),
        ], { add: L('Add a card', 'Kart ekle') }),
        text('shown.alsoLabel', L('“Also shown at”', '“Also shown at”')),
        lines('shown.also', L('Also shown at', 'Ayrıca gösterildiği yerler'), { h: L('One per line; joined with commas and “and”.', 'Her satıra bir tane; virgül ve “and” ile birleştirilir.'), rows: 5 }),
      ]),
    ],
  },
  {
    id: 'privacy', file: 'data/pages/privacy.json', site: '/privacy-policy/', seo: '/privacy-policy/',
    title: L('Privacy Policy', 'Gizlilik Politikası'),
    lead: L('The privacy policy, section by section.', 'Gizlilik politikası, bölüm bölüm.'),
    sections: [
      sec(L('Opening', 'Giriş'), [
        row(text('hero.kicker', L('Small title', 'Üst başlık')), text('hero.title', L('Heading', 'Başlık'), ITAL)),
        text('hero.meta', L('Line under the heading', 'Başlığın altındaki satır')),
      ]),
      sec(L('Sections', 'Bölümler'), [
        list('sections', L('Sections', 'Bölümler'), [
          text('title', L('Section title', 'Bölüm başlığı')),
          area('text', L('Text', 'Metin'), { rows: 4, h: PARAS }),
        ], { add: L('Add a section', 'Bölüm ekle'), h: L('Numbered in this order.', 'Bu sırayla numaralanır.') }),
        text('closing', L('Last line (the e-mail address follows)', 'Son satır (ardından e-posta adresi gelir)')),
      ]),
    ],
  },
];

// the interview story: the extra things its own page shows
export const INTERVIEW = [
  text('interview.headline', L('Headline on its page', 'Sayfasındaki ana başlık'), ITAL),
  row(text('interview.source', L('Publication', 'Yayın')), image('interview.logo', L('Logo', 'Logo'), { small: true }), text('interview.lang', L('Language code', 'Dil kodu'), { ph: 'tr', w: 'xs' })),
  text('interview.meta', L('Line next to the logo', 'Logonun yanındaki satır'), { ph: 'Interview · 20 January 2026' }),
  lines('interview.tags', L('Small notes', 'Küçük notlar'), { h: L('One per line, e.g. Five questions.', 'Her satıra bir tane, örn. Five questions.'), rows: 2 }),
  row(image('interview.paper', L('Printed page', 'Basılı sayfa'), { alt: 'interview.paperAlt' }), text('interview.paperLink', L('Its button', 'Butonu'))),
  row(text('interview.back', L('Back link', 'Geri linki')), text('interview.endKicker', L('Closing: small title', 'Kapanış: üst başlık'))),
  text('interview.end', L('Closing line', 'Kapanış satırı'), ITAL),
];
