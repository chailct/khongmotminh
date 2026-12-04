(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);

  /* ================================================================
     1. HỆ THỐNG ÂM THANH NHẸ BẰNG WEB AUDIO API (KHÔNG CẦN FILE MP3)
     ================================================================ */
  const SOUND_KEY = 'komm_sound_enabled';
  let soundEnabled = true;
  try {
    soundEnabled = localStorage.getItem(SOUND_KEY) !== '0';
  } catch (_) {}

  let audioCtx = null;
  function getCtx() {
    if (!soundEnabled) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, duration = 0.08, type = 'sine', vol = 0.08, delay = 0) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  window.kommSound = {
    isEnabled: () => soundEnabled,
    click: () => tone(520, 0.045, 'triangle', 0.05),
    good: () => {
      tone(587.33, 0.09, 'sine', 0.07, 0);
      tone(880, 0.13, 'sine', 0.08, 0.07);
    },
    bad: () => {
      tone(240, 0.12, 'sawtooth', 0.05, 0);
      tone(180, 0.16, 'sawtooth', 0.05, 0.09);
    },
    win: () => {
      tone(523.25, 0.1, 'triangle', 0.08, 0);
      tone(659.25, 0.1, 'triangle', 0.08, 0.09);
      tone(783.99, 0.12, 'triangle', 0.09, 0.18);
      tone(1046.5, 0.24, 'sine', 0.1, 0.28);
    }
  };

  function updateSoundButton() {
    const btn = $('#soundToggle');
    const icon = $('#soundIcon');
    const label = $('#soundLabel');
    if (!btn) return;
    btn.classList.toggle('is-muted', !soundEnabled);
    btn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
    btn.setAttribute('aria-label', soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh');
    if (icon) icon.textContent = soundEnabled ? '🔊' : '🔇';
    if (label) label.textContent = soundEnabled ? 'ÂM THANH' : 'TẮT TIẾNG';
  }

  /* ================================================================
     2. TẠO ẢNH HUY HIỆU / CHỨNG NHẬN PNG 1080×1350 ĐỂ TẢI HOẶC CHIA SẺ
     ================================================================ */
  window.kommDownloadBadgeCard = ({
    kicker = 'KHÔNG MỘT MÌNH · KẾT NỐI KHÔNG TỔN THƯƠNG',
    title = 'NGƯỜI KHÁM PHÁ TÍN HIỆU AN TOÀN',
    subtitle = 'Đã hoàn thành 5/5 địa điểm trên Bản đồ Tín hiệu 2.5D',
    highlight = 'Tôn trọng · Lắng nghe · Bảo mật · Báo cáo · 111',
    filename = 'huy-hieu-khong-mot-minh.png'
  } = {}) => {
    const cv = document.createElement('canvas');
    cv.width = 1080;
    cv.height = 1350;
    const c = cv.getContext('2d');

    // Background gradient
    const g = c.createLinearGradient(0, 0, 1080, 1350);
    g.addColorStop(0, '#1e088f');
    g.addColorStop(0.55, '#3010d5');
    g.addColorStop(1, '#0f766e');
    c.fillStyle = g;
    c.fillRect(0, 0, 1080, 1350);

    // Decorative circles
    c.fillStyle = '#ff2638';
    c.beginPath();
    c.arc(880, 230, 190, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffdf52';
    c.beginPath();
    c.arc(540, 490, 145, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#1e088f';
    c.font = '900 120px "Be Vietnam Pro", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('★', 540, 495);

    // Text blocks
    c.fillStyle = '#a7f3d0';
    c.font = '900 28px "Be Vietnam Pro", sans-serif';
    c.fillText(kicker, 540, 160);

    c.fillStyle = '#ffffff';
    c.font = '900 54px "Be Vietnam Pro", sans-serif';
    const words = title.split(' ');
    let line = '', y = 735;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (c.measureText(test).width > 880 && line) {
        c.fillText(line, 540, y);
        y += 72;
        line = w;
      } else line = test;
    }
    if (line) c.fillText(line, 540, y);

    c.fillStyle = '#ffdf52';
    c.font = '800 34px "Be Vietnam Pro", sans-serif';
    c.fillText(subtitle, 540, y + 95);

    c.fillStyle = '#ffffffdd';
    c.font = '700 30px "Be Vietnam Pro", sans-serif';
    c.fillText(highlight, 540, y + 165);

    c.fillStyle = '#ffffff99';
    c.font = '800 26px "Be Vietnam Pro", sans-serif';
    c.fillText('#KHONGMOTMINH  #KETNOIKHONGTONTHUONG  #TONGDAI111', 540, 1245);

    cv.toBlob(async (blob) => {
      if (!blob) return;
      const f = new File([blob], filename, { type: 'image/png' });
      try {
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], text: `${title} #KHONGMOTMINH` });
          return;
        }
      } catch (_) {
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
    });
  };

  /* ================================================================
     3. NÚT CHỨNG NHẬN 7/7 TRONG ARCADE FOOTER
     ================================================================ */
  function mountArcadeCertButton() {
    const progressWrap = $('.arcade-progress');
    if (!progressWrap || $('#arcadeCertBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'arcadeCertBtn';
    btn.type = 'button';
    btn.className = 'arcade-cert-btn';
    btn.addEventListener('click', () => {
      window.kommSound?.win?.();
      const prog = window.kommGetArcadeProgress?.() || { scores: {}, played: [] };
      const best = Math.max(0, ...Object.values(prog.scores || {}).map(Number));
      window.kommDownloadBadgeCard({
        title: 'CHỨNG NHẬN HOÀN THÀNH 6/6 NHIỆM VỤ',
        subtitle: `Điểm cao nhất: ${best.toLocaleString('vi-VN')} điểm`,
        highlight: 'Dừng · Không lan truyền · Lưu · Báo cáo · Chia sẻ',
        filename: 'chung-nhan-khong-mot-minh-6-game.png'
      });
    });
    progressWrap.append(btn);

    const refresh = () => {
      const prog = window.kommGetArcadeProgress?.() || { played: [] };
      const n = new Set(prog.played || []).size;
      const unlocked = n >= 6;
      btn.disabled = !unlocked;
      btn.textContent = unlocked
        ? '🏆 Tải chứng nhận hoàn thành 6/6'
        : `🔒 Hoàn thành ${n}/6 game để mở chứng nhận`;
    };
    refresh();
    // Quan sát #progressLabel để cập nhật trạng thái nút chứng nhận tự động
    const label = $('#progressLabel');
    if (label) {
      new MutationObserver(refresh).observe(label, { childList: true, characterData: true, subtree: true });
    }
  }

  function init() {
    updateSoundButton();
    const soundBtn = $('#soundToggle');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        try { localStorage.setItem(SOUND_KEY, soundEnabled ? '1' : '0'); } catch (_) {}
        updateSoundButton();
        if (soundEnabled) window.kommSound.good();
      });
    }
    mountArcadeCertButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
