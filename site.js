/* =========================================================
   ShareThings — site.js
   1) Light / Dark theme toggle (lưu lựa chọn trong localStorage)
   2) Chat widget trả lời theo KỊCH BẢN CÓ SẴN, chạy 100% trong trình duyệt.
   Chọn bộ kịch bản qua <body data-product="replyflow|vidflow|hub">
   ========================================================= */
(function () {
  'use strict';

  var CONTACT = {
    phone: '0908674036',
    zalo: 'https://zalo.me/0908674036',
    telegram: 'https://t.me/nvtthanh11',
    telegramName: '@nvtthanh11',
    email: 'contact@sharethings.top'
  };

  /* ---------------- Theme ---------------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('st-theme', t); } catch (e) {}
    var btn = document.getElementById('themeToggle');
    if (btn) btn.setAttribute('aria-label', t === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối');
  }
  window.toggleTheme = function () {
    var cur = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  };

  /* ---------------- Chat knowledge base ---------------- */
  var CONTACT_LINE = 'Anh/chị cần hỗ trợ trực tiếp có thể gọi/Zalo ' + CONTACT.phone + ' hoặc nhắn Telegram ' + CONTACT.telegramName + ' ạ.';

  var KB = {
    replyflow: {
      title: 'Trợ lý ReplyFlow',
      welcome: 'Xin chào anh/chị 👋 Em là trợ lý tự động của ReplyFlow. Anh/chị muốn tìm hiểu điều gì ạ?',
      quick: [
        ['Bảng giá các gói', 'gia goi'],
        ['Phí khởi tạo 19.000đ', 'khoi tao'],
        ['Cách lấy Page ID', 'page id'],
        ['Có an toàn cho Fanpage?', 'an toan'],
        ['Gặp tư vấn viên', 'lien he']
      ],
      intents: [
        { k: ['goi dien', 'nguoi that', 'tu van vien', 'gap nhan vien'], a: CONTACT_LINE, action: 'contact' },
        { k: ['giao hang', 'ship'], a: 'Dạ ReplyFlow tư vấn phí và thời gian giao hàng theo đúng chính sách anh/chị cài đặt cho shop, đồng thời tự hỏi địa chỉ, số điện thoại khi khách muốn đặt ạ.' },
        { k: ['xin chao', 'hello', 'chao ', 'alo', 'hi '], a: 'Dạ em chào anh/chị ạ! ReplyFlow giúp Fanpage tự trả lời khách 24/7, tự ẩn số điện thoại trong bình luận và tự xác nhận chuyển khoản. Anh/chị đang bán ngành hàng gì để em tư vấn kỹ hơn ạ?' },
        { k: ['ruby', 'diamond', 'kim cuong', 'ban dut', 'tron doi', 'vinh vien', 'goi cao'], a: 'Dạ hiện tại cả 3 gói VIP, RUBY và DIAMOND (bản quyền trọn đời) đều đã mở đăng ký chính thức.\n• Gói VIP: phí khởi tạo ban đầu 19.000đ (đã kèm 30 ngày), sau đó duy trì 10.000đ/tháng (chốt đơn & ẩn SĐT).\n• Gói RUBY (299.000đ/tháng): tăng trưởng với AI học lịch sử chat cũ, cá nhân hóa 6 nhóm tâm lý Cialdini và xuất Excel chuyên sâu.\n• Gói DIAMOND (1.999.000đ bán đứt trọn đời 1 Fanpage): toàn quyền cài trên máy riêng Self-Hosted, không giới hạn khách hàng, hỗ trợ 1-1.\nAnh/chị chọn gói ngay tại mục Kích hoạt hoặc nhắn Zalo ' + CONTACT.phone + ' nhé.' },
        { k: ['gia han', '10k', '10.000', '10000', 'het han', 'duy tri'], a: 'Dạ sau 30 ngày khởi tạo ban đầu, phí duy trì gói VIP chỉ 10.000đ/tháng.\nAnh/chị chọn "Gia hạn thêm 30 ngày sử dụng — 10.000đ" ở mục Kích hoạt, nhập Page ID rồi quét QR. Thời gian sẽ được cộng dồn vào hạn đang còn, không bị mất ngày ạ.' },
        { k: ['khoi tao', '19k', '19.000', 'phi khoi tao', 'dung thu', 'trial'], a: 'Dạ gói VIP có phí khởi tạo ban đầu chỉ 19.000đ:\n• Đã bao gồm 30 ngày sử dụng trọn vẹn toàn bộ tính năng cao cấp của gói VIP\n• Mỗi Fanpage chỉ cần đóng phí khởi tạo 1 lần duy nhất khi kết nối ban đầu\n• Từ tháng thứ 2, phí duy trì chỉ 10.000đ/tháng, hoàn toàn không tự trừ tiền — anh/chị chủ động gia hạn khi có nhu cầu.' },
        { k: ['gia', 'bao nhieu', 'phi', 'chi phi', 'bang gia', 'goi', 'tien'], a: 'Dạ ReplyFlow hiện mở bán đầy đủ cả 3 gói:\n• VIP: phí khởi tạo 19.000đ (kèm 30 ngày), sau đó duy trì 10.000đ/tháng\n• RUBY: gói tăng trưởng (học lịch sử chat cũ & cá nhân hóa theo từng khách)\n• DIAMOND: gói toàn diện (bản quyền trọn đời 1 Fanpage)\nAnh/chị kéo xuống mục "Bảng giá" để xem chi tiết quyền lợi từng gói ạ.' },
        { k: ['page id', 'id trang', 'lay id', 'fanpage id', 'id page', 'id cua trang'], a: 'Cách lấy Page ID:\n1. Mở Fanpage trên Facebook\n2. Bấm "Giới thiệu" → "Tính minh bạch của Trang"\n3. Sao chép dãy số "ID Trang"\nSau đó dán vào ô Page ID ở mục Kích hoạt là hệ thống tự tạo mã QR đúng nội dung ạ.' },
        { k: ['chua kich hoat', 'chua thay', 'khong kich hoat', 'loi', 'khong duoc', 'chuyen roi'], a: 'Dạ anh/chị vui lòng kiểm tra lại nội dung chuyển khoản đã ghi đúng dãy số Page ID của Fanpage (ví dụ: 100234567890123) chưa ạ.\nNếu đã đúng mà sau 5 phút vẫn chưa kích hoạt, anh/chị gửi ảnh giao dịch qua Zalo ' + CONTACT.phone + ' hoặc Telegram ' + CONTACT.telegramName + ', bên em xử lý ngay ạ.' },
        { k: ['kich hoat', 'bao lau', 'chuyen khoan', 'thanh toan', 'qr', 'nap'], a: 'Dạ quy trình rất đơn giản:\n1. Nhập Page ID\n2. Chọn gói\n3. Quét mã QR bằng app ngân hàng (đã điền sẵn số tiền và nội dung)\nHệ thống tự kích hoạt trong vài giây sau khi nhận tiền ạ.' },
        { k: ['khoa page', 'an toan', 'bi khoa', 'vi pham', 'chinh sach facebook', 'checkpoint'], a: 'Dạ ReplyFlow kết nối qua kênh chính thức do Facebook cung cấp cho doanh nghiệp, không cần mật khẩu Facebook của anh/chị, và tuân thủ quy định nhắn tin của Facebook. Anh/chị có thể gỡ kết nối bất cứ lúc nào trong phần cài đặt Facebook ạ.' },
        { k: ['can gi', 'chuan bi', 'yeu cau', 'cai dat', 'setup', 'huong dan', 'bat dau'], a: 'Dạ ReplyFlow có hướng dẫn chi tiết cho cả 2 hình thức:\n• Gói Cloud (VIP/RUBY): Không cần cài đặt phần mềm, chỉ đăng nhập Dashboard nạp bảng giá + gắn VietQR/SePay là chạy.\n• Gói DIAMOND (tự cài máy riêng Windows/Mac): Có hướng dẫn từng bước cài PostgreSQL, file .env và kết nối Webhook Meta.\nAnh/chị bấm nút bên dưới để xem trang Hướng dẫn chi tiết, hoặc nhắn Zalo ' + CONTACT.phone + ' để bên em setup giúp 1-1 ạ.', action: 'go:/replyflow-huong-dan' },
        { k: ['ban dem', '24/7', 'nghi', 'luc nao', 'ngay le'], a: 'Dạ ReplyFlow hoạt động 24/7, kể cả ban đêm và ngày lễ. Khi nhân viên của shop vào trả lời thì hệ thống tự nhường lại để không bị trùng tin nhắn ạ.' },
        { k: ['so dien thoai', 'binh luan', 'cuop khach', 'an sdt', 'comment'], a: 'Dạ khi khách để lại số điện thoại dưới bài viết, ReplyFlow tự ẩn bình luận gần như ngay lập tức và nhắn tin riêng cho khách, giúp đối thủ không thể lấy được thông tin khách của shop ạ.' },
        { k: ['bill', 'xac nhan', 'anh chuyen khoan', 'doi soat', 'vietqr', 'sepay', 'qr'], a: 'Dạ khi chốt đơn chuyển khoản, ReplyFlow tự tạo mã VietQR động đúng số tiền kèm nội dung DHxxx gửi vào Messenger. Nếu shop gắn Webhook SePay (miễn phí gói đầu), hệ thống tự xác thực 100% khi tiền thật vào tài khoản. Nếu chưa gắn SePay, AI OCR đọc bill dự phòng và cảnh báo chủ shop kiểm tra tài khoản trước khi gửi hàng ạ.' },
        { k: ['nganh', 'my pham', 'thoi trang', 'spa', 'phu hop', 'ban gi', 'linh vuc'], a: 'Dạ ReplyFlow phù hợp hầu hết shop bán hàng qua Fanpage: thời trang, mỹ phẩm, phụ kiện, đồ gia dụng, spa, dịch vụ... Anh/chị cho em biết ngành hàng để em gợi ý cách thiết lập phù hợp nhé.' },
        { k: ['nhieu page', 'nhieu fanpage', '2 page', 'hai page', 'agency'], a: 'Dạ mỗi gói áp dụng cho 1 Fanpage. Nếu anh/chị cần dùng cho nhiều Fanpage hoặc làm agency, vui lòng liên hệ Telegram ' + CONTACT.telegramName + ' để được báo giá riêng ạ.' },
        { k: ['hoan tien', 'tra lai tien', 'refund'], a: 'Dạ chi tiết chính sách hoàn tiền anh/chị xem tại trang "Điều khoản dịch vụ" ở cuối trang. Nếu có vấn đề kỹ thuật, bên em luôn ưu tiên hỗ trợ khắc phục trước ạ.' },
        { k: ['du lieu', 'bao mat', 'xoa du lieu', 'rieng tu', 'privacy'], a: 'Dạ ReplyFlow không bán hay chia sẻ dữ liệu khách hàng của shop cho bên thứ ba. Anh/chị xem chi tiết tại "Chính sách bảo mật" và có thể yêu cầu xóa dữ liệu bất cứ lúc nào ở trang "Xóa dữ liệu" ạ.' },
        { k: ['video', 'vidflow'], a: 'Dạ nếu anh/chị cần tự động làm và đăng video, bên em có sản phẩm VidFlow tại app.sharethings.top hoặc trang /vidflow nhé.' },
        { k: ['cam cua be', 'em be', 'camera'], a: 'Dạ bên em có phần mềm Cam Của Bé (camera AI giám sát giấc ngủ & nhịp thở cho bé 100% cục bộ) tại /camcuabe/ ạ.', action: 'go:/camcuabe/' },
        { k: ['lien he', 'nguoi that', 'nhan vien', 'tu van vien', 'goi dien', 'zalo', 'telegram', 'hotline'], a: CONTACT_LINE, action: 'contact' }
      ]
    },

    vidflow: {
      title: 'Trợ lý VidFlow',
      welcome: 'Xin chào anh/chị 👋 Em là trợ lý tự động của VidFlow. Anh/chị cần tìm hiểu gì ạ?',
      quick: [
        ['VidFlow làm được gì?', 'lam duoc gi'],
        ['Nền tảng hỗ trợ', 'nen tang'],
        ['Chi phí', 'chi phi'],
        ['Đặt lịch demo', 'demo']
      ],
      intents: [
        { k: ['xin chao', 'hello', 'chao ', 'alo', 'hi '], a: 'Dạ em chào anh/chị! VidFlow giúp tự động làm và đăng video cho nhiều kênh cùng lúc. Anh/chị đang quản lý khoảng bao nhiêu kênh ạ?' },
        { k: ['lam duoc gi', 'la gi', 'tinh nang', 'chuc nang'], a: 'Dạ VidFlow tự tìm chủ đề đang được quan tâm, viết kịch bản, dựng video ngắn và dài, rồi xuất bản tối ưu cho các kênh của anh/chị tại app.sharethings.top hoặc bản Desktop ạ.' },
        { k: ['nen tang', 'facebook', 'youtube', 'tiktok', 'dang len'], a: 'Dạ VidFlow hỗ trợ xuất bản video chuẩn 9:16 và 16:9 cho Facebook Reels, YouTube Shorts/Video và TikTok ạ.' },
        { k: ['dai', 'thoi luong', 'phut', 'ngan'], a: 'Dạ VidFlow làm được cả video ngắn 9:16 lẫn video dài khoảng 10–15 phút chia chương ạ.' },
        { k: ['gia', 'chi phi', 'bao nhieu', 'phi'], a: 'Dạ bạn có thể dùng thử ngay tại app.sharethings.top hoặc tải bản Desktop miễn phí. Gói Pro linh hoạt từ 39.000đ/tháng hoặc nhắn Telegram ' + CONTACT.telegramName + ' để được tư vấn gói phù hợp ạ.' },
        { k: ['demo', 'xem thu', 'dung thu', 'lich'], a: 'Dạ anh/chị có thể trải nghiệm trực tiếp tại app.sharethings.top hoặc nhắn Telegram ' + CONTACT.telegramName + ' / Zalo ' + CONTACT.phone + ' để bên em hỗ trợ demo ạ.', action: 'contact' },
        { k: ['ban quyen', 'copyright', 'vi pham'], a: 'Dạ video thành phẩm thuộc quyền sở hữu của anh/chị, đồ họa dựng từ vector nguyên bản nên sạch bản quyền 100%. Chi tiết xem tại "Điều khoản VidFlow".' },
        { k: ['ban hang', 'fanpage', 'replyflow', 'tra loi tin nhan'], a: 'Dạ nếu anh/chị cần trợ lý tự trả lời tin nhắn Fanpage, bên em có ReplyFlow — phí khởi tạo chỉ 19.000đ (kèm 30 ngày sử dụng) tại /replyflow/ ạ.', action: 'go:/replyflow/' },
        { k: ['lien he', 'nguoi that', 'tu van', 'zalo', 'telegram', 'hotline'], a: CONTACT_LINE, action: 'contact' }
      ]
    },

    hub: {
      title: 'Trợ lý ShareThings',
      welcome: 'Xin chào anh/chị 👋 ShareThings hiện có Cam Của Bé (giám sát giấc ngủ & nhịp thở cho bé), VidFlow (tự động làm video) và ReplyFlow (trợ lý bán hàng Fanpage). Anh/chị quan tâm sản phẩm nào ạ?',
      quick: [
        ['Cam Của Bé', 'cam cua be'],
        ['VidFlow', 'vidflow'],
        ['ReplyFlow', 'replyflow'],
        ['Liên hệ', 'lien he']
      ],
      intents: [
        { k: ['cam cua be', 'em be', 'camera', 'giac ngu', 'nhip tho', 'babyguard'], a: 'Dạ Cam Của Bé giúp tận dụng camera Wi-Fi hoặc webcam sẵn có để đo nhịp thở không dây, cảnh báo lật sấp qua Telegram và xuất phiếu khám Nhi A4 (100% cục bộ). Tải về miễn phí 14 ngày full tính năng (sau đó xem camera thường miễn phí trọn đời); gói Pro 29.000đ/tháng hoặc 199.000đ/năm tích hợp sẵn AI qua VietQR SePay.', action: 'go:/camcuabe/' },
        { k: ['replyflow', 'fanpage', 'tin nhan', 'ban hang', 'chot don'], a: 'Dạ ReplyFlow giúp Fanpage tự trả lời khách 24/7, ẩn số điện thoại trong bình luận và xác nhận chuyển khoản. Phí khởi tạo gói VIP chỉ 19.000đ (kèm 30 ngày) — anh/chị xem tại trang ReplyFlow ạ.', action: 'go:/replyflow/' },
        { k: ['vidflow', 'video', 'youtube', 'tiktok'], a: 'Dạ VidFlow tự tạo kịch bản, dựng video 2D/Editorial và giọng đọc phòng thu cho Facebook, YouTube, TikTok tại app.sharethings.top. Anh/chị xem chi tiết tại trang VidFlow ạ.', action: 'go:/vidflow' },
        { k: ['gia', 'bao nhieu', 'chi phi'], a: 'Dạ bảng giá hệ sinh thái ShareThings:\n• Cam Của Bé: Tải miễn phí 14 ngày full (sau đó xem camera thường miễn phí trọn đời); Pro 29.000đ/tháng hoặc 199.000đ/năm (VietQR SePay).\n• ReplyFlow: Phí khởi tạo VIP 19.000đ (kèm 30 ngày), duy trì 10.000đ/tháng.\n• VidFlow: Dùng thử miễn phí trên Web Studio (app.sharethings.top) hoặc Desktop.\nAnh/chị quan tâm sản phẩm nào ạ?' },
        { k: ['lien he', 'zalo', 'telegram', 'hotline', 'tu van'], a: CONTACT_LINE, action: 'contact' }
      ]
    }
  };

  function normalize(s) {
    return (' ' + s + ' ').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/\s+/g, ' ');
  }

  function findAnswer(kb, text) {
    var n = normalize(text);
    for (var i = 0; i < kb.intents.length; i++) {
      var it = kb.intents[i];
      for (var j = 0; j < it.k.length; j++) {
        if (n.indexOf(it.k[j]) !== -1) return it;
      }
    }
    return { a: 'Dạ câu này em chưa trả lời chính xác được. ' + CONTACT_LINE, action: 'contact' };
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function buildChat(product) {
    var kb = KB[product] || KB.hub;

    var trigger = el('button', 'chatbot-trigger');
    trigger.type = 'button';
    trigger.setAttribute('aria-label', 'Mở hộp chat hỗ trợ');
    trigger.innerHTML = '<span class="online-dot"></span><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';

    var win = el('div', 'chat-window');
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', kb.title);
    win.innerHTML =
      '<div class="chat-header"><div class="chat-header-info"><div class="chat-avatar">💬</div><div><strong></strong><span>● Đang trực tuyến</span></div></div>' +
      '<button type="button" class="chat-close-btn" aria-label="Đóng">✕</button></div>' +
      '<div class="chat-body"></div>' +
      '<form class="chat-footer"><input class="chat-input" type="text" placeholder="Nhập câu hỏi..." aria-label="Nhập câu hỏi" maxlength="300"><button class="chat-send-btn" type="submit">Gửi</button></form>' +
      '<div class="chat-disclaimer">Trả lời tự động theo kịch bản. Cần gấp: Zalo ' + CONTACT.phone + '</div>';
    win.querySelector('.chat-header-info strong').textContent = kb.title;

    var body = win.querySelector('.chat-body');
    var form = win.querySelector('.chat-footer');
    var input = win.querySelector('.chat-input');

    function scroll() { body.scrollTop = body.scrollHeight; }
    function bot(text) { body.appendChild(el('div', 'chat-msg bot', text)); scroll(); }
    function user(text) { body.appendChild(el('div', 'chat-msg user', text)); scroll(); }

    function contactButtons() {
      var wrap = el('div', 'chat-quick-actions');
      [['📞 Zalo ' + CONTACT.phone, CONTACT.zalo], ['✈️ Telegram ' + CONTACT.telegramName, CONTACT.telegram]].forEach(function (b) {
        var a = el('a', 'chat-pill-btn', b[0]);
        a.href = b[1]; a.target = '_blank'; a.rel = 'noopener';
        wrap.appendChild(a);
      });
      body.appendChild(wrap); scroll();
    }

    function quickButtons() {
      var wrap = el('div', 'chat-quick-actions');
      kb.quick.forEach(function (q) {
        var b = el('button', 'chat-pill-btn', q[0]);
        b.type = 'button';
        b.addEventListener('click', function () { ask(q[0], q[1]); });
        wrap.appendChild(b);
      });
      body.appendChild(wrap); scroll();
    }

    function ask(display, query) {
      user(display);
      var textToSearch = query || display;
      var res = findAnswer(kb, textToSearch);

      if (res && res.action !== 'contact') {
        setTimeout(function () {
          bot(res.a);
          if (res.action && res.action.indexOf('go:') === 0) {
            var wrap = el('div', 'chat-quick-actions');
            var a = el('a', 'chat-pill-btn', 'Mở trang →');
            a.href = res.action.slice(3);
            wrap.appendChild(a); body.appendChild(wrap); scroll();
          }
        }, 250);
        return;
      }

      var typingEl = el('div', 'chat-msg bot', 'Đang suy nghĩ câu trả lời...');
      typingEl.style.opacity = '0.7';
      typingEl.style.fontStyle = 'italic';
      body.appendChild(typingEl);
      scroll();

      fetch('https://bot.sharethings.top/api/webchat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSearch })
      })
      .then(function(r){ return r.json(); })
      .then(function(data){
        if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
        if (data && data.reply) {
          bot(data.reply);
        } else {
          bot(res.a);
          contactButtons();
        }
      })
      .catch(function(){
        if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);
        bot(res.a);
        contactButtons();
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) return;
      input.value = '';
      ask(v);
    });

    var started = false;
    function toggle() {
      win.classList.toggle('open');
      if (win.classList.contains('open')) {
        if (!started) { started = true; bot(kb.welcome); quickButtons(); }
        input.focus();
      }
    }
    trigger.addEventListener('click', toggle);
    win.querySelector('.chat-close-btn').addEventListener('click', toggle);

    document.body.appendChild(win);
    document.body.appendChild(trigger);
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');
    var btn = document.getElementById('themeToggle');
    if (btn) btn.addEventListener('click', window.toggleTheme);
    var langBtn = document.getElementById('langToggle') || document.querySelector('.lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        var href = langBtn.getAttribute('href') || '';
        var targetLang = href.indexOf('-en') !== -1 ? 'en' : 'vi';
        try { localStorage.setItem('st-lang', targetLang); } catch (e) {}
      });
    }
    var product = document.body.getAttribute('data-product');
    if (product) buildChat(product);
  });
})();
