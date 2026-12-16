/* ShareThings VN Live AI Support Widget -> connects to https://bot.sharethings.top (ws_demo) */
(function () {
  if (document.getElementById('st-rf-widget')) return;
  const API_URL = 'https://bot.sharethings.top/api/widget/ws_demo/message';
  let vid = localStorage.getItem('st_rf_vid');
  if (!vid) {
    vid = 'st_' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('st_rf_vid', vid);
  }

  function linkify(text) {
    const esc = String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return esc.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener" style="color:#5cc8ff;text-decoration:underline;word-break:break-all;">$1</a>');
  }

  const root = document.createElement('div');
  root.id = 'st-rf-widget';
  root.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:99999;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Mở trợ lý AI ShareThings');
  btn.innerHTML = '💬 Hỏi Trợ lý AI';
  btn.style.cssText = 'background:#0b1120;color:#5cc8ff;border:1.5px solid #5cc8ff;border-radius:99px;padding:12px 18px;font-weight:700;font-size:14px;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,0.4);';

  const box = document.createElement('div');
  box.style.cssText = 'display:none;width:350px;max-width:calc(100vw - 28px);height:470px;background:#0b1120;color:#f1f5f9;border:1px solid #2c3b58;border-radius:16px;box-shadow:0 18px 44px rgba(0,0,0,0.5);overflow:hidden;flex-direction:column;margin-bottom:10px;';
  box.innerHTML = `
    <div style="background:#131d33;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #2c3b58;">
      <div>
        <strong style="font-size:14px;color:#f1f5f9;">Trợ lý AI ShareThings 24/7</strong>
        <div style="font-size:11.5px;color:#5cc8ff;">ReplyFlow · Cam Của Bé · VidFlow · PostFlow</div>
      </div>
      <button type="button" id="st-rf-close" style="background:none;border:none;color:#c0cad8;font-size:18px;cursor:pointer;">✕</button>
    </div>
    <div id="st-rf-msgs" style="flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;font-size:13px;line-height:1.5;">
      <div style="background:#131d33;border:1px solid #2c3b58;padding:9px 12px;border-radius:12px;max-width:88%;">Dạ em chào anh/chị ạ! ❤️ Em có thể tư vấn bảng giá, cách cài đặt &amp; gửi hướng dẫn có ảnh chụp màn hình cho ReplyFlow v2, Cam Của Bé, VidFlow và PostFlow ngay tại đây nhé!</div>
    </div>
    <div id="st-rf-chips" style="display:flex;flex-wrap:wrap;gap:6px;padding:6px 12px;background:#0f1729;border-top:1px solid #2c3b58;">
      <button type="button" data-q="Bảng giá ReplyFlow bao nhiêu tiền?" style="background:#1a2640;color:#c0cad8;border:1px solid #2c3b58;border-radius:99px;padding:4px 10px;font-size:11.5px;cursor:pointer;">Bảng giá ReplyFlow?</button>
      <button type="button" data-q="Hướng dẫn cài đặt Cam Của Bé?" style="background:#1a2640;color:#c0cad8;border:1px solid #2c3b58;border-radius:99px;padding:4px 10px;font-size:11.5px;cursor:pointer;">Cài Cam Của Bé?</button>
      <button type="button" data-q="Hướng dẫn sử dụng có ảnh chụp màn hình" style="background:#1a2640;color:#c0cad8;border:1px solid #2c3b58;border-radius:99px;padding:4px 10px;font-size:11.5px;cursor:pointer;">Hướng dẫn có ảnh?</button>
    </div>
    <form id="st-rf-form" style="display:flex;gap:6px;padding:10px;border-top:1px solid #2c3b58;background:#131d33;">
      <input id="st-rf-in" type="text" placeholder="Hỏi giá, cách cài đặt, hướng dẫn..." style="flex:1;padding:8px 11px;border:1px solid #2c3b58;border-radius:8px;background:#0b1120;color:#f1f5f9;font-size:13px;">
      <button type="submit" style="background:#f1f5f9;color:#0b1120;border:none;border-radius:8px;padding:8px 13px;font-weight:700;cursor:pointer;">Gửi</button>
    </form>
  `;

  root.appendChild(box);
  root.appendChild(btn);
  document.body.appendChild(root);

  btn.addEventListener('click', () => { box.style.display = box.style.display === 'none' ? 'flex' : 'none'; });
  box.querySelector('#st-rf-close').addEventListener('click', () => { box.style.display = 'none'; });

  const msgs = box.querySelector('#st-rf-msgs');
  const inp = box.querySelector('#st-rf-in');

  function addMsg(text, isUser) {
    const d = document.createElement('div');
    if (isUser) {
      d.textContent = text;
      d.style.cssText = 'align-self:flex-end;background:#5cc8ff;color:#0b1120;font-weight:600;padding:8px 12px;border-radius:12px;max-width:86%;white-space:pre-wrap;';
    } else {
      d.innerHTML = linkify(text);
      d.style.cssText = 'align-self:flex-start;background:#131d33;border:1px solid #2c3b58;color:#f1f5f9;padding:9px 12px;border-radius:12px;max-width:90%;white-space:pre-wrap;';
    }
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }

  async function sendQuestion(text) {
    const q = (text || '').trim();
    if (!q) return;
    addMsg(q, true);
    const typing = document.createElement('div');
    typing.textContent = 'Đang soạn câu trả lời...';
    typing.style.cssText = 'align-self:flex-start;font-size:12px;color:#93a3ba;font-style:italic;';
    msgs.appendChild(typing);
    msgs.scrollTop = msgs.scrollHeight;
    try {
      const r = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor_id: vid, visitor_name: 'Khách ShareThings', text: q }),
      });
      const data = await r.json();
      typing.remove();
      if (data.bubbles && data.bubbles.length) {
        data.bubbles.forEach((b) => addMsg(b, false));
      } else {
        addMsg(data.error || 'Dạ em đã ghi nhận câu hỏi, anh/chị xem thêm tại https://sharethings.top/huong-dan.html nhé ạ!', false);
      }
    } catch {
      typing.remove();
      addMsg('Kết nối tạm gián đoạn. Anh/chị có thể xem hướng dẫn trực tiếp tại https://sharethings.top/huong-dan.html hoặc nhắn Zalo 0908674036 ạ!', false);
    }
  }

  box.querySelector('#st-rf-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = inp.value;
    inp.value = '';
    sendQuestion(val);
  });
  box.querySelectorAll('[data-q]').forEach((c) => {
    c.addEventListener('click', () => sendQuestion(c.getAttribute('data-q')));
  });
})();
