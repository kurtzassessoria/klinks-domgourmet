/* ─────────────────────────────────────────────────────────────────────────
   Reusable icon set. Adicione novos ícones aqui — todos os botões da
   página resolvem o ícone pelo NOME (string) declarado no restaurantConfig.
   Use stroke-width:1.7 e currentColor para que a variante visual passe pela
   cor do botão.
   ───────────────────────────────────────────────────────────────────────── */

const __ico = (path, fill = false) => (props) => (
  <svg viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'}
       stroke={fill ? 'none' : 'currentColor'} strokeWidth="1.7"
       strokeLinecap="round" strokeLinejoin="round" {...props}
       dangerouslySetInnerHTML={{ __html: path }} />
);

window.RestaurantIcons = {
  delivery: __ico(`
    <path d="M5 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z"/>
    <path d="M15 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z"/>
    <path d="M5 17H3V8h11l3 4h4v5h-2"/>
    <path d="M14 8V5h-4"/>`),

  whatsapp: __ico(`
    <path d="M3 21l1.7-5A8 8 0 1 1 8 19.3L3 21Z"/>
    <path d="M8.5 9.5c.3 1.6 1.4 3 2.9 3.9 1.2.7 2.2.8 2.9.6.3-.1.6-.4.7-.7l.2-.7c.1-.2 0-.4-.2-.5l-1.6-.8c-.2-.1-.4 0-.5.1l-.3.4c-.2.2-.4.2-.6.1-.8-.4-1.5-1-1.9-1.8-.1-.2-.1-.4.1-.6l.4-.3c.1-.1.2-.3.1-.5L9.4 7.1c-.1-.2-.3-.3-.5-.2l-.7.2c-.3.1-.6.4-.7.7-.1.4 0 .9.1 1.4Z"/>`),

  menu: __ico(`
    <path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4V4Z"/>
    <path d="M4 4v12a4 4 0 0 0 4 4"/>
    <path d="M8 8h8M8 12h6"/>`),

  pin: __ico(`
    <path d="M12 21s-7-7.5-7-12a7 7 0 1 1 14 0c0 4.5-7 12-7 12Z"/>
    <circle cx="12" cy="9" r="2.5"/>`),

  star: __ico(`<path d="m12 2 2.9 6.6L22 9.3l-5.4 4.8L18.2 21 12 17.3 5.8 21l1.6-6.9L2 9.3l7.1-.7L12 2Z"/>`, true),

  instagram: __ico(`
    <rect x="3" y="3" width="18" height="18" rx="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>`),

  calendar: __ico(`
    <rect x="3" y="5" width="18" height="16" rx="3"/>
    <path d="M8 3v4M16 3v4M3 10h18"/>`),

  clock: __ico(`
    <circle cx="12" cy="12" r="9"/>
    <path d="M12 7v5l3 2"/>`),

  phone: __ico(`<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.4 2.1L8 9.8a16 16 0 0 0 6 6l1.4-1.3a2 2 0 0 1 2.1-.4c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2Z"/>`),

  mail: __ico(`
    <rect x="3" y="5" width="18" height="14" rx="2"/>
    <path d="m3 7 9 6 9-6"/>`),

  link: __ico(`
    <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/>
    <path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>`),

  fire: __ico(`<path d="M12 2s5 4 5 9a5 5 0 1 1-10 0c0-2 1-3 1-3s0 2 2 2c1 0 2-1 2-3 0-2-1-3 0-5Z"/>`),

  gift: __ico(`
    <rect x="3" y="8" width="18" height="13" rx="2"/>
    <path d="M3 12h18M12 8v13"/>
    <path d="M12 8c-2 0-4-1-4-3a2 2 0 0 1 4 0c0 2 2 3 4 3"/>
    <path d="M12 8c2 0 4-1 4-3a2 2 0 0 0-4 0"/>`),

  bag: __ico(`
    <path d="M6 7h12l-1 13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7Z"/>
    <path d="M9 7V5a3 3 0 0 1 6 0v2"/>`),

  heart: __ico(`<path d="M12 21s-7-4.5-9-9c-1.5-3.5 1.5-7 5-6 1.5.5 3 1.5 4 3 1-1.5 2.5-2.5 4-3 3.5-1 6.5 2.5 5 6-2 4.5-9 9-9 9Z"/>`),

  ticket: __ico(`
    <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V9Z"/>
    <path d="M14 7v10"/>`),

  play: __ico(`<path d="m8 5 11 7-11 7V5Z"/>`, true),

  external: __ico(`
    <path d="M15 3h6v6"/>
    <path d="M9 21H3v-6"/>
    <path d="M21 3l-7 7"/>
    <path d="M3 21l7-7"/>`),

  chev: __ico(`<path d="m9 6 6 6-6 6"/>`),

  music: __ico(`
    <path d="M9 17V5l11-2v12"/>
    <circle cx="6" cy="17" r="3"/>
    <circle cx="17" cy="15" r="3"/>`),

  globe: __ico(`
    <circle cx="12" cy="12" r="9"/>
    <path d="M3 12h18"/>
    <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>`),
};

window.RestaurantIconList = Object.keys(window.RestaurantIcons);
