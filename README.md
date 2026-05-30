# Bio-Link Premium para Restaurantes — Assessoria Kurtz

Template reutilizável para criar páginas de "link na bio" premium para
restaurantes, pizzarias, hamburguerias e deliverys. Substitui o Linktree
com uma experiência mais bonita, rápida e estratégica.

---

## Estrutura de arquivos

```
.
├── styles.css                ← DESIGN — aparência (compartilhado)
├── icons.jsx                 ← DESIGN — biblioteca de ícones (compartilhado)
├── app.jsx                   ← DESIGN — renderização React (compartilhado)
├── tweaks.jsx                ← DESIGN — painel de edição (compartilhado)
├── tweaks-panel.jsx          ← DESIGN — shell do painel (compartilhado)
├── upload.js                 ← INFRA — camada de upload de imagens (compartilhado)
├── Pinerolo.html             ← INSTÂNCIA — restaurante com config inline
├── restaurant-config.json    ← DADOS — snapshot exportável/importável
└── README.md                 ← Este arquivo
```

**Separação design ↔ dados:**

- **Design/layout** = `.css` + `.jsx` → o motor do template. Editar
  apenas para evoluir o produto em todos os restaurantes.
- **Dados/configurações** = bloco `EDITMODE` dentro do `.html` (storage
  ao vivo) ↔ `restaurant-config.json` (snapshot portável).

Isto permite reutilizar o template, duplicar para novos clientes e,
no futuro, plugar uma API/SaaS no lugar do bloco inline.

---

## Workflow rápido — novo restaurante

**Forma A — usando JSON de config (recomendado):**

1. **Duplique** `Pinerolo.html` → `NomeDoCliente.html`
2. Abra o preview do novo arquivo
3. Ative **Tweaks** → seção **Configuração** → **Import Config**
4. Selecione o `*-config.json` do cliente
5. Pronto. Todos os campos foram aplicados e persistidos.

**Forma B — manual:**

1. Duplique `Pinerolo.html` → `NomeDoCliente.html`
2. Edite o bloco entre `/*EDITMODE-BEGIN*/` e `/*EDITMODE-END*/`
3. Abra no preview e use Tweaks para ajustes finos

> 💡 Os arquivos `.jsx`/`.css` são compartilhados entre todas as
> instâncias — nunca precisa duplicá-los.

---

## Export / Import Config

O painel Tweaks tem a seção **Configuração** com dois botões:

- **Export Config** → baixa um JSON com todos os campos do restaurante
  (nome do arquivo: `nome-da-marca-config.json`). Use para entregar ao
  cliente, fazer backup, ou alimentar uma futura API.
- **Import Config** → lê um JSON do disco e aplica todos os campos
  reconhecidos de uma vez. Persiste automaticamente.

**Formato do arquivo:**
```json
{
  "__meta": { "template": "klinks-restaurant-biolink", "version": 1, ... },
  "config": { /* todas as chaves do restaurantConfig */ }
}
```

O importador também aceita JSON "plano" (sem `__meta`/`config` wrapper).
Chaves não reconhecidas são descartadas silenciosamente.

---

## V1 — Funcionalidades estratégicas

Adições da V1, todas config-driven (entram no Export/Import) e sem
alterar a identidade visual nem o layout:

**1. Reposicionamento de imagem (promo + tour fallback)**
Sliders de Posição horizontal (0–100%), vertical (0–100%) e Zoom
(50–200%) aplicados em tempo real. Botão **Centralizar** reseta para
o enquadramento padrão. Chaves: `promoImageX/Y/Zoom`, `tourImageX/Y/Zoom`.
Os controles aparecem só quando há imagem.

**2. Fallback do Tour 360**
Sem embed do Google Maps, a **imagem de capa** ocupa o lugar do tour —
com upload, preview e ajuste de posição/zoom no painel.

**3. Visibilidade de blocos** (seção *Visibilidade dos blocos*)
Toggles que ocultam blocos inteiros: Promoção, Tour, WhatsApp,
Instagram, Google, Endereço, Horários. WhatsApp/Instagram/Google são
detectados por ícone, variante ou URL — escondem o item certo
independente da posição. Chaves: `showWhatsApp`, `showInstagram`,
`showGoogle`, `showAddress`, `showHours` (+ `promoEnabled`/`tourEnabled`).

**4. Temas prontos** (`themePreset`)
Presets de segmento — Pizzaria · Hamburgueria · Sushi · Churrascaria ·
Padaria · Personalizado — que ajustam cor principal, secundária, glow e
destaques de uma vez. Mexer nos matizes manualmente volta para
"Personalizado".

**5. Analytics** (`analytics.js`)
Camada `window.KlinksAnalytics.track(event, meta)` que rastreia cliques
em Delivery, WhatsApp, Google, Instagram e Tour via delegação de
`[data-klinks-event]`. Local-first (localStorage); inspecione com
`KlinksAnalytics.summary()` / `.events()`. Sink Supabase pronto e
comentado no arquivo (tabela `shortcut_clicks`).

**6. SEO** (seção *SEO & compartilhamento*)
`seoTitle`, `seoDescription`, `seoOgImage` editáveis — aplicados ao
`<title>` e às meta tags Open Graph/Twitter em tempo real. Vazio =
derivado do nome/subtítulo da marca.

**7. Export/Import** — agora `version: 2`, com `__meta` descrevendo
contagem de campos e imagens embutidas. Exporta tudo (textos, imagens,
links, tema, configurações) em um único JSON.

---

## Upload de imagens (logo · promo · tour fallback)

O painel Tweaks usa o controle **TweakImage** para os três slots de
imagem do restaurante. Para cada um:

- **Enviar imagem** → file picker → preview imediato
- **Trocar / Remover** → controles ao lado do thumbnail
- **Colar URL pública** → input de texto abaixo (modo avançado)

Os slots seguem uma convenção semântica (`logo`, `promo`,
`tour-fallback`) usada como nome do arquivo no storage quando integrar
com Supabase.

### Como funciona hoje (offline / local-first)

A camada padrão em `upload.js` converte o arquivo em **data URL**
(base64) e devolve para o painel. O valor é persistido no bloco
`EDITMODE` do HTML — sobrevive a reload e entra no `Export Config`.

Vantagens: zero infra, funciona em qualquer ambiente, ideal para
demos e desenvolvimento.
Limites: arquivos grandes (>1MB) incham o JSON. Use logos otimizados.

### Migração para Supabase Storage (SaaS-ready)

Tudo é trocável em **uma linha** de `upload.js`. O esqueleto da
implementação Supabase está pronto e comentado no arquivo. Passos:

1. Crie projeto Supabase e um bucket público `restaurants`
2. Adicione o SDK no HTML:
   ```html
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
   ```
3. Em `upload.js`, defina `SUPABASE_URL` e `SUPABASE_ANON_KEY`
4. Descomente o bloco `uploadToSupabase` e troque:
   ```js
   upload: uploadAsDataUrl,   →   upload: uploadToSupabase,
   ```

Estrutura de pastas no bucket:
```
restaurants/
├── pinerolo-pizzaria/
│   ├── logo.png
│   ├── promo.jpg
│   └── tour-fallback.jpg
└── outro-cliente/
    ├── logo.png
    └── ...
```

### Schema sugerido para o banco

Para multi-tenant completo, mova o `restaurantConfig` do bloco
`EDITMODE` para uma tabela:

```sql
create table restaurants (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,           -- usado na URL pública
  owner_id uuid references auth.users(id),
  plan text default 'free',            -- free | pro | premium
  config jsonb not null default '{}',  -- o restaurantConfig completo
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS: owner lê/escreve o seu; público lê via slug
alter table restaurants enable row level security;
create policy "public read by slug" on restaurants
  for select using (true);
create policy "owner writes" on restaurants
  for all using (auth.uid() = owner_id);
```

E ajuste `app.jsx` para carregar via fetch em vez do `EDITMODE`:

```js
const slug = new URLSearchParams(location.search).get('r');
const { data } = await sb.from('restaurants').select('config').eq('slug', slug).single();
window.restaurantConfig = data.config;
```

### Roadmap SaaS

1. ✅ Painel Tweaks com persistência local (atual)
2. ✅ Export/Import JSON (atual)
3. ✅ Upload de imagens com abstração trocável (atual)
4. ⏳ Integração Supabase Storage (descomentar em `upload.js`)
5. ⏳ Tabela `restaurants` + carregamento via slug na URL
6. ⏳ Login / `owner_id` + RLS
7. ⏳ Painel admin (`/admin/<slug>`) com bloqueio por auth
8. ⏳ Planos de assinatura (free com marca d'água, pro sem)
9. ⏳ Analytics de cliques por botão (`shortcut_clicks` table)
10. ⏳ Domínio customizado por restaurante

---

## Campos do `restaurantConfig`

### Marca
| Chave | Descrição |
|---|---|
| `brandName` | Nome completo do restaurante |
| `brandNameAccent` | Palavra que recebe itálico colorido (ex: "Pizzaria") |
| `brandTagline` | Subtítulo curto sob o nome |
| `brandLogoImage` | URL da imagem do logo (sobrescreve a letra) |
| `brandLogoLetter` | Letra única (fallback se sem imagem) |
| `brandVerifiedLabel` | Selo no topo (ex: "Página oficial") |
| `brandLocation` | Pill ao lado do status (ex: "Penha · SC") |

### Status
| Chave | Descrição |
|---|---|
| `statusIsOpen` | `true` / `false` — alterna entre estados |
| `statusOpenLabel` | Texto quando aberto |
| `statusClosedLabel` | Texto quando fechado |
| `statusClosesAt` | Horário de fechamento ("Hoje · até 23h00") |

### Tema
| Chave | Descrição |
|---|---|
| `themePrimaryHue` | Matiz primário (0–360) |
| `themeAccentHue` | Matiz secundário (0–360) |
| `themeBgStyle` | `espresso` · `noir` · `wine` · `ink` |
| `themeCornerStyle` | `sharp` · `soft` · `pillowed` |

### CTA Principal (botão grande de destaque)
| Chave | Descrição |
|---|---|
| `primaryCtaLabel` | Texto principal |
| `primaryCtaSublabel` | Texto secundário |
| `primaryCtaUrl` | Link |
| `primaryCtaIcon` | Nome do ícone (ver lista abaixo) |

### Botões principais (até 3)
Cada um numerado `btn1`, `btn2`, `btn3`:
- `btnNEnabled` (bool) — mostrar ou esconder
- `btnNLabel`, `btnNSublabel`, `btnNUrl`, `btnNIcon`
- `btnNVariant` — `default` · `whatsapp` · `primary`

### Promoção
| Chave | Descrição |
|---|---|
| `promoEnabled` | Mostrar bloco de promoção |
| `promoEyebrow` | Selo no topo (ex: "Esta semana") |
| `promoTitle`, `promoTitleAccent`, `promoDescription` | Texto |
| `promoCtaLabel`, `promoCtaUrl` | Botão de ação |
| `promoWhen` | Horário/dias |

### Tour 360°
| Chave | Descrição |
|---|---|
| `tourEnabled` | Mostrar seção |
| `tourLabel` | Selo (ex: "Tour 360°", "Vídeo do salão") |
| `tourCaption` | Frase em itálico no canto |
| `tourImage` | URL da imagem de fundo (vazio = placeholder listrado) |
| `tourEmbedUrl` | URL ou `<iframe>` completo do Google Maps (renderiza tour real) |
| `tourCtaLabel`, `tourCtaUrl` | Botão para abrir em tela cheia |

### Atalhos (até 6) — grid de cards menores
Cada um numerado `shortcut1` a `shortcut6`:
- `shortcutNEnabled`, `shortcutNLabel`, `shortcutNIcon`, `shortcutNUrl`

### Informações (rodapé do card)
| Chave | Descrição |
|---|---|
| `infoAddress`, `infoCity`, `infoDistance` | Endereço |
| `infoHours` | Horário do delivery |
| `infoDeliveryTime` | Tempo médio (ex: "35 MIN") |

### Rodapé (assinatura)
| Chave | Descrição |
|---|---|
| `footerSignature` | Texto ("Criado por") |
| `footerCompany` | Nome da empresa ("Assessoria Kurtz") |
| `footerBadgeLetter` | Letra no quadrado colorido |

---

## Ícones disponíveis

Use o nome (string) em qualquer campo `*Icon`:

`delivery` · `whatsapp` · `menu` · `pin` · `star` · `instagram` ·
`calendar` · `clock` · `phone` · `mail` · `link` · `fire` · `gift` ·
`bag` · `heart` · `ticket` · `play` · `external` · `chev` · `music` ·
`globe`

Para adicionar novos, edite `icons.jsx` e adicione um item ao objeto
`RestaurantIcons`. O nome aparece automaticamente nos selects do painel.

---

## Painel "Tweaks" (edição visual)

Com o preview aberto, ative o toggle **Tweaks** no topo da tela.
O painel permite editar TODOS os campos acima sem mexer no código.
Cada alteração:

- Atualiza a tela em tempo real (preview live)
- É salva automaticamente no bloco JSON do arquivo

Use isso para:
- Demonstrações ao vivo para o cliente
- Ajustes de copy/links pelo time não-técnico
- Iteração rápida durante reuniões

---

## Identidade visual (mantida do design original)

- Fundo escuro premium (espresso quente, vinho ou tinta)
- Tipografia: Instrument Serif (display) + Geist (UI) + Geist Mono (meta)
- Acento metálico no ring do logo
- Glow sutil no CTA principal
- Textura granulada de filme
- Micro-interações em todos os botões (shimmer no hover)
- Cards com profundidade e borda interna
