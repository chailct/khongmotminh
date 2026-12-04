(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };
// Gắn data-g theo tên game đang mở để áp đồ họa riêng
const modal = $('#gameModal'), title = $('#modalTitle');
if (modal && title) {
  const map = [['CHẠY', 'runner'], ['GIẢI MÃ', 'detective'], ['BIÊN TẬP', 'studio'], ['ĐỒNG HÀNH', 'support']];
  new MutationObserver(() => { const t = title.textContent.toUpperCase(); const m = map.find(([k]) => t.includes(k)); modal.dataset.g = m ? m[1] : ''; }).observe(title, { childList: true, characterData: true, subtree: true });
}
// GAME 2.5D: Lối về điểm tựa
const GOOD = [['DỪNG', 'Dừng tương tác khi bị ép buộc hoặc thấy sợ.'], ['LƯU', 'Lưu bằng chứng cần thiết, không xóa vội.'], ['BÁO CÁO', 'Báo cáo tài khoản hoặc nội dung trên nền tảng.'], ['CHIA SẺ', 'Kể với người lớn đáng tin cậy.'], ['GỌI 111', '111: miễn phí, 24/7, bảo vệ trẻ em.']];
const BAD = [['CHUYỂN TIẾP', 'Chuyển tiếp khiến tổn thương lan rộng.'], ['GỬI ẢNH RIÊNG', 'Không gửi ảnh riêng cho người mới quen.'], ['GIỮ BÍ MẬT', 'Điều khiến bạn sợ thì không cần giữ bí mật.'], ['ĐĂNG LẠI', 'Đừng đăng lại nội dung riêng tư của người khác.'], ['HÙA THEO', 'Bình luận hùa theo là tiếp tay cho bắt nạt.']];
const W = 360, H = 560, HZ = 150, BASE = 470, TOTAL = 40;
let ov, cv, c, st, raf, last, items, lane, px, lives, score, combo, time, spawn, msg, msgT, msgGood, got, off, kd, helpPaused = false;
const proj = (d, l) => { const e = d * d; return { y: HZ + (BASE - HZ) * e, s: .12 + .88 * e, x: W / 2 + (l - 1) * (40 + 300 * e) * .34 }; };
const rw = (d) => 20 + 150 * d * d;
function open() {
  if (!ov) {
    ov = mk('div', 'sw'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Lối về điểm tựa');
    document.body.append(ov);
    kd = (e) => { if (ov.hidden || document.body.dataset.guideOpen === '1') return; const k = e.key; if (k === 'Escape') close(); if (k === 'ArrowLeft' || k === 'a') mv(-1); if (k === 'ArrowRight' || k === 'd') mv(1); if (st === 'ready' && (k === ' ' || k === 'Enter')) go(); };
    document.addEventListener('keydown', kd);
  }
  ov.hidden = false; document.body.style.overflow = 'hidden'; init();
}
function close() { cancelAnimationFrame(raf); ov.hidden = true; document.body.style.overflow = ''; }
function init() {
  ov.replaceChildren();
  const top = mk('div', 'sw-top'), x = mk('button', 'sw-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); x.onclick = close;
  const helpBtn = mk('button', 'sw-help', '? Hướng dẫn'); helpBtn.type = 'button'; helpBtn.setAttribute('aria-label', 'Xem hướng dẫn');
  helpBtn.onclick = () => {
    if (typeof window.kommShowGuideModal !== 'function') return;
    helpPaused = true;
    window.kommShowGuideModal('3d', {
      inGame: true,
      onClose: () => { helpPaused = false; last = 0; }
    });
  };
  top.append(x, mk('span', 'sw-score', '0'), mk('span', 'sw-combo', ''), helpBtn, mk('span', 'sw-lives', '♥♥♥'));
  const bar = mk('div', 'sw-bar'); bar.append(mk('i'));
  const wrap = mk('div', 'g3-wrap'); cv = mk('canvas'); cv.width = W; cv.height = H; c = cv.getContext('2d'); wrap.append(cv);
  ov.append(top, bar, wrap);
  let sx = 0;
  cv.onpointerdown = (e) => { sx = e.clientX; };
  cv.onpointerup = (e) => { const dx = e.clientX - sx; if (st === 'ready') return go(); if (Math.abs(dx) > 25) mv(dx > 0 ? 1 : -1); else { const r = cv.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; mv(f < .4 ? -1 : f > .6 ? 1 : 0); } };
  items = []; lane = 1; px = 1; lives = 3; score = 0; combo = 0; time = 0; spawn = .6; msg = ''; msgT = 0; got = new Set(); off = 0; st = 'ready'; last = 0;
  cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}
const go = () => { st = 'run'; };
const mv = (d) => { if (st === 'run') lane = Math.max(0, Math.min(2, lane + d)); };
function loop(t) {
  const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
  if (!helpPaused) { if (st === 'run') update(dt); else if (st === 'ready') off += dt; }
  draw(); hud();
  if (st !== 'over') raf = requestAnimationFrame(loop);
}
function update(dt) {
  time += dt; off += dt * 1.2; px += (lane - px) * Math.min(1, dt * 14); msgT -= dt; spawn -= dt;
  const v = .42 + .22 * (time / TOTAL);
  if (spawn <= 0) { const good = Math.random() < .55, a = good ? GOOD : BAD; items.push({ d: 0, lane: Math.random() * 3 | 0, good, it: a[Math.random() * a.length | 0], hit: false }); spawn = .8 - .3 * (time / TOTAL); }
  items.forEach((o) => {
    o.d += v * dt;
    if (!o.hit && o.d >= .88 && o.d <= 1.02 && o.lane === lane) {
      o.hit = true; msg = o.it[1]; msgT = 2.2; msgGood = o.good;
      if (o.good) { combo++; score += 100 + combo * 15; got.add(o.it[0]); buzz(12); window.kommSound?.good?.(); } else { lives--; combo = 0; buzz([40, 50, 40]); window.kommSound?.bad?.(); }
    }
  });
  items = items.filter((o) => o.d < 1.1);
  if (lives <= 0 || time >= TOTAL) finish();
}
function hud() {
  $('.sw-score', ov).textContent = score; $('.sw-combo', ov).textContent = combo > 1 ? `×${combo}` : '';
  $('.sw-lives', ov).textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(3 - Math.max(0, lives));
  $('.sw-bar i', ov).style.transform = `scaleX(${Math.min(1, time / TOTAL)})`;
}
function rr(x, y, w, h, r, f) { c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); c.fillStyle = f; c.fill(); }
function draw() {
  let g = c.createLinearGradient(0, 0, 0, HZ + 20); g.addColorStop(0, '#2a0fb8'); g.addColorStop(1, '#8a5cff'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#ff2638'; c.beginPath(); c.arc(W / 2, HZ - 6, 48, Math.PI, 0); c.fill();
  c.fillStyle = '#16094c'; c.fillRect(0, HZ, W, H - HZ);
  for (let k = 0; k < 10; k++) {
    const a = ((k + (off * 2) % 1) % 10) / 10, b = a + .1, d0 = Math.min(1.2, a), d1 = Math.min(1.2, b), p0 = proj(d0, 1), p1 = proj(d1, 1);
    c.fillStyle = k % 2 ? '#2a1a7a' : '#34238f'; c.beginPath(); c.moveTo(W / 2 - rw(d0), p0.y); c.lineTo(W / 2 + rw(d0), p0.y); c.lineTo(W / 2 + rw(d1), p1.y); c.lineTo(W / 2 - rw(d1), p1.y); c.fill();
  }
  c.strokeStyle = '#ffffff55'; c.lineWidth = 2; [-1, 1].forEach((sgn) => { c.beginPath(); c.moveTo(W / 2 + sgn * rw(.01) / 3, HZ); c.lineTo(W / 2 + sgn * 57, H); c.stroke(); });
  items.slice().sort((a, b) => a.d - b.d).forEach((o) => {
    if (o.d < .06) return; const p = proj(o.d, o.lane), w = 112 * p.s, h = 50 * p.s;
    c.globalAlpha = o.hit ? .25 : 1; rr(p.x, p.y, w, h, 10 * p.s, o.good ? '#a7f3d0' : '#ff2638');
    c.fillStyle = o.good ? '#064e3b' : '#fff'; c.font = `900 ${Math.max(7, 13 * p.s)}px "Be Vietnam Pro",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((o.good ? '✓ ' : '✕ ') + o.it[0], p.x, p.y, w - 6); c.globalAlpha = 1;
  });
  const p = proj(.93, px), bob = Math.sin(off * 14) * 3 * p.s;
  c.fillStyle = '#0006'; c.beginPath(); c.ellipse(p.x, p.y + 20 * p.s, 26 * p.s, 8 * p.s, 0, 0, 7); c.fill();
  rr(p.x, p.y - 4 * p.s + bob, 36 * p.s, 44 * p.s, 12 * p.s, '#ff2638'); c.fillStyle = '#ffdf52'; c.beginPath(); c.arc(p.x, p.y - 34 * p.s + bob, 18 * p.s, 0, 7); c.fill();
  c.fillStyle = '#16094c'; c.beginPath(); c.arc(p.x - 6 * p.s, p.y - 36 * p.s + bob, 2.5 * p.s, 0, 7); c.arc(p.x + 6 * p.s, p.y - 36 * p.s + bob, 2.5 * p.s, 0, 7); c.fill();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (msgT > 0) { rr(W / 2, 40, W - 24, 46, 14, msgGood ? '#a7f3d0' : '#ff2638'); c.fillStyle = msgGood ? '#064e3b' : '#fff'; c.font = '800 12px "Be Vietnam Pro",sans-serif'; c.fillText(msg, W / 2, 40, W - 40); }
  if (st === 'ready') {
    c.fillStyle = '#16094ce6'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = '900 30px "Be Vietnam Pro",sans-serif'; c.fillText('LỐI VỀ ĐIỂM TỰA', W / 2, 190);
    c.font = '600 14px "Be Vietnam Pro",sans-serif'; ['Vuốt trái / phải để đổi làn.', 'Nhặt ✓ hành động đúng: Dừng, Lưu,', 'Báo cáo, Chia sẻ, 111.', 'Tránh ✕ hành động gây tổn thương.', 'Chạy 40 giây để về tới điểm tựa!'].forEach((s, i) => c.fillText(s, W / 2, 245 + i * 26));
    c.fillStyle = '#ffdf52'; c.font = '900 18px "Be Vietnam Pro",sans-serif'; c.fillText('CHẠM ĐỂ BẮT ĐẦU', W / 2, 440);
  }
}
function finish() {
  st = 'over'; cancelAnimationFrame(raf); const won = lives > 0; if (won) score += 300 + lives * 100;
  let best = score; try { best = Math.max(+localStorage.getItem('komm_g3_best') || 0, score); localStorage.setItem('komm_g3_best', best); } catch (_) {}
  ov.replaceChildren(); const b = mk('div', 'sw-end');
  b.append(mk('div', 'big', score), mk('h2', '', won ? 'Bạn đã về tới điểm tựa!' : 'Chưa tới nơi, thử lại nhé!'), mk('p', '', `Kỷ lục ${best} · Đã nhặt ${got.size}/5 hành động đúng`));
  b.append(mk('div', 'sw-miss', 'Ghi nhớ: DỪNG → KHÔNG LAN TRUYỀN → LƯU → BÁO CÁO → CHIA SẺ. Cần giúp đỡ, gọi 111 (miễn phí 24/7).'));
  window.kommSound?.win?.(); if (typeof window.kommMarkGameResult === 'function') window.kommMarkGameResult('3d', score);
  const row = mk('div', 'row'), a = mk('button', 'pri', '↻ Chạy lại'), h = mk('button', '', '? Đọc lại hướng dẫn'), z = mk('button', '', 'Đóng');
  a.onclick = init;
  h.onclick = () => { if (typeof window.kommShowGuideModal === 'function') window.kommShowGuideModal('3d', { inGame: true }); };
  z.onclick = close; row.append(a, h, z); b.append(row); ov.append(b);
}
function mount() {
  const ref = $('.game-swipe') || $('.game-grid'); if (!ref) return;
  const b = mk('button', 'game-card game-swipe game-3d reveal visible'); b.type = 'button';
  const t = mk('span'); t.append(mk('span', 'sw-new', 'MỚI · 2.5D'), mk('strong', '', 'Lối về điểm tựa'), mk('small', '', 'Chạy trên đường phối cảnh 3 làn, nhặt hành động an toàn, né hành vi gây tổn thương và về tới điểm tựa trước khi hết giờ.'));
  b.append(mk('span', 'sw-coin', '3D'), t); b.onclick = () => { if (typeof window.kommOpenWithGuide === 'function') window.kommOpenWithGuide('3d', open); else open(); }; ref.after ? (ref.classList.contains('game-swipe') ? ref.after(b) : ref.prepend(b)) : 0;
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', mount) : mount();
})();
