// KFUPath v3.0 — My Moment: Local Personalized Canvas Video (WebM) & PNG Celebration Card
import { getCurrentLang, t, escapeHtml } from './i18n.js';
import { iconSvg } from './icons.js';
import { showToast } from './app-shell.js';

const VIDEO_DURATION_SEC = 12;

export class MyMomentStudio {
  constructor(container, profile, collegeInfo) {
    this.container = container;
    this.profile = profile;
    this.collegeInfo = collegeInfo || { color: '#9CEB32', name_ar: '', name_en: '' };
    this.customMessage = '';
    this.portraitImage = null;
    this.logoImage = null;

    this.playing = false;
    this.recording = false;
    this.elapsedSec = 0;
    this.rafId = null;
    this.lastTs = null;
    this.activeObjectUrl = null;

    this.loadLogo();
    this.render();
  }

  loadLogo() {
    const img = new Image();
    img.src = 'assets/kfupath-logo.png';
    img.onload = () => {
      this.logoImage = img;
      this.drawFrame(this.elapsedSec);
    };
  }

  setProfile(profile, collegeInfo) {
    this.profile = profile;
    this.collegeInfo = collegeInfo || this.collegeInfo;
    this.drawFrame(this.elapsedSec);
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.activeObjectUrl) URL.revokeObjectURL(this.activeObjectUrl);
  }

  detectVideoMime() {
    if (typeof window.MediaRecorder === 'undefined') return null;
    const candidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm'
    ];
    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    }
    return null;
  }

  render() {
    const lang = getCurrentLang();
    const supportedMime = this.detectVideoMime();
    const canRecord = Boolean(supportedMime && HTMLCanvasElement.prototype.captureStream);

    this.container.innerHTML = `
      <div class="panel" style="margin-top:20px;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
          <h3 style="margin:0;display:flex;align-items:center;gap:8px;">
            ${iconSvg('video')}
            <span>${escapeHtml(t('moment_title'))}</span>
          </h3>
          <span class="badge badge-lime">${lang === 'ar' ? 'توليد محلي على جهازك (12 ثانية)' : 'Generated locally on device (12s)'}</span>
        </div>

        <div class="moment-grid">
          <div class="moment-canvas-wrap">
            <canvas id="my-moment-canvas" class="moment-canvas" width="960" height="540" aria-label="${escapeHtml(t('moment_title'))}"></canvas>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label for="moment-msg-input" style="display:block;font-size:0.84rem;color:var(--text-secondary);margin-bottom:6px;">
                ${escapeHtml(t('moment_msg_placeholder'))}
              </label>
              <input type="text" id="moment-msg-input" class="input" maxlength="80" placeholder="${escapeHtml(t('moment_msg_placeholder'))}">
            </div>

            <div>
              <label for="moment-portrait-input" style="display:block;font-size:0.84rem;color:var(--text-secondary);margin-bottom:6px;">
                ${escapeHtml(t('moment_portrait'))}
              </label>
              <input type="file" id="moment-portrait-input" accept="image/*" class="input" style="padding:8px;">
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="moment-play">${iconSvg('play', 'icon-sm')} ${escapeHtml(t('moment_play'))}</button>
              <button type="button" class="btn btn-ghost btn-sm" id="moment-pause">${iconSvg('pause', 'icon-sm')} ${escapeHtml(t('moment_pause'))}</button>
              <button type="button" class="btn btn-ghost btn-sm" id="moment-replay">${iconSvg('replay', 'icon-sm')} ${escapeHtml(t('moment_replay'))}</button>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
              <button type="button" class="btn btn-primary" id="moment-record" ${canRecord ? '' : 'disabled'}>
                ${iconSvg('download', 'icon-sm')}
                <span>${escapeHtml(t('moment_record'))}</span>
              </button>
              <button type="button" class="btn btn-secondary" id="moment-card">
                ${iconSvg('download', 'icon-sm')}
                <span>${escapeHtml(t('moment_card'))}</span>
              </button>
            </div>

            <p id="moment-status" style="margin:0;font-size:0.8rem;color:var(--text-muted);" aria-live="polite">
              ${canRecord
                ? (lang === 'ar' ? `صيغة التسجيل المدعومة في متصفحك: ${supportedMime}` : `Browser recording ready: ${supportedMime}`)
                : (lang === 'ar'
                  ? 'تسجيل الفيديو غير مدعوم في هذا المتصفح (مثل بعض إصدارات Safari) — يمكنك تشغيل المعاينة المتحركة وتنزيل بطاقة التهنئة PNG بدلاً من ذلك.'
                  : 'Video recording is unsupported in this browser (e.g., some mobile Safari builds) — use the animated preview and PNG celebration card download.')}
            </p>
          </div>
        </div>
      </div>
    `;

    this.canvas = this.container.querySelector('#my-moment-canvas');
    this.ctx = this.canvas.getContext('2d');

    const msgInput = this.container.querySelector('#moment-msg-input');
    msgInput.addEventListener('input', () => {
      this.customMessage = msgInput.value.trim();
      this.drawFrame(this.elapsedSec);
    });

    const portraitInput = this.container.querySelector('#moment-portrait-input');
    portraitInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          this.portraitImage = img;
          this.drawFrame(this.elapsedSec);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    this.container.querySelector('#moment-play').addEventListener('click', () => { this.playing = true; this.startLoop(); });
    this.container.querySelector('#moment-pause').addEventListener('click', () => { this.playing = false; });
    this.container.querySelector('#moment-replay').addEventListener('click', () => { this.elapsedSec = 0; this.playing = true; this.startLoop(); });
    this.container.querySelector('#moment-card').addEventListener('click', () => this.downloadCardPng());
    this.container.querySelector('#moment-record').addEventListener('click', () => this.recordAndDownloadVideo(supportedMime));

    Promise.resolve(document.fonts?.ready).then(() => this.drawFrame(3.8));
  }

  drawFrame(sec) {
    const ctx = this.ctx;
    if (!ctx || !this.canvas) return;
    const W = this.canvas.width;
    const H = this.canvas.height;
    const lang = getCurrentLang();
    const isAr = lang === 'ar';
    const progress = Math.min(1, Math.max(0, sec / VIDEO_DURATION_SEC));
    const accent = this.collegeInfo?.color || '#9CEB32';

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#071E12');
    bg.addColorStop(0.55, '#103B24');
    bg.addColorStop(1, '#05150C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Celebratory subtle light particles (deterministic)
    for (let i = 0; i < 28; i++) {
      const px = ((i * 97 + sec * (18 + (i % 5) * 6)) % (W + 40)) - 20;
      const py = ((i * 61 + Math.sin(sec + i) * 28) % (H - 40)) + 20;
      const r = 2 + (i % 4);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(156,235,50,0.42)' : 'rgba(255,255,255,0.18)';
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // College accent top & bottom ribbons
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, W, 10);
    ctx.fillStyle = '#9CEB32';
    ctx.fillRect(0, H - 8, W * progress, 8);

    // Frame border
    ctx.strokeStyle = 'rgba(156,235,50,0.38)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    // Logo top corner
    if (this.logoImage) {
      ctx.drawImage(this.logoImage, isAr ? W - 180 : 48, 46, 130, 58);
    }

    // Batch badge
    ctx.save();
    ctx.direction = isAr ? 'rtl' : 'ltr';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9CEB32';
    ctx.font = '700 22px "IBM Plex Sans Arabic", "Segoe UI", sans-serif';
    const headerTxt = isAr ? 'جامعة الملك فهد للبترول والمعادن • دفعة 57' : 'KFUPM Graduation • Batch 57';
    ctx.fillText(headerTxt, W / 2, 128);

    // Optional local portrait circle
    const nameY = this.portraitImage ? 320 : 250;
    if (this.portraitImage) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, 210, 62, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(this.portraitImage, W / 2 - 62, 148, 124, 124);
      ctx.restore();
      ctx.strokeStyle = '#9CEB32';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(W / 2, 210, 64, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Animated fade/slide for Graduate Name
    const nameAlpha = Math.min(1, sec / 1.4 + 0.2);
    ctx.globalAlpha = nameAlpha;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 46px "IBM Plex Sans Arabic", "Segoe UI", sans-serif';
    const gradName = this.profile
      ? (isAr ? this.profile.name_ar : this.profile.name_en)
      : (isAr ? 'خريج دفعة 57' : 'Batch 57 Graduate');
    ctx.fillText(gradName, W / 2, nameY);

    // Degree & College
    ctx.fillStyle = '#D2E7DA';
    ctx.font = '600 24px "IBM Plex Sans Arabic", "Segoe UI", sans-serif';
    const degreeLine = this.profile
      ? (isAr ? `${this.profile.degree_ar} — ${this.profile.major_ar}` : `${this.profile.degree_en} — ${this.profile.major_en}`)
      : '';
    ctx.fillText(degreeLine, W / 2, nameY + 46);

    ctx.fillStyle = accent;
    ctx.font = '700 20px "IBM Plex Sans Arabic", "Segoe UI", sans-serif';
    const colLine = this.profile ? (isAr ? this.profile.college_ar : this.profile.college_en) : '';
    ctx.fillText(colLine, W / 2, nameY + 82);

    // Optional custom message
    if (this.customMessage) {
      ctx.fillStyle = '#FDE68A';
      ctx.font = '600 22px "IBM Plex Sans Arabic", "Segoe UI", sans-serif';
      ctx.fillText(`« ${this.customMessage} »`, W / 2, nameY + 124);
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#9AB8A6';
    ctx.font = '500 15px "IBM Plex Sans Arabic", "Segoe UI", sans-serif';
    ctx.fillText(
      isAr ? 'بطاقة وفيديو تذكاري محلي من KFUPath — نموذج تجريبي' : 'KFUPath Local Keepsake — Prototype Demo',
      W / 2,
      H - 42
    );
    ctx.restore();
  }

  startLoop() {
    if (this.rafId) return;
    this.lastTs = null;
    const tick = (ts) => {
      if (this.lastTs === null) this.lastTs = ts;
      const dt = Math.min(0.1, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      if (this.playing) {
        this.elapsedSec += dt;
        if (this.elapsedSec >= VIDEO_DURATION_SEC) {
          this.elapsedSec = VIDEO_DURATION_SEC;
          this.playing = false;
        }
        this.drawFrame(this.elapsedSec);
      }
      if (this.playing || this.recording) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  async downloadCardPng() {
    await Promise.resolve(document.fonts?.ready);
    this.drawFrame(4.5);
    const dataUrl = this.canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `KFUPath-Card-${this.profile?.id || 'Batch57'}.png`;
    a.click();
    showToast(getCurrentLang() === 'ar' ? 'تم تنزيل بطاقة التهنئة (PNG)' : 'Celebration card (PNG) downloaded');
  }

  async recordAndDownloadVideo(mimeType) {
    if (!mimeType || !this.canvas.captureStream || this.recording) return;
    await Promise.resolve(document.fonts?.ready);

    const statusEl = this.container.querySelector('#moment-status');
    const recBtn = this.container.querySelector('#moment-record');
    const lang = getCurrentLang();

    this.recording = true;
    recBtn.disabled = true;
    statusEl.textContent = lang === 'ar' ? 'جارٍ تسجيل فيديو 12 ثانية محلياً...' : 'Recording 12-second video locally...';

    const stream = this.canvas.captureStream(30);
    const chunks = [];
    const recorder = new MediaRecorder(stream, { mimeType });

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      stream.getTracks().forEach((tr) => tr.stop());
      const blob = new Blob(chunks, { type: mimeType });
      if (this.activeObjectUrl) URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = this.activeObjectUrl;
      a.download = `KFUPath-MyMoment-${this.profile?.id || 'Batch57'}.webm`;
      a.click();

      this.recording = false;
      this.playing = false;
      recBtn.disabled = false;
      statusEl.textContent = lang === 'ar' ? 'اكتمل تنزيل الفيديو بصيغة WebM!' : 'WebM video downloaded!';
      showToast(statusEl.textContent);
    };

    this.elapsedSec = 0;
    this.playing = true;
    this.startLoop();
    recorder.start(250);

    setTimeout(() => {
      if (recorder.state === 'recording') recorder.stop();
    }, VIDEO_DURATION_SEC * 1000);
  }
}
