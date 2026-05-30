/* ─────────────────────────────────────────────────────────────────────────
   Restaurant Bio-Link — Main app
   Renderiza a página inteira a partir de window.restaurantConfig.
   Não edite valores aqui — edite o bloco /*EDITMODE...*‍/ no HTML do
   restaurante, ou use o painel "Tweaks" no preview.
   ───────────────────────────────────────────────────────────────────────── */

const { useState, useEffect } = React;

// ── Defaults ────────────────────────────────────────────────────────────────
// Qualquer chave ausente no config inline assume estes valores.
const DEFAULT_CONFIG = {
  // Marca
  brandName: "Nome do Restaurante",
  brandNameAccent: "",          // palavra final que recebe itálico colorido; vazio = última palavra
  brandTagline: "Subtítulo curto e direto.",
  brandLogoLetter: "R",
  brandLogoImage: "",           // URL da imagem do logo (sobrescreve a letra)
  brandVerifiedLabel: "Página oficial",
  brandLocation: "Cidade · UF",

  // Status
  statusIsOpen: true,
  statusOpenLabel: "Aberto agora",
  statusClosedLabel: "Fechado",
  statusClosesAt: "Hoje · até 23h00",

  // Tema
  themePrimaryHue: 52,
  themeAccentHue: 25,
  themeBgStyle: "espresso",     // espresso | noir | wine | ink
  themeCornerStyle: "soft",     // sharp | soft | pillowed

  // CTA principal
  primaryCtaLabel: "Pedir pelo Delivery",
  primaryCtaSublabel: "Entrega em ~35 min",
  primaryCtaUrl: "#",
  primaryCtaIcon: "delivery",

  // Botões principais (até 3)
  btn1Enabled: true,
  btn1Label: "Chamar no WhatsApp",
  btn1Sublabel: "Atendimento rápido",
  btn1Url: "#",
  btn1Icon: "whatsapp",
  btn1Variant: "whatsapp",      // default | whatsapp | primary

  btn2Enabled: true,
  btn2Label: "Ver Cardápio",
  btn2Sublabel: "",
  btn2Url: "#",
  btn2Icon: "menu",
  btn2Variant: "default",

  btn3Enabled: false,
  btn3Label: "",
  btn3Sublabel: "",
  btn3Url: "#",
  btn3Icon: "link",
  btn3Variant: "default",

  // Promo
  promoEnabled: true,
  promoEyebrow: "Esta semana",
  promoTitle: "Promoção da semana",
  promoTitleAccent: "",
  promoDescription: "Descrição curta da promoção.",
  promoImage: "",                  // banner no topo do card promo (URL ou data URL)
  promoImageX: 50,                 // reposicionamento horizontal do banner (0–100%)
  promoImageY: 50,                 // reposicionamento vertical do banner (0–100%)
  promoImageZoom: 100,             // zoom do banner (50–200%)
  promoCtaLabel: "Aproveitar agora",
  promoCtaUrl: "#",
  promoWhen: "Ter · Qua · 18h–23h",

  // Tour
  tourEnabled: true,
  tourLabel: "Tour 360°",
  tourCaption: "Conheça o espaço por dentro.",
  tourImage: "",
  tourImageX: 50,               // reposicionamento horizontal da capa (0–100%)
  tourImageY: 50,               // reposicionamento vertical da capa (0–100%)
  tourImageZoom: 100,           // zoom da capa (50–200%)
  tourEmbedUrl: "",             // URL ou código <iframe> do Google Maps embed
  tourCtaLabel: "Ver em tela cheia",
  tourCtaUrl: "#",

  // Atalhos (até 6)
  shortcut1Enabled: true,
  shortcut1Label: "Como chegar",
  shortcut1Icon: "pin",
  shortcut1Url: "#",

  shortcut2Enabled: true,
  shortcut2Label: "Avaliar no Google",
  shortcut2Icon: "star",
  shortcut2Url: "#",

  shortcut3Enabled: true,
  shortcut3Label: "Instagram",
  shortcut3Icon: "instagram",
  shortcut3Url: "#",

  shortcut4Enabled: true,
  shortcut4Label: "Reservar mesa",
  shortcut4Icon: "calendar",
  shortcut4Url: "#",

  shortcut5Enabled: false,
  shortcut5Label: "",
  shortcut5Icon: "link",
  shortcut5Url: "#",

  shortcut6Enabled: false,
  shortcut6Label: "",
  shortcut6Icon: "link",
  shortcut6Url: "#",

  // Informações
  infoAddress: "Endereço da rua, 000",
  infoCity: "Cidade — UF",
  infoDistance: "",
  infoHours: "Ter a Dom · 18h–23h",
  infoDeliveryTime: "35 MIN",

  // Rodapé
  footerSignature: "Criado por",
  footerCompany: "Assessoria Kurtz",
  footerBadgeLetter: "k",

  // Visibilidade de blocos (V1) — tudo visível por padrão (experiência atual)
  showWhatsApp: true,           // mostra botões/atalhos de WhatsApp
  showInstagram: true,          // mostra atalhos de Instagram
  showGoogle: true,             // mostra atalhos do Google (avaliar/mapa)
  showAddress: true,            // mostra a linha de endereço no card de info
  showHours: true,              // mostra as linhas de horário/funcionamento

  // Tema — preset de segmento (custom = matizes manuais)
  themePreset: "custom",        // custom | pizzaria | hamburgueria | sushi | churrascaria | padaria

  // SEO — editável pelo painel; vazio = derivado da marca
  seoTitle: "",                 // <title> e og:title
  seoDescription: "",           // meta description e og:description
  seoOgImage: "",               // og:image (URL pública recomendada)
};

// ── Theme presets (segmentos) ────────────────────────────────────────────────
// Cada preset ajusta cor principal (hue), cor secundária (hue), fundo e, por
// consequência, glow + destaques (derivados da cor principal no applyTheme).
const THEME_PRESETS = {
  pizzaria:     { themePrimaryHue: 28,  themeAccentHue: 22,  themeBgStyle: 'espresso' }, // tomate/forno a lenha
  hamburgueria: { themePrimaryHue: 70,  themeAccentHue: 45,  themeBgStyle: 'noir'     }, // mostarda/carvão
  sushi:        { themePrimaryHue: 16,  themeAccentHue: 205, themeBgStyle: 'ink'      }, // salmão sobre tinta
  churrascaria: { themePrimaryHue: 33,  themeAccentHue: 28,  themeBgStyle: 'wine'     }, // brasa/madeira
  padaria:      { themePrimaryHue: 78,  themeAccentHue: 55,  themeBgStyle: 'espresso' }, // trigo dourado
};
window.RestaurantThemePresets = THEME_PRESETS;

// ── Theme helpers ───────────────────────────────────────────────────────────
const BG_MOODS = {
  espresso: { l: 0.145, c: 0.012, h: 45 },
  ink:      { l: 0.130, c: 0.006, h: 260 },
  wine:     { l: 0.150, c: 0.020, h: 25 },
  noir:     { l: 0.110, c: 0.004, h: 30 },
};
const CORNER_RADII = {
  sharp:    { card: '10px', btn: '8px'  },
  soft:     { card: '22px', btn: '18px' },
  pillowed: { card: '28px', btn: '22px' },
};

function applyTheme(cfg) {
  const root = document.documentElement;
  const h = Number(cfg.themePrimaryHue) || 52;
  const ah = Number(cfg.themeAccentHue) || 25;
  root.style.setProperty('--primary',   `oklch(0.74 0.175 ${h})`);
  root.style.setProperty('--primary-2', `oklch(0.66 0.185 ${Math.max(h - 10, 10)})`);
  root.style.setProperty('--accent',    `oklch(0.48 0.155 ${ah})`);
  root.style.setProperty('--accent-2',  `oklch(0.36 0.13 ${ah})`);

  const m = BG_MOODS[cfg.themeBgStyle] || BG_MOODS.espresso;
  root.style.setProperty('--bg',     `oklch(${m.l} ${m.c} ${m.h})`);
  root.style.setProperty('--bg-2',   `oklch(${m.l + 0.04} ${m.c + 0.002} ${m.h})`);
  root.style.setProperty('--card',   `oklch(${m.l + 0.06} ${m.c + 0.002} ${m.h})`);
  root.style.setProperty('--card-2', `oklch(${m.l + 0.09} ${m.c + 0.004} ${m.h})`);

  const r = CORNER_RADII[cfg.themeCornerStyle] || CORNER_RADII.soft;
  root.style.setProperty('--r-card', r.card);
  root.style.setProperty('--r-btn',  r.btn);
}

// ── SEO helpers ──────────────────────────────────────────────────────────────
// Cria/atualiza <meta> sem duplicar. Vazio = mantém o que existe.
function upsertMeta(attr, key, content) {
  if (content == null || content === '') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}
function applySEO(cfg) {
  const title = (cfg.seoTitle || '').trim() || `${cfg.brandName} — Links`;
  const desc  = (cfg.seoDescription || '').trim() || (cfg.brandTagline || '');
  const og    = (cfg.seoOgImage || '').trim()
              || (isImageVal(cfg.brandLogoImage) ? cfg.brandLogoImage : '');
  document.title = title;
  upsertMeta('name', 'description', desc);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', desc);
  upsertMeta('property', 'og:type', 'website');
  if (og) upsertMeta('property', 'og:image', og);
  upsertMeta('name', 'twitter:card', og ? 'summary_large_image' : 'summary');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', desc);
}

// Divide um título "A B C" em ("A B", "C") — usa palavra explícita se houver
function splitAccent(title, accent) {
  if (!title) return ['', ''];
  if (accent && title.includes(accent)) {
    const i = title.lastIndexOf(accent);
    return [title.slice(0, i).trim(), accent];
  }
  const parts = title.trim().split(' ');
  const last = parts.pop() || '';
  return [parts.join(' '), last];
}

// ── Icon component ──────────────────────────────────────────────────────────
function Icon({ name, ...props }) {
  const I = window.RestaurantIcons?.[name] || window.RestaurantIcons?.link;
  return I ? <I {...props} /> : null;
}

// ── Visibilidade de blocos por canal ─────────────────────────────────────────
// Classifica um botão/atalho por canal (whatsapp/instagram/google) pelo ícone,
// variante ou URL — para que os toggles de visibilidade ocultem o item certo
// sem depender de uma posição fixa.
function channelOf(item) {
  const icon = (item.icon || '').toLowerCase();
  const variant = (item.variant || '').toLowerCase();
  const url = (item.url || '').toLowerCase();
  const label = (item.label || '').toLowerCase();
  if (icon === 'whatsapp' || variant === 'whatsapp' || /wa\.me|whatsapp/.test(url)) return 'whatsapp';
  if (icon === 'instagram' || /instagram\.com/.test(url)) return 'instagram';
  if (icon === 'star' || /google\.|maps\.app|goo\.gl|g\.page/.test(url) || label.includes('google')) return 'google';
  return null;
}
function channelVisible(cfg, ch) {
  if (ch === 'whatsapp')  return cfg.showWhatsApp  !== false;
  if (ch === 'instagram') return cfg.showInstagram !== false;
  if (ch === 'google')    return cfg.showGoogle    !== false;
  return true;
}
// Nome do evento de analytics para um item (null = não rastrear)
function analyticsEventOf(item) {
  return channelOf(item); // whatsapp | instagram | google | null
}

// ── Components ──────────────────────────────────────────────────────────────
function Hero({ cfg }) {
  const [pre, accent] = splitAccent(cfg.brandName, cfg.brandNameAccent);
  return (
    <header className="hero">
      {cfg.brandVerifiedLabel && (
        <span className="verified">
          <span className="dot" />
          {cfg.brandVerifiedLabel}
        </span>
      )}

      <div className="logo-wrap" aria-hidden="true">
        <div className="logo-ring" />
        <div className="logo">
          {cfg.brandLogoImage
            ? <img src={cfg.brandLogoImage} alt="" />
            : <span className="mono">{(cfg.brandLogoLetter || 'R').slice(0, 1)}</span>}
        </div>
      </div>

      <h1 className="brand-name">
        {pre ? <>{pre} </> : null}
        {accent && <em>{accent}</em>}
      </h1>
      <p className="brand-sub">{cfg.brandTagline}</p>

      <div className="meta" role="status">
        <span className="pill">
          <span className={cfg.statusIsOpen ? 'live' : 'closed'} />
          {cfg.statusIsOpen ? cfg.statusOpenLabel : cfg.statusClosedLabel}
        </span>
        {cfg.brandLocation && <span className="pill">{cfg.brandLocation}</span>}
      </div>
    </header>
  );
}

function ActionButton({ data, big = false }) {
  if (!data || !data.label) return null;
  const variant = data.variant || 'default';
  const cls = ['btn'];
  if (variant === 'primary' || big) cls.push('primary');
  else if (variant === 'whatsapp') cls.push('whatsapp');
  const ev = data.event || analyticsEventOf(data);
  return (
    <a className={cls.join(' ')} href={data.url || '#'}
       data-klinks-event={ev || undefined}
       target={data.url?.startsWith('http') ? '_blank' : undefined} rel="noopener">
      <span className="ico" aria-hidden="true"><Icon name={data.icon} /></span>
      <span className="label">
        <span className="t">{data.label}</span>
        {data.sublabel && <span className="s">{data.sublabel}</span>}
      </span>
      <Icon name="chev" className="chev" />
    </a>
  );
}

function PrimaryActions({ cfg }) {
  const primary = {
    label: cfg.primaryCtaLabel,
    sublabel: cfg.primaryCtaSublabel,
    url: cfg.primaryCtaUrl,
    icon: cfg.primaryCtaIcon,
    variant: 'primary',
    event: 'delivery',
  };
  const slots = [1, 2, 3]
    .map(i => ({
      enabled: cfg[`btn${i}Enabled`],
      label: cfg[`btn${i}Label`],
      sublabel: cfg[`btn${i}Sublabel`],
      url: cfg[`btn${i}Url`],
      icon: cfg[`btn${i}Icon`],
      variant: cfg[`btn${i}Variant`],
    }))
    .filter(b => b.enabled && b.label)
    .filter(b => channelVisible(cfg, channelOf(b)));

  return (
    <section className="btn-stack" aria-label="Ações principais">
      <ActionButton data={primary} big />
      {slots.map((b, i) => <ActionButton key={i} data={b} />)}
    </section>
  );
}

// Aceita data URL OU URL http pública; rejeita iframe HTML
function isImageVal(v) {
  const s = (v || '').trim();
  if (!s) return false;
  if (/<iframe/i.test(s)) return false;
  return s.startsWith('data:image/') || /^https?:\/\//.test(s);
}

// Estilo de imagem "cover" reposicionável: X/Y (0–100%) + zoom (50–200%).
// Em X=50 Y=50 Zoom=100 reproduz exatamente o enquadramento atual (centro/cover).
function coverImgStyle(x, y, zoom) {
  const px = Number.isFinite(+x) ? +x : 50;
  const py = Number.isFinite(+y) ? +y : 50;
  const z = (Number(zoom) || 100) / 100;
  return {
    position: 'absolute', inset: 0, width: '100%', height: '100%',
    objectFit: 'cover',
    objectPosition: `${px}% ${py}%`,
    transform: `scale(${z})`,
    transformOrigin: `${px}% ${py}%`,
  };
}

function Promo({ cfg }) {
  if (!cfg.promoEnabled) return null;
  const [pre, accent] = splitAccent(cfg.promoTitle, cfg.promoTitleAccent);
  const hasImg = isImageVal(cfg.promoImage);
  return (
    <section className={`promo${hasImg ? ' has-image' : ''}`} aria-label="Promoção">
      {hasImg && (
        <div className="promo-banner" aria-hidden="true" style={{ overflow: 'hidden' }}>
          <img src={cfg.promoImage} alt=""
               style={coverImgStyle(cfg.promoImageX, cfg.promoImageY, cfg.promoImageZoom)} />
        </div>
      )}
      <span className="eyebrow">
        <span className="dot" />
        {cfg.promoEyebrow}
      </span>
      <h3>
        {pre ? <>{pre} </> : null}
        {accent && <em>{accent}</em>}
      </h3>
      <p>{cfg.promoDescription}</p>
      <div className="row">
        {cfg.promoCtaLabel && (
          <a className="cta" href={cfg.promoCtaUrl || '#'}>
            {cfg.promoCtaLabel}
            <Icon name="chev" />
          </a>
        )}
        {cfg.promoWhen && <span className="when">{cfg.promoWhen}</span>}
      </div>
    </section>
  );
}

function SectionHead({ num, title, accent }) {
  const [pre, accentWord] = splitAccent(title, accent);
  return (
    <div className="sect-head">
      <span className="num">{num}</span>
      <h4>
        {pre ? <>{pre} </> : null}
        {accentWord && <em>{accentWord}</em>}
      </h4>
    </div>
  );
}

// Extrai a URL de embed do Google Maps a partir de:
//  - URL pura (https://www.google.com/maps/embed?...)
//  - código <iframe src="..."></iframe> completo (copiar/colar do Google Maps)
// Retorna string vazia se não reconhecer.
function parseTourEmbed(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const s = raw.trim();
  if (!s) return '';
  // Caso 1: snippet de iframe — extrai o src
  const m = s.match(/<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i);
  const url = (m ? m[1] : s).trim();
  // Aceita apenas embeds do Google Maps por segurança
  if (/^https?:\/\/(www\.)?google\.[^/]+\/maps\/embed/i.test(url)) return url;
  if (/^https?:\/\/maps\.google\.[^/]+\/maps/i.test(url) && url.includes('output=embed')) return url;
  return '';
}

// Resolve a URL do tour interativo verificando o campo dedicado primeiro;
// como fallback, aceita iframe colado no campo de imagem (modo "esperto").
function resolveTourEmbed(cfg) {
  return parseTourEmbed(cfg.tourEmbedUrl) || parseTourEmbed(cfg.tourImage);
}

// Detecta se tourImage tem URL de imagem real (e não iframe HTML)
function resolveTourImage(cfg) {
  const img = (cfg.tourImage || '').trim();
  if (!img) return '';
  // Se for iframe HTML ou URL de embed do Maps, NÃO tratar como imagem
  if (/<iframe/i.test(img)) return '';
  if (/\/maps\/embed/i.test(img)) return '';
  return img;
}

function Tour({ cfg }) {
  if (!cfg.tourEnabled) return null;
  const embedUrl = resolveTourEmbed(cfg);
  const imgUrl = !embedUrl ? resolveTourImage(cfg) : '';
  const [loaded, setLoaded] = React.useState(false);
  const iframeRef = React.useRef(null);
  // reset fade quando URL muda
  React.useEffect(() => { setLoaded(false); }, [embedUrl]);

  // Fullscreen do iframe; fallback abre em nova aba
  const onFullscreen = (e) => {
    if (!embedUrl) return; // deixa o link CTA original funcionar
    e.preventDefault();
    const el = iframeRef.current;
    const req = el && (el.requestFullscreen || el.webkitRequestFullscreen
                       || el.mozRequestFullScreen || el.msRequestFullscreen);
    if (req) {
      try {
        const p = req.call(el);
        if (p && typeof p.catch === 'function') {
          p.catch(() => window.open(embedUrl, '_blank', 'noopener'));
        }
        return;
      } catch (_) { /* cai pro fallback */ }
    }
    window.open(embedUrl, '_blank', 'noopener');
  };

  return (
    <>
      <SectionHead num="02 — Tour" title="Conheça nosso espaço" accent="espaço" />
      <section className={`tour${embedUrl ? ' has-embed' : ''}`} aria-label="Tour 360 do restaurante">
        {embedUrl ? (
          <iframe
            ref={iframeRef}
            className={`embed${loaded ? ' is-loaded' : ''}`}
            src={embedUrl}
            title={cfg.tourLabel || 'Tour 360°'}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allow="fullscreen; accelerometer; gyroscope; magnetometer; xr-spatial-tracking"
            allowFullScreen
            onLoad={() => setLoaded(true)}
          />
        ) : (
          <>
            {imgUrl
              ? <img className="bg" src={imgUrl} alt=""
                     style={coverImgStyle(cfg.tourImageX, cfg.tourImageY, cfg.tourImageZoom)} />
              : <div className="ph" />}
            <div className="scrim" />
          </>
        )}

        {/* Selo — flutua acima do iframe sem bloquear arrasto */}
        {cfg.tourLabel && (
          <span className={`play${embedUrl ? ' floating' : ''}`}>
            <span className="badge" /> {cfg.tourLabel}
          </span>
        )}

        {/* Caption só faz sentido no placeholder estático */}
        {cfg.tourCaption && !embedUrl && (
          <p className="caption">“{cfg.tourCaption}”</p>
        )}

        {/* CTA — fullscreen quando há embed, link normal caso contrário */}
        {cfg.tourCtaLabel && (
          <a
            className={`open${embedUrl ? ' floating' : ''}`}
            href={embedUrl || cfg.tourCtaUrl || '#'}
            data-klinks-event="tour"
            target={embedUrl ? '_blank' : undefined}
            rel={embedUrl ? 'noopener' : undefined}
            onClick={embedUrl ? onFullscreen : undefined}
          >
            {cfg.tourCtaLabel}
            <Icon name="external" />
          </a>
        )}
      </section>
    </>
  );
}

function Shortcuts({ cfg }) {
  const items = [1, 2, 3, 4, 5, 6]
    .map(i => ({
      enabled: cfg[`shortcut${i}Enabled`],
      label: cfg[`shortcut${i}Label`],
      icon: cfg[`shortcut${i}Icon`],
      url: cfg[`shortcut${i}Url`],
    }))
    .filter(s => s.enabled && s.label)
    .filter(s => channelVisible(cfg, channelOf(s)));
  if (!items.length) return null;

  return (
    <>
      <SectionHead num="03 — Links" title="Mais atalhos" accent="atalhos" />
      <section className="btn-grid" aria-label="Mais links">
        {items.map((s, i) => (
          <a key={i} className="btn" href={s.url || '#'}
             data-klinks-event={analyticsEventOf(s) || undefined}>
            <span className="ico" aria-hidden="true"><Icon name={s.icon} /></span>
            <span className="label"><span className="t">{s.label}</span></span>
          </a>
        ))}
      </section>
    </>
  );
}

function Info({ cfg }) {
  const showHours = cfg.showHours !== false;
  const showAddr  = cfg.showAddress !== false;
  const rows = [
    showHours,
    showAddr && cfg.infoAddress,
    showHours && cfg.infoHours,
  ].filter(Boolean);
  if (!rows.length) return null;
  return (
    <section className="info" aria-label="Informações">
      {showHours && (
        <div className="row">
          <Icon name="clock" />
          <div className="k">
            Funcionamento
            {cfg.statusClosesAt && <small>{cfg.statusClosesAt}</small>}
          </div>
          <span className={`v ${cfg.statusIsOpen ? 'open' : 'closed'}`}>
            {cfg.statusIsOpen && <span className="dot" />}
            {cfg.statusIsOpen ? 'ABERTO' : 'FECHADO'}
          </span>
        </div>
      )}
      {showAddr && cfg.infoAddress && (
        <div className="row">
          <Icon name="pin" />
          <div className="k">
            {cfg.infoAddress}
            {cfg.infoCity && <small>{cfg.infoCity}</small>}
          </div>
          {cfg.infoDistance && <span className="v">{cfg.infoDistance}</span>}
        </div>
      )}
      {showHours && cfg.infoHours && (
        <div className="row">
          <Icon name="bag" />
          <div className="k">
            Atendimento delivery
            <small>{cfg.infoHours}</small>
          </div>
          {cfg.infoDeliveryTime && <span className="v">{cfg.infoDeliveryTime}</span>}
        </div>
      )}
    </section>
  );
}

function PageFooter({ cfg }) {
  return (
    <footer className="page-footer">
      <span className="sig">
        {cfg.footerSignature}
        {cfg.footerBadgeLetter && <span className="k">{cfg.footerBadgeLetter}</span>}
        <b>{cfg.footerCompany}</b>
      </span>
    </footer>
  );
}

// ── Root App ────────────────────────────────────────────────────────────────
function App() {
  const [cfg, setCfg] = useState(() => ({ ...DEFAULT_CONFIG, ...(window.restaurantConfig || {}) }));

  // tema (CSS vars) sempre que muda
  useEffect(() => { applyTheme(cfg); }, [cfg]);

  // SEO: título da aba + meta tags (description / Open Graph / Twitter)
  useEffect(() => { applySEO(cfg); }, [
    cfg.seoTitle, cfg.seoDescription, cfg.seoOgImage,
    cfg.brandName, cfg.brandTagline, cfg.brandLogoImage,
  ]);

  // ouve eventos do painel Tweaks
  useEffect(() => {
    const onTweak = (e) => setCfg(prev => ({ ...prev, ...(e.detail || {}) }));
    window.addEventListener('tweakchange', onTweak);
    return () => window.removeEventListener('tweakchange', onTweak);
  }, []);

  // expõe state pro painel ler valores iniciais (não modifica)
  window.__currentConfig = cfg;

  return (
    <main className="stage" data-screen-label="01 Bio Link">
      <Hero cfg={cfg} />
      <PrimaryActions cfg={cfg} />
      {cfg.promoEnabled && <Promo cfg={cfg} />}
      {cfg.tourEnabled && <Tour cfg={cfg} />}
      <Shortcuts cfg={cfg} />
      <Info cfg={cfg} />
      <PageFooter cfg={cfg} />
    </main>
  );
}

window.RestaurantApp = App;
window.RestaurantDefaults = DEFAULT_CONFIG;
