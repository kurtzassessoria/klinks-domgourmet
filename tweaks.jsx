/* ─────────────────────────────────────────────────────────────────────────
   Restaurant Bio-Link — Painel de tweaks expandido
   Edita TODO o restaurantConfig com preview em tempo real e persistência
   automática no bloco /*EDITMODE...*‍/ do HTML.
   ───────────────────────────────────────────────────────────────────────── */

(() => {
  const { useEffect } = React;

  // Defaults vivem em app.jsx — pegamos via window.
  const getDefaults = () => window.RestaurantDefaults || {};

  // Lista de ícones disponíveis (alimentada por icons.jsx)
  const ICON_OPTS = (window.RestaurantIconList || []).map(v => ({ value: v, label: v }));

  // Opções pré-definidas para selects
  const BG_OPTS = [
    { value: 'espresso', label: 'Espresso (padrão)' },
    { value: 'noir',     label: 'Noir (preto puro)' },
    { value: 'wine',     label: 'Vinho' },
    { value: 'ink',      label: 'Tinta azul' },
  ];
  const CORNER_OPTS = [
    { value: 'sharp',    label: 'Reto' },
    { value: 'soft',     label: 'Suave' },
    { value: 'pillowed', label: 'Macio' },
  ];
  const VARIANT_OPTS = [
    { value: 'default',  label: 'Padrão' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'primary',  label: 'Destaque' },
  ];
  const PRESET_OPTS = [
    { value: 'custom',       label: 'Personalizado' },
    { value: 'pizzaria',     label: 'Pizzaria' },
    { value: 'hamburgueria', label: 'Hamburgueria' },
    { value: 'sushi',        label: 'Sushi' },
    { value: 'churrascaria', label: 'Churrascaria' },
    { value: 'padaria',      label: 'Padaria' },
  ];

  // Trio de reposicionamento de imagem (X / Y / Zoom) reutilizado por
  // promo e tour. prefix = 'promo' | 'tour'.
  function ImagePosition({ prefix, t, set }) {
    const kx = `${prefix}ImageX`, ky = `${prefix}ImageY`, kz = `${prefix}ImageZoom`;
    const reset = () => set({ [kx]: 50, [ky]: 50, [kz]: 100 });
    return (
      <>
        <TweakSlider label="Posição horizontal" min={0} max={100} step={1} unit="%"
                     value={t[kx] ?? 50} onChange={v => set(kx, v)} />
        <TweakSlider label="Posição vertical" min={0} max={100} step={1} unit="%"
                     value={t[ky] ?? 50} onChange={v => set(ky, v)} />
        <TweakSlider label="Zoom" min={50} max={200} step={1} unit="%"
                     value={t[kz] ?? 100} onChange={v => set(kz, v)} />
        <button type="button" className="twk-btn secondary" onClick={reset}
                style={{ alignSelf: 'flex-start' }}>Centralizar</button>
      </>
    );
  }

  // Linha repetida: botão configurável (label + url + ícone + variante + enabled)
  function ButtonSlot({ idx, t, set, withVariant = true }) {
    const k = (s) => `btn${idx}${s}`;
    return (
      <>
        <TweakToggle label={`Botão ${idx} — ativo`}
                     value={t[k('Enabled')]}
                     onChange={v => set(k('Enabled'), v)} />
        {t[k('Enabled')] && (
          <>
            <TweakText label="Texto"      value={t[k('Label')]    || ''} onChange={v => set(k('Label'), v)} />
            <TweakText label="Subtexto"   value={t[k('Sublabel')] || ''} onChange={v => set(k('Sublabel'), v)} />
            <TweakText label="Link / URL" value={t[k('Url')]      || ''} onChange={v => set(k('Url'), v)} />
            <TweakSelect label="Ícone" value={t[k('Icon')] || 'link'}
                         options={ICON_OPTS} onChange={v => set(k('Icon'), v)} />
            {withVariant && (
              <TweakRadio label="Estilo" value={t[k('Variant')] || 'default'}
                          options={VARIANT_OPTS} onChange={v => set(k('Variant'), v)} />
            )}
          </>
        )}
      </>
    );
  }

  function ShortcutSlot({ idx, t, set }) {
    const k = (s) => `shortcut${idx}${s}`;
    return (
      <>
        <TweakToggle label={`Atalho ${idx} — ativo`}
                     value={t[k('Enabled')]}
                     onChange={v => set(k('Enabled'), v)} />
        {t[k('Enabled')] && (
          <>
            <TweakText label="Texto" value={t[k('Label')] || ''} onChange={v => set(k('Label'), v)} />
            <TweakText label="Link / URL" value={t[k('Url')] || ''} onChange={v => set(k('Url'), v)} />
            <TweakSelect label="Ícone" value={t[k('Icon')] || 'link'}
                         options={ICON_OPTS} onChange={v => set(k('Icon'), v)} />
          </>
        )}
      </>
    );
  }

  // Slugify: "Pinerolo Pizzaria" → "pinerolo-pizzaria"
  function slug(s) {
    return String(s || 'restaurant')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'restaurant';
  }

  // ── TweakImage ─ controle de imagem com upload + preview + remover ───────
  // Slot é a chave semântica (logo / tour-fallback / promo) usada como
  // nome do arquivo quando integrar com Supabase Storage.
  function TweakImage({ label, value, onChange, slot, hint }) {
    const fileRef = React.useRef(null);
    const [busy, setBusy] = React.useState(false);
    const [err, setErr] = React.useState(null);

    const val = (value || '').trim();
    const isData = val.startsWith('data:image/');
    const isHttp = /^https?:\/\//.test(val);
    const isIframe = /<iframe/i.test(val);
    const showPreview = (isData || isHttp) && !isIframe;

    const pick = () => fileRef.current?.click();
    const onFile = async (e) => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (!f) return;
      setBusy(true); setErr(null);
      try {
        if (!window.KlinksUpload?.upload) {
          throw new Error('Camada de upload não carregada');
        }
        const url = await window.KlinksUpload.upload(f, slot, {
          restaurantSlug: slug(window.__currentConfig?.brandName),
        });
        onChange(url);
      } catch (e2) {
        setErr(e2.message || 'Falha no upload');
      } finally {
        setBusy(false);
      }
    };
    const clear = () => { onChange(''); setErr(null); };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '2px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontWeight: 500, color: 'rgba(41,38,27,.72)' }}>{label}</span>
          {showPreview && (
            <span style={{ color: 'rgba(41,38,27,.45)', fontSize: 10 }}>
              {isData ? 'upload' : 'URL externa'}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'stretch' }}>
          <div style={{
            width: 52, height: 52, borderRadius: 8, flex: '0 0 auto',
            background: showPreview
              ? `center/cover no-repeat #fafafa url("${val.replace(/"/g, '%22')}")`
              : 'repeating-linear-gradient(45deg, rgba(0,0,0,.07) 0 6px, rgba(0,0,0,.03) 6px 12px)',
            border: '.5px solid rgba(0,0,0,.1)',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.4)',
          }} />
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, gap: 4, justifyContent: 'center' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="twk-btn" onClick={pick} disabled={busy}>
                {busy ? 'Enviando…' : (val ? 'Trocar' : 'Enviar imagem')}
              </button>
              {val && (
                <button type="button" className="twk-btn secondary" onClick={clear}>
                  Remover
                </button>
              )}
            </div>
            {err && (
              <div style={{ fontSize: 10.5, color: '#7a1a1a', lineHeight: 1.3 }}>{err}</div>
            )}
          </div>
        </div>
        {hint && (
          <div style={{ fontSize: 10.5, color: 'rgba(41,38,27,.55)', lineHeight: 1.4 }}>{hint}</div>
        )}
        <input className="twk-field" type="text"
               placeholder="… ou cole uma URL pública"
               value={isData ? '' : val}
               onChange={(e) => onChange(e.target.value)} />
        <input ref={fileRef} type="file" accept="image/*"
               style={{ display: 'none' }} onChange={onFile} />
      </div>
    );
  }

  function Panel() {
    const { TweaksPanel, useTweaks, TweakSection,
            TweakText, TweakSlider, TweakRadio, TweakSelect, TweakToggle,
            TweakButton, TweakRow } = window;
    const fileRef = React.useRef(null);
    const [status, setStatus] = React.useState(null); // {kind:'ok'|'err', msg:string}

    // Junta defaults + EDITMODE block. O painel persiste TODO o config
    // (qualquer chave alterada vira top-level no bloco JSON).
    const initial = { ...getDefaults(), ...(window.restaurantConfig || {}) };
    const [t, setTweak] = useTweaks(initial);

    // Mantém o título da aba sincronizado (respeita SEO se preenchido).
    useEffect(() => {
      document.title = (t.seoTitle || '').trim() || `${t.brandName} — Links`;
    }, [t.brandName, t.seoTitle]);

    const set = (k, v) => setTweak(k, v);

    // Aplica um preset de segmento: ajusta matizes + fundo de uma vez.
    const applyPreset = (preset) => {
      const presets = window.RestaurantThemePresets || {};
      if (preset === 'custom' || !presets[preset]) { set('themePreset', preset); return; }
      setTweak({ themePreset: preset, ...presets[preset] });
    };
    // Mexer em matiz/fundo manualmente volta para "Personalizado".
    const setThemeManual = (k, v) => setTweak({ themePreset: 'custom', [k]: v });

    // ── EXPORT: baixa snapshot JSON com o nome do restaurante ─────────
    const handleExport = () => {
      try {
        const imgKeys = ['brandLogoImage', 'promoImage', 'tourImage', 'seoOgImage'];
        const embeddedImages = imgKeys.filter(
          k => String(t[k] || '').startsWith('data:image/')).length;
        const payload = {
          __meta: {
            template: 'klinks-restaurant-biolink',
            version: 2,
            exportedAt: new Date().toISOString(),
            brandName: t.brandName || '',
            fieldCount: Object.keys(t).length,
            embeddedImages,
            note: 'Snapshot completo: textos, imagens, links, tema e configurações.',
          },
          config: { ...t },
        };
        const json = JSON.stringify(payload, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${slug(t.brandName)}-config.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus({ kind: 'ok', msg: `Exportado: ${a.download}` });
      } catch (err) {
        setStatus({ kind: 'err', msg: 'Falha ao exportar: ' + err.message });
      }
    };

    // ── IMPORT: lê JSON do disco e aplica todas as chaves em batch ────
    const handleImportClick = () => fileRef.current?.click();
    const handleImportFile = (e) => {
      const file = e.target.files?.[0];
      e.target.value = ''; // permite reabrir o mesmo arquivo
      if (!file) return;
      const reader = new FileReader();
      reader.onerror = () => setStatus({ kind: 'err', msg: 'Erro lendo o arquivo.' });
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          // Aceita dois formatos:
          //  (a) { __meta, config: {...} } — exportado por este painel
          //  (b) { ...keys } — JSON "plano" com chaves do config
          const data = (parsed && typeof parsed === 'object' && parsed.config
                        && typeof parsed.config === 'object')
            ? parsed.config
            : parsed;
          if (!data || typeof data !== 'object' || Array.isArray(data)) {
            throw new Error('JSON precisa ser um objeto');
          }
          // Filtra apenas chaves conhecidas (defaults define o schema) +
          // qualquer chave já presente no t (evita lixo).
          const allowed = new Set([...Object.keys(getDefaults()), ...Object.keys(t)]);
          const clean = {};
          let kept = 0, dropped = 0;
          for (const [k, v] of Object.entries(data)) {
            if (allowed.has(k)) { clean[k] = v; kept++; }
            else dropped++;
          }
          if (!kept) throw new Error('Nenhuma chave reconhecida no arquivo');
          // Batch único — useTweaks aceita objeto e persiste tudo de uma vez
          // no bloco EDITMODE via __edit_mode_set_keys.
          setTweak(clean);
          setStatus({
            kind: 'ok',
            msg: `Importado: ${kept} campo(s)${dropped ? ` · ${dropped} ignorado(s)` : ''}`,
          });
        } catch (err) {
          setStatus({ kind: 'err', msg: 'Arquivo inválido: ' + err.message });
        }
      };
      reader.readAsText(file);
    };

    // Limpa o status após 4s
    useEffect(() => {
      if (!status) return;
      const id = setTimeout(() => setStatus(null), 4000);
      return () => clearTimeout(id);
    }, [status]);

    return (
      <TweaksPanel title="Tweaks">

        {/* ── CONFIGURAÇÃO ────────────────────────────────── */}
        <TweakSection label="Configuração">
          <div style={{
            fontSize: 10.5, lineHeight: 1.45,
            color: 'rgba(41,38,27,.62)', padding: '2px 0 4px',
          }}>
            Salve um snapshot do restaurante ou carregue de um
            cliente. Tudo é persistido automaticamente.
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <TweakButton label="Export Config" onClick={handleExport} />
            <TweakButton label="Import Config" secondary onClick={handleImportClick} />
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json"
                 style={{ display: 'none' }} onChange={handleImportFile} />
          {status && (
            <div style={{
              marginTop: 2, padding: '6px 8px', borderRadius: 6, fontSize: 10.5,
              background: status.kind === 'ok'
                ? 'rgba(52,199,89,.14)' : 'rgba(220,55,55,.14)',
              color: status.kind === 'ok' ? '#155724' : '#7a1a1a',
              border: `.5px solid ${status.kind === 'ok'
                ? 'rgba(52,199,89,.35)' : 'rgba(220,55,55,.35)'}`,
            }}>{status.msg}</div>
          )}
        </TweakSection>


        {/* ── VISIBILIDADE DE BLOCOS ──────────────────────── */}
        <TweakSection label="Visibilidade dos blocos">
          <div style={{
            fontSize: 10.5, lineHeight: 1.45,
            color: 'rgba(41,38,27,.62)', padding: '2px 0 4px',
          }}>
            Ligue/desligue blocos inteiros. Desligado = o bloco
            desaparece completamente da página.
          </div>
          <TweakToggle label="Mostrar Promoção" value={t.promoEnabled}
                       onChange={v => set('promoEnabled', v)} />
          <TweakToggle label="Mostrar Tour" value={t.tourEnabled}
                       onChange={v => set('tourEnabled', v)} />
          <TweakToggle label="Mostrar WhatsApp" value={t.showWhatsApp !== false}
                       onChange={v => set('showWhatsApp', v)} />
          <TweakToggle label="Mostrar Instagram" value={t.showInstagram !== false}
                       onChange={v => set('showInstagram', v)} />
          <TweakToggle label="Mostrar Google" value={t.showGoogle !== false}
                       onChange={v => set('showGoogle', v)} />
          <TweakToggle label="Mostrar Endereço" value={t.showAddress !== false}
                       onChange={v => set('showAddress', v)} />
          <TweakToggle label="Mostrar Horários" value={t.showHours !== false}
                       onChange={v => set('showHours', v)} />
        </TweakSection>


        {/* ── MARCA ───────────────────────────────────────── */}
        <TweakSection label="Marca">
          <TweakText label="Nome" value={t.brandName} onChange={v => set('brandName', v)} />
          <TweakText label="Palavra em destaque" value={t.brandNameAccent}
                     onChange={v => set('brandNameAccent', v)} />
          <TweakText label="Subtítulo" value={t.brandTagline}
                     onChange={v => set('brandTagline', v)} />
          <TweakImage label="Logo do restaurante" slot="logo"
                      value={t.brandLogoImage}
                      onChange={v => set('brandLogoImage', v)} />
          <TweakText label="Letra (se sem imagem)" value={t.brandLogoLetter}
                     onChange={v => set('brandLogoLetter', v.slice(0, 1))} />
          <TweakText label="Selo (verificado)" value={t.brandVerifiedLabel}
                     onChange={v => set('brandVerifiedLabel', v)} />
          <TweakText label="Localização" value={t.brandLocation}
                     onChange={v => set('brandLocation', v)} />
        </TweakSection>

        {/* ── STATUS ──────────────────────────────────────── */}
        <TweakSection label="Status">
          <TweakToggle label="Aberto agora" value={t.statusIsOpen}
                       onChange={v => set('statusIsOpen', v)} />
          <TweakText label="Texto aberto" value={t.statusOpenLabel}
                     onChange={v => set('statusOpenLabel', v)} />
          <TweakText label="Texto fechado" value={t.statusClosedLabel}
                     onChange={v => set('statusClosedLabel', v)} />
          <TweakText label="Horário hoje" value={t.statusClosesAt}
                     onChange={v => set('statusClosesAt', v)} />
        </TweakSection>

        {/* ── TEMA ────────────────────────────────────────── */}
        <TweakSection label="Tema">
          <TweakSelect label="Tema pronto" value={t.themePreset || 'custom'}
                       options={PRESET_OPTS} onChange={applyPreset} />
          <div style={{
            fontSize: 10.5, lineHeight: 1.4,
            color: 'rgba(41,38,27,.55)', padding: '0 0 2px',
          }}>
            Um preset ajusta cor principal, secundária, glow e destaques.
            Mexer nos controles abaixo volta para “Personalizado”.
          </div>
          <TweakSlider label="Matiz primário" min={0} max={360} step={1}
                       value={t.themePrimaryHue}
                       onChange={v => setThemeManual('themePrimaryHue', v)} />
          <TweakSlider label="Matiz acento" min={0} max={360} step={1}
                       value={t.themeAccentHue}
                       onChange={v => setThemeManual('themeAccentHue', v)} />
          <TweakSelect label="Fundo" value={t.themeBgStyle}
                       options={BG_OPTS} onChange={v => setThemeManual('themeBgStyle', v)} />
          <TweakRadio label="Cantos" value={t.themeCornerStyle}
                      options={CORNER_OPTS} onChange={v => set('themeCornerStyle', v)} />
        </TweakSection>

        {/* ── CTA PRINCIPAL ───────────────────────────────── */}
        <TweakSection label="CTA principal">
          <TweakText label="Texto" value={t.primaryCtaLabel}
                     onChange={v => set('primaryCtaLabel', v)} />
          <TweakText label="Subtexto" value={t.primaryCtaSublabel}
                     onChange={v => set('primaryCtaSublabel', v)} />
          <TweakText label="Link / URL" value={t.primaryCtaUrl}
                     onChange={v => set('primaryCtaUrl', v)} />
          <TweakSelect label="Ícone" value={t.primaryCtaIcon}
                       options={ICON_OPTS} onChange={v => set('primaryCtaIcon', v)} />
        </TweakSection>

        {/* ── BOTÕES PRINCIPAIS ───────────────────────────── */}
        <TweakSection label="Botão 1">
          <ButtonSlot idx={1} t={t} set={set} />
        </TweakSection>
        <TweakSection label="Botão 2">
          <ButtonSlot idx={2} t={t} set={set} />
        </TweakSection>
        <TweakSection label="Botão 3">
          <ButtonSlot idx={3} t={t} set={set} />
        </TweakSection>

        {/* ── PROMO ───────────────────────────────────────── */}
        <TweakSection label="Promoção">
          <TweakToggle label="Mostrar promoção" value={t.promoEnabled}
                       onChange={v => set('promoEnabled', v)} />
          {t.promoEnabled && (
            <>
              <TweakText label="Eyebrow" value={t.promoEyebrow}
                         onChange={v => set('promoEyebrow', v)} />
              <TweakText label="Título" value={t.promoTitle}
                         onChange={v => set('promoTitle', v)} />
              <TweakText label="Palavra em destaque" value={t.promoTitleAccent}
                         onChange={v => set('promoTitleAccent', v)} />
              <TweakText label="Descrição" value={t.promoDescription}
                         onChange={v => set('promoDescription', v)} />
              <TweakImage label="Imagem da promoção" slot="promo"
                          value={t.promoImage}
                          onChange={v => set('promoImage', v)}
                          hint="Banner no topo do card. Vazio = card só com texto." />
              {t.promoImage && (
                <>
                  <div style={{
                    fontSize: 10, fontWeight: 600, letterSpacing: '.04em',
                    textTransform: 'uppercase', color: 'rgba(41,38,27,.45)',
                    padding: '2px 0 0',
                  }}>Enquadramento da imagem</div>
                  <ImagePosition prefix="promo" t={t} set={set} />
                </>
              )}
              <TweakText label="Texto do CTA" value={t.promoCtaLabel}
                         onChange={v => set('promoCtaLabel', v)} />
              <TweakText label="Link do CTA" value={t.promoCtaUrl}
                         onChange={v => set('promoCtaUrl', v)} />
              <TweakText label="Horário" value={t.promoWhen}
                         onChange={v => set('promoWhen', v)} />
            </>
          )}
        </TweakSection>

        {/* ── TOUR ────────────────────────────────────────── */}
        <TweakSection label="Tour 360°">
          <TweakToggle label="Mostrar tour" value={t.tourEnabled}
                       onChange={v => set('tourEnabled', v)} />
          {t.tourEnabled && (
            <>
              <div style={{
                fontSize: 10.5, lineHeight: 1.45,
                color: 'rgba(41,38,27,.62)', padding: '2px 0 2px',
              }}>
                Cole a URL <i>ou</i> o <code>&lt;iframe&gt;</code> completo do
                Google Maps/Street View. O src é extraído automaticamente.
              </div>
              <TweakText label="Tour 360 URL · embed do Maps"
                         value={t.tourEmbedUrl || ''}
                         onChange={v => set('tourEmbedUrl', v)} />
              <TweakText label="Selo" value={t.tourLabel}
                         onChange={v => set('tourLabel', v)} />
              <TweakText label="Legenda (placeholder)" value={t.tourCaption}
                         onChange={v => set('tourCaption', v)} />
              <TweakImage label="Imagem de capa (fallback)" slot="tour-fallback"
                          value={t.tourImage}
                          onChange={v => set('tourImage', v)}
                          hint="Sem embed do Maps acima, esta capa aparece no lugar do tour." />
              {t.tourImage && !(t.tourEmbedUrl || '').trim() && (
                <>
                  <div style={{
                    fontSize: 10, fontWeight: 600, letterSpacing: '.04em',
                    textTransform: 'uppercase', color: 'rgba(41,38,27,.45)',
                    padding: '2px 0 0',
                  }}>Enquadramento da capa</div>
                  <ImagePosition prefix="tour" t={t} set={set} />
                </>
              )}
              <TweakText label="Texto do CTA" value={t.tourCtaLabel}
                         onChange={v => set('tourCtaLabel', v)} />
              <TweakText label="Link do CTA (sem embed)" value={t.tourCtaUrl}
                         onChange={v => set('tourCtaUrl', v)} />
            </>
          )}
        </TweakSection>

        {/* ── ATALHOS ─────────────────────────────────────── */}
        <TweakSection label="Atalho 1">
          <ShortcutSlot idx={1} t={t} set={set} />
        </TweakSection>
        <TweakSection label="Atalho 2">
          <ShortcutSlot idx={2} t={t} set={set} />
        </TweakSection>
        <TweakSection label="Atalho 3">
          <ShortcutSlot idx={3} t={t} set={set} />
        </TweakSection>
        <TweakSection label="Atalho 4">
          <ShortcutSlot idx={4} t={t} set={set} />
        </TweakSection>
        <TweakSection label="Atalho 5">
          <ShortcutSlot idx={5} t={t} set={set} />
        </TweakSection>
        <TweakSection label="Atalho 6">
          <ShortcutSlot idx={6} t={t} set={set} />
        </TweakSection>

        {/* ── INFORMAÇÕES ─────────────────────────────────── */}
        <TweakSection label="Informações">
          <TweakText label="Endereço" value={t.infoAddress}
                     onChange={v => set('infoAddress', v)} />
          <TweakText label="Cidade / UF" value={t.infoCity}
                     onChange={v => set('infoCity', v)} />
          <TweakText label="Distância" value={t.infoDistance}
                     onChange={v => set('infoDistance', v)} />
          <TweakText label="Horário delivery" value={t.infoHours}
                     onChange={v => set('infoHours', v)} />
          <TweakText label="Tempo entrega" value={t.infoDeliveryTime}
                     onChange={v => set('infoDeliveryTime', v)} />
        </TweakSection>

        {/* ── SEO ─────────────────────────────────────────── */}
        <TweakSection label="SEO & compartilhamento">
          <div style={{
            fontSize: 10.5, lineHeight: 1.45,
            color: 'rgba(41,38,27,.62)', padding: '2px 0 4px',
          }}>
            Como a página aparece no Google e ao compartilhar o link
            (WhatsApp, Instagram). Vazio = usa o nome e o subtítulo da marca.
          </div>
          <TweakText label="Meta Title" value={t.seoTitle || ''}
                     onChange={v => set('seoTitle', v)} />
          <TweakText label="Meta Description" value={t.seoDescription || ''}
                     onChange={v => set('seoDescription', v)} />
          <TweakImage label="OG Image (prévia do link)" slot="og-image"
                      value={t.seoOgImage}
                      onChange={v => set('seoOgImage', v)}
                      hint="Imagem ao compartilhar o link. Ideal 1200×630px. URL pública recomendada." />
        </TweakSection>


        {/* ── RODAPÉ ──────────────────────────────────────── */}
        <TweakSection label="Rodapé">
          <TweakText label="Assinatura" value={t.footerSignature}
                     onChange={v => set('footerSignature', v)} />
          <TweakText label="Empresa" value={t.footerCompany}
                     onChange={v => set('footerCompany', v)} />
          <TweakText label="Letra da assinatura" value={t.footerBadgeLetter}
                     onChange={v => set('footerBadgeLetter', v.slice(0, 1))} />
        </TweakSection>

      </TweaksPanel>
    );
  }

  window.RestaurantTweaks = Panel;
})();
