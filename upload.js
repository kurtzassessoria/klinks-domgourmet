/* ─────────────────────────────────────────────────────────────────────────
   KLINKS · Camada de upload de imagens
   ─────────────────────────────────────────────────────────────────────────

   Abstração ÚNICA usada pelo painel Tweaks:

     window.KlinksUpload.upload(file, slot, ctx) → Promise<string (URL)>

   O retorno é a URL pública da imagem, salva no config do restaurante.

   ───────── Implementação padrão (offline / local-first) ─────────────────
   Converte o File em data URL (base64). Funciona sem backend, persiste
   junto ao bloco EDITMODE no HTML e sobrevive a reload. Ideal para
   demos, desenvolvimento e clientes que ainda não migraram para storage.

   ───────── Roadmap SaaS · trocar por Supabase Storage ───────────────────
   Quando estiver pronto para multi-tenant em produção, descomente o
   bloco SUPABASE abaixo, defina as variáveis SUPABASE_URL/ANON_KEY e
   troque `upload: uploadAsDataUrl` por `upload: uploadToSupabase`.

   Estrutura de pastas sugerida no bucket público "restaurants":
     restaurants/<restaurant_slug>/logo.<ext>
     restaurants/<restaurant_slug>/tour-fallback.<ext>
     restaurants/<restaurant_slug>/promo.<ext>
     restaurants/<restaurant_slug>/extra/<uuid>.<ext>

   Schema SQL recomendado (Supabase):
     create table restaurants (
       id uuid primary key default gen_random_uuid(),
       slug text unique not null,
       owner_id uuid references auth.users(id),
       plan text default 'free',
       config jsonb not null default '{}',          -- o restaurantConfig
       created_at timestamptz default now(),
       updated_at timestamptz default now()
     );
     -- RLS: dono lê/edita o seu; qualquer um lê via slug público.
   ───────────────────────────────────────────────────────────────────── */

(() => {
  // ── Impl padrão: data URL (base64) ─────────────────────────────────────
  async function uploadAsDataUrl(file /* , slot, ctx */) {
    if (!file) throw new Error('Nenhum arquivo');
    if (!/^image\//.test(file.type)) throw new Error('Selecione uma imagem');
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error('Falha lendo o arquivo'));
      r.readAsDataURL(file);
    });
  }

  // ── Impl Supabase (comentada — pronta para descomentar) ────────────────
  //
  // const SUPABASE_URL = 'https://YOUR-PROJECT.supabase.co';
  // const SUPABASE_ANON_KEY = 'YOUR-ANON-KEY';
  // // npm: @supabase/supabase-js   ou CDN no HTML
  // //   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
  //
  // async function uploadToSupabase(file, slot, ctx) {
  //   if (!file || !/^image\//.test(file.type)) throw new Error('Imagem inválida');
  //   const sb = window.__sb ||= window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  //   const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
  //   const slug = (ctx?.restaurantSlug) || 'default';
  //   const path = `restaurants/${slug}/${slot}.${ext}`;
  //   const { error } = await sb.storage.from('restaurants')
  //     .upload(path, file, { upsert: true, cacheControl: '3600' });
  //   if (error) throw error;
  //   const { data } = sb.storage.from('restaurants').getPublicUrl(path);
  //   return data.publicUrl;
  // }
  //
  // Para também persistir o config inteiro no banco em vez do bloco EDITMODE:
  // async function saveConfig(slug, config) {
  //   const sb = window.__sb ||= window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  //   const { error } = await sb.from('restaurants')
  //     .upsert({ slug, config, updated_at: new Date().toISOString() },
  //             { onConflict: 'slug' });
  //   if (error) throw error;
  // }

  // ── Tamanho amigável ───────────────────────────────────────────────────
  function humanSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  }

  window.KlinksUpload = {
    // Troque aqui quando migrar:
    upload: uploadAsDataUrl,
    // upload: uploadToSupabase,
    humanSize,
    // Reservado para futura integração com Supabase / DB:
    //   saveConfig, loadConfig, deleteImage, listImages, ...
  };
})();
