/* CANVIO P322 · Thư và email xin việc: tạo nhanh thư xin việc, email gửi hồ sơ, thư cảm ơn sau phỏng vấn, thư từ chối offer.
 * Soạn từ mẫu có sẵn bằng tiếng Việt, ngay trên máy, miễn phí, không cần AI hay mạng. */
(function (w, d) {
  'use strict';
  if (w.CVJobLettersP322) return;
  function $(id) { return d.getElementById('cv322-' + id); }
  function say(t) { var e = $('st'); if (e) e.textContent = t; }
  function v(id) { return ($(id).value || '').trim(); }
  function list(s) { return String(s || '').split(/[,;\n]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function join(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' và ' + a[a.length - 1]; }
  function today() { var n = new Date(); return n.getDate() + '/' + (n.getMonth() + 1) + '/' + n.getFullYear(); }
  var TONE = {
    formal: { hello: 'Kính gửi', bye: 'Trân trọng', me: 'tôi' },
    friendly: { hello: 'Chào', bye: 'Thân mến', me: 'mình' },
    short: { hello: 'Kính gửi', bye: 'Trân trọng', me: 'tôi' }
  };
  function build(kind, f) {
    var T = TONE[f.tone] || TONE.formal, who = f.who || 'Anh/Chị phụ trách tuyển dụng', pos = f.pos || '[vị trí ứng tuyển]', co = f.co || '[tên công ty]', me = f.name || '[Họ và tên]', yrs = +f.years || 0;
    var strengths = list(f.skills), sk = strengths.length ? join(strengths) : '[điểm mạnh của bạn]', short = f.tone === 'short', subject = '', body = '';
    var exp = yrs > 0 ? 'có ' + yrs + ' năm kinh nghiệm' : 'đang tìm cơ hội phát triển';
    if (kind === 'cover') {
      subject = 'Ứng tuyển vị trí ' + pos + ' – ' + me;
      body = T.hello + ' ' + who + ',\n\n'
        + (short ? 'Tôi muốn ứng tuyển vị trí ' + pos + ' tại ' + co + '. Tôi ' + exp + ' và mạnh về ' + sk + '.\n\nTôi đính kèm CV và rất mong có cơ hội trao đổi thêm.'
          : 'Qua thông tin tuyển dụng, ' + T.me + ' rất quan tâm đến vị trí ' + pos + ' tại ' + co + '. ' + T.me.charAt(0).toUpperCase() + T.me.slice(1) + ' ' + exp + ', và thế mạnh của ' + T.me + ' nằm ở ' + sk + '.\n\n'
          + 'Điều thu hút ' + T.me + ' ở ' + co + (f.why ? ': ' + f.why : ' là môi trường làm việc chuyên nghiệp và cơ hội đóng góp thực chất') + '. ' + T.me.charAt(0).toUpperCase() + T.me.slice(1) + ' tin rằng kinh nghiệm và tinh thần học hỏi của mình sẽ giúp ích cho đội ngũ.\n\n'
          + 'CV của ' + T.me + ' được đính kèm thư này. ' + T.me.charAt(0).toUpperCase() + T.me.slice(1) + ' rất mong có cơ hội trao đổi trực tiếp để chia sẻ thêm.');
    } else if (kind === 'send') {
      subject = '[Ứng tuyển] ' + pos + ' – ' + me;
      body = T.hello + ' ' + who + ',\n\nTôi là ' + me + ', xin gửi hồ sơ ứng tuyển vị trí ' + pos + ' tại ' + co + '.\n\nHồ sơ đính kèm gồm: CV' + (f.extra ? ', ' + f.extra : '') + '.\nTôi sẵn sàng phỏng vấn vào thời gian phù hợp với Anh/Chị.' + (f.phone ? '\n\nSố điện thoại liên hệ: ' + f.phone + '.' : '');
    } else if (kind === 'thanks') {
      subject = 'Cảm ơn buổi phỏng vấn vị trí ' + pos + ' – ' + me;
      body = T.hello + ' ' + who + ',\n\nCảm ơn Anh/Chị đã dành thời gian trao đổi với ' + T.me + ' về vị trí ' + pos + ' tại ' + co + '. ' + (short ? '' : T.me.charAt(0).toUpperCase() + T.me.slice(1) + ' đặc biệt ấn tượng với ' + (f.why || 'định hướng phát triển của công ty') + ', và càng tin rằng ' + sk + ' của mình phù hợp với công việc.\n\n')
        + 'Nếu cần bổ sung thông tin, ' + T.me + ' sẵn sàng gửi ngay. ' + T.me.charAt(0).toUpperCase() + T.me.slice(1) + ' mong sớm nhận được phản hồi.';
    } else {
      subject = 'Phản hồi về đề nghị công việc vị trí ' + pos + ' – ' + me;
      body = T.hello + ' ' + who + ',\n\nCảm ơn Anh/Chị và ' + co + ' đã tin tưởng gửi đề nghị cho vị trí ' + pos + '. ' + T.me.charAt(0).toUpperCase() + T.me.slice(1) + ' đã cân nhắc kỹ và xin phép không thể nhận lời lần này' + (f.why ? ' vì ' + f.why : '') + '.\n\nTôi đánh giá cao thời gian và sự tiếp đón của đội ngũ, và hy vọng sẽ có cơ hội hợp tác trong tương lai.';
    }
    return { subject: subject, text: body + '\n\n' + T.bye + ',\n' + me + (f.phone && kind !== 'send' ? '\n' + f.phone : '') + (f.email ? '\n' + f.email : '') };
  }
  function form() {
    return { name: v('name'), who: v('who'), pos: v('pos'), co: v('co'), years: v('years'), skills: v('skills'), why: v('why'), phone: v('phone'), email: v('email'), extra: v('extra'), tone: $('tone').value };
  }
  function make() {
    var r = build($('kind').value, form()); $('sub').value = r.subject; $('out').value = r.text;
    var n = (r.text.match(/\S+/g) || []).length; say('Đã soạn ' + n + ' từ. Chép hoặc tải về, rồi sửa lại cho đúng giọng của bạn.'); return r;
  }
  function copy(t) { var p = w.navigator.clipboard && w.navigator.clipboard.writeText ? w.navigator.clipboard.writeText(t) : Promise.reject(); return p.then(function () { return true; }, function () { return false; }); }
  function download() {
    var t = ($('sub').value ? 'Tiêu đề: ' + $('sub').value + '\n\n' : '') + $('out').value; if (!$('out').value) { say('Hãy bấm Soạn thư trước'); return; }
    var a = d.createElement('a'); a.href = w.URL.createObjectURL(new w.Blob(['\ufeff' + t], { type: 'text/plain;charset=utf-8' })); a.download = 'thu-' + $('kind').value + '.txt'; d.body.appendChild(a); a.click(); a.remove(); w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 4000); say('Đã tải file .txt');
  }
  var CSS = '.cv322{margin-top:12px;border:1px solid var(--line);border-radius:12px;min-width:0}.cv322>summary{cursor:pointer;padding:12px;font-weight:600;list-style:none}.cv322>summary::-webkit-details-marker{display:none}.cv322>summary::after{content:"+";float:right;opacity:.6}.cv322[open]>summary::after{content:"–"}.cv322-body{padding:0 12px 12px}.cv322-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.cv322-bar .input{flex:1 1 150px;min-width:0}.cv322 textarea{width:100%;min-height:120px}.cv322-note{font-size:13px;opacity:.8;margin:6px 0}';
  function mount() {
    var host = d.getElementById('cv301-card'); if (!host) return false;
    if (d.getElementById('cv322-card')) return true;
    var st = d.createElement('style'); st.id = 'cv322-css'; st.textContent = CSS; d.head.appendChild(st);
    var c = d.createElement('details'); c.id = 'cv322-card'; c.className = 'cv322';
    c.innerHTML = '<summary>Thư và email xin việc</summary><div class="cv322-body">'
      + '<div class="cv322-bar"><select id="cv322-kind" class="input" aria-label="Loại thư"><option value="cover">Thư xin việc</option><option value="send">Email gửi hồ sơ</option><option value="thanks">Thư cảm ơn sau phỏng vấn</option><option value="decline">Thư từ chối offer</option></select>'
      + '<select id="cv322-tone" class="input" aria-label="Giọng văn"><option value="formal">Trang trọng</option><option value="friendly">Thân thiện</option><option value="short">Ngắn gọn</option></select></div>'
      + '<div class="cv322-bar"><input id="cv322-name" class="input" placeholder="Họ và tên của bạn" aria-label="Họ và tên"><input id="cv322-pos" class="input" placeholder="Vị trí ứng tuyển" aria-label="Vị trí"><input id="cv322-co" class="input" placeholder="Tên công ty" aria-label="Công ty"></div>'
      + '<div class="cv322-bar"><input id="cv322-who" class="input" placeholder="Gửi tới (ví dụ: Chị Lan, HR)" aria-label="Người nhận"><input id="cv322-years" class="input" type="number" min="0" max="40" placeholder="Số năm kinh nghiệm" aria-label="Số năm kinh nghiệm"></div>'
      + '<div class="cv322-bar"><input id="cv322-skills" class="input" placeholder="Điểm mạnh, cách nhau bằng dấu phẩy" aria-label="Điểm mạnh"><input id="cv322-why" class="input" placeholder="Lý do muốn vào công ty (tuỳ chọn)" aria-label="Lý do"></div>'
      + '<div class="cv322-bar"><input id="cv322-phone" class="input" placeholder="Số điện thoại" aria-label="Số điện thoại"><input id="cv322-email" class="input" placeholder="Email" aria-label="Email"><input id="cv322-extra" class="input" placeholder="Tệp đính kèm khác (tuỳ chọn)" aria-label="Tệp đính kèm"></div>'
      + '<div class="cv322-bar"><button type="button" class="btn btn-primary sm" id="cv322-go">Soạn thư</button><button type="button" class="btn btn-soft sm" id="cv322-cp">Chép nội dung</button><button type="button" class="btn btn-soft sm" id="cv322-dl">Tải .txt</button></div>'
      + '<input id="cv322-sub" class="input" placeholder="Tiêu đề email" aria-label="Tiêu đề email"><textarea id="cv322-out" class="input" placeholder="Thư sẽ hiện ở đây, bạn có thể sửa trực tiếp" aria-label="Nội dung thư"></textarea>'
      + '<div id="cv322-st" class="cv322-note" role="status" aria-live="polite"></div></div>';
    host.appendChild(c);
    $('go').addEventListener('click', make); $('dl').addEventListener('click', download);
    $('cp').addEventListener('click', function () { if (!$('out').value) { say('Hãy bấm Soạn thư trước'); return; } copy(($('sub').value ? $('sub').value + '\n\n' : '') + $('out').value).then(function (ok) { say(ok ? 'Đã chép tiêu đề và nội dung.' : 'Không chép được, hãy chọn và sao chép thủ công.'); }); });
    ['kind', 'tone'].forEach(function (k) { $(k).addEventListener('change', function () { if ($('out').value) make(); }); });
    return true;
  }
  w.CVJobLettersP322 = {
    version: '322.0.0', mount: mount, build: build, today: today,
    tests: function () {
      var t = []; function ck(n, c) { t.push([n, !!c]); }
      var f = { name: 'Nguyễn An', pos: 'Chuyên viên nhân sự', co: 'ABC', years: '3', skills: 'tuyển dụng, đào tạo, C&B', tone: 'formal' };
      ck('thẻ nằm trong Kho mẫu', !!d.getElementById('cv322-card') && d.getElementById('cv301-card').contains(d.getElementById('cv322-card')));
      ck('thư xin việc có vị trí, công ty, điểm mạnh', /Chuyên viên nhân sự/.test(build('cover', f).text) && /ABC/.test(build('cover', f).text) && /tuyển dụng, đào tạo và C&B/.test(build('cover', f).text));
      ck('4 loại thư có tiêu đề', ['cover', 'send', 'thanks', 'decline'].every(function (k) { return build(k, f).subject.length > 5; }));
      ck('giọng ngắn gọn ngắn hơn trang trọng', build('cover', { name: 'A', pos: 'B', co: 'C', tone: 'short' }).text.length < build('cover', { name: 'A', pos: 'B', co: 'C', tone: 'formal' }).text.length);
      return t;
    }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);
