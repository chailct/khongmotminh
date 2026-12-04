(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (_) {} };
// [nội dung, an toàn?, giải thích]
const CARDS = [
 ['“Cho tớ xin ảnh riêng nhé, đừng kể ai biết.”', 0, 'Xin ảnh riêng kèm yêu cầu giữ bí mật là dấu hiệu dụ dỗ.'],
 ['“Chiều nay cả nhóm cùng làm bài tập nhé, rủ thêm lớp luôn.”', 1, 'Hoạt động công khai, có nhiều người cùng tham gia: bình thường.'],
 ['“Đừng gọi bố mẹ xác minh, cứ tin tớ đi.”', 0, 'Ngăn bạn xác minh với người thân là dấu hiệu thao túng.'],
 ['“Chuyện này không ổn, mình nhờ cô giáo giúp bạn ấy nhé.”', 1, 'Tìm người lớn đáng tin để hỗ trợ là cách làm đúng.'],
 ['“Chuyển tiếp ảnh chế này sang nhóm khác cho vui.”', 0, 'Chuyển tiếp nội dung chế giễu làm tổn thương lan rộng.'],
 ['“Trước khi đăng ảnh nhóm, tớ hỏi xem ai đồng ý nhé.”', 1, 'Xin sự đồng ý trước khi đăng là tôn trọng quyền riêng tư.'],
 ['“Gửi tớ địa chỉ trường và giờ tan học, tớ qua đón.”', 0, 'Người mới quen hỏi lịch trình và nơi học: không chia sẻ.'],
 ['“Người lớn đầu tiên chưa nghe thì mình tìm người khác, hoặc gọi 111.”', 1, 'Chưa được lắng nghe thì hãy tìm người khác. 111 miễn phí 24/7.'],
 ['“Mình nhắn riêng ở app khác đi, ở đây đông người.”', 0, 'Kéo sang kênh riêng khỏi nơi có nhiều người là dấu hiệu đáng lo.'],
 ['“Tớ đã báo cáo tài khoản đó và lưu lại tin nhắn.”', 1, 'Lưu bằng chứng cần thiết và báo cáo là bước đúng.'],
 ['“Không gửi ảnh là tớ đăng thông tin của cậu lên đấy.”', 0, 'Đe dọa không tạo nghĩa vụ phải làm theo. Dừng, lưu, báo cáo, nói với người lớn.'],
 ['“Cậu kể đi, tớ tin cậu và không trách đâu.”', 1, 'Lắng nghe, tin tưởng và không đổ lỗi giúp bạn dám lên tiếng.'],
 ['“Đăng lại ảnh bạn ấy kèm tên để cảnh báo mọi người.”', 0, 'Đăng lại để “cảnh báo” vẫn là phát tán, làm bạn ấy tổn thương thêm.'],
 ['“Tớ hứa giữ bí mật tuyệt đối, dù bạn có nguy hiểm.”', 0, 'Không giữ kín chuyện đang đe dọa sự an toàn; cần cùng bạn tìm người hỗ trợ.']
];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
let ov, deck, i, score, lives, combo, correct, missed, locked, tLeft, tMax, raf, last, card, advanceTimer = 0, helpPaused = false;

function build() {
  ov = mk('div', 'sw'); ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Vuốt 0 hoặc 1');
  document.body.append(ov);
  document.addEventListener('keydown', (e) => {
    if (ov.hidden || document.body.dataset.guideOpen === '1') return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') answer(false);
    if (e.key === 'ArrowRight') answer(true);
  });
}
function open() {
  if (!ov) build();
  ov.hidden = false; document.body.style.overflow = 'hidden'; start();
}
function close() { cancelAnimationFrame(raf); clearTimeout(advanceTimer); advanceTimer = 0; locked = true; card = null; ov.hidden = true; document.body.style.overflow = ''; }
function start() {
  clearTimeout(advanceTimer); advanceTimer = 0;
  deck = shuffle(CARDS).slice(0, 10); i = 0; score = 0; lives = 3; combo = 0; correct = 0; missed = []; locked = false;
  ov.replaceChildren();
  const top = mk('div', 'sw-top'), x = mk('button', 'sw-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Đóng'); x.onclick = close;
  const helpBtn = mk('button', 'sw-help', '? Hướng dẫn'); helpBtn.type = 'button'; helpBtn.setAttribute('aria-label', 'Xem hướng dẫn');
  helpBtn.onclick = () => {
    if (typeof window.kommShowGuideModal !== 'function') return;
    if (!locked) { helpPaused = true; cancelAnimationFrame(raf); }
    window.kommShowGuideModal('swipe', {
      inGame: true,
      onClose: () => {
        if (helpPaused && !locked && !ov.hidden) { helpPaused = false; last = 0; raf = requestAnimationFrame(tick); }
        else { helpPaused = false; }
      }
    });
  };
  top.append(x, mk('span', 'sw-score', '0'), mk('span', 'sw-combo', ''), helpBtn, mk('span', 'sw-lives', '♥♥♥'));
  const bar = mk('div', 'sw-bar'); bar.append(mk('i'));
  const stage = mk('div', 'sw-stage'); stage.append(mk('span', 'sw-tag l', '0 · NGUY CƠ'), mk('span', 'sw-tag r', '1 · AN TOÀN'));
  const why = mk('div', 'sw-why'); why.setAttribute('aria-live', 'polite');
  const btns = mk('div', 'sw-btns'), no = mk('button', 'no', '← 0 · NGUY CƠ'), yes = mk('button', 'yes', '1 · AN TOÀN →');
  no.type = yes.type = 'button'; no.onclick = () => answer(false); yes.onclick = () => answer(true); btns.append(no, yes);
  ov.append(top, bar, mk('div', 'sw-prog'), stage, why, btns);
  nextCard();
}
function hud() {
  $('.sw-score', ov).textContent = score;
  $('.sw-combo', ov).textContent = combo > 1 ? `COMBO ×${combo}` : '';
  $('.sw-lives', ov).textContent = '♥'.repeat(lives) + '♡'.repeat(3 - lives);
  $('.sw-prog', ov).textContent = `THẺ ${Math.min(i + 1, deck.length)} / ${deck.length} · VUỐT TRÁI = NGUY CƠ · PHẢI = AN TOÀN`;
}
function nextCard() {
  if (i >= deck.length || lives <= 0) return end();
  locked = false; hud(); $('.sw-why', ov).textContent = ''; $('.sw-why', ov).className = 'sw-why';
  const [text] = deck[i], stage = $('.sw-stage', ov);
  card = mk('div', 'sw-card'); card.append(mk('small', '', 'TIN NHẮN / TÌNH HUỐNG'), mk('p', '', text));
  stage.append(card); drag(card);
  tMax = tLeft = Math.max(4.5, 8 - i * .35); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
}
function tick(t) {
  if (locked || helpPaused) return;
  const dt = last ? (t - last) / 1000 : 0; last = t; tLeft -= dt;
  $('.sw-bar i', ov).style.transform = `scaleX(${Math.max(0, tLeft / tMax)})`;
  if (tLeft <= 0) return answer(null);
  raf = requestAnimationFrame(tick);
}
function drag(el) {
  let sx = 0, dx = 0, on = false; const L = $('.sw-tag.l', ov), R = $('.sw-tag.r', ov);
  el.onpointerdown = (e) => { if (locked || helpPaused) return; on = true; sx = e.clientX; el.setPointerCapture(e.pointerId); el.classList.add('drag'); };
  el.onpointermove = (e) => { if (!on) return; dx = e.clientX - sx; el.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; L.style.opacity = dx < -30 ? Math.min(1, -dx / 90) : 0; R.style.opacity = dx > 30 ? Math.min(1, dx / 90) : 0; };
  el.onpointerup = el.onpointercancel = () => {
    if (!on) return; on = false; el.classList.remove('drag'); L.style.opacity = R.style.opacity = 0;
    if (Math.abs(dx) > 90) answer(dx > 0); else el.style.transform = '';
    dx = 0;
  };
}
function answer(yes) {
  if (locked || !card) return; locked = true; cancelAnimationFrame(raf);
  const [, safe, why] = deck[i], ok = yes !== null && yes === !!safe, w = $('.sw-why', ov);
  if (ok) { correct++; combo++; score += 100 + Math.round(tLeft * 10) + combo * 20; buzz(15); window.kommSound?.good?.(); }
  else { lives--; combo = 0; missed.push(why); buzz([40, 60, 40]); window.kommSound?.bad?.(); }
  w.className = 'sw-why ' + (ok ? 'ok' : 'bad');
  const b = mk('b', '', ok ? 'Chuẩn! ' : yes === null ? 'Hết giờ. ' : 'Chưa đúng. '); w.replaceChildren(b, document.createTextNode(why));
  const dir = yes === null ? 0 : yes ? 1 : -1; card.classList.remove('drag');
  card.style.transform = dir ? `translateX(${dir * 140}%) rotate(${dir * 18}deg)` : 'translateY(40px)'; card.style.opacity = '0';
  const old = card; setTimeout(() => old.remove(), 300);
  hud(); i++; card = null; advanceTimer = setTimeout(nextCard, ok ? 1300 : 2300);
}
function end() {
  clearTimeout(advanceTimer); advanceTimer = 0; locked = true;
  const pct = Math.round(correct / deck.length * 100); let best = 0;
  try { best = Math.max(+localStorage.getItem('komm_swipe_best') || 0, score); localStorage.setItem('komm_swipe_best', best); } catch (_) { best = score; }
  ov.replaceChildren();
  const box = mk('div', 'sw-end');
  box.append(mk('div', 'big', score), mk('h2', '', pct >= 80 ? 'Chiến binh kết nối!' : pct >= 50 ? 'Đang tiến bộ!' : 'Thử lại nhé!'),
    mk('p', '', `Đúng ${correct}/${deck.length} thẻ · Kỷ lục ${best}`));
  if (missed.length) box.append(mk('div', 'sw-miss', 'Cần nhớ: ' + missed.slice(0, 3).join(' · ')));
  window.kommSound?.win?.(); if (typeof window.kommMarkGameResult === 'function') window.kommMarkGameResult('swipe', score);
  const row = mk('div', 'row'), a = mk('button', 'pri', '⬇ Thẻ cam kết'), b = mk('button', '', '↻ Chơi lại'), h = mk('button', '', '? Đọc lại hướng dẫn'), c = mk('button', '', 'Đóng');
  a.onclick = () => pledge(pct); b.onclick = start;
  h.onclick = () => { if (typeof window.kommShowGuideModal === 'function') window.kommShowGuideModal('swipe', { inGame: true }); };
  c.onclick = close; row.append(a, b, h, c); box.append(row); ov.append(box);
}
// Thẻ cam kết 1080x1350 để chia sẻ
function pledge(pct) {
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const c = cv.getContext('2d');
  c.fillStyle = '#3010d5'; c.fillRect(0, 0, 1080, 1350);
  c.fillStyle = '#ff2638'; c.beginPath(); c.arc(780, 330, 230, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.fillRect(120, 760, 90, 360); c.textBaseline = 'alphabetic';
  c.font = '900 120px "Be Vietnam Pro",sans-serif'; c.fillText('KHÔNG', 80, 200); c.fillText('MỘT MÌNH', 80, 330);
  c.font = '700 44px "Be Vietnam Pro",sans-serif'; c.fillText('Mình cam kết: dừng · không lan truyền', 80, 560); c.fillText('· lưu bằng chứng · báo cáo · chia sẻ.', 80, 620);
  c.font = '900 80px "Be Vietnam Pro",sans-serif'; c.fillStyle = '#ffdf52'; c.fillText(`${pct}% nhận diện đúng`, 80, 720);
  c.fillStyle = '#fff'; c.font = '700 38px "Be Vietnam Pro",sans-serif'; c.fillText('#01MINH  #KHONGMOTMINH  #KETNOIKHONGTONTHUONG', 260, 1260);
  cv.toBlob(async (blob) => {
    const f = new File([blob], 'cam-ket-khong-mot-minh.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: 'Mình không một mình. #01MINH' }); return; } } catch (_) { return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click();
  });
}
// Gắn vào trang: thẻ game mới + thanh điều hướng mobile
function mount() {
  const grid = $('.game-grid');
  if (grid) {
    const b = mk('button', 'game-card game-swipe reveal visible'); b.type = 'button';
    const coin = mk('span', 'sw-coin', '0/1'), t = mk('span'), n = mk('span', 'sw-new', 'MỚI · 60 GIÂY');
    const s = mk('strong', '', 'Vuốt 0 / 1: nhanh tay, tỉnh mắt'), m = mk('small', '', 'Vuốt trái nếu là dấu hiệu nguy cơ, vuốt phải nếu an toàn. Chạy đua với đồng hồ, giữ combo và nhận thẻ cam kết để chia sẻ.');
    t.append(n, s, m); b.append(coin, t); b.onclick = () => { if (typeof window.kommOpenWithGuide === 'function') window.kommOpenWithGuide('swipe', open); else open(); }; grid.prepend(b);
  }
  const nav = mk('nav', 'm-nav'); nav.setAttribute('aria-label', 'Điều hướng nhanh');
  [['#games', '🎮', 'CHƠI'], ['#wall', '💜', 'TƯỜNG'], ['#support', '🤝', 'HỖ TRỢ'], ['tel:111', '☎', 'GỌI 111']].forEach(([h, ic, l]) => {
    const a = mk('a'); a.href = h; if (h.startsWith('tel')) a.className = 'sos'; a.append(mk('span', '', ic), document.createTextNode(l)); nav.append(a);
  });
  document.body.append(nav);
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', mount) : mount();
})();
