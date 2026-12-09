# Konzept 29 · Glut Spiel – Basis K15 „Glut“ (Schwarz, Orange-Nebel, Bricolage + Sora), Inhalte aus K24 / Labor-Referenz.
# Spielereien nach Mi-Wunsch (Referenz newfolk.jp): Wasser-Shader für Team und Referenzen, Zähler beim Laden, Live-Uhr, Cursor-Etikett,
# Wellen-Buchstaben, Füllstände. Erzeugt index.html:  python3 gen.py
import html, os
D = os.path.dirname(os.path.abspath(__file__))
e = html.escape
SYM = open(os.path.join(D, '_sym.svg')).read()
TEL = '+49 40 60 03 85 29 76'; TELH = 'tel:+4940600385297 6'.replace(' ', '')
MAIL = 'ahoi@netzkombyse.de'
W = 'https://netzkombyse.de'
AR = '<svg class="ar" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9l6-6M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def wave(t, tag='h2', cls='', attrs=''):
    """Überschrift mit Wellen-Buchstaben: Lesetext für Screenreader, Zeichen-Spans nur visuell."""
    words = []
    for w in t.split(' '):
        if w == '<br>':
            words.append('<br>'); continue
        words.append('<span class="ww">' + ''.join(f'<span class="wc">{e(c)}</span>' for c in w) + '</span>')
    vis = ' '.join(words).replace(' <br> ', '<br>')
    return f'<{tag} class="wv {cls}" {attrs}><span class="sr">{e(t.replace(" <br> ", " "))}</span><span class="wv-i" aria-hidden="true">{vis}</span></{tag}>'

def btn(href, t, cls='', cur=''):
    ext = ' target="_blank" rel="noopener"' if href.startswith('http') else ''
    c = f' data-cur="{cur}"' if cur else ''
    return f'<a class="cta {cls}" href="{href}"{ext}{c}><span>{t}</span><i aria-hidden="true">{AR}</i></a>'

lagen = [
    ('Komplexe Vertriebsprozesse', 'Kundengruppen mit eigenen Preisen und Sortimenten, Händlerportale, Anbindung an ERP, PIM und CRM. Wir bauen den Shop so, dass er Ihre Abläufe abbildet.'),
    ('Etablierte Geschäftsmodelle digitalisieren', 'Vom Katalog, Außendienst oder Ladengeschäft in den digitalen Vertrieb. Mit einem Shop, der zu Ihren Prozessen passt, und Fördermitteln, wo sie möglich sind.'),
    ('Ambitionierte Wachstumsziele', 'Mehr Umsatz über Google Ads, META, SEO und E-Mail. Gemessen an Umsatz und Kosten pro Bestellung und laufend nachgesteuert.'),
]
branchen = ['B2B & Industrie', 'Food & Gastronomie', 'Medizin & Gesundheit', 'Heimtier', 'Musik & Entertainment', 'Mobilität & Handwerk']
marken = [('Bio Planète', 'bioplanete.svg'), ('Tout Terrain', 'touttterrain.svg'), ('K-Idol', 'kidol.svg'), ('Craft & Caviar', 'craftandcaviar.svg'), ('Grizzly', 'grizzly.svg'), ('Beisser', 'beisser.webp'), ('Timkid', 'timkid.svg'), ('Elektrosil', 'elektrosil.svg'), ('PremiumWheels', 'premiumwheels.webp'),
          ('dgina', 'dgina.svg'), ('Pechkeks', 'pechkeks.webp'), ('HWT', 'hwt.svg'), ('Abelmann', 'abelmann.svg'), ('Wurstladen', 'wurstladen.svg'), ('Marktpirat', 'marktpirat.svg'), ('Sabro', 'sabro.svg'), ('Wein-Bauer', 'weinbauer.svg'), ('Kaffeekontor', 'kaffeekontor.svg')]
disz = [
    ('Technologie & Shop', 'Shopware oder Shopify, angebunden an Ihre Warenwirtschaft.', ['Shopware & Shopify', 'Shop-Migration', 'ERP-, PIM- & CRM-Anbindung'], f'{W}/e-commerce'),
    ('Kommunikation & Marke', 'Positionierung, Design und Inhalte, die verkaufen.', ['Positionierung & Strategie', 'Corporate Design & UX/UI', 'Video, Foto & Social Content'], f'{W}/brand-ux-ui'),
    ('Marketing & Performance', 'Neue Kunden über Anzeigen, SEO und E-Mail, gemessen am Umsatz.', ['Google Ads & META', 'SEO & AI-Sichtbarkeit', 'Newsletter & Dialogpost'], f'{W}/marketing'),
]
wsys = [('Warenwirtschaft', 'HQS · READYsync', 'Bestand und Lieferzeit kommen live aus der Warenwirtschaft.'), ('Produktdaten', 'Prodanet', 'Bilder, Texte und technische Daten kommen aus Prodanet.'), ('Hersteller', 'Tradeplace · DHG', 'Herstellerdaten füllen Kategorien und Filter.'),
        ('Repricing', 'Dealavo', 'Preise passen sich automatisch dem Markt an.'), ('Preisvergleich', 'idealo', 'Angebote laufen direkt in den Preisvergleich.'), ('Zahlung', 'Mollie', 'Bezahlen mit allen gängigen Methoden.')]
refs = [
    ('premiumwheels', 'PremiumWheels', 'E-Commerce', 'Versendet weltweit Original-Räder und Felgen im Premium-Segment.', 'case-premiumwheels', 'b'),
    ('tout', 'Tout Terrain', 'E-Commerce', 'Radmanufaktur mit E-Bikes und Rädern für extreme Bike-Packing-Touren.', 'case-tout', 't'),
    ('weinbauer', 'Wein-Bauer.de', 'Multi-Channel', 'Traditionsreicher Weinhändler aus Tübingen seit 1974.', 'case-weinbauer', 's'),
    ('abelmann', 'Abelmann.de', 'E-Commerce', 'Frischfisch online verkaufen: die Königsdisziplin im E-Commerce.', 'case-abelmann', 'b'),
    ('truckline', 'Lightfix GmbH', 'E-Commerce', 'Vertriebsplattform mit Produktkonfigurator für den Fachhandel und Angebotssystem fürs globale Verkaufsteam.', 'case-truckline', 's'),
    ('pechkeks', 'PECHKEKS', 'E-Commerce', 'Shopentwicklung ab Tag eins für das Hamburger Unternehmen, das Glückskeksen die gute Laune ausgetrieben hat.', 'case-pechkeks', 't'),
]
stimmen = [
    ('Die NetzKombyse ist Motor und Ideengeber für Shopware 6 und unsere Marketing-Aktionen! Die Rundumversorgung ermöglicht uns, in einer schwierigen Branche in schwierigen Zeiten erfolgreich zu bleiben!', 'Martin Hense', 'Geschäftsführer, Martins Musikkiste'),
    ('Ich war sehr zufrieden mit der hochprofessionellen Arbeit, der Hilfsbereitschaft und der Freundlichkeit des gesamten Teams.', 'Dr. med. Barbara Hogan', 'Geschäftsführerin, MVZ an der Elbe'),
    ('Die umfassende Betreuung dieses Teams, von Infrastruktur bis Marketing, hat mich tief beeindruckt. Hier wird richtig Gas gegeben, die Kommunikation ist erstklassig und man bekommt alles, nur kein 08/15.', 'Matthias Kurzenberger', 'Geschäftsführer, Wein-Bauer GmbH'),
]
team = [
    ('Henning Groß', 'Gründer & Strategie', 'henning', 'Vom Konzern-Einkäufer zur Entwicklung von Unternehmen. Weltreisender, Stratege. Privat mit Wärmepumpe, E-Auto, PV und Smart Home von Zukunftstechnologie begeistert.'),
    ('Patrick König', 'FullStack', 'patrick', 'Begeistert von komplexen Systemstrukturen und IT-Landschaften. Sorgt für Performance im Front- und Backend.'),
    ('Heiko Bee', 'FullStack', 'heiko', 'Schnittstellen sind sein Entwickler-Leben. Keine ERP, die nicht angebunden wird. Privat rettet er Vespas.'),
    ('Felix Augur', 'Marke & Kommunikation', 'felix', 'Marke und Kommunikation von der Pieke auf gelernt. Agentur- und Konzernerfahren. Er sorgt dafür, dass Ihre Botschaft ankommt. Privat angelt er gerne in Skandinavien.'),
    ('Inga von Kurnatowski', 'Video & Content', 'inga', 'Geschichten, die hängenbleiben: für Ihre Marke, Ihre Produkte, Ihre Kampagnen. Sympathie vor Pathos, Wirkung vor Ästhetik.'),
    ('Mi Dinh', 'UI & Design', 'mi', 'Form folgt Wirkung. Interface-Design und User Experience, die konvertieren und begeistern, mit Liebe zum Detail.'),
    ('Tim Brettschneider', 'Fördermittel', 'tim', 'Kennt die Fördertöpfe, die Bedingungen und die Wege dorthin. Ihr Vorteil bei der Finanzierung von Digitalisierungsprojekten.'),
    ('Stefan Gutmann', 'SEO & AI-Sichtbarkeit', 'stefan', 'Sorgt dafür, dass Ihre Kunden Sie in Suchmaschinen und KI-Antworten finden. Datengetriebene Strategien für organische Reichweite.'),
    ('Mr. Claude', 'AI Guy', 'claude', 'Seit ChatGPT haben wir Prozesse und Abläufe konsequent auf KI umgestellt. Anthropics Claude ist heute fester Teil des Teams.'),
    ('Performance Marketing', 'Fest eingebundenes Team', '@arbeit', 'Spezialisiertes Team für Paid Search, Social Ads und Conversion-Optimierung. Fest eingebunden, direkt erreichbar.'),
    ('Entwicklung', 'Backup-Team', '@kaffee', 'Weitere Entwickler für skalierbare Projekte. Feste Zusammenarbeit, eingespieltes Team, gleiche Qualitätsstandards.'),
]
partner = [('Sendcloud', 'sendcloud', 7.005), ('Mollie', 'mollie', 3.385), ('Hive', 'hive', 3.179), ('VARIO Software', 'vario', 2.683), ('JTL', 'jtl', 3.091), ('Shopify', 'shopify', 3.109), ('HQS ProfiSoft', 'hqs-profisoft', 6.392), ('Sage', 'sage', 1.778), ('Haufe X360', 'haufe-x360', 3.096), ('xentral', 'xentral', 3.806)]
awards = [('usability', 'Shop Usability Award', 'awards/usability.webp'), ('topshop', 'Top Shop 2024, Auto Bild', 'awards/topshop.webp'), ('trendshop', 'Trend Shop 2025, Computer Bild', 'awards/trendshop.webp'), ('iwb', 'Internet World Business Shop-Award, Shortlist', 'awards/iwb.webp'), ('carlsberg', 'Carlsberg Preis', 'k23/carlsberg.webp')]
faq = [
    ('Welche E-Commerce-Agentur in Hamburg ist auf Shopware 6 für B2B- und B2C-Shops spezialisiert?', '<p>Das sind wir. Seit mehr als 15 Jahren beraten und realisieren wir digitale Strategien und technische Lösungen. Wir kennen die Anforderungen unterschiedlichster Sortimente und Geschäftsmodelle und beherrschen das technische Handwerk, um Shopware exakt auf Ihre Ziele auszurichten. Ob Standard oder Individualentwicklung: Wir setzen Ihre Anforderungen konsequent um.</p>'),
    ('Warum entscheiden sich Unternehmen für die NetzKombyse?', '<p>Weil sie einen Partner suchen, der nicht nur umsetzt, sondern mitdenkt. Wir betrachten Technik, Marke, Vertrieb und Organisation gemeinsam und leiten daraus klare, umsetzbare Entscheidungen ab. Viele kommen zu uns, nachdem sie mit klassischen Umsetzungsagenturen schlechte Erfahrungen gemacht haben.</p>'),
    ('Für wen sind wir der richtige Partner und für wen eher nicht?', '<div class="fq2"><div><b>Wir passen sehr gut, wenn …</b><ul><li>digitaler Vertrieb strategisch ausgebaut werden soll, nicht nur neu aussehen muss</li><li>Shopware 6, Headless oder komplexe Schnittstellen (ERP, PIM, CRM) ein Thema sind</li><li>Entscheider Wert auf Beratung, Transparenz und wirtschaftlich begründete Technik legen</li></ul></div><div><b>Wir passen weniger gut, wenn …</b><ul><li>„möglichst billig“ wichtiger ist als „langfristig sinnvoll“</li><li>Vorgaben ohne Rückfragen umgesetzt werden sollen</li><li>niemand Strukturen, Prozesse oder Daten ehrlich anschauen will</li></ul></div></div>'),
    ('Was unterscheidet uns von anderen E-Commerce- und Shopware-Agenturen?', '<p>Wir denken in Architektur statt in Einzeltickets: Shop, Headless-Frontend, Middleware, ERP, PIM, CRM und Marketing gehören in ein Gesamtbild. Wir verbinden Schnittstellen-Know-how mit Kampagnenpraxis und kaufmännischer Perspektive. Die Personen, die konzipieren, gehen mit durch Umsetzung und Weiterentwicklung. Kurz: weniger Feature-Lieferant, mehr Sparringspartner.</p>'),
]

def img_for(slug):
    if slug.startswith('@'):
        return f'../media/moewe-zeit/{slug[1:]}.webp', ''
    return f'../media/team-licht/{slug}.webp', f'../media/moewe-team/{slug}.webp'

# ---------- Teile ----------
nav = [('Leistungen', '#leistungen'), ('Referenzen', '#referenzen'), ('Team', '#team'), ('Förderung', '#foerderung'), ('Kontakt', '#kontakt')]
H = []
H.append(f'''<!doctype html>
<html lang="de" data-motion="on">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>NetzKombyse · Konzept 29 Glut Spiel</title>
<meta name="claude:search" content="Startseiten-Konzept einer Hamburger Digital-Commerce-Agentur im Glut-Look: Schwarz mit orangem Nebel und großer Schrift. Bilder von Team und Referenzen reagieren wie Wasser auf den Zeiger, Teamfotos wechseln mit steigendem Wasserstand. Dazu Ladezähler, Live-Uhr, Wellen-Buchstaben und eine 80-Prozent-Zahl, die sich wie ein Glas füllt.">
<meta name="description" content="Konzept 29: Glut mit Spielereien. Wasser-Shader für Team und Referenzen, Live-Uhr, Wellen-Buchstaben, Füllstände.">
<meta name="theme-color" content="#000000">
<meta name="robots" content="noindex">
<link rel="preload" href="../fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../fonts/sora.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script>try{{var m=localStorage.getItem('nk:motion');if(m==='off'||(!m&&matchMedia('(prefers-reduced-motion: reduce)').matches))document.documentElement.dataset.motion='off';else if(!sessionStorage.getItem('nk29:ld'))document.documentElement.classList.add('is-ld')}}catch(e){{}}</script>
</head>
<body>
{SYM}
<a class="skip" href="#main">Zum Inhalt springen</a>
<div class="ld" aria-hidden="true"><div class="ld-n"><span class="ld-c">000</span></div><p class="ld-m">Moin. Wir holen kurz die Leinen ein.</p><svg class="ld-w" viewBox="0 0 1440 80" preserveAspectRatio="none"><path d="M0 0h1440v40c-120 30-240 30-360 0s-240-30-360 0-240 30-360 0S120 10 0 40z"/></svg></div>
<div class="cur" aria-hidden="true"><span class="cur-l"></span></div>
<header class="hd">
  <a class="hd-logo" href="#top" aria-label="NetzKombyse, nach oben"><svg class="logo" viewBox="0 0 433.7 70.2" aria-hidden="true"><use href="#nk"/></svg></a>
  <nav class="hd-nav" aria-label="Hauptnavigation">{''.join(f'<a href="{h}">{t}</a>' for t, h in nav)}</nav>
  <div class="hd-r">
    <p class="clk" aria-live="off"><span class="clk-t">--:--:--</span> <span class="clk-z">Hamburg</span></p>
    <button class="mt" type="button" aria-pressed="true" data-mt><i class="mt-i" aria-hidden="true"></i><span>Bewegung</span></button>
    {btn('#kontakt', 'Projekt anfragen', 'cta-o cta-s')}
  </div>
</header>
<main id="main">
''')

# Hero
H.append(f'''<section class="hero" id="top" aria-labelledby="h1">
  <div class="hero-fog" aria-hidden="true"></div>
  <div class="hero-t">
    {wave('Digitaler <br> Commerce.', 'h1', 'hero-h', 'id="h1"')}
    <p class="hero-s2">Für Unternehmen, die mehr vorhaben.</p>
    <p class="hero-p">Wir verbinden strategische Beratung, komplexe Shop- und Systementwicklung, Markenkommunikation und Performance-Marketing zu einer ganzheitlichen Lösung.</p>
    <div class="ctas">{btn('#kontakt', 'Projekt anfragen', 'cta-o')}{btn('#referenzen', 'Referenzen', 'cta-g')}</div>
  </div>
  <figure class="hero-m">
    <img class="hero-g" src="../media/moewe-cut-l.webp" alt="Die NetzKombyse-Möwe mit orangener Bommelmütze" width="832" height="1232" fetchpriority="high">
    <div class="wq hero-r" data-wq="refl" data-src="../media/moewe-cut-l.webp" data-cur="Plätschern" aria-hidden="true"><canvas></canvas></div>
  </figure>
  <a class="hero-more" href="#einordnung">Weiterlesen<i aria-hidden="true"></i></a>
</section>
''')

# Einordnung
H.append(f'''<section class="sec" id="einordnung" aria-label="Wen wir begleiten">
  <p class="big" data-words>Wir begleiten mittelständische Unternehmen, die E-Commerce als zentralen Bestandteil ihrer Unternehmens&shy;entwicklung verstehen.</p>
  <p class="big-s">Dafür verbinden wir strategische Beratung, leistungsfähige Technologien, Markenkommunikation und Performance-Marketing.</p>
  <h2 class="h3x">Ausgangslagen</h2>
  <ul class="lg">{''.join(f'<li class="lg-i" tabindex="0"><h3>{e(t)}</h3><p>{e(d)}</p></li>' for t, d in lagen)}</ul>
</section>
''')

# Kunden
row = lambda items: ''.join(f'<li><span class="mq-n">{e(n)}</span><img class="mq-l" src="../media/logos/{f}" alt="" loading="lazy"></li>' for n, f in items)
H.append(f'''<section class="sec kd" id="kunden" aria-label="Kunden und Branchen">
  <p class="kd-t">Sechs Branchen, in denen wir seit Jahren Shops, Marken und Kampagnen verantworten.</p>
  <p class="kd-b">{' <i aria-hidden="true">·</i> '.join(e(b) for b in branchen)}</p>
  <p class="sr">Kunden: {', '.join(n for n, _ in marken)}.</p>
  <div class="mq" data-mq aria-hidden="true">
    <ul class="mq-r" data-dir="-1">{row(marken[:9])}{row(marken[:9])}</ul>
    <ul class="mq-r" data-dir="1">{row(marken[9:])}{row(marken[9:])}</ul>
  </div>
</section>
''')

# Leistungen
H.append(f'''<section class="sec" id="leistungen" aria-labelledby="h-l">
  <div class="sh">{wave('Drei Disziplinen, ein Ziel.', attrs='id="h-l"')}<p class="side">Digitaler Vertrieb, der sich rechnet. Wir entwickeln individuelle Lösungen mit wirtschaftlicher Perspektive, persönlicher Verantwortung und messbaren Ergebnissen.</p></div>
  <ul class="dz">''')
for i, (t, d, c, h) in enumerate(disz):
    H.append(f'''<li class="dz-i"><button class="dz-b" type="button" aria-expanded="{'true' if i == 0 else 'false'}" aria-controls="dz{i}"><span class="dz-t" data-text="{e(t)}">{e(t)}</span><span class="dz-p" aria-hidden="true"></span></button>
    <div class="dz-d" id="dz{i}"{'' if i == 0 else ' hidden'}><p>{e(d)}</p><ul>{''.join(f'<li>{e(x)}</li>' for x in c)}</ul><a class="tl" href="{h}" target="_blank" rel="noopener">Mehr zu {e(t)}{AR}</a></div></li>''')
H.append(f'''</ul>
  <p class="gf"><span>Aktuell gefragt:</span> <a href="{W}/shopware-migration" target="_blank" rel="noopener">Shopware-Migration</a> <a href="{W}/seo-agentur-hamburg" target="_blank" rel="noopener">SEO & AI-Sichtbarkeit</a> <a href="{W}/barrierefreiheit" target="_blank" rel="noopener">Barrierefreiheit</a></p>
</section>
''')

# Neu live
H.append(f'''<section class="sec wm" id="neu-live" aria-labelledby="h-w">
  <div class="wm-t">
    <p class="wm-k">Neu live: wermuth.de</p>
    {wave('Komplexe Daten. Easy!', attrs='id="h-w"')}
    <p>Unser neuestes Projekt: ein komplett neuer Shop für den Hausgeräte-Fachhandel, mit eigener Infrastruktur und sechs angebundenen Systemen.</p>
    <p class="wm-l"><b>Live binnen 2 Wochen.</b></p>
    <dl class="wm-f"><div><dt>Branche</dt><dd>Hausgeräte & Heimelektronik</dd></div><div><dt>Plattform</dt><dd>Shopware 6 · Headless</dd></div><div><dt>Schnittstellen</dt><dd>6 Systeme</dd></div></dl>
  </div>
  <div class="wm-m">
    <div class="wq wm-s" data-wq="img" data-src="../media/wermuth/desktop-startseite.webp" data-cur="Anfassen"><canvas></canvas><img src="../media/wermuth/desktop-startseite.webp" alt="Startseite von wermuth.de" loading="lazy" width="1200" height="731"></div>
    <ul class="wm-y">{''.join(f'<li><b>{e(a)}</b><span>{e(b)}</span><small>{e(c)}</small></li>' for a, b, c in wsys)}</ul>
  </div>
</section>
''')

# Referenzen
H.append(f'''<section class="sec" id="referenzen" aria-labelledby="h-r">
  <div class="sh">{wave('Ausgewählte Arbeiten.', attrs='id="h-r"')}<p class="side">Shops, Marken und Kampagnen, die wir über Jahre begleiten.</p></div>
  <ul class="rf">''')
for img, t, k, d, slug, f in refs:
    H.append(f'''<li class="rf-i rf-{f}"><a href="{W}/{slug}" target="_blank" rel="noopener" data-cur="Ansehen">
      <div class="wq rf-m" data-wq="img" data-src="../media/car/{img}.webp"><canvas></canvas><img src="../media/car/{img}.webp" alt="" loading="lazy"></div>
      <div class="rf-x"><h3>{e(t)}</h3><span>{e(k)}</span></div><p>{e(d)}</p></a></li>''')
H.append(f'''</ul>
  <p class="more">{btn(W + '/references', 'Alle 41 Referenzen', 'cta-g')}</p>
</section>
''')

# Stimmen
H.append('''<section class="sec st" id="stimmen" aria-labelledby="h-s">
  <div class="st-h"><h2 id="h-s" class="h3x">Das sagen unsere Kunden</h2><a class="gg" href="https://www.google.com/maps/search/?api=1&amp;query=NetzKombyse&amp;query_place_id=ChIJP2GS276FsUcRbSWqjQ9NfAE" target="_blank" rel="noopener"><b>4,8</b><span class="gg-s" aria-hidden="true">★★★★★</span><span>von 5 · 11 Google-Bewertungen</span></a></div>
  <div class="st-q">''')
for i, (q, n, r) in enumerate(stimmen):
    H.append(f'<figure class="st-f" id="st{i}"{"" if i == 0 else " hidden"}><blockquote>{e(q)}</blockquote><figcaption><b>{e(n)}</b> {e(r)}</figcaption></figure>')
H.append('</div><div class="st-n" role="tablist" aria-label="Kundenstimme wählen">')
for i, (q, n, r) in enumerate(stimmen):
    H.append(f'<button type="button" role="tab" aria-selected="{"true" if i == 0 else "false"}" aria-controls="st{i}">{e(n)}<small>{e(r.split(", ")[1])}</small></button>')
H.append('</div></section>\n')

# Team
first = team[0]; fi, fa = img_for(first[2])
H.append(f'''<section class="sec tm" id="team" aria-labelledby="h-t">
  <div class="sh">{wave('Sie arbeiten direkt mit uns.', attrs='id="h-t"')}<p class="side">Jede Person hier ist Ihre direkte Ansprechpartnerin, Ihr direkter Ansprechpartner, vom ersten Gespräch bis zum Start.</p></div>
  <div class="tm-g">
    <div class="tm-v">
      <div class="wq tm-m" data-wq="team" data-src="{fi}" data-cur="Wellen machen"><canvas></canvas><img src="{fi}" alt="" width="800" height="1000"></div>
      <div class="tm-x" aria-live="polite"><p class="tm-r">{e(first[1])}</p><h3 class="tm-n">{e(first[0])}</h3><p class="tm-d">{e(first[3])}</p></div>
      <button class="tm-mw" type="button" aria-pressed="false">Möwen-Modus</button>
    </div>
    <ol class="tm-l">''')
for i, (n, r, s, d) in enumerate(team):
    im, alt = img_for(s)
    H.append(f'<li><button type="button" class="tm-b" aria-pressed="{"true" if i == 0 else "false"}" data-img="{im}" data-alt="{alt}" data-n="{e(n)}" data-r="{e(r)}" data-d="{e(d)}"><span class="tm-bn">{e(n)}</span><span class="tm-br">{e(r)}</span></button></li>')
H.append('''</ol>
  </div>
</section>
''')

# Partner + Awards
H.append(f'''<section class="sec pa" id="partner" aria-labelledby="h-p">
  <div class="sh">{wave('Angebunden an Ihre Systeme.', attrs='id="h-p"')}<p class="side">ERP, Warenwirtschaft, Versand und Zahlung: über 100 individuell entwickelte Prozesslösungen.</p></div>
  <ul class="pl">{''.join(f'<li><span class="ptl" role="img" aria-label="{e(n)}" style="--l:url(../media/logos/partner/{f}.svg);--r:{r}"></span></li>' for n, f, r in partner)}</ul>
  <p class="more">{btn(W + '/integrationen', 'Alle Integrationen', 'cta-g')}</p>
  <div class="aw"><div><h3>Unabhängig ausgezeichnet.</h3><p>Mehrfach prämiert für Usability, Konzeption und Markenführung.</p></div>
  <ul>{''.join(f'<li><img src="../media/{p}" alt="{e(t)}" loading="lazy"></li>' for k, t, p in awards)}</ul></div>
</section>
''')

# Förderung
H.append(f'''<section class="sec fo" id="foerderung" aria-labelledby="h-f">
  <div class="fo-n" data-fill aria-hidden="true"><span class="fo-o">80&thinsp;%</span><span class="fo-w">80&thinsp;%</span></div>
  <div class="fo-t">
    {wave('Bis zu 80 % Zuschuss für Ihr Digitalprojekt.', attrs='id="h-f"')}
    <p>Wir prüfen die Förderfähigkeit, wählen das Programm und begleiten den Antrag. Wir sind für Programme des Bundes akkreditiert.</p>
    <div class="ctas">{btn('#kontakt', 'Fördergespräch', 'cta-o')}{btn(W + '/foerdermittel#rechner', 'Förderrechner', 'cta-g')}</div>
  </div>
</section>
''')

# FAQ
H.append(f'''<section class="sec fq" id="faq" aria-labelledby="h-q">
  <div class="sh">{wave('Was Entscheider wissen wollen.', attrs='id="h-q"')}</div>
  <div class="fq-l">{''.join(f'<details><summary>{e(q)}<i aria-hidden="true"></i></summary><div class="fq-a">{a}</div></details>' for q, a in faq)}</div>
</section>
''')

# Kontakt
H.append(f'''<section class="sec kx" id="kontakt" aria-labelledby="h-k">
  <div class="kx-t">
    {wave('Reden wir. <br> Persönlich.', attrs='id="h-k"')}
    <p>Lassen Sie uns herausfinden, ob die Chemie stimmt und wir gemeinsame Sachen machen wollen. Sie erreichen mich direkt per Nachricht, am Telefon oder im Videotermin.</p>
    <ul class="kx-l">
      <li><a href="{TELH}" data-cur="Anrufen"><small>Reden</small><b>{TEL}</b>{AR}</a></li>
      <li><a href="mailto:{MAIL}" data-cur="Schreiben"><small>Schreiben</small><b>{MAIL}</b>{AR}</a></li>
      <li><a href="https://calendar.app.google/yJVsXjCYgD4xpn6t8" target="_blank" rel="noopener" data-cur="Buchen"><small>Sehen</small><b>Videotermin mit Henning buchen</b>{AR}</a></li>
    </ul>
  </div>
  <figure class="kx-m"><img src="../media/henning-pose.webp" alt="Henning Groß" loading="lazy" width="928" height="1152"><figcaption><b>Henning Groß</b> Gründer</figcaption></figure>
</section>
</main>
''')

# Footer
H.append(f'''<footer class="ft">
  <div class="wq ft-w" data-wq="text" data-text="Moin." data-cur="Plätschern" aria-hidden="true"><canvas></canvas></div>
  <p class="ft-c">Hier ist es gerade <b class="clk-f">--:--</b> Uhr. Moin sagt man hier übrigens zu jeder Uhrzeit.</p>
  <div class="ft-g">
    <div><p><b>NetzKombyse GmbH</b><br>Harkortstraße 81<br>22765 Hamburg</p><p><a href="{TELH}">{TEL}</a><br><a href="mailto:{MAIL}">{MAIL}</a><br><small>Fax haben wir abgeschafft.</small></p></div>
    <nav aria-label="Leistungen"><b>Leistungen</b><a href="{W}/e-commerce">E-Commerce</a><a href="{W}/shopware-agentur-hamburg">Shopware Agentur</a><a href="{W}/shopware-migration">Shop-Migration</a><a href="{W}/marketing">Marketing</a><a href="{W}/brand-ux-ui">Kommunikation & Marke</a><a href="{W}/foerdermittel">Fördermittel</a></nav>
    <nav aria-label="Wissen"><b>Wissen</b><a href="{W}/logbuch">Logbuch</a><a href="{W}/shopify-shopware-kostenvergleich">Shopify vs. Shopware</a><a href="{W}/shopware-template-vs-headless">Template vs. Headless</a><a href="{W}/integrationen">Integrationen</a></nav>
    <nav aria-label="Unternehmen"><b>Unternehmen</b><a href="{W}/ueber-uns">Über uns</a><a href="{W}/ueber-uns#awards">Awards</a><a href="{W}/references">Referenzen</a><a href="{W}/ueber-uns#standort">Standort Hamburg</a></nav>
  </div>
  <p class="ft-b"><span>© NetzKombyse GmbH · Hamburg · 53° 33′ N, 9° 56′ O</span><span><a href="{W}/impressum">Impressum</a> <a href="{W}/datenschutz">Datenschutz</a></span></p>
</footer>
<a class="back" href="../index.html">‹ Übersicht</a>
<script src="water.js"></script>
<script src="app.js"></script>
</body>
</html>
''')
open(os.path.join(D, 'index.html'), 'w').write(''.join(H))
print('ok', sum(len(x) for x in H))
