/* ShareThings Visual Review Mode (?review=1) — 0% visible to normal visitors */
(function () {
  const qs = new URLSearchParams(window.location.search);
  if (qs.get('review') === '1') sessionStorage.setItem('st_review_mode', '1');
  if (qs.get('review') === '0') sessionStorage.removeItem('st_review_mode');
  if (sessionStorage.getItem('st_review_mode') !== '1') return;

  const STORAGE_KEY = 'st_visual_review_comments_v1';
  let pickMode = true;
  let comments = [];
  try { comments = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch (e) { comments = []; }

  function saveComments() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
    renderPins();
    renderPanel();
  }

  function getSelector(el) {
    if (!el || el === document.body) return 'body';
    if (el.id) return '#' + el.id;
    const parts = [];
    let cur = el;
    for (let depth = 0; cur && cur !== document.body && depth < 4; depth++) {
      let s = cur.tagName.toLowerCase();
      if (cur.id) { parts.unshift('#' + cur.id); break; }
      const cls = (typeof cur.className === 'string' ? cur.className : '')
        .split(/\s+/).filter(c => c && !c.startsWith('st-rv-')).slice(0, 2);
      if (cls.length) s += '.' + cls.join('.');
      const sibs = cur.parentElement ? Array.from(cur.parentElement.children).filter(c => c.tagName === cur.tagName) : [];
      if (sibs.length > 1) s += `:nth-of-type(${sibs.indexOf(cur) + 1})`;
      parts.unshift(s);
      cur = cur.parentElement;
    }
    return parts.join(' > ');
  }

  function shortText(el) {
    const raw = (el.innerText || el.alt || el.getAttribute('placeholder') || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ');
    return raw.length > 140 ? raw.slice(0, 140) + '...' : raw;
  }

  const style = document.createElement('style');
  style.textContent = `
    .st-rv-hover { outline: 2.5px dashed #EA580C !important; outline-offset: 2px !important; cursor: crosshair !important; }
    #st-rv-bar { position:fixed; bottom:18px; right:18px; z-index:2147483645; background:#0F172A; color:#F8FAFC; border-radius:12px; padding:10px 12px; display:flex; align-items:center; gap:8px; box-shadow:0 12px 32px rgba(15,23,42,.35); font:600 13px/1.3 -apple-system,BlinkMacSystemFont,Inter,sans-serif; flex-wrap:wrap; max-width:94vw; }
    #st-rv-bar button { border:1px solid #334155; background:#1E293B; color:#F8FAFC; padding:6px 11px; border-radius:8px; cursor:pointer; font:600 12px/1.2 inherit; }
    #st-rv-bar button:hover { background:#334155; }
    #st-rv-bar button.st-rv-primary { background:#EA580C; border-color:#EA580C; color:#fff; }
    #st-rv-bar button.st-rv-active { background:#2563EB; border-color:#2563EB; color:#fff; }
    #st-rv-popover { position:fixed; z-index:2147483647; width:340px; max-width:92vw; background:#fff; color:#0F172A; border:1px solid #CBD5E1; border-radius:12px; padding:14px; box-shadow:0 18px 42px rgba(15,23,42,.22); font:500 13px/1.4 -apple-system,BlinkMacSystemFont,Inter,sans-serif; display:none; }
    #st-rv-popover textarea { width:100%; box-sizing:border-box; min-height:76px; padding:8px 10px; border:1px solid #CBD5E1; border-radius:8px; font:500 13px/1.4 inherit; margin:8px 0; resize:vertical; color:#0F172A; background:#fff; }
    #st-rv-drawer { position:fixed; bottom:74px; right:18px; z-index:2147483646; width:380px; max-width:92vw; max-height:60vh; overflow-y:auto; background:#fff; color:#0F172A; border:1px solid #CBD5E1; border-radius:12px; padding:14px; box-shadow:0 18px 42px rgba(15,23,42,.22); font:500 12.5px/1.45 -apple-system,BlinkMacSystemFont,Inter,sans-serif; display:none; }
    .st-rv-pin { position:absolute; z-index:2147483640; width:24px; height:24px; border-radius:999px; background:#EA580C; color:#fff; font:800 11px/24px -apple-system,sans-serif; text-align:center; box-shadow:0 3px 10px rgba(234,88,12,.45); cursor:pointer; border:2px solid #fff; pointer-events:auto; }
    .st-rv-item { border:1px solid #E2E8F0; border-radius:9px; padding:9px 10px; margin-bottom:8px; background:#F8FAFC; }
  `;
  document.head.appendChild(style);

  const bar = document.createElement('div');
  bar.id = 'st-rv-bar';
  bar.innerHTML = `
    <span style="color:#FB923C;font-weight:800;">● Review Mode</span>
    <button id="st-rv-toggle-pick" class="st-rv-active">Đang chọn chỗ góp ý</button>
    <button id="st-rv-list-btn">Danh sách (<span id="st-rv-count">0</span>)</button>
    <button id="st-rv-copy-btn" class="st-rv-primary">📋 Copy toàn bộ góp ý gửi AI</button>
    <button id="st-rv-exit-btn" title="Tắt chế độ góp ý">✕</button>
  `;
  document.body.appendChild(bar);

  const pop = document.createElement('div');
  pop.id = 'st-rv-popover';
  pop.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <strong style="font-size:13px;">Góp ý tại vị trí này</strong>
      <button id="st-rv-pop-close" style="border:none;background:none;font-size:16px;cursor:pointer;color:#64748B;">✕</button>
    </div>
    <div id="st-rv-pop-orig" style="margin-top:6px;padding:6px 8px;background:#F1F5F9;border-radius:6px;font-size:11.5px;color:#334155;max-height:54px;overflow:hidden;"></div>
    <textarea id="st-rv-pop-note" placeholder="Nhập nội dung muốn sửa (VD: Đổi tiêu đề này ngắn gọn hơn, sửa giá thành...)"></textarea>
    <div style="display:flex;justify-content:flex-end;gap:8px;">
      <button id="st-rv-pop-cancel" style="padding:6px 12px;border-radius:7px;border:1px solid #CBD5E1;background:#fff;cursor:pointer;font-weight:600;">Hủy</button>
      <button id="st-rv-pop-save" style="padding:6px 14px;border-radius:7px;border:none;background:#0F172A;color:#fff;cursor:pointer;font-weight:700;">Lưu góp ý</button>
    </div>
  `;
  document.body.appendChild(pop);

  const drawer = document.createElement('div');
  drawer.id = 'st-rv-drawer';
  document.body.appendChild(drawer);

  const pinsLayer = document.createElement('div');
  pinsLayer.id = 'st-rv-pins';
  document.body.appendChild(pinsLayer);

  let hovered = null;
  let selectedEl = null;

  function isOwnUI(el) {
    return !el || el.closest('#st-rv-bar, #st-rv-popover, #st-rv-drawer, #st-rv-pins');
  }

  document.addEventListener('mouseover', (e) => {
    if (!pickMode || isOwnUI(e.target)) return;
    if (hovered) hovered.classList.remove('st-rv-hover');
    hovered = e.target;
    hovered.classList.add('st-rv-hover');
  }, true);

  document.addEventListener('mouseout', (e) => {
    if (hovered) { hovered.classList.remove('st-rv-hover'); hovered = null; }
  }, true);

  document.addEventListener('click', (e) => {
    if (!pickMode || isOwnUI(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    selectedEl = e.target;
    const orig = shortText(selectedEl) || selectedEl.tagName.toLowerCase();
    document.getElementById('st-rv-pop-orig').textContent = 'Đoạn gốc: "' + orig + '"';
    const noteEl = document.getElementById('st-rv-pop-note');
    noteEl.value = '';
    const left = Math.min(window.innerWidth - 360, Math.max(12, e.clientX + 10));
    const top = Math.min(window.innerHeight - 230, Math.max(12, e.clientY + 10));
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    pop.style.display = 'block';
    setTimeout(() => noteEl.focus(), 30);
  }, true);

  function closePop() { pop.style.display = 'none'; selectedEl = null; }
  document.getElementById('st-rv-pop-close').onclick = closePop;
  document.getElementById('st-rv-pop-cancel').onclick = closePop;

  function saveCurrentPop() {
    const note = document.getElementById('st-rv-pop-note').value.trim();
    if (!note || !selectedEl) return;
    comments.push({
      id: Date.now(),
      page: window.location.pathname || '/',
      url: window.location.origin + window.location.pathname,
      selector: getSelector(selectedEl),
      original: shortText(selectedEl),
      note
    });
    closePop();
    saveComments();
  }
  document.getElementById('st-rv-pop-save').onclick = saveCurrentPop;
  document.getElementById('st-rv-pop-note').addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') saveCurrentPop();
  });

  document.getElementById('st-rv-toggle-pick').onclick = function () {
    pickMode = !pickMode;
    if (hovered) { hovered.classList.remove('st-rv-hover'); hovered = null; }
    this.textContent = pickMode ? 'Đang chọn chỗ góp ý' : 'Đang lướt web (bấm để góp ý)';
    this.classList.toggle('st-rv-active', pickMode);
  };

  document.getElementById('st-rv-list-btn').onclick = () => {
    drawer.style.display = drawer.style.display === 'block' ? 'none' : 'block';
    renderPanel();
  };

  document.getElementById('st-rv-exit-btn').onclick = () => {
    sessionStorage.removeItem('st_review_mode');
    window.location.href = window.location.origin + window.location.pathname;
  };

  document.getElementById('st-rv-copy-btn').onclick = async function () {
    if (!comments.length) { alert('Bạn chưa góp ý điểm nào! Bấm vào bất kỳ chữ/khung nào trên trang để thêm góp ý.'); return; }
    const lines = ['Sửa nội dung/giao diện theo danh sách góp ý trực tiếp sau:'];
    comments.forEach((c, idx) => {
      lines.push(`\n${idx + 1}. [Trang: ${c.page}] (${c.selector})`);
      if (c.original) lines.push(`   - Nội dung gốc: "${c.original}"`);
      lines.push(`   - Yêu cầu sửa: ${c.note}`);
    });
    const out = lines.join('\n');
    try {
      await navigator.clipboard.writeText(out);
      const old = this.textContent;
      this.textContent = '✅ Đã copy! Dán vào chat gửi AI ngay';
      setTimeout(() => { this.textContent = old; }, 2500);
    } catch (e) {
      prompt('Copy đoạn góp ý này gửi AI:', out);
    }
  };

  function renderPins() {
    pinsLayer.innerHTML = '';
    const curPath = window.location.pathname || '/';
    comments.forEach((c, idx) => {
      if (c.page !== curPath) return;
      try {
        const el = document.querySelector(c.selector);
        if (!el) return;
        const r = el.getBoundingClientRect();
        const pin = document.createElement('div');
        pin.className = 'st-rv-pin';
        pin.textContent = String(idx + 1);
        pin.title = c.note;
        pin.style.left = Math.max(4, r.left + window.scrollX - 8) + 'px';
        pin.style.top = Math.max(4, r.top + window.scrollY - 8) + 'px';
        pin.onclick = () => { drawer.style.display = 'block'; renderPanel(); };
        pinsLayer.appendChild(pin);
      } catch (e) {}
    });
  }

  function renderPanel() {
    document.getElementById('st-rv-count').textContent = String(comments.length);
    if (!comments.length) {
      drawer.innerHTML = '<div style="color:#64748B;text-align:center;padding:14px;">Chưa có góp ý nào. Bấm trực tiếp lên bất kỳ chữ hoặc khung nào trên trang để thêm góp ý!</div>';
      return;
    }
    drawer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <strong>Tất cả góp ý (${comments.length})</strong>
        <button id="st-rv-clear-all" style="border:none;background:none;color:#B91C1C;font-weight:700;cursor:pointer;font-size:12px;">Xóa hết</button>
      </div>
      ${comments.map((c, i) => `
        <div class="st-rv-item">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <strong style="color:#EA580C;">#${i + 1} · ${c.page}</strong>
            <button data-del="${c.id}" style="border:none;background:none;color:#94A3B8;cursor:pointer;font-size:12px;">Xóa</button>
          </div>
          ${c.original ? `<div style="font-size:11px;color:#64748B;margin-bottom:4px;">Gốc: "${c.original.replace(/</g,'&lt;')}"</div>` : ''}
          <div style="font-weight:600;color:#0F172A;">→ ${c.note.replace(/</g,'&lt;')}</div>
        </div>
      `).join('')}
    `;
    const clr = document.getElementById('st-rv-clear-all');
    if (clr) clr.onclick = () => { if (confirm('Xóa toàn bộ danh sách góp ý?')) { comments = []; saveComments(); } };
    drawer.querySelectorAll('[data-del]').forEach(btn => {
      btn.onclick = () => {
        const id = Number(btn.getAttribute('data-del'));
        comments = comments.filter(x => x.id !== id);
        saveComments();
      };
    });
  }

  window.addEventListener('resize', renderPins);
  renderPins();
  renderPanel();
})();
