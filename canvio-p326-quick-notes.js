/* CANVIO P326 · Ghi chú nhanh: lưu ý tưởng, nội dung, việc cần làm ngay trong CANVIO.
 * Lưu trên trình duyệt này (localStorage), tìm kiếm, xuất .txt. Không gọi mạng. */
(function (w, d) {
  'use strict';
  if (w.CVQuickNotesP326) return;
  var KEY = 'cv326-notes';
  function $(id) { return d.getElementById('cv326-' + id); }
  function load() { try { var a = JSON.parse(w.localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { w.localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch (e) { return false; } }
  function stamp(t) { var x = new Date(t); return ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2) + ' ' + ('0' + x.getHours()).slice(-2) + ':' + ('0' + x.getMinutes()).slice(-2); }
  function filter(a, q) { q = String(q || '').trim().toLowerCase(); return q ? a.filter(function (n) { return n.t.toLowerCase().indexOf(q) > -1; }) : a; }
  function add(text) { text = String(text || '').trim(); if (!text) return null; var a = load(), n = { id: Date.now() + Math.floor(Math.random() * 1000), t: text, at: Date.now(), pin: false }; a.unshift(n); return save(a) ? n : null; }
  function toggle(id) { var a = load(); a.forEach(function (n) { if (n.id === id) n.pin = !n.pin; }); save(a); }
  function remove(id) { save(load().filter(function (n) { return n.id !== id; })); }
  function sorted(a) { return a.slice().sort(function (x, y) { return (y.pin - x.pin) || (y.at - x.at); }); }
  function draw() {
    var all = load(), a = sorted(filter(all, $('q').value)), o = $('list'); o.textContent = '';
    a.forEach(function (n) {
      var r = d.createElement('div'); r.className = 'cv326-row';
      var p = d.createElement('div'); p.className = 'cv326-txt'; p.textContent = (n.pin ? '★ ' : '') + n.t;
      var m = d.createElement('div'); m.className = 'cv326-note'; m.textContent = stamp(n.at);
      var b1 = d.createElement('button'); b1.type = 'button'; b1.className = 'btn btn-soft sm'; b1.textContent = n.pin ? 'Bỏ ghim' : 'Ghim'; b1.addEventListener('click', function () { toggle(n.id); draw(); });
      var b2 = d.createElement('button'); b2.type = 'button'; b2.className = 'btn btn-soft sm'; b2.textContent = 'Xoá'; b2.addEventListener('click', function () { remove(n.id); draw(); });
      var bar = d.createElement('div'); bar.className = 'cv326-bar'; bar.appendChild(b1); bar.appendChild(b2);
      r.appendChild(p); r.appendChild(m); r.appendChild(bar); o.appendChild(r);
    });
    $('st').textContent = all.length ? (a.length + '/' + all.length + ' ghi chú.') : 'Chưa có ghi chú nào.';
  }
  function exportTxt() {
    var a = sorted(load()); if (!a.length) { $('st').textContent = 'Chưa có gì để tải.'; return; }
    var t = a.map(function (n) { return '[' + stamp(n.at) + ']' + (n.pin ? ' ★' : '') + '\n' + n.t; }).join('\n\n');
    var l = d.createElement('a'); l.href = w.URL.createObjectURL(new w.Blob(['\ufeff' + t], { type: 'text/plain;charset=utf-8' })); l.download = 'ghi-chu-canvio.txt'; d.body.appendChild(l); l.click(); l.remove(); w.setTimeout(function () { w.URL.revokeObjectURL(l.href); }, 4000);
  }
  var CSS = '.cv326{margin-top:12px;border:1px solid var(--line);border-radius:12px;min-width:0}.cv326>summary{cursor:pointer;padding:12px;font-weight:600;list-style:none}.cv326>summary::-webkit-details-marker{display:none}.cv326>summary::after{content:"+";float:right;opacity:.6}.cv326[open]>summary::after{content:"–"}.cv326-body{padding:0 12px 12px}.cv326-bar{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0}.cv326-bar .input{flex:1 1 130px;min-width:0}.cv326 textarea{width:100%;min-height:70px}.cv326-row{padding:8px 0;border-bottom:1px solid var(--line)}.cv326-txt{font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}.cv326-note{font-size:13px;opacity:.8;margin:4px 0}.cv326-list{max-height:320px;overflow:auto}';
  function mount() {
    var host = d.getElementById('cv301-card'); if (!host) return false; if (d.getElementById('cv326-card')) return true;
    var st = d.createElement('style'); st.textContent = CSS; d.head.appendChild(st);
    var c = d.createElement('details'); c.id = 'cv326-card'; c.className = 'cv326';
    c.innerHTML = '<summary>Ghi chú nhanh</summary><div class="cv326-body">'
      + '<textarea id="cv326-in" class="input" placeholder="Viết ý tưởng, nội dung, việc cần làm" aria-label="Ghi chú mới"></textarea>'
      + '<div class="cv326-bar"><button type="button" class="btn btn-primary sm" id="cv326-add">Lưu ghi chú</button><button type="button" class="btn btn-soft sm" id="cv326-dl">Tải .txt</button><input id="cv326-q" class="input" placeholder="Tìm trong ghi chú" aria-label="Tìm ghi chú"></div>'
      + '<div id="cv326-st" class="cv326-note" role="status" aria-live="polite"></div><div id="cv326-list" class="cv326-list"></div></div>';
    host.appendChild(c);
    $('add').addEventListener('click', function () { if (add($('in').value)) { $('in').value = ''; draw(); } else $('st').textContent = 'Chưa lưu được: ghi chú trống hoặc trình duyệt chặn lưu.'; });
    $('q').addEventListener('input', draw); $('dl').addEventListener('click', exportTxt);
    draw(); return true;
  }
  w.CVQuickNotesP326 = {
    version: '326.0.0', mount: mount, add: add, load: load, filter: filter, sorted: sorted,
    tests: function () {
      var t = []; function ck(n, c) { t.push([n, !!c]); }
      ck('thẻ nằm trong Kho mẫu', !!d.getElementById('cv326-card') && d.getElementById('cv301-card').contains(d.getElementById('cv326-card')));
      ck('tìm không phân biệt hoa thường', filter([{ t: 'Gọi cho HR' }, { t: 'mua sách' }], 'hr').length === 1);
      ck('ghim lên đầu', sorted([{ id: 1, at: 2, pin: false }, { id: 2, at: 1, pin: true }])[0].id === 2);
      ck('bỏ qua ghi chú trống', add('   ') === null);
      return t;
    }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);
