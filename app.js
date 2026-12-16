(function () {
  var root = document.documentElement;
  var EN = window.I18N_EN || {};
  var TR = {}; // ilk yüklemede HTML'deki Türkçe metinler saklanır

  document.querySelectorAll('[data-i18n]').forEach(function (el) { TR[el.dataset.i18n] = el.textContent; });
  document.querySelectorAll('[data-i18n-html]').forEach(function (el) { TR[el.dataset.i18nHtml] = el.innerHTML; });
  var altTR = {};
  document.querySelectorAll('img[alt]').forEach(function (img, i) { altTR[i] = img.alt; });

  function setLang(l) {
    var dict = l === 'en' ? EN : TR;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = dict[el.dataset.i18n]; if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var v = dict[el.dataset.i18nHtml]; if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll('img[alt]').forEach(function (img, i) {
      img.alt = l === 'en' ? altTR[i].replace('ekran görüntüsü', 'screenshot') : altTR[i];
    });
    root.lang = l;
    document.getElementById('langBtn').textContent = l === 'en' ? 'TR' : 'EN';
    try { localStorage.setItem('st-lang', l); } catch (e) {}
  }

  function currentDark() {
    var t = root.dataset.theme;
    if (t === 'dark') return true;
    if (t === 'light') return false;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
  }

  document.getElementById('langBtn').addEventListener('click', function () {
    // önizleme: ?logo=dosya.svg&theme=dark
  var q=new URLSearchParams(location.search);
  var lg=q.get('logo'); if(lg&&/^[a-z0-9-]+\.svg$/.test(lg)){document.querySelectorAll('img[src^="img/logo/"]').forEach(function(i){i.src='img/logo/'+lg;});}
  var th=q.get('theme'); if(th==='dark'||th==='light') root.dataset.theme=th;

  setLang(root.lang === 'en' ? 'tr' : 'en');
  });
  document.getElementById('themeBtn').addEventListener('click', function () {
    var t = currentDark() ? 'light' : 'dark';
    root.dataset.theme = t;
    try { localStorage.setItem('st-theme', t); } catch (e) {}
  });

  setLang(root.lang === 'en' ? 'en' : 'tr');
  var y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
})();
