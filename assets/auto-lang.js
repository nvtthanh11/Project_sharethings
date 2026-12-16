/* ShareThings Universal Auto-Language & Native Translation Engine (auto-lang.js)
 * - Auto-detects visitor browser language (navigator.language)
 * - Routes VI -> Vietnamese pages, EN/Global -> clean English pages
 * - Auto-translates into visitor's native language (Thai, Japanese, Korean, German, Spanish, etc.)
 * - Remembers manual language choice in localStorage ('st_user_lang')
 */
(function () {
  var QS = new URLSearchParams(window.location.search);
  if (QS.get('review') === '1' || sessionStorage.getItem('st_review_mode') === '1') return;

  var STORAGE_KEY = 'st_user_lang';
  var SUPPORTED = [
    { code: 'vi', label: '🇻🇳 Tiếng Việt' },
    { code: 'en', label: '🇺🇸 English' },
    { code: 'th', label: '🇹🇭 ไทย (Thai)' },
    { code: 'ja', label: '🇯🇵 日本語' },
    { code: 'ko', label: '🇰🇷 한국어' },
    { code: 'de', label: '🇩🇪 Deutsch' },
    { code: 'es', label: '🇪🇸 Español' },
    { code: 'fr', label: '🇫🇷 Français' },
    { code: 'zh-CN', label: '🇨🇳 中文' },
    { code: 'id', label: '🇮🇩 Indonesia' }
  ];

  var PAIRS = [
    { vi: '/', en: '/index-en.html' },
    { vi: '/index.html', en: '/index-en.html' },
    { vi: '/vong-khep-kin.html', en: '/closed-loop.html' },
    { vi: '/replyflow.html', en: '/replyflow-en.html' }
  ];

  var path = window.location.pathname || '/';
  var pageLang = (document.documentElement.getAttribute('lang') || 'vi').toLowerCase().slice(0, 2);

  function getBrowserLang() {
    var raw = (navigator.languages && navigator.languages[0]) || navigator.language || 'vi';
    raw = String(raw).toLowerCase();
    if (raw.startsWith('zh')) return 'zh-CN';
    return raw.split('-')[0];
  }

  function findPair(p) {
    for (var i = 0; i < PAIRS.length; i++) {
      if (PAIRS[i].vi === p || PAIRS[i].en === p) return PAIRS[i];
    }
    return null;
  }

  function setGoogTransCookie(fromLang, toLang) {
    var val = '/' + fromLang + '/' + toLang;
    var domain = window.location.hostname;
    document.cookie = 'googtrans=' + val + ';path=/;SameSite=Lax';
    if (domain && domain.indexOf('.') > -1 && !/^\d+\.\d+/.test(domain)) {
      document.cookie = 'googtrans=' + val + ';path=/;domain=.' + domain + ';SameSite=Lax';
    }
  }

  function clearGoogTransCookie() {
    var domain = window.location.hostname;
    document.cookie = 'googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
    if (domain && domain.indexOf('.') > -1 && !/^\d+\.\d+/.test(domain)) {
      document.cookie = 'googtrans=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.' + domain;
    }
  }

  // Allow URL override ?lang=th / ?lang=en / ?lang=vi
  var urlLang = QS.get('lang');
  if (urlLang) {
    try { localStorage.setItem(STORAGE_KEY, urlLang); } catch (e) {}
  }

  var savedLang = '';
  try { savedLang = localStorage.getItem(STORAGE_KEY) || ''; } catch (e) {}
  var targetLang = savedLang || getBrowserLang();
  var pair = findPair(path);

  // 1. Smart native route redirect before translation
  if (!savedLang || urlLang) {
    if (targetLang === 'vi' && pair && path === pair.en) {
      clearGoogTransCookie();
      window.location.replace(pair.vi);
      return;
    }
    if (targetLang !== 'vi' && pair && path === pair.vi) {
      // Redirect non-Vietnamese visitors to clean EN source first (higher translation quality for Thai/JA/KO/DE/ES)
      if (targetLang !== 'en') {
        setGoogTransCookie('en', targetLang);
      } else {
        clearGoogTransCookie();
      }
      window.location.replace(pair.en);
      return;
    }
  }

  // 2. Inject clean CSS to hide Google Translate top banner & style compact switcher
  var style = document.createElement('style');
  style.textContent = [
    '.goog-te-banner-frame.skiptranslate, .VIpgJd-ZVi9od-ORHb-OEVmcd, #goog-gt-tt { display: none !important; }',
    'body { top: 0 !important; }',
    '#google_translate_element { position: fixed; left: -9999px; top: -9999px; opacity: 0; pointer-events: none; }',
    '#st-lang-fab { position: fixed; bottom: 18px; left: 18px; z-index: 9990; display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 999px; background: var(--surface, #ffffff); color: var(--ink, #0f172a); border: 1px solid var(--border-strong, #cbd5e1); box-shadow: 0 8px 24px rgba(15,23,42,0.14); font: 600 12.5px/1.2 -apple-system,BlinkMacSystemFont,sans-serif; opacity: 0.94; }',
    '@media (max-width: 640px) { #st-lang-fab { bottom: 12px; left: 12px; padding: 4px 8px; font-size: 11.5px; opacity: 0.88; } }',
    '#st-lang-select { border: none; background: transparent; color: inherit; font: inherit; cursor: pointer; outline: none; padding-right: 4px; }'
  ].join('\n');
  document.head.appendChild(style);

  // Protect brand names from weird auto-translation
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.brand span, .brand-name').forEach(function (el) {
      el.classList.add('notranslate');
    });
  });

  // 3. Load Google Translate silently ONLY when targetLang differs from current pageLang
  function loadGoogleTranslate(fromLang, toLang) {
    setGoogTransCookie(fromLang, toLang);
    if (document.getElementById('google_translate_element')) return;
    var holder = document.createElement('div');
    holder.id = 'google_translate_element';
    document.body.appendChild(holder);

    window.googleTranslateElementInit = function () {
      try {
        new window.google.translate.TranslateElement({
          pageLanguage: fromLang,
          autoDisplay: false
        }, 'google_translate_element');
      } catch (e) {}
    };
    var sc = document.createElement('script');
    sc.src = 'https://translate.googleapis.com/translate_a/element.js?cb=googleTranslateElementInit';
    sc.async = true;
    document.body.appendChild(sc);
  }

  function applyLanguageSelection(newLang) {
    try { localStorage.setItem(STORAGE_KEY, newLang); } catch (e) {}
    if (newLang === 'vi') {
      clearGoogTransCookie();
      if (pair && path !== pair.vi) {
        window.location.href = pair.vi;
      } else {
        window.location.reload();
      }
      return;
    }
    if (newLang === 'en') {
      clearGoogTransCookie();
      if (pair && path !== pair.en) {
        window.location.href = pair.en;
      } else if (pageLang === 'vi') {
        setGoogTransCookie('vi', 'en');
        window.location.reload();
      } else {
        window.location.reload();
      }
      return;
    }
    // Any other native language (Thai, Japanese, Korean, German, Spanish, etc.)
    if (pair && path !== pair.en) {
      setGoogTransCookie('en', newLang);
      window.location.href = pair.en;
    } else {
      setGoogTransCookie(pageLang, newLang);
      window.location.reload();
    }
  }

  function mountSwitcher() {
    if (document.getElementById('st-lang-fab')) return;
    var wrap = document.createElement('div');
    wrap.id = 'st-lang-fab';
    wrap.className = 'notranslate';
    wrap.setAttribute('aria-label', 'Language selector');

    var icon = document.createElement('span');
    icon.textContent = '🌐';
    wrap.appendChild(icon);

    var sel = document.createElement('select');
    sel.id = 'st-lang-select';
    sel.setAttribute('aria-label', 'Select language');
    var matched = false;
    SUPPORTED.forEach(function (item) {
      var opt = document.createElement('option');
      opt.value = item.code;
      opt.textContent = item.label;
      if (item.code.toLowerCase() === targetLang.toLowerCase()) {
        opt.selected = true;
        matched = true;
      }
      sel.appendChild(opt);
    });
    if (!matched) {
      var customOpt = document.createElement('option');
      customOpt.value = targetLang;
      customOpt.textContent = targetLang.toUpperCase();
      customOpt.selected = true;
      sel.appendChild(customOpt);
    }
    sel.addEventListener('change', function () {
      applyLanguageSelection(sel.value);
    });
    wrap.appendChild(sel);
    document.body.appendChild(wrap);

    // Trigger translation if targetLang != pageLang
    if (targetLang && targetLang.toLowerCase().slice(0, 2) !== pageLang) {
      loadGoogleTranslate(pageLang, targetLang);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountSwitcher);
  } else {
    mountSwitcher();
  }
})();
