// solitech.net alt alan adları → projeler.
// ilaw / idil: GitHub Pages içeriği bu adresten sunulur (github.io adresi görünmez,
//   ama yerinde kalır: iLaw uygulamasının Android bağlantıları ve surum.json'u oraya bağlı).
// deprem: Streamlit Community Cloud özel alan adı desteklemediği için uygulama tam ekran gömülür.

const SITES = {
  "ilaw.solitech.net": { origin: "https://ilawhukuk.github.io", base: "" },
  "idil.solitech.net": { origin: "https://idilapp.github.io", base: "/idil-tanitim" },
};

const DEPREM_APP = "https://erzincan.streamlit.app/";
const TEXT_TYPES = /^(text\/|application\/(json|javascript|xml|manifest\+json|rss\+xml))/;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const host = url.hostname;

    if (host === "deprem.solitech.net") return depremSayfasi(url);

    const site = SITES[host];
    if (!site) return new Response("Bulunamadı", { status: 404 });
    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response("Yalnız okuma", { status: 405, headers: { allow: "GET, HEAD" } });
    }

    const upstreamUrl = site.origin + site.base + url.pathname + url.search;
    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers: pickHeaders(request.headers),
      redirect: "manual",
      cf: { cacheTtl: 300, cacheEverything: true },
    });

    const headers = new Headers(upstream.headers);
    const publicBase = `https://${host}`;
    const upstreamBase = site.origin + site.base;

    // GitHub'ın yönlendirmelerini (ör. /dene → /dene/) bu alan adına çevir.
    const loc = headers.get("location");
    if (loc) headers.set("location", rewrite(loc, upstreamBase, publicBase, site));

    for (const h of ["x-github-request-id", "x-served-by", "x-fastly-request-id", "via", "x-cache", "x-cache-hits", "x-timer"]) headers.delete(h);

    const type = headers.get("content-type") || "";
    if (request.method === "GET" && TEXT_TYPES.test(type) && !url.pathname.startsWith("/.well-known/")) {
      const text = await upstream.text();
      headers.delete("content-length");
      headers.delete("etag");
      return new Response(rewrite(text, upstreamBase, publicBase, site), { status: upstream.status, headers });
    }
    return new Response(upstream.body, { status: upstream.status, headers });
  },
};

function rewrite(text, upstreamBase, publicBase, site) {
  let out = text.split(upstreamBase + "/").join(publicBase + "/").split(upstreamBase).join(publicBase);
  // Kök-göreli yollar ("/idil-tanitim/...") alt alan adında kökten başlar.
  if (site.base) out = out.split(`"${site.base}/`).join('"/').split(`'${site.base}/`).join("'/");
  return out;
}

function pickHeaders(h) {
  const out = new Headers();
  for (const k of ["accept", "accept-language", "if-none-match", "if-modified-since", "range", "user-agent"]) {
    const v = h.get(k);
    if (v) out.set(k, v);
  }
  return out;
}

function depremSayfasi(url) {
  if (url.pathname !== "/" && url.pathname !== "/index.html") {
    return Response.redirect(`https://${url.hostname}/${url.search}`, 302);
  }
  const params = new URLSearchParams(url.search);
  params.set("embed", "true");
  params.set("embed_options", "dark_theme");
  const src = DEPREM_APP + "?" + params.toString();
  const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Deprem Radarı · Solitech</title>
<meta name="description" content="Erzincan merkezli gerçek zamanlı deprem izleme: 8 veri kaynağı, fay hatları, ShakeMap, artçı tahmini ve akademik analizler.">
<link rel="icon" href="https://www.solitech.net/favicon.svg" type="image/svg+xml">
<style>
  html,body{margin:0;height:100%;background:#0e1117;color:#e6e6e6;font:15px system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
  iframe{position:fixed;inset:0;width:100%;height:100%;border:0}
  .bekle{position:fixed;inset:0;display:grid;place-items:center;text-align:center;padding:24px}
  .bekle small{opacity:.7}
</style>
</head>
<body>
<div class="bekle"><div>Deprem Radarı açılıyor…<br><small>Uygulama uykudaysa ilk açılış bir dakika kadar sürebilir.</small></div></div>
<iframe src="${src.replace(/"/g, "&quot;")}" title="Deprem Radarı" allow="fullscreen; clipboard-write; geolocation"></iframe>
</body>
</html>`;
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
