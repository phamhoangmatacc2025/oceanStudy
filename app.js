/* ==========================================================================
   Học Cùng Hoàng — Complete Engine (Auth Gate · VietQR 2k · Admin Panel ·
   Auto Study Docs · Multi-format File/Image Studio · 3-part Quiz Runner)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'hoccunghoang_pro_v2';
  const FULL_DURATION_MS = 14 * 24 * 60 * 60 * 1000; // Gói 15k dùng trong 2 tuần (14 ngày)
  // Dán URL Web App Google Apps Script (/exec) vào đây khi đưa web lên Internet để MỌI học sinh tự kết nối về Google Sheets của bạn:
  const DEFAULT_CLOUD_API_URL = 'https://script.google.com/macros/s/AKfycbxvL30m3cMYphlJyIbKX0HWu_Ij6iLm32ZfplyWqBWmQfvvYfpXrrGatad6PXMEp1p7Ig/exec';
  const DAILY_GOAL = 10;
  const LETTERS = ['A', 'B', 'C', 'D'];
  const D = window.HCH_DATA;

  const defaultState = {
    theme: 'light',
    themeMode: 'light', // light | dark | auto
    customColors: { primary: '', secondary: '', bg: '', btn: '' },
    sound: true,
    notifications: true,
    settings: {
      bankId: 'MB',
      accountNo: '0398328943',
      accountName: 'PHAM MINH HOANG',
      customQrImage: 'qr-pham-minh-hoang.png',
      priceQuizVnd: 2000,
      priceQuizOriginalVnd: 5000,
      promoQuizEnabled: false,
      promoQuizStart: '',
      promoQuizEnd: '',
      priceFullVnd: 15000,
      priceFullOriginalVnd: 30000,
      promoFullEnabled: true,
      promoFullStart: '',
      promoFullEnd: '',
      fullDurationDays: 14,
      adminPass: 'hoang2026',
      zaloContact: 'Liên hệ Phạm Minh Hoàng (0398328943) để được duyệt nhanh!',
      announceText: '',
      announceEnabled: false,
      cloudApiUrl: DEFAULT_CLOUD_API_URL,
      webhookToken: ''
    },
    promoCoupons: [
      { id: 'cp-share20', code: 'CHIASE20', discountType: 'percent', value: 20, target: 'all', note: 'Ưu đãi 20% khi chia sẻ bạn bè', createdAt: 0 }
    ],
    pendingShareDiscount: null,
    priceHistory: [],
    adminLogs: [],
    guestOrders: [],
    processedOrderIds: [],
    users: [
      {
        id: 'u-demo-pending',
        fullName: 'Huỳnh Thị Ny',
        username: 'thinycute',
        password: '1234',
        className: '12A1 · THPTQG',
        role: 'student',
        plan: 'quiz', // quiz (2k) | full (15k)
        status: 'pending', // pending | approved | blocked
        method: 'vietqr',
        paidAmount: 2000,
        memo: 'HCH2K-THINYCUTE',
        txNote: 'Ví dụ học viên chờ duyệt Gói Đề ôn 2.000đ (Admin bấm Duyệt 2k / 15k để test!)',
        receiptImg: null,
        unlockedDeckIds: [],
        quizCredits: 1,
        extra2kRequest: null,
        createdAt: Date.now() - 3600000
      }
    ],
    licenseCodes: [
      {
        id: 'code-starter-2k',
        code: 'HOANG-2K',
        plan: 'quiz',
        note: 'Mã test Gói Đề ôn có sẵn (2.000đ)',
        maxUses: 50,
        usedCount: 0,
        createdAt: Date.now()
      },
      {
        id: 'code-starter-15k',
        code: 'HOANG-15K',
        plan: 'full',
        note: 'Mã test Gói Toàn hệ thống (15.000đ)',
        maxUses: 50,
        usedCount: 0,
        createdAt: Date.now()
      }
    ],
    currentSessionUser: null, // { id, username, fullName, role, plan, isDemo, className }
    totalPoints: 0,
    streakDays: 0,
    lastStudyDate: null,
    dailyCount: 0,
    dailyDate: getTodayStr(),
    customDecks: [],
    uploadedDocs: [],
    history: [],
    wrongBank: [],
    supportGuestId: null,
    supportThreads: [
      {
        id: 'u-demo-pending',
        userId: 'u-demo-pending',
        username: 'thinycute',
        fullName: 'Huỳnh Thị Ny',
        grade: '12',
        plan: 'quiz',
        topic: 'Chưa được duyệt',
        unreadForAdmin: 1,
        unreadForUser: 0,
        status: 'open',
        updatedAt: Date.now() - 1800000,
        messages: [
          {
            id: 'msg-demo-1',
            sender: 'user',
            text: 'Chào Admin Hoàng ạ! Mình đã gửi xác nhận chuyển khoản gói 2.000đ (mã HCH2K-THINYCUTE), nhờ Admin kiểm tra duyệt giúp mình nha 💙',
            image: null,
            createdAt: Date.now() - 1800000
          }
        ]
      }
    ]
  };

  let state = loadState();
  let homeGrade = 'all'; // 'all' | 'thcs' | 'thpt' | '6'..'12'
  let homeSubject = 'all'; // 'all' | canonical subject key
  let subjectSearch = '';
  let docGrade = 'all';
  let adminContentGrade = 'all';
  let deckFilter = 'all';
  let deckTypeFilter = 'all';
  let deckCountFilter = 'all';
  let deckSearch = '';
  let vaultSearch = '';
  let vaultGradeFilter = 'all';
  let adminVaultSearch = '';
  let adminRevPeriod = 'all';
  let activeCouponDiscount = null;
  let docFilter = 'all';
  let docSearch = '';
  let adminUserFilter = 'all';
  let adminPlanFilter = 'all'; // 'all' | 'quiz' | 'full' | 'upgrade'
  let adminUserGrade = 'all';
  let adminUserSearch = '';
  let adminChatFilter = 'all'; // 'all' | 'unread' | 'open' | 'resolved'
  let adminChatSearch = '';
  let activeAdminThreadId = null;
  let pendingUserChatImg = null;
  let pendingAdminChatImg = null;
  let quoteIdx = Math.floor(Math.random() * D.QUOTES.length);
  let wishIdx = Math.floor(Math.random() * D.DAILY_WISHES.length);

  // Studio draft state
  let editingDeckId = null;
  let uploadedImages = [];
  let draftQuestions = [];
  let fileResults = [];
  let lastExtractedText = '';
  let lastExtractedExt = '';
  let lastExtractedName = '';

  // Active modals / quiz
  let pendingPaymentUser = null;
  let pendingPaymentDeck = null;
  let pendingReceiptData = null;
  let activeQrMode = 'custom';
  let activeDynamicQrUrl = '';
  let paymentPollTimer = null;
  let cloudTransactions = [];
  let activeDocModalItem = null;
  let session = null;
  let timerInterval = null;
  let resultFilter = 'all';
  let lastResultData = null;
  let confirmCallback = null;

  /* -------------------- HELPERS -------------------- */
  function $(id) { return document.getElementById(id); }

  function getTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function genId(prefix = 'id') {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatInlineBold(text) {
    return escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  function formatVnd(n) {
    return `${(Number(n) || 0).toLocaleString('vi-VN')}đ`;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function slugify(str) {
    return String(str || 'hoc-cung-hoang')
      .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'hoc-cung-hoang';
  }

  function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderMath(root) {
    if (!root || typeof window.renderMathInElement !== 'function') return;
    try {
      window.renderMathInElement(root, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: true }
        ],
        throwOnError: false
      });
    } catch { /* ignore */ }
  }

  function ensureDailyDate() {
    const today = getTodayStr();
    if (state.dailyDate !== today) {
      state.dailyDate = today;
      state.dailyCount = 0;
    }
  }

  function normalizeAccountNo(acc) {
    const clean = String(acc || '').replace(/\s+/g, '').replace(/^'+/, '');
    if (!clean) return '0398328943';
    // Google Sheets strips leading '0' from Vietnamese phone-number bank accounts (e.g. 0398328943 -> 398328943)
    if (/^[35789]\d{8}$/.test(clean)) return `0${clean}`;
    return clean;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      const merged = {
        ...structuredClone(defaultState),
        ...parsed,
        settings: { ...defaultState.settings, ...(parsed.settings || {}) }
      };
      ['users', 'licenseCodes', 'customDecks', 'uploadedDocs', 'history', 'wrongBank', 'supportThreads'].forEach((k) => {
        if (!Array.isArray(merged[k])) merged[k] = structuredClone(defaultState[k]);
      });
      if (!Array.isArray(merged.promoCoupons) || merged.promoCoupons.length === 0) {
        merged.promoCoupons = structuredClone(defaultState.promoCoupons);
      }
      // Backward compatibility for older localStorage snapshots
      if (merged.settings.priceQuizVnd == null) merged.settings.priceQuizVnd = 2000;
      if (merged.settings.priceFullVnd == null) merged.settings.priceFullVnd = 15000;
      if (!merged.settings.accountNo || merged.settings.accountNo === '0123456789') {
        merged.settings.bankId = 'MB';
        merged.settings.accountNo = '0398328943';
        merged.settings.accountName = 'PHAM MINH HOANG';
        merged.settings.zaloContact = 'Liên hệ Phạm Minh Hoàng (0398328943) để được duyệt nhanh!';
      } else {
        merged.settings.accountNo = normalizeAccountNo(merged.settings.accountNo);
      }
      if (!merged.settings.customQrImage) merged.settings.customQrImage = 'qr-pham-minh-hoang.png';
      if (!merged.settings.cloudApiUrl && DEFAULT_CLOUD_API_URL) merged.settings.cloudApiUrl = DEFAULT_CLOUD_API_URL;
      merged.users = merged.users.map((u) => {
        const plan = u.plan === 'full' ? 'full' : 'quiz';
        const unlocked = Array.isArray(u.unlockedDeckIds) ? u.unlockedDeckIds : [];
        const credits = u.quizCredits != null ? Math.max(0, Number(u.quizCredits) || 0) : (plan === 'quiz' && unlocked.length === 0 ? 1 : 0);
        return {
          ...u,
          plan,
          grade: normalizeGrade(u.grade || inferGradeFromText(u.className || u.username || '')),
          unlockedDeckIds: unlocked,
          quizCredits: credits,
          fullExpiresAt: u.fullExpiresAt ? Number(u.fullExpiresAt) : (plan === 'full' && u.status === 'approved' ? (Date.now() + FULL_DURATION_MS) : 0),
          extra2kRequest: u.extra2kRequest || null
        };
      });
      merged.customDecks = merged.customDecks.map((d) => ({
        ...d,
        grade: normalizeGrade(d.grade || inferGradeFromText(`${d.title || ''} ${d.subject || ''}`)),
        subjectKey: normalizeSubjectKey(d.subjectKey || d.subject || ''),
        tier: d.tier === 'full' ? 'full' : 'quiz'
      }));
      merged.uploadedDocs = merged.uploadedDocs.map((doc) => ({
        ...doc,
        grade: normalizeGrade(doc.grade || inferGradeFromText(`${doc.title || ''} ${doc.subject || ''}`))
      }));
      merged.licenseCodes = merged.licenseCodes.map((c) => ({ ...c, plan: c.plan === 'full' ? 'full' : 'quiz' }));
      if (merged.dailyDate !== getTodayStr()) {
        merged.dailyDate = getTodayStr();
        merged.dailyCount = 0;
      }
      return merged;
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      showToast('Bộ nhớ trình duyệt sắp đầy! Hãy xóa bớt ảnh dung lượng lớn hoặc tài liệu cũ.', 'warn');
      return false;
    }
  }

  /* -------------------- GOOGLE SHEETS CLOUD SYNC (0đ) -------------------- */
  function getCloudUrl() {
    return String(state.settings.cloudApiUrl || DEFAULT_CLOUD_API_URL || '').trim();
  }
  function isCloudEnabled() {
    return /^https:\/\/script\.google\.com\/macros\/s\//i.test(getCloudUrl());
  }
  function updateCloudStatusBadge(text, ok = null) {
    const el = $('cloud-status-badge');
    if (!el) return;
    el.textContent = text;
    el.className = `tag ${ok === true ? 'tag-plan-full' : ok === false ? 'tag-lock' : ''}`;
  }
  async function cloudCall(action, payload = {}, needsAdminKey = false) {
    const url = getCloudUrl();
    if (!isCloudEnabled()) return { ok: false, offline: true, error: 'Chưa gắn URL Google Apps Script.' };
    const body = { action, ...payload };
    if (needsAdminKey) body.adminKey = state.settings.adminPass || 'hoang2026';
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    });
    return res.json();
  }
  async function pullFromCloud(silent = false) {
    if (!isCloudEnabled()) return false;
    try {
      const data = await cloudCall('adminSyncPull', {}, true);
      if (!data.ok) {
        updateCloudStatusBadge('Lỗi quyền / mật khẩu Admin', false);
        if (!silent) showToast(data.error || 'Không tải được dữ liệu từ Google Sheets.', 'error');
        return false;
      }
      if (data.settings) {
        state.settings = { ...state.settings, ...data.settings };
        state.settings.accountNo = normalizeAccountNo(state.settings.accountNo);
      }
      if (Array.isArray(data.transactions)) cloudTransactions = data.transactions;
      if (Array.isArray(data.users)) state.users = data.users.map((u) => ({ ...u, plan: u.plan === 'full' ? 'full' : 'quiz', grade: normalizeGrade(u.grade || '12') }));
      if (Array.isArray(data.licenseCodes)) state.licenseCodes = data.licenseCodes;
      if (Array.isArray(data.supportThreads)) state.supportThreads = data.supportThreads;
      if (Array.isArray(data.customDecks)) state.customDecks = data.customDecks;
      if (Array.isArray(data.uploadedDocs)) state.uploadedDocs = data.uploadedDocs;
      saveState();
      updateGateUI();
      if (isAdmin()) renderAdmin();
      updateCloudStatusBadge('🟢 Đã đồng bộ Google Sheets', true);
      if (!silent) showToast('Đã tải toàn bộ dữ liệu mới nhất từ Google Sheets!', 'success');
      return true;
    } catch {
      updateCloudStatusBadge('⚠️ Mất kết nối mạng', false);
      if (!silent) showToast('Không kết nối được Google Sheets (kiểm tra mạng hoặc URL /exec).', 'warn');
      return false;
    }
  }
  async function syncPublicContentFromCloud() {
    if (!isCloudEnabled()) return;
    try {
      const data = await cloudCall('getPublicContent');
      if (!data.ok) return;
      if (data.settings) {
        state.settings = { ...state.settings, ...data.settings };
        state.settings.accountNo = normalizeAccountNo(state.settings.accountNo);
      }
      if (Array.isArray(data.customDecks) && data.customDecks.length) state.customDecks = data.customDecks;
      if (Array.isArray(data.uploadedDocs) && data.uploadedDocs.length) state.uploadedDocs = data.uploadedDocs;
      saveState();
      updateGateUI();
      if ($('view-home').classList.contains('active')) renderHome();
      if ($('view-docs').classList.contains('active')) renderDocs();
    } catch { /* fallback local */ }
  }

  function showToast(msg, type = 'info') {
    const wrap = $('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function openLightbox(src, caption = '') {
    $('lightbox-img').src = src;
    $('lightbox-caption').textContent = caption;
    $('lightbox-modal').hidden = false;
  }

  function openConfirm(title, message, onOk) {
    $('confirm-title').textContent = title;
    $('confirm-message').textContent = message;
    confirmCallback = onOk;
    $('confirm-modal').hidden = false;
  }

  function closeAllModals() {
    stopPaymentPolling();
    ['payment-modal', 'doc-modal', 'lightbox-modal', 'name-modal', 'confirm-modal', 'profile-modal', 'support-chat-modal'].forEach((id) => {
      const el = $(id); if (el) el.hidden = true;
    });
    confirmCallback = null;
  }

  function isAnyModalOpen() {
    return ['payment-modal', 'doc-modal', 'lightbox-modal', 'name-modal', 'confirm-modal', 'profile-modal', 'support-chat-modal'].some((id) => !$(id).hidden);
  }

  /* -------------------- SOUND & CONFETTI -------------------- */
  let audioCtx = null;
  function playTone(type) {
    if (!state.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      if (type === 'celebrate') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          const o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(audioCtx.destination);
          g.gain.setValueAtTime(0.08, now + i * 0.08);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);
          o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.38);
        });
        return;
      }
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.connect(g); g.connect(audioCtx.destination);
      if (type === 'correct') {
        o.type = 'sine'; o.frequency.setValueAtTime(523.25, now); o.frequency.exponentialRampToValueAtTime(784, now + 0.12);
      } else {
        o.type = 'triangle'; o.frequency.setValueAtTime(240, now); o.frequency.linearRampToValueAtTime(170, now + 0.18);
      }
      g.gain.setValueAtTime(0.11, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      o.start(now); o.stop(now + 0.28);
    } catch { /* ignore */ }
  }

  function launchConfetti() {
    const canvas = $('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const colors = ['#0284c7', '#0ea5e9', '#22d3ee', '#10b981', '#fbbf24', '#38bdf8'];
    const parts = Array.from({ length: 100 }, () => ({
      x: Math.random() * canvas.width, y: -20 - Math.random() * 100,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, color: pickRandom(colors),
      vx: -2 + Math.random() * 4, vy: 2.6 + Math.random() * 4, rot: Math.random() * 6.28, vr: -0.14 + Math.random() * 0.28, life: 1
    }));
    let f = 0;
    (function tick() {
      f++; ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      parts.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.rot += p.vr;
        if (f > 85) p.life -= 0.02;
        if (p.life > 0 && p.y < canvas.height + 24) {
          alive++; ctx.save(); ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
        }
      });
      if (alive > 0 && f < 170) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    })();
  }

  /* -------------------- THEME, COLOR CUSTOMIZER & SOUND -------------------- */
  function resolveThemeMode() {
    const mode = state.themeMode || state.theme || 'light';
    if (mode === 'auto') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return mode === 'dark' ? 'dark' : 'light';
  }
  function applyCustomColors() {
    const c = state.customColors || {};
    const root = document.documentElement;
    if (c.primary) root.style.setProperty('--primary', c.primary);
    else root.style.removeProperty('--primary');
    if (c.secondary) root.style.setProperty('--aqua', c.secondary);
    else root.style.removeProperty('--aqua');
    if (c.bg && resolveThemeMode() === 'light') root.style.setProperty('--bg', c.bg);
    else root.style.removeProperty('--bg');
    if (c.btn) root.style.setProperty('--primary-hover', c.btn);
    else root.style.removeProperty('--primary-hover');
  }
  function applyTheme() {
    const resolved = resolveThemeMode();
    state.theme = resolved;
    document.documentElement.setAttribute('data-theme', resolved);
    const dark = resolved === 'dark';
    $('icon-moon').hidden = dark;
    $('icon-sun').hidden = !dark;
    applyCustomColors();
  }
  function applySoundUI() {
    $('icon-sound-on').hidden = !state.sound;
    $('icon-sound-off').hidden = state.sound;
  }
  function applyNotifUI() {
    const btn = $('btn-notif-toggle');
    if (!btn) return;
    const on = state.notifications !== false;
    btn.style.opacity = on ? '1' : '0.5';
    btn.title = on ? 'Thông báo đang BẬT (bấm để tắt)' : 'Thông báo đang TẮT (bấm để bật)';
  }
  function sendBrowserNotification(title, body) {
    if (state.notifications === false) return;
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification(title, { body }); } catch { /* ignore */ }
    }
  }

  /* -------------------- AUTH GATE, 2K/15K TIERS & VIETQR -------------------- */
  function normalizeGrade(g) {
    const s = String(g || '').trim();
    return ['6', '7', '8', '9', '10', '11', '12'].includes(s) ? s : '12';
  }
  function inferGradeFromText(text) {
    const s = String(text || '').toLowerCase();
    for (const g of ['6', '7', '8', '9', '10', '11', '12']) {
      const re = new RegExp(`(?:lớp|khối|toán|văn|anh|lý|lí|hóa|sinh|sử|địa|khtn)\\s*${g}\\b|\\b${g}[a-z]\\d*`);
      if (re.test(s)) return g;
    }
    return '';
  }
  function gradeBadgeHtml(g) {
    const gr = normalizeGrade(g);
    return `<span class="tag tag-grade-${gr}">Lớp ${gr}</span>`;
  }
  function normalizeSubjectKey(subjectStr) {
    const raw = String(subjectStr || '').trim();
    const s = raw.toLowerCase();
    if (/toán|toan|math/.test(s)) return 'Toán';
    if (/ngữ văn|ngu van|\bvăn\b|van hoc|lit/.test(s)) return 'Ngữ văn';
    if (/tiếng anh|tieng anh|english|\banh\b/.test(s)) return 'Tiếng Anh';
    if (/vật l[íý]|vat l[iy]|\bl[íý]\b/.test(s)) return 'Vật lí';
    if (/hóa|hoa hoc/.test(s)) return 'Hóa học';
    if (/sinh học|sinh hoc|\bsinh\b/.test(s)) return 'Sinh học';
    if (/lịch sử|lich su|\bsử\b/.test(s)) return 'Lịch sử';
    if (/địa l[íý]|dia l[iy]|\bđịa\b/.test(s)) return 'Địa lí';
    if (/gdkt|kinh tế|pháp luật/.test(s)) return 'GDKT&PL';
    if (/tin học|tin hoc|\btin\b/.test(s)) return 'Tin học';
    if (/công nghệ|cong nghe/.test(s)) return 'Công nghệ';
    if (/khtn|khoa học tự nhiên/.test(s)) return 'KHTN';
    if (/lịch sử.*địa|sử.*địa/.test(s)) return 'Lịch sử & Địa lí';
    if (/gdcd|giáo dục công dân/.test(s)) return 'GDCD';
    if (/khoa học|khoa hoc/.test(s)) return 'Khoa học';
    return raw.replace(/\s+(6|7|8|9|10|11|12)\b/g, '').trim() || 'Tổng hợp';
  }
  function getSubjectsForGrade(grade) {
    const cat = D.SUBJECT_CATALOG || {};
    if (['6', '7', '8', '9', '10', '11', '12'].includes(grade)) {
      return [...(cat[grade] || [])];
    }
    const grades = grade === 'thcs' ? ['9', '8', '7', '6']
      : grade === 'thpt' ? ['12', '11', '10']
      : ['12', '11', '10', '9', '8', '7', '6'];
    const map = new Map();
    grades.forEach((g) => {
      (cat[g] || []).forEach((s) => {
        if (!map.has(s.key)) map.set(s.key, { ...s, name: s.key });
      });
    });
    return [...map.values()];
  }
  function getCurrentUserRecord() {
    if (!state.currentSessionUser || isAdmin() || isDemo()) return null;
    return state.users.find((u) => u.id === state.currentSessionUser.id) || null;
  }
  function isDeckUnlockedForQuizUser(deck, rec) {
    if (!rec) return false;
    const arr = Array.isArray(rec.unlockedDeckIds) ? rec.unlockedDeckIds : [];
    return arr.includes(deck.id);
  }
  function getQuizCredits(rec) {
    if (!rec) return 0;
    if (rec.quizCredits != null) return Math.max(0, Number(rec.quizCredits) || 0);
    const arr = Array.isArray(rec.unlockedDeckIds) ? rec.unlockedDeckIds : [];
    return arr.length === 0 ? 1 : 0;
  }
  function getDeckAccessState(deck) {
    if (isAdmin() || getUserPlan() === 'full') return { allowed: true, reason: 'full' };
    if (isDemo()) {
      return deck.isFreeDemo ? { allowed: true, reason: 'demo' } : { allowed: false, reason: 'demo_locked' };
    }
    if (deck.tier === 'full') return { allowed: false, reason: 'need_15k' };
    const rec = getCurrentUserRecord();
    if (isDeckUnlockedForQuizUser(deck, rec)) return { allowed: true, reason: 'unlocked' };
    if (rec?.extra2kRequest?.deckId === deck.id) return { allowed: false, reason: 'pending_extra2k' };
    if (getQuizCredits(rec) > 0) return { allowed: false, reason: 'use_credit' };
    return { allowed: false, reason: 'need_extra2k' };
  }
  function populateStudioSubjectSelect(grade, selectedValue = '') {
    const sel = $('deck-subject-select');
    const customInp = $('deck-subject-input');
    if (!sel) return;
    const g = normalizeGrade(grade || '12');
    const list = getSubjectsForGrade(g);
    const targetKey = selectedValue ? normalizeSubjectKey(selectedValue) : '';
    sel.innerHTML = list.map((s) => `<option value="${escapeHtml(s.key)}">${s.emoji} ${escapeHtml(s.name)}</option>`).join('')
      + `<option value="__custom__">➕ Môn / chủ đề khác...</option>`;
    if (targetKey && list.some((s) => s.key === targetKey)) {
      sel.value = targetKey;
      if (customInp) { customInp.hidden = true; customInp.value = ''; }
    } else if (selectedValue && targetKey && targetKey !== 'Tổng hợp') {
      sel.value = '__custom__';
      if (customInp) { customInp.hidden = false; customInp.value = selectedValue; }
    } else {
      if (customInp) { customInp.hidden = true; customInp.value = ''; }
    }
  }
  function isAdmin() { return state.currentSessionUser?.role === 'admin'; }
  function isDemo() { return Boolean(state.currentSessionUser?.isDemo); }
  function isAwaitingApproval(u) { return Boolean(u && (u.status === 'pending' || u.upgradeRequest || u.extra2kRequest)); }
  function syncSessionWithUserRecord() {
    if (!state.currentSessionUser || isAdmin() || isDemo()) return;
    const rec = state.users.find((u) => u.id === state.currentSessionUser.id);
    if (!rec) return;
    if (rec.status !== 'approved') {
      state.currentSessionUser = null;
      saveState();
      return;
    }
    state.currentSessionUser.plan = rec.plan === 'full' ? 'full' : 'quiz';
    state.currentSessionUser.fullName = rec.fullName;
    state.currentSessionUser.grade = normalizeGrade(rec.grade || inferGradeFromText(rec.className || ''));
  }
  function isFullExpired(rec) {
    if (!rec || rec.plan !== 'full') return false;
    const exp = Number(rec.fullExpiresAt) || 0;
    return exp > 0 && Date.now() > exp;
  }
  function formatRemainingFull(rec) {
    if (!rec || rec.plan !== 'full') return '';
    const exp = Number(rec.fullExpiresAt) || 0;
    if (!exp) return '2 tuần (14 ngày)';
    const diff = exp - Date.now();
    if (diff <= 0) return `Đã hết hạn (${new Date(exp).toLocaleDateString('vi-VN')})`;
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    if (days > 0) return `Còn ${days} ngày ${hours} giờ (đến ${new Date(exp).toLocaleDateString('vi-VN')})`;
    const mins = Math.max(1, Math.floor((diff % (60 * 60 * 1000)) / 60000));
    return `Còn ${hours} giờ ${mins} phút`;
  }
  function getUserPlan() {
    if (isAdmin()) return 'admin';
    if (isDemo()) return 'demo';
    const rec = getCurrentUserRecord();
    if (state.currentSessionUser?.plan === 'full') {
      return isFullExpired(rec) ? 'quiz' : 'full';
    }
    return 'quiz';
  }
  function canUseFullSystem() { return isAdmin() || getUserPlan() === 'full'; }
  function isPromoActiveFor(plan) {
    const s = state.settings || {};
    const enabled = plan === 'full' ? Boolean(s.promoFullEnabled) : Boolean(s.promoQuizEnabled);
    if (!enabled) return false;
    const now = Date.now();
    const startStr = plan === 'full' ? s.promoFullStart : s.promoQuizStart;
    const endStr = plan === 'full' ? s.promoFullEnd : s.promoQuizEnd;
    if (startStr && now < new Date(startStr).getTime()) return false;
    if (endStr && now > new Date(`${endStr}T23:59:59`).getTime()) return false;
    return true;
  }
  function getOriginalPlanPrice(plan) {
    const s = state.settings || {};
    return plan === 'full'
      ? (Number(s.priceFullOriginalVnd) || 30000)
      : (Number(s.priceQuizOriginalVnd) || 5000);
  }
  function getFullDurationMs() {
    const days = Math.max(1, Number(state.settings?.fullDurationDays) || 14);
    return days * 24 * 60 * 60 * 1000;
  }
  function getPlanPrice(plan) {
    const s = state.settings || {};
    if (plan === 'full') {
      if (isPromoActiveFor('full')) return Number(s.priceFullVnd) || 15000;
      return Number(s.priceFullOriginalVnd) || Number(s.priceFullVnd) || 15000;
    }
    if (isPromoActiveFor('quiz')) return Number(s.priceQuizVnd) || 2000;
    return Number(s.priceQuizVnd) || 2000;
  }
  function getDeckPrice(deck) {
    if (deck && Number(deck.customPrice) > 0) return Number(deck.customPrice);
    return getPlanPrice('quiz');
  }
  function formatPriceWithPromoHtml(plan) {
    const cur = getPlanPrice(plan);
    const orig = getOriginalPlanPrice(plan);
    if (isPromoActiveFor(plan) && orig > cur) {
      const endStr = plan === 'full' ? state.settings?.promoFullEnd : state.settings?.promoQuizEnd;
      return `<span class="price-strike">${formatVnd(orig)}</span><strong>${formatVnd(cur)}</strong>${endStr ? `<span class="promo-badge">KM đến ${new Date(endStr).toLocaleDateString('vi-VN')}</span>` : `<span class="promo-badge">Ưu đãi</span>`}`;
    }
    return `<strong>${formatVnd(cur)}</strong>`;
  }
  function logAdminAction(action, detail) {
    if (!Array.isArray(state.adminLogs)) state.adminLogs = [];
    state.adminLogs.unshift({
      id: genId('log'),
      action,
      detail,
      actor: state.currentSessionUser?.fullName || 'Admin',
      createdAt: Date.now()
    });
    if (state.adminLogs.length > 200) state.adminLogs = state.adminLogs.slice(0, 200);
  }
  function getPlanLabel(plan) {
    if (plan === 'admin') return '🛡️ Admin · Phạm Hoàng';
    if (plan === 'full') {
      const rec = getCurrentUserRecord();
      const rem = rec?.fullExpiresAt ? ` · ${formatRemainingFull(rec)}` : ' · 2 tuần';
      return `🚀 Toàn HT (${formatVnd(getPlanPrice('full'))}${rem})`;
    }
    if (plan === 'quiz') {
      const rec = getCurrentUserRecord();
      if (rec?.plan === 'full' && isFullExpired(rec)) return `⏰ Hết hạn 15k (2 tuần)`;
      return `📝 Đề ôn 2k (vô hạn đề đã mở)`;
    }
    return '👀 Xem thử miễn phí';
  }
  function getDisplayName() { return state.currentSessionUser?.fullName || 'Bạn học'; }

  function openUpgradeToFull() {
    if (isDemo()) {
      state.currentSessionUser = null;
      saveState();
      updateGateUI();
      setAuthTab('register');
      return;
    }
    const u = state.users.find((x) => x.id === state.currentSessionUser?.id);
    if (!u) {
      showToast('Hãy đăng ký hoặc nhập mã HOANG-15K để mở gói Toàn hệ thống!', 'warn');
      return;
    }
    openPaymentModal(u, 'full');
  }

  function updateGateUI() {
    syncSessionWithUserRecord();
    const qStr = formatVnd(getPlanPrice('quiz'));
    const fStr = formatVnd(getPlanPrice('full'));
    $('reg-price-quiz-label').textContent = qStr;
    $('reg-price-full-label').textContent = fStr;
    $('code-price-quiz-label').textContent = qStr;
    $('code-price-full-label').textContent = fStr;
    $('studio-lock-price').textContent = fStr;
    $('btn-studio-upgrade').textContent = `🚀 Nâng cấp Gói ${fStr} (VietQR)`;
    $('gate-wish-text').textContent = D.DAILY_WISHES[wishIdx % D.DAILY_WISHES.length].replaceAll('{name}', 'bạn');
    $('gate-stats-inline').textContent = `Đã sẵn sàng ${getAllDecks().length} bộ đề · ${getAllDocs().length} tài liệu học tập`;

    const loggedIn = Boolean(state.currentSessionUser);
    $('gate-screen').hidden = loggedIn;
    $('app-shell').hidden = !loggedIn;
    if (loggedIn) {
      const admin = isAdmin();
      const plan = getUserPlan();
      $('nav-admin-btn').hidden = !admin;
      $('mnav-admin-btn').hidden = !admin;
      $('btn-hero-admin').hidden = !admin;
      $('header-user-name').textContent = getDisplayName();
      $('header-avatar').textContent = getDisplayName().trim().charAt(0).toUpperCase() || 'H';
      $('user-role-chip').textContent = getPlanLabel(plan);

      const banner = $('home-demo-banner');
      if (isDemo()) {
        banner.hidden = false;
        $('banner-icon').textContent = '🔓';
        $('banner-title').textContent = 'Bạn đang ở chế độ Xem thử miễn phí';
        $('banner-desc').innerHTML = `Gói <strong>Đề ôn có sẵn: ${qStr}</strong> · Gói <strong>Toàn hệ thống: ${fStr}</strong> (tài liệu, tải file Word/PPT/PDF/OCR &amp; đăng đề).`;
        $('btn-demo-unlock').textContent = 'Mở khóa ngay';
      } else if (plan === 'full') {
        const curRec = getCurrentUserRecord();
        if (curRec?.fullExpiresAt) {
          banner.hidden = false;
          const diff = Number(curRec.fullExpiresAt) - Date.now();
          $('banner-icon').textContent = diff <= 3 * 24 * 60 * 60 * 1000 ? '⏰' : '🚀';
          $('banner-title').textContent = `Gói Toàn hệ thống (${fStr} / 2 tuần) — ${formatRemainingFull(curRec)}`;
          $('banner-desc').innerHTML = `Bạn đang được mở <strong>TẤT CẢ đề, mọi môn, Kho tài liệu &amp; Studio tải file</strong>. Gia hạn sớm sẽ được <strong>cộng dồn thêm +14 ngày</strong>!`;
          $('btn-demo-unlock').textContent = `Gia hạn +2 tuần (${fStr})`;
        } else {
          banner.hidden = true;
        }
      } else if (plan === 'quiz') {
        const curRec = getCurrentUserRecord();
        const unlockedCount = Array.isArray(curRec?.unlockedDeckIds) ? curRec.unlockedDeckIds.length : 0;
        const credits = getQuizCredits(curRec);
        const expiredFull = Boolean(curRec?.plan === 'full' && isFullExpired(curRec));
        banner.hidden = false;
        if (curRec?.upgradeRequest) {
          $('banner-icon').textContent = '⏳';
          $('banner-title').textContent = `Đã gửi yêu cầu ${expiredFull ? 'gia hạn' : 'nâng cấp'} Toàn hệ thống (${fStr} / 2 tuần)`;
          $('banner-desc').innerHTML = `Yêu cầu &amp; biên lai đã gửi tới hệ thống. Vui lòng <strong>chờ Admin Phạm Minh Hoàng duyệt</strong> để mở khóa tất cả môn, kho tài liệu &amp; Studio tải file!`;
          $('btn-demo-unlock').textContent = 'Xem / gửi lại biên lai';
        } else if (expiredFull) {
          $('banner-icon').textContent = '⏰';
          $('banner-title').textContent = `Gói Toàn hệ thống (${fStr} / 2 tuần) đã hết hạn!`;
          $('banner-desc').innerHTML = `Hạn dùng đã kết thúc vào <strong>${new Date(Number(curRec.fullExpiresAt)).toLocaleDateString('vi-VN')}</strong>. Các đề bạn đã mở bằng 2k vẫn dùng <strong>vô hạn vĩnh viễn</strong> — gia hạn <strong>${fStr}</strong> để mở tiếp toàn hệ thống 2 tuần!`;
          $('btn-demo-unlock').textContent = `Gia hạn +2 tuần (${fStr})`;
        } else if (curRec?.extra2kRequest) {
          $('banner-icon').textContent = '⏳';
          $('banner-title').textContent = `Đang chờ duyệt mở thêm đề (+${qStr}): ${curRec.extra2kRequest.deckTitle || 'Đề mới'}`;
          $('banner-desc').innerHTML = `Bạn đã mở <strong>${unlockedCount} đề (vô hạn lượt mở vĩnh viễn)</strong>. Đang chờ duyệt <strong>+${qStr}</strong> cho đề/môn tiếp theo — hoặc nâng cấp <strong>${fStr}/2 tuần</strong> để mở TẤT CẢ!`;
          $('btn-demo-unlock').textContent = `Nâng cấp ${fStr} / 2 tuần`;
        } else {
          $('banner-icon').textContent = '📝';
          $('banner-title').textContent = `Gói 2.000đ: Đã mở ${unlockedCount} đề (vô hạn lượt) · Còn ${credits} lượt chọn đề`;
          $('banner-desc').innerHTML = credits > 0
            ? `Bấm vào <strong>1 đề bất kỳ</strong> để mở — <strong>mở lại vô hạn lượt vĩnh viễn</strong>. Thêm đề / môn tiếp theo <strong>+${qStr}</strong>, hoặc nâng cấp <strong>${fStr} (2 tuần)</strong> mở toàn hệ thống!`
            : `Các đề đã mở dùng <strong>vô hạn lượt vĩnh viễn</strong>! Mở thêm đề / môn tiếp theo <strong>+${qStr}</strong>, hoặc nâng cấp <strong>${fStr} (2 tuần)</strong> mở tất cả đề, mọi môn, Tài liệu &amp; Studio!`;
          $('btn-demo-unlock').textContent = `Nâng cấp ${fStr} / 2 tuần`;
        }
      } else {
        banner.hidden = true;
      }

      // Enforce Studio restriction for demo & quiz (2k) users
      const canStudio = canUseFullSystem();
      $('studio-lock-card').hidden = canStudio;
      $('studio-inner-wrap').hidden = !canStudio;
    }
  }

  const BANK_BIN_MAP = {
    MB: '970422', MBBANK: '970422',
    VCB: '970436', TCB: '970407', ACB: '970416',
    BIDV: '970418', ICB: '970415', TPB: '970423',
    VPB: '970432', STB: '970403', VBA: '970405', AGR: '970405'
  };
  let activeDynamicFallbackUrl = '';

  function applyPaymentQrDisplay() {
    const imgEl = $('pay-qr-img');
    const noteEl = $('pay-qr-fallback');
    const btnEl = $('btn-toggle-qr-mode');
    const customSrc = state.settings.customQrImage || 'qr-pham-minh-hoang.png';
    imgEl.onerror = null;
    if (activeQrMode === 'dynamic' && activeDynamicQrUrl) {
      imgEl.src = activeDynamicQrUrl;
      noteEl.textContent = 'QR tự điền số tiền & nội dung (cần Internet) · Bấm ảnh để phóng to';
      if (btnEl) btnEl.textContent = '📷 Quay về mã QR gốc của Hoàng';
      imgEl.onerror = () => {
        if (activeDynamicFallbackUrl && imgEl.src !== activeDynamicFallbackUrl) {
          imgEl.src = activeDynamicFallbackUrl;
          return;
        }
        activeQrMode = 'custom';
        imgEl.onerror = null;
        imgEl.src = customSrc;
        noteEl.textContent = 'Đang dùng mã QR gốc của Hoàng (không cần mạng) · Bấm ảnh để phóng to';
        if (btnEl) btnEl.textContent = '⚡ QR tự điền số tiền (VietQR)';
      };
    } else {
      imgEl.src = customSrc;
      noteEl.textContent = 'Mã QR gốc của Hoàng · Quét xong nhập đúng số tiền & nội dung bên cạnh';
      if (btnEl) btnEl.textContent = '⚡ QR tự điền số tiền (VietQR)';
    }
  }

  function stopPaymentPolling() {
    if (paymentPollTimer) {
      clearInterval(paymentPollTimer);
      paymentPollTimer = null;
    }
  }

  function startPaymentPolling(userObj, targetPlan) {
    stopPaymentPolling();
    const statusBox = $('pay-auto-status');
    if (!isCloudEnabled() || !userObj || !userObj.username) {
      if (statusBox) statusBox.hidden = true;
      return;
    }
    const isUpgrade = Boolean(userObj.status === 'approved' && targetPlan === 'full' && userObj.plan !== 'full');
    if (statusBox) {
      statusBox.hidden = false;
      statusBox.innerHTML = '🔄 <strong>Tự động kiểm tra giao dịch:</strong> Sau khi chuyển đúng số tiền &amp; nội dung CK, hệ thống sẽ tự mở khóa sau 3–10 giây (nếu Admin đã bật SePay Webhook)!';
    }
    paymentPollTimer = setInterval(async () => {
      if ($('payment-modal').hidden) { stopPaymentPolling(); return; }
      try {
        const res = await cloudCall('checkPaymentStatus', { userId: userObj.id, username: userObj.username });
        if (!res || !res.ok) return;
        const unlocked = isUpgrade
          ? (res.plan === 'full' && !res.upgradeRequest)
          : (targetPlan === 'extra2k'
              ? (res.plan === 'full' || (Array.isArray(res.unlockedDeckIds) && pendingPaymentDeck && res.unlockedDeckIds.includes(pendingPaymentDeck.id)) || (!res.extra2kRequest && Number(res.quizCredits) > 0))
              : (res.status === 'approved'));
        if (!unlocked) return;

        stopPaymentPolling();
        userObj.status = res.status;
        userObj.plan = res.plan;
        userObj.upgradeRequest = Boolean(res.upgradeRequest);
        if (Array.isArray(res.unlockedDeckIds)) userObj.unlockedDeckIds = res.unlockedDeckIds;
        if (res.quizCredits != null) userObj.quizCredits = Number(res.quizCredits) || 0;
        if (res.fullExpiresAt) userObj.fullExpiresAt = Number(res.fullExpiresAt);
        if (targetPlan === 'extra2k') userObj.extra2kRequest = null;
        if (res.paidAmount) userObj.paidAmount = res.paidAmount;
        const exIdx = state.users.findIndex((x) => x.id === userObj.id || x.username.toLowerCase() === userObj.username.toLowerCase());
        if (exIdx >= 0) {
          state.users[exIdx] = {
            ...state.users[exIdx],
            status: res.status, plan: res.plan,
            upgradeRequest: Boolean(res.upgradeRequest),
            unlockedDeckIds: userObj.unlockedDeckIds || state.users[exIdx].unlockedDeckIds || [],
            quizCredits: userObj.quizCredits != null ? userObj.quizCredits : state.users[exIdx].quizCredits,
            fullExpiresAt: userObj.fullExpiresAt || state.users[exIdx].fullExpiresAt || 0,
            extra2kRequest: targetPlan === 'extra2k' ? null : state.users[exIdx].extra2kRequest,
            paidAmount: res.paidAmount || state.users[exIdx].paidAmount
          };
        } else state.users.unshift(userObj);
        saveState();
        $('payment-modal').hidden = true;
        playTone('celebrate');
        launchConfetti();

        if (isUpgrade) {
          updateGateUI();
          renderHome();
          showToast('🎉 Đã xác nhận thanh toán! Gói Toàn hệ thống (15k) đã được mở khóa tự động!', 'success');
        } else if (targetPlan === 'extra2k') {
          const deckToOpen = pendingPaymentDeck;
          pendingPaymentDeck = null;
          updateGateUI();
          renderHome();
          showToast(`🎉 Đã mở khóa đề “${deckToOpen?.title || 'mới'}” (+2.000đ)!`, 'success');
          if (deckToOpen) startQuiz(deckToOpen);
        } else {
          loginUser({
            id: userObj.id,
            username: userObj.username,
            fullName: userObj.fullName,
            className: userObj.className,
            grade: normalizeGrade(userObj.grade || inferGradeFromText(userObj.className || '')),
            role: 'student',
            plan: res.plan === 'full' ? 'full' : 'quiz',
            isDemo: false
          });
          syncPublicContentFromCloud();
        }
      } catch { /* ignore transient network hiccup */ }
    }, 5000);
  }

  function openPaymentModal(userObj, planOverride = null, targetDeck = null) {
    if (!activeCouponDiscount && state.pendingShareDiscount) {
      const sc = (state.promoCoupons || []).find((c) => c.code.toUpperCase() === String(state.pendingShareDiscount).toUpperCase());
      if (sc) {
        activeCouponDiscount = sc;
        if ($('pay-coupon-input')) $('pay-coupon-input').value = sc.code;
        if ($('pay-coupon-msg')) {
          $('pay-coupon-msg').hidden = false;
          $('pay-coupon-msg').style.color = 'var(--emerald)';
          $('pay-coupon-msg').textContent = `🎁 Đã tự động áp dụng ưu đãi chia sẻ bạn bè: Giảm ${sc.value}%!`;
        }
        state.pendingShareDiscount = null;
        saveState();
      }
    }
    const plan = planOverride || userObj.plan || 'quiz';
    const isExtra2k = plan === 'extra2k';
    pendingPaymentUser = userObj;
    pendingPaymentDeck = isExtra2k ? targetDeck : null;
    pendingPaymentUser._pendingPlan = plan;
    pendingReceiptData = null;
    const cfg = state.settings;
    let baseAmount = isExtra2k ? getDeckPrice(targetDeck) : getPlanPrice(plan);
    let amount = baseAmount;
    if (activeCouponDiscount && (activeCouponDiscount.target === 'all' || activeCouponDiscount.target === (plan === 'full' ? 'full' : 'quiz'))) {
      amount = activeCouponDiscount.discountType === 'percent'
        ? Math.max(1000, Math.round(baseAmount * (1 - activeCouponDiscount.value / 100)))
        : Math.max(1000, baseAmount - activeCouponDiscount.value);
    }
    const prefix = plan === 'full' ? 'HCH15K' : (isExtra2k ? 'HCH2KADD' : 'HCH2K');
    const memo = `${prefix}-${slugify(userObj.username).replace(/-/g, '').toUpperCase().slice(0, 10)}`;
    pendingPaymentUser._pendingMemo = memo;
    pendingPaymentUser._pendingAmount = amount;

    const cleanAcc = normalizeAccountNo(cfg.accountNo);
    cfg.accountNo = cleanAcc;
    $('pay-amount-text').textContent = isExtra2k
      ? `${formatVnd(amount)} (Mở thêm 1 đề vô hạn lượt: ${targetDeck?.title || 'Đề mới'})`
      : `${formatVnd(amount)} (${plan === 'full' ? 'Toàn hệ thống · 2 tuần' : '1 đề · Vô hạn lượt mở lại'})`;
    $('pay-amount-val').textContent = `${amount.toLocaleString('vi-VN')} VNĐ`;
    $('pay-bank-name').textContent = cfg.bankId;
    $('pay-acc-no').textContent = cleanAcc;
    $('pay-acc-name').textContent = cfg.accountName || 'PHAM MINH HOANG';
    $('pay-memo').textContent = memo;
    $('pay-zalo-text').textContent = cfg.zaloContact || 'Liên hệ Phạm Minh Hoàng';
    $('pay-tx-note').value = (isExtra2k
      ? (userObj.extra2kRequest?.txNote || '')
      : (userObj.status === 'approved' && plan === 'full' ? (userObj.upgradeTxNote || '') : (userObj.txNote || '')));
    $('pay-receipt-preview').hidden = true;
    $('pay-receipt-input').value = '';
    if ($('pay-submit-error')) { $('pay-submit-error').hidden = true; $('pay-submit-error').textContent = ''; }
    const switchBtn = $('btn-pay-switch-full');
    if (switchBtn) {
      switchBtn.hidden = !isExtra2k;
      switchBtn.textContent = `🚀 Hoặc nâng cấp Toàn hệ thống ${formatVnd(getPlanPrice('full'))} (mở TẤT CẢ đề & mọi môn)`;
    }

    const bankCode = String(cfg.bankId || 'MB').toUpperCase();
    const sepayBank = bankCode === 'MB' ? 'MBBank' : (bankCode === 'AGR' ? 'VBA' : bankCode);
    const binCode = BANK_BIN_MAP[bankCode] || bankCode;
    // Primary: SePay official VietQR image (exact match for SePay auto-approval & MB Bank)
    activeDynamicQrUrl = `https://qr.sepay.vn/img?acc=${encodeURIComponent(cleanAcc)}&bank=${encodeURIComponent(sepayBank)}&amount=${amount}&des=${encodeURIComponent(memo)}&template=compact`;
    // Backup: Napas 6-digit BIN VietQR.io
    activeDynamicFallbackUrl = `https://img.vietqr.io/image/${encodeURIComponent(binCode)}-${encodeURIComponent(cleanAcc)}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(memo)}&accountName=${encodeURIComponent(cfg.accountName || 'PHAM MINH HOANG')}`;
    // Default to dynamic VietQR when online so amount & memo auto-fill for instant SePay auto-approval!
    activeQrMode = (navigator.onLine && isCloudEnabled()) ? 'dynamic' : 'custom';
    applyPaymentQrDisplay();
    $('payment-modal').hidden = false;
    startPaymentPolling(userObj, plan);
  }

  function setAuthTab(tabName) {
    document.querySelectorAll('.auth-tab').forEach((t) => t.classList.toggle('active', t.dataset.authTab === tabName));
    document.querySelectorAll('.auth-panel').forEach((p) => p.classList.toggle('active', p.id === `auth-panel-${tabName}`));
  }

  function loginUser(sessionObj) {
    state.currentSessionUser = sessionObj;
    if (sessionObj.role === 'admin' || sessionObj.isDemo) {
      homeGrade = 'all';
      docGrade = 'all';
    } else if (sessionObj.grade) {
      const g = normalizeGrade(sessionObj.grade);
      homeGrade = g;
      docGrade = g;
    }
    saveState();
    updateGateUI();
    performSwitchView('home');
    playTone('celebrate');
    if (sessionObj.role === 'admin') showToast('Chào mừng Admin Phạm Hoàng! 🛡️', 'success');
    else if (sessionObj.isDemo) showToast('Bạn đang xem thử 1 đề miễn phí — hãy đăng ký hoặc chuyển 2k để mở khóa trọn bộ!', 'info');
    else showToast(`Chào mừng ${sessionObj.fullName} (Khối ${homeGrade}) vào học! Chúc bạn đạt điểm thật cao 🌟`, 'success');
  }

  /* -------------------- NAVIGATION -------------------- */
  function performSwitchView(viewName) {
    if (viewName === 'admin' && !isAdmin()) {
      showToast('Chỉ tài khoản Admin (Phạm Hoàng) mới truy cập được mục này!', 'warn');
      return;
    }
    if (viewName !== 'quiz' && timerInterval) {
      clearInterval(timerInterval); timerInterval = null;
    }
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = $(`view-${viewName}`);
    if (target) target.classList.add('active');
    document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === viewName));
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewName === 'home') renderHome();
    if (viewName === 'docs') renderDocs();
    if (viewName === 'vault') renderVault();
    if (viewName === 'studio') {
      const canStudio = canUseFullSystem();
      $('studio-lock-card').hidden = canStudio;
      $('studio-inner-wrap').hidden = !canStudio;
      if (canStudio) renderDraftQuestions();
    }
    if (viewName === 'review') renderWrongBank();
    if (viewName === 'history') renderHistory();
    if (viewName === 'admin') renderAdmin();
  }

  function switchView(viewName) {
    const inActiveQuiz = $('view-quiz').classList.contains('active') && session !== null;
    if (inActiveQuiz && viewName !== 'quiz' && viewName !== 'result') {
      openConfirm('Thoát bài làm đang dở?', 'Tiến độ bài hiện tại sẽ không được lưu. Vẫn rời khỏi phòng thi?', () => {
        session = null;
        performSwitchView(viewName);
      });
      return;
    }
    performSwitchView(viewName);
  }

  /* -------------------- DATA ACCESS -------------------- */
  function getAllDecks() { return [...state.customDecks, ...D.SAMPLE_DECKS]; }
  function getAllDocs() { return [...state.uploadedDocs, ...D.STARTER_DOCS]; }

  function renderHeaderStats() {
    $('header-points').textContent = state.totalPoints.toLocaleString('vi-VN');
    const wCount = state.wrongBank.length;
    $('nav-wrong-badge').textContent = wCount;
    $('nav-wrong-badge').hidden = wCount === 0;
    const mb = $('mnav-wrong-badge');
    if (mb) { mb.textContent = wCount; mb.hidden = wCount === 0; }

    const pCount = state.users.filter(isAwaitingApproval).length;
    $('nav-pending-badge').textContent = pCount;
    $('nav-pending-badge').hidden = pCount === 0 || !isAdmin();

    renderSupportBadges();
  }

  /* -------------------- SUPPORT CHAT (USER/GUEST ↔ ADMIN) -------------------- */
  function getSupportIdentity() {
    const cu = state.currentSessionUser;
    if (cu && cu.role !== 'admin' && !cu.isDemo) {
      return {
        threadId: cu.id,
        userId: cu.id,
        username: cu.username || 'hocvien',
        fullName: cu.fullName || 'Học viên',
        grade: normalizeGrade(cu.grade || inferGradeFromText(cu.className || '')),
        plan: cu.plan === 'full' ? 'full' : 'quiz',
        isGuest: false
      };
    }
    if (!state.supportGuestId) {
      state.supportGuestId = `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      saveState();
    }
    const gName = ($('chat-guest-name')?.value || '').trim();
    return {
      threadId: state.supportGuestId,
      userId: null,
      username: cu?.isDemo ? 'demo' : 'khach',
      fullName: gName || (cu?.isDemo ? 'Khách xem thử' : 'Khách chưa đăng nhập'),
      grade: '12',
      plan: 'demo',
      isGuest: true
    };
  }

  function getUnreadSupportForAdmin() {
    return (state.supportThreads || []).reduce((s, t) => s + (Number(t.unreadForAdmin) || 0), 0);
  }

  function getUnreadSupportForCurrentUser() {
    if (isAdmin()) return getUnreadSupportForAdmin();
    const id = state.currentSessionUser && !state.currentSessionUser.isDemo
      ? state.currentSessionUser.id
      : state.supportGuestId;
    if (!id) return 0;
    const t = (state.supportThreads || []).find((x) => x.id === id);
    return t ? (Number(t.unreadForUser) || 0) : 0;
  }

  function renderSupportBadges() {
    const adminUnread = getUnreadSupportForAdmin();
    const acb = $('admin-chat-badge');
    if (acb) { acb.textContent = adminUnread; acb.hidden = adminUnread === 0 || !isAdmin(); }
    const fabBadge = $('fab-support-badge');
    const count = getUnreadSupportForCurrentUser();
    if (fabBadge) { fabBadge.textContent = count; fabBadge.hidden = count === 0; }
    const fabBtn = $('btn-fab-support');
    if (fabBtn) {
      const lbl = fabBtn.querySelector('.fab-support-label');
      if (lbl) lbl.textContent = isAdmin() ? 'Hộp thư Admin' : 'Hỏi Admin';
    }
  }

  function renderChatMessagesHtml(messages, viewerRole) {
    if (!messages || !messages.length) {
      return `<div class="empty-state" style="margin:auto;border:none;background:transparent;padding:24px;">
        <div class="empty-state-icon">👋</div>
        <h3 style="font-size:1rem;">Xin chào! Admin Phạm Minh Hoàng sẵn sàng hỗ trợ</h3>
        <p style="font-size:0.84rem;">Gửi câu hỏi, mô tả lỗi hoặc đính kèm ảnh chụp màn hình bên dưới nhé.<br>Cần hỗ trợ gấp? Liên hệ <strong>Zalo: 0398328943</strong>!</p>
      </div>`;
    }
    return messages.map((m) => {
      const isMe = m.sender === viewerRole;
      const who = m.sender === 'admin' ? 'Admin Hoàng' : 'Học viên';
      const time = m.createdAt ? new Date(m.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
      return `
        <div class="chat-msg ${isMe ? 'from-me' : 'from-other'}">
          <div class="chat-bubble">
            ${m.text ? `<div>${escapeHtml(m.text)}</div>` : ''}
            ${m.image ? `<img class="chat-msg-img" src="${m.image}" data-chat-zoom="${m.image}" alt="Ảnh đính kèm" />` : ''}
          </div>
          <span class="chat-msg-meta">${isMe ? 'Bạn' : who}${time ? ` · ${time}` : ''}</span>
        </div>`;
    }).join('');
  }

  function openSupportChatModal() {
    if (isAdmin()) {
      performSwitchView('admin');
      document.querySelectorAll('.admin-tab').forEach((x) => x.classList.toggle('active', x.dataset.adminTab === 'chat'));
      document.querySelectorAll('.admin-panel').forEach((p) => p.classList.toggle('active', p.id === 'admin-panel-chat'));
      renderAdminChat();
      return;
    }
    const ident = getSupportIdentity();
    const guestBar = $('chat-guest-bar');
    if (guestBar) guestBar.hidden = !ident.isGuest;
    const thread = state.supportThreads.find((t) => t.id === ident.threadId);
    if (thread && thread.unreadForUser > 0) {
      thread.unreadForUser = 0;
      saveState();
      renderSupportBadges();
    }
    if (ident.isGuest && thread && $('chat-guest-name') && !$('chat-guest-name').value.trim() && thread.fullName !== 'Khách chưa đăng nhập') {
      $('chat-guest-name').value = thread.fullName;
    }
    renderUserSupportChat();
    $('support-chat-modal').hidden = false;
    setTimeout(() => $('support-chat-input')?.focus(), 50);
    if (isCloudEnabled()) {
      cloudCall('getUserChat', { threadId: ident.threadId, markRead: true }).then((res) => {
        if (!res.ok || !Array.isArray(res.messages)) return;
        let t = state.supportThreads.find((x) => x.id === ident.threadId);
        if (!t && res.messages.length) {
          t = { id: ident.threadId, userId: ident.userId, username: ident.username, fullName: ident.fullName, grade: ident.grade, plan: ident.plan, topic: 'Hỗ trợ', unreadForAdmin: 0, unreadForUser: 0, status: 'open', updatedAt: Date.now(), messages: [] };
          state.supportThreads.unshift(t);
        }
        if (t && res.messages.length) { t.messages = res.messages; t.unreadForUser = 0; saveState(); renderUserSupportChat(); renderSupportBadges(); }
      }).catch(() => {});
    }
  }

  function renderUserSupportChat() {
    const box = $('support-chat-messages');
    if (!box) return;
    const ident = getSupportIdentity();
    const thread = state.supportThreads.find((t) => t.id === ident.threadId);
    box.innerHTML = renderChatMessagesHtml(thread?.messages || [], 'user');
    box.querySelectorAll('[data-chat-zoom]').forEach((img) => img.addEventListener('click', () => openLightbox(img.dataset.chatZoom, 'Ảnh hỗ trợ')));
    box.scrollTop = box.scrollHeight;
  }

  function sendUserSupportMessage(textRaw) {
    const text = String(textRaw || '').trim();
    if (!text && !pendingUserChatImg) return;
    const ident = getSupportIdentity();
    let thread = state.supportThreads.find((t) => t.id === ident.threadId);
    const topic = $('chat-guest-topic')?.value || 'Hỗ trợ học viên';
    if (!thread) {
      thread = {
        id: ident.threadId,
        userId: ident.userId,
        username: ident.username,
        fullName: ident.fullName,
        grade: ident.grade,
        plan: ident.plan,
        topic,
        unreadForAdmin: 0,
        unreadForUser: 0,
        status: 'open',
        updatedAt: Date.now(),
        messages: []
      };
      state.supportThreads.unshift(thread);
    } else {
      thread.fullName = ident.fullName || thread.fullName;
      if (ident.isGuest) thread.topic = topic;
    }
    thread.messages.push({
      id: genId('msg'),
      sender: 'user',
      text,
      image: pendingUserChatImg || null,
      createdAt: Date.now()
    });
    if (thread.messages.length > 80) thread.messages = thread.messages.slice(-80);
    thread.status = 'open';
    thread.unreadForAdmin = (Number(thread.unreadForAdmin) || 0) + 1;
    thread.updatedAt = Date.now();
    if (!saveState()) return;
    pendingUserChatImg = null;
    if ($('support-attach-preview')) $('support-attach-preview').hidden = true;
    if ($('support-attach-input')) $('support-attach-input').value = '';
    if ($('support-chat-input')) $('support-chat-input').value = '';
    renderUserSupportChat();
    renderSupportBadges();
    showToast('Đã gửi tin nhắn tới Admin Phạm Minh Hoàng!', 'success');
    if (isCloudEnabled()) {
      const lastMsg = thread.messages[thread.messages.length - 1];
      cloudCall('sendChat', {
        threadId: thread.id, userId: thread.userId, username: thread.username,
        fullName: thread.fullName, grade: thread.grade, plan: thread.plan,
        topic: thread.topic, msgId: lastMsg.id, text: lastMsg.text, image: lastMsg.image
      }).catch(() => {});
    }
  }

  function renderAdminChat() {
    renderSupportBadges();
    document.querySelectorAll('#admin-chat-filters .filter-pill').forEach((p) => p.classList.toggle('active', p.dataset.chfilter === adminChatFilter));
    const q = adminChatSearch.trim().toLowerCase();
    const threads = [...(state.supportThreads || [])]
      .filter((t) => {
        if (adminChatFilter === 'unread' && !(t.unreadForAdmin > 0)) return false;
        if (adminChatFilter === 'open' && t.status !== 'open') return false;
        if (adminChatFilter === 'resolved' && t.status !== 'resolved') return false;
        if (q) {
          const hay = `${t.fullName || ''} ${t.username || ''} ${t.topic || ''} ${(t.messages || []).map((m) => m.text).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ua = (a.unreadForAdmin > 0 ? 1 : 0), ub = (b.unreadForAdmin > 0 ? 1 : 0);
        if (ua !== ub) return ub - ua;
        return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0);
      });

    const tBox = $('admin-chat-threads');
    if (tBox) {
      tBox.innerHTML = threads.length ? threads.map((t) => {
        const lastMsg = t.messages?.[t.messages.length - 1];
        const preview = lastMsg ? `${lastMsg.sender === 'admin' ? 'Bạn: ' : ''}${lastMsg.text || '[Ảnh chụp]'}` : 'Chưa có tin nhắn';
        const timeStr = t.updatedAt ? new Date(t.updatedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
        return `
          <button class="thread-item ${t.id === activeAdminThreadId ? 'active' : ''} ${t.unreadForAdmin > 0 ? 'has-unread' : ''}" type="button" data-open-thread="${escapeHtml(t.id)}">
            <div class="thread-item-top">
              <strong>${escapeHtml(t.fullName || t.username || 'Học viên')}</strong>
              ${t.unreadForAdmin > 0 ? `<span class="admin-pending-pill">${t.unreadForAdmin}</span>` : (t.status === 'resolved' ? '<span class="tag tag-plan-full" style="font-size:0.65rem;">Đã xong</span>' : '')}
            </div>
            <div class="thread-item-preview">${escapeHtml(preview)}</div>
            <div class="thread-item-meta">
              <span>${escapeHtml(t.username || 'khách')} · ${escapeHtml(t.topic || 'Hỗ trợ')}</span>
              <span>${timeStr}</span>
            </div>
          </button>`;
      }).join('') : `<div class="draft-empty" style="font-size:0.82rem;">Chưa có cuộc trò chuyện nào khớp bộ lọc.</div>`;

      tBox.querySelectorAll('[data-open-thread]').forEach((b) => b.addEventListener('click', () => {
        activeAdminThreadId = b.dataset.openThread;
        const thr = state.supportThreads.find((x) => x.id === activeAdminThreadId);
        if (thr && thr.unreadForAdmin > 0) {
          thr.unreadForAdmin = 0;
          saveState();
        }
        renderAdminChat();
      }));
    }

    const main = $('admin-chat-main');
    if (!main) return;
    const active = state.supportThreads.find((x) => x.id === activeAdminThreadId);
    if (!active) {
      main.innerHTML = `<div class="empty-state" style="margin:auto;border:none;background:transparent;">
        <div class="empty-state-icon">💬</div>
        <h3>Chọn một cuộc trò chuyện</h3>
        <p>Bấm vào học viên bên trái để đọc lỗi, xem ảnh chụp và trả lời ngay.</p>
      </div>`;
      return;
    }
    const matchedUser = active.userId ? state.users.find((u) => u.id === active.userId) : null;
    main.innerHTML = `
      <div class="admin-chat-main-head">
        <div>
          <strong>${escapeHtml(active.fullName || 'Học viên')} <span class="tag">${escapeHtml(active.username || 'khách')}</span> ${active.grade ? gradeBadgeHtml(active.grade) : ''}</strong>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">
            Chủ đề: ${escapeHtml(active.topic || 'Hỗ trợ')} ${matchedUser ? `· Trạng thái TK: <strong>${matchedUser.status === 'approved' ? 'Đã duyệt' : matchedUser.status === 'blocked' ? 'Đã khóa' : 'Chờ duyệt'}</strong>` : '· Khách trên cổng đăng nhập'}
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${matchedUser && matchedUser.status !== 'approved' ? `<button class="btn btn-soft btn-sm" id="btn-chat-approve-2k" type="button">Duyệt 2k</button><button class="btn btn-emerald btn-sm" id="btn-chat-approve-15k" type="button">Duyệt 15k</button>` : ''}
          <button class="btn btn-soft btn-sm" id="btn-chat-toggle-resolved" type="button">${active.status === 'resolved' ? '↩ Mở lại' : '✓ Đã xong'}</button>
          <button class="btn btn-ghost btn-sm" id="btn-chat-del-thread" type="button" title="Xóa hội thoại">🗑</button>
        </div>
      </div>
      <div class="chat-quick-chips">
        <button class="chat-chip" type="button" data-admin-quick="Chào bạn! Admin đã kiểm tra và duyệt tài khoản cho bạn rồi nhé, bạn đăng nhập vào học nha 🌟">Đã duyệt TK</button>
        <button class="chat-chip" type="button" data-admin-quick="Bạn gửi giúp Admin ảnh biên lai chuyển khoản rõ mã giao dịch để mình đối chiếu nhé!">Xin lại biên lai</button>
        <button class="chat-chip" type="button" data-admin-quick="Cảm ơn bạn đã báo lỗi! Admin đã ghi nhận và chỉnh sửa xong rồi nhé 👍">Đã sửa lỗi</button>
      </div>
      <div class="chat-messages-box" id="admin-chat-messages-box">${renderChatMessagesHtml(active.messages, 'admin')}</div>
      <div class="chat-attach-preview" id="admin-attach-preview" ${pendingAdminChatImg ? '' : 'hidden'}>
        <img id="admin-attach-img" src="${pendingAdminChatImg || ''}" alt="Ảnh đính kèm" />
        <button class="btn btn-ghost btn-sm" id="btn-admin-rm-attach" type="button">Gỡ ảnh ✕</button>
      </div>
      <form class="chat-composer" id="admin-chat-reply-form" autocomplete="off">
        <label class="icon-btn chat-attach-btn" title="Gửi ảnh hướng dẫn" style="cursor:pointer;">
          🖼️
          <input type="file" id="admin-attach-input" accept="image/*" hidden />
        </label>
        <input type="text" id="admin-chat-reply-input" class="text-input" placeholder="Nhập phản hồi cho ${escapeHtml(active.fullName || 'học viên')}..." />
        <button class="btn btn-primary" type="submit">Trả lời</button>
      </form>`;

    const msgBox = $('admin-chat-messages-box');
    msgBox.querySelectorAll('[data-chat-zoom]').forEach((img) => img.addEventListener('click', () => openLightbox(img.dataset.chatZoom, `Ảnh từ ${active.fullName}`)));
    msgBox.scrollTop = msgBox.scrollHeight;

    $('btn-chat-approve-2k')?.addEventListener('click', () => {
      if (!matchedUser) return;
      matchedUser.status = 'approved'; matchedUser.plan = 'quiz';
      if (matchedUser.method === 'vietqr') matchedUser.paidAmount = getPlanPrice('quiz');
      saveState(); renderAdmin(); showToast(`Đã duyệt Gói 2k cho ${matchedUser.fullName}!`, 'success');
    });
    $('btn-chat-approve-15k')?.addEventListener('click', () => {
      if (!matchedUser) return;
      matchedUser.status = 'approved'; matchedUser.plan = 'full'; matchedUser.upgradeRequest = false;
      if (matchedUser.method === 'vietqr') matchedUser.paidAmount = getPlanPrice('full');
      saveState(); renderAdmin(); showToast(`Đã duyệt Gói 15k cho ${matchedUser.fullName}!`, 'success');
    });
    $('btn-chat-toggle-resolved')?.addEventListener('click', () => {
      active.status = active.status === 'resolved' ? 'open' : 'resolved';
      saveState(); renderAdminChat();
      if (isCloudEnabled()) cloudCall('adminResolveChat', { threadId: active.id, status: active.status }, true).catch(() => {});
    });
    $('btn-chat-del-thread')?.addEventListener('click', () => {
      openConfirm('Xóa cuộc trò chuyện', `Xóa lịch sử chat với “${active.fullName}”?`, () => {
        state.supportThreads = state.supportThreads.filter((x) => x.id !== active.id);
        activeAdminThreadId = null;
        saveState(); renderAdminChat();
      });
    });
    main.querySelectorAll('[data-admin-quick]').forEach((chip) => chip.addEventListener('click', () => {
      const inp = $('admin-chat-reply-input');
      if (inp) { inp.value = chip.dataset.adminQuick; inp.focus(); }
    }));
    $('admin-attach-input')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      try {
        pendingAdminChatImg = await compressImageFile(f, 720, 0.68);
        $('admin-attach-img').src = pendingAdminChatImg;
        $('admin-attach-preview').hidden = false;
      } catch { showToast('Không đọc được ảnh đính kèm.', 'error'); }
    });
    $('btn-admin-rm-attach')?.addEventListener('click', () => {
      pendingAdminChatImg = null;
      $('admin-attach-preview').hidden = true;
      if ($('admin-attach-input')) $('admin-attach-input').value = '';
    });
    $('admin-chat-reply-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('admin-chat-reply-input');
      const txt = (inp?.value || '').trim();
      if (!txt && !pendingAdminChatImg) return;
      active.messages.push({
        id: genId('msg'),
        sender: 'admin',
        text: txt,
        image: pendingAdminChatImg || null,
        createdAt: Date.now()
      });
      if (active.messages.length > 80) active.messages = active.messages.slice(-80);
      active.unreadForUser = (Number(active.unreadForUser) || 0) + 1;
      active.unreadForAdmin = 0;
      active.updatedAt = Date.now();
      if (!saveState()) return;
      pendingAdminChatImg = null;
      renderAdminChat();
      showToast(`Đã gửi phản hồi tới ${active.fullName}!`, 'success');
      if (isCloudEnabled()) {
        const lastM = active.messages[active.messages.length - 1];
        cloudCall('adminReplyChat', { threadId: active.id, msgId: lastM.id, text: lastM.text, image: lastM.image }, true).catch(() => {});
      }
    });
  }

  function getGreeting() {
    const h = new Date().getHours();
    if (h < 11) return '☀️ Chào buổi sáng';
    if (h < 14) return '🌤️ Chào buổi trưa';
    if (h < 18) return '✨ Chào buổi chiều';
    return '🌙 Chào buổi tối';
  }

  function renderWishAndQuote() {
    const name = getDisplayName();
    $('greeting-chip').textContent = getGreeting();
    $('student-name-display').textContent = name;
    $('hero-name-inline').textContent = name;
    $('daily-quote').textContent = D.QUOTES[quoteIdx % D.QUOTES.length];
    $('daily-wish').textContent = D.DAILY_WISHES[wishIdx % D.DAILY_WISHES.length].replaceAll('{name}', name);
  }

  /* -------------------- HOME -------------------- */
  function renderHome() {
    ensureDailyDate();
    renderHeaderStats();
    renderWishAndQuote();

    const totalAns = state.history.reduce((s, h) => s + h.total, 0);
    const totalCor = state.history.reduce((s, h) => s + h.correct, 0);
    $('stat-total-points').textContent = state.totalPoints.toLocaleString('vi-VN');
    $('stat-streak').textContent = state.streakDays;
    $('stat-completed').textContent = state.history.length;
    $('stat-accuracy').textContent = totalAns > 0 ? Math.round((totalCor / totalAns) * 100) : 0;

    const done = Math.min(state.dailyCount, DAILY_GOAL);
    $('daily-goal-text').textContent = `${state.dailyCount} / ${DAILY_GOAL} câu`;
    $('daily-goal-bar').style.width = `${Math.round((done / DAILY_GOAL) * 100)}%`;
    $('daily-goal-hint').textContent = state.dailyCount >= DAILY_GOAL
      ? 'Tuyệt vời! Bạn đã hoàn thành mục tiêu hôm nay 🎉'
      : `Làm thêm ${DAILY_GOAL - state.dailyCount} câu nữa để hoàn thành mục tiêu hôm nay nhé! 💪`;

    const annBanner = $('system-announce-banner');
    if (annBanner) {
      const hasAnn = Boolean(state.settings?.announceEnabled && String(state.settings?.announceText || '').trim());
      annBanner.hidden = !hasAnn || Boolean(window.__announceDismissed);
      if (hasAnn && $('system-announce-text')) $('system-announce-text').textContent = state.settings.announceText;
    }

    $('home-wrong-banner').hidden = state.wrongBank.length === 0;
    $('home-wrong-count').textContent = state.wrongBank.length;

    const allDecks = getAllDecks().filter((d) => !d.isPrivate);
    if ($('gc-all')) $('gc-all').textContent = allDecks.length;
    ['6', '7', '8', '9', '10', '11', '12'].forEach((g) => {
      const el = $(`gc-${g}`);
      if (el) el.textContent = allDecks.filter((d) => normalizeGrade(d.grade) === g).length;
    });
    document.querySelectorAll('#home-grade-pills .grade-pill').forEach((b) => b.classList.toggle('active', b.dataset.grade === homeGrade));
    if ($('home-grade-heading')) {
      const gLabel = homeGrade === 'all' ? '(THCS 6–9 & THPT 10–12)' : homeGrade === 'thcs' ? '— Cấp THCS (Lớp 6–9)' : homeGrade === 'thpt' ? '— Cấp THPT (Lớp 10–12)' : `— Lớp ${homeGrade}`;
      $('home-grade-heading').textContent = `${gLabel}${homeSubject !== 'all' ? ` · ${homeSubject}` : ''}`;
    }

    // Render Subject Discovery + Search bar ("hiện môn cần thiết + tìm kiếm môn học")
    const gradeDecks = allDecks.filter((d) => {
      const g = normalizeGrade(d.grade);
      if (homeGrade === 'all') return true;
      if (homeGrade === 'thcs') return ['6', '7', '8', '9'].includes(g);
      if (homeGrade === 'thpt') return ['10', '11', '12'].includes(g);
      return g === homeGrade;
    });
    const catalogSubjects = getSubjectsForGrade(homeGrade);
    const extraSubjects = [];
    gradeDecks.forEach((d) => {
      const sk = normalizeSubjectKey(d.subjectKey || d.subject || '');
      if (sk && !catalogSubjects.some((s) => s.key === sk) && !extraSubjects.some((s) => s.key === sk)) {
        extraSubjects.push({ key: sk, name: sk, emoji: d.emoji || '📘', core: false });
      }
    });
    const allGradeSubjects = [...catalogSubjects, ...extraSubjects].map((s) => {
      const cnt = gradeDecks.filter((d) => normalizeSubjectKey(d.subjectKey || d.subject || '') === s.key).length;
      return { ...s, count: cnt };
    });
    const subQ = subjectSearch.trim().toLowerCase();
    const visibleSubjects = subQ
      ? allGradeSubjects.filter((s) => `${s.key} ${s.name}`.toLowerCase().includes(subQ))
      : allGradeSubjects.filter((s) => s.count > 0 || s.core || s.key === homeSubject);
    const subBox = $('home-subject-pills');
    if (subBox) {
      const allActive = homeSubject === 'all';
      subBox.innerHTML = (subQ ? '' : `<button class="subject-chip ${allActive ? 'active' : ''}" data-pick-subject="all" type="button">✨ Tất cả môn <span class="sc-count">${gradeDecks.length}</span></button>`)
        + (visibleSubjects.length
            ? visibleSubjects.map((s) => `<button class="subject-chip ${homeSubject === s.key ? 'active' : ''} ${s.count === 0 ? 'is-empty' : ''}" data-pick-subject="${escapeHtml(s.key)}" type="button">${s.emoji} ${escapeHtml(s.name)} <span class="sc-count">${s.count}</span></button>`).join('')
            : `<small style="color:var(--text-subtle);padding:6px;">Không tìm thấy môn “${escapeHtml(subjectSearch)}” trong khối này.</small>`);
      subBox.querySelectorAll('[data-pick-subject]').forEach((b) => b.addEventListener('click', () => {
        homeSubject = b.dataset.pickSubject;
        renderHome();
      }));
    }
    if ($('home-subject-hint')) {
      $('home-subject-hint').textContent = subQ
        ? `(tìm thấy ${visibleSubjects.length} môn)`
        : '(đang hiện môn cần thiết — gõ tìm thêm môn khác)';
    }

    const q = deckSearch.trim().toLowerCase();
    const list = gradeDecks.filter((d) => {
      if (homeSubject !== 'all' && normalizeSubjectKey(d.subjectKey || d.subject || '') !== homeSubject) return false;
      if (deckFilter === 'custom' && d.isSample) return false;
      if (deckFilter === 'sample' && !d.isSample) return false;
      if (deckFilter === 'unlocked' && !getDeckAccessState(d).allowed) return false;
      const qs = Array.isArray(d.questions) ? d.questions : [];
      if (deckTypeFilter !== 'all') {
        const types = new Set(qs.map((x) => getQType(x)));
        if (deckTypeFilter === 'mixed' && types.size < 2) return false;
        if (deckTypeFilter !== 'mixed' && !types.has(deckTypeFilter)) return false;
      }
      if (deckCountFilter === 'short' && qs.length > 10) return false;
      if (deckCountFilter === 'medium' && (qs.length <= 10 || qs.length > 25)) return false;
      if (deckCountFilter === 'long' && qs.length <= 25) return false;
      if (!q) return true;
      return d.title.toLowerCase().includes(q) || (d.subject || '').toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q);
    });

    const grid = $('decks-grid');
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📭</div><h3>Chưa có bộ đề cho mục này</h3><p>${homeSubject !== 'all' ? `Môn <strong>${escapeHtml(homeSubject)}</strong> ${homeGrade !== 'all' ? `Lớp ${homeGrade} ` : ''}chưa có đề đăng tải. Bạn có thể chọn môn khác hoặc tìm môn khác bên trên!` : 'Hãy tải ảnh hoặc file tài liệu để đăng bài trắc nghiệm mới!'}</p>${canUseFullSystem() ? '<button class="btn btn-primary" id="btn-empty-create" type="button">+ Đăng đề môn này</button>' : '<button class="btn btn-soft" id="btn-empty-show-all" type="button">Xem tất cả môn</button>'}</div>`;
      $('btn-empty-create')?.addEventListener('click', () => {
        if (homeGrade !== 'all' && $('deck-grade-select')) $('deck-grade-select').value = homeGrade;
        populateStudioSubjectSelect($('deck-grade-select')?.value || '12', homeSubject !== 'all' ? homeSubject : '');
        switchView('studio');
      });
      $('btn-empty-show-all')?.addEventListener('click', () => { homeSubject = 'all'; subjectSearch = ''; if ($('subject-search')) $('subject-search').value = ''; renderHome(); });
      return;
    }

    grid.innerHTML = list.map((deck) => {
      const access = getDeckAccessState(deck);
      const locked = !access.allowed;
      const qs = Array.isArray(deck.questions) ? deck.questions : [];
      const hasImg = qs.some((x) => Boolean(x.image));
      const canManage = !deck.isSample && (isAdmin() || (getUserPlan() === 'full' && deck.ownerId === state.currentSessionUser?.id));
      let statusTag = deck.isSample ? '' : '<span class="tag tag-custom">Mới đăng</span>';
      let btnLabel = 'Làm bài ngay';
      let btnCls = 'btn-primary';
      if (access.reason === 'unlocked' && getUserPlan() === 'quiz') {
        statusTag = '<span class="tag tag-deck-unlocked">♾ Vô hạn lượt</span>';
      } else if (access.reason === 'demo_locked') {
        statusTag = `<span class="tag tag-lock">🔒 Gói ${formatVnd(getPlanPrice('quiz'))}</span>`;
        btnLabel = '🔒 Mở khóa để làm'; btnCls = 'btn-amber';
      } else if (access.reason === 'need_15k') {
        statusTag = `<span class="tag tag-lock">🔒 Chỉ gói ${formatVnd(getPlanPrice('full'))}</span>`;
        btnLabel = `🔒 Nâng cấp ${formatVnd(getPlanPrice('full'))}`; btnCls = 'btn-amber';
      } else if (access.reason === 'use_credit') {
        statusTag = '<span class="tag tag-deck-2k">🎟 Dùng 1 lượt 2k</span>';
        btnLabel = '🎟 Chọn mở đề này'; btnCls = 'btn-emerald';
      } else if (access.reason === 'pending_extra2k') {
        statusTag = '<span class="tag tag-lock">⏳ Chờ duyệt +2k</span>';
        btnLabel = '⏳ Xem / gửi lại biên lai'; btnCls = 'btn-soft';
      } else if (access.reason === 'need_extra2k') {
        statusTag = `<span class="tag tag-deck-2k">🔒 +${formatVnd(getPlanPrice('quiz'))}</span>`;
        btnLabel = `🔓 Mở thêm (+${formatVnd(getPlanPrice('quiz'))})`; btnCls = 'btn-amber';
      }
      return `
        <article class="deck-card">
          <div class="deck-card-top">
            <div class="deck-emoji">${escapeHtml(deck.emoji || '📘')}</div>
            <div class="deck-badges">
              ${gradeBadgeHtml(deck.grade)}
              <span class="tag">${escapeHtml(deck.subject || 'Tổng hợp')}</span>
              ${statusTag}
              ${hasImg ? '<span class="tag tag-img">Có ảnh</span>' : ''}
            </div>
          </div>
          <h3 class="deck-title">${escapeHtml(deck.title)}</h3>
          <p class="deck-desc">${escapeHtml(deck.description || `${qs.length} câu hỏi chọn lọc.`)}</p>
          <div class="deck-meta">
            <span>📝 ${qs.length} câu</span>
            <span>${deck.timeLimitMin > 0 ? `⏱ ${deck.timeLimitMin} phút` : '♾ Tự do'}</span>
            ${deck.tier === 'full' ? `<span>🚀 Gói 15k</span>` : ''}
          </div>
          <div class="deck-actions">
            <button class="btn ${btnCls}" data-start-deck="${escapeHtml(deck.id)}" type="button">${btnLabel}</button>
            ${canManage
              ? `<button class="deck-icon-action" data-edit-deck="${escapeHtml(deck.id)}" title="Sửa" type="button">✏️</button>
                 <button class="deck-icon-action delete" data-del-deck="${escapeHtml(deck.id)}" title="Xóa" type="button">🗑</button>`
              : ''}
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('[data-start-deck]').forEach((b) => {
      b.addEventListener('click', () => {
        const deck = getAllDecks().find((x) => x.id === b.dataset.startDeck);
        if (!deck) return;
        const access = getDeckAccessState(deck);
        if (access.allowed) { startQuiz(deck); return; }
        if (access.reason === 'demo_locked') {
          showToast(`Gói ${formatVnd(getPlanPrice('quiz'))} mở 1 đề (mở thêm đề/môn +2k) hoặc gói 15k mở tất cả!`, 'warn');
          state.currentSessionUser = null;
          updateGateUI(); setAuthTab('register');
          return;
        }
        if (access.reason === 'need_15k') {
          showToast(`Đề này thuộc Gói Toàn hệ thống (${formatVnd(getPlanPrice('full'))})!`, 'warn');
          openUpgradeToFull();
          return;
        }
        const rec = getCurrentUserRecord();
        if (access.reason === 'use_credit' && rec) {
          openConfirm(
            'Mở khóa đề bằng gói 2.000đ?',
            `Dùng 1 lượt mở đề đã mua để học “${deck.title}”?\n\n✅ Đề này sau khi mở sẽ dùng VÔ HẠN LƯỢT vĩnh viễn!\nLưu ý: Gói 2.000đ chỉ mở được 1 đề — muốn học đề / môn tiếp theo cần thêm 2.000đ (hoặc nâng cấp 15.000đ dùng toàn hệ thống 2 tuần).`,
            () => {
              if (!Array.isArray(rec.unlockedDeckIds)) rec.unlockedDeckIds = [];
              if (!rec.unlockedDeckIds.includes(deck.id)) rec.unlockedDeckIds.push(deck.id);
              rec.quizCredits = Math.max(0, getQuizCredits(rec) - 1);
              saveState();
              if (isCloudEnabled()) {
                cloudCall('unlockDeckWithCredit', { userId: rec.id, username: rec.username, deckId: deck.id }).catch(() => {});
              }
              updateGateUI(); renderHome();
              showToast(`Đã mở khóa “${deck.title}”! Chúc bạn học tốt 🌟`, 'success');
              startQuiz(deck);
            }
          );
          return;
        }
        if (rec) openPaymentModal(rec, 'extra2k', deck);
      });
    });
    grid.querySelectorAll('[data-edit-deck]').forEach((b) => b.addEventListener('click', () => loadDeckIntoStudio(b.dataset.editDeck)));
    grid.querySelectorAll('[data-del-deck]').forEach((b) => b.addEventListener('click', () => {
      const deck = state.customDecks.find((x) => x.id === b.dataset.delDeck);
      if (!deck) return;
      openConfirm('Xóa bộ đề', `Xóa bộ đề “${deck.title}”?`, () => {
        state.customDecks = state.customDecks.filter((x) => x.id !== deck.id);
        saveState(); renderHome(); showToast('Đã xóa bộ đề.', 'info');
      });
    }));
  }

  /* -------------------- STUDY DOCS LIBRARY (AUTO-ADDED) -------------------- */
  function detectSubjectFromText(name, content) {
    const s = `${name} ${content}`.toLowerCase();
    if (/toán|đạo hàm|cực trị|tiệm cận|vectơ|oxyz|phương sai|tứ phân vị|tích phân|logarit/.test(s)) return 'Toán';
    if (/ngữ văn|văn học|đọc hiểu|nghị luận|nói mỉa|nghịch ngữ|thơ|truyện|tác phẩm/.test(s)) return 'Ngữ văn';
    if (/english|grammar|vocabulary|tiếng anh|present|past|tense|idiom/.test(s)) return 'Tiếng Anh';
    if (/vật l[íý]|điện|sóng|quang|cơ học|nhiệt/.test(s)) return 'Vật lí';
    if (/hóa|este|amin|polime|axit|kim loại/.test(s)) return 'Hóa học';
    if (/lịch sử|chiến thắng|kháng chiến|điện biên|bạch đằng/.test(s)) return 'Lịch sử';
    if (/địa l[íý]|khí hậu|dân số|kinh tế vùng/.test(s)) return 'Địa lí';
    return 'Tổng hợp';
  }

  function autoAddStudyDoc(title, content, source = 'Tự động trích xuất', subjectOverride = '', gradeOverride = '') {
    const clean = String(content || '').trim();
    if (clean.length < 15) return null;
    const subject = subjectOverride || detectSubjectFromText(title, clean);
    const detectedGrade = inferGradeFromText(`${title} ${clean.slice(0, 300)}`);
    const grade = normalizeGrade(gradeOverride || detectedGrade || $('deck-grade-select')?.value || '12');
    const docObj = {
      id: genId('doc'),
      grade,
      title: String(title || 'Tài liệu mới').trim(),
      subject,
      source,
      emoji: subject === 'Toán' ? '📐' : subject === 'Ngữ văn' ? '📖' : subject === 'Tiếng Anh' ? '🌍' : '📄',
      svg: '',
      isUploaded: true,
      content: clean.slice(0, 18000),
      createdAt: Date.now()
    };
    state.uploadedDocs.unshift(docObj);
    if (state.uploadedDocs.length > 60) state.uploadedDocs = state.uploadedDocs.slice(0, 60);
    saveState();
    if (isCloudEnabled() && isAdmin()) cloudCall('adminSaveDoc', { doc: docObj }, true).catch(() => {});
    return docObj;
  }

  function renderDocs() {
    document.querySelectorAll('#doc-grade-pills .grade-pill').forEach((b) => b.classList.toggle('active', b.dataset.dgrade === docGrade));
    const q = docSearch.trim().toLowerCase();
    const list = getAllDocs().filter((doc) => {
      if (docGrade !== 'all' && normalizeGrade(doc.grade) !== docGrade) return false;
      if (docFilter === 'uploaded' && !doc.isUploaded) return false;
      if (['Toán', 'Ngữ văn', 'Tiếng Anh'].includes(docFilter) && doc.subject !== docFilter) return false;
      if (!q) return true;
      return doc.title.toLowerCase().includes(q) || (doc.subject || '').toLowerCase().includes(q) || (doc.content || '').toLowerCase().includes(q);
    });
    const grid = $('docs-grid');
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-state-icon">📚</div><h3>Chưa có tài liệu phù hợp</h3><p>Hãy tải file Word, PowerPoint, PDF hoặc ảnh lên mục <strong>Đăng đề &amp; File</strong> để hệ thống tự động lưu tài liệu!</p></div>`;
      return;
    }
    grid.innerHTML = list.map((doc) => `
      <article class="doc-card">
        <div class="deck-card-top">
          <div class="deck-emoji">${escapeHtml(doc.emoji || '📄')}</div>
          <div class="deck-badges">
            ${gradeBadgeHtml(doc.grade)}
            <span class="tag">${escapeHtml(doc.subject || 'Tổng hợp')}</span>
            ${doc.isUploaded ? '<span class="tag tag-custom">Tự động thêm</span>' : ''}
          </div>
        </div>
        <h3 class="deck-title">${escapeHtml(doc.title)}</h3>
        <div class="doc-preview-snippet">${escapeHtml((doc.content || '').slice(0, 150))}...</div>
        <div class="deck-meta"><span>📌 ${escapeHtml(doc.source || 'Tài liệu')}</span></div>
        <div class="deck-actions">
          <button class="btn ${canUseFullSystem() ? 'btn-primary' : 'btn-amber'}" data-open-doc="${doc.id}" type="button">${canUseFullSystem() ? 'Đọc tài liệu' : `🔒 Mở khóa (${formatVnd(getPlanPrice('full'))})`}</button>
          ${doc.isUploaded && isAdmin() ? `<button class="deck-icon-action delete" data-del-doc="${doc.id}" title="Xóa" type="button">🗑</button>` : ''}
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-open-doc]').forEach((b) => b.addEventListener('click', () => {
      if (!canUseFullSystem()) {
        showToast(`Kho tài liệu đầy đủ thuộc Gói Toàn hệ thống (${formatVnd(getPlanPrice('full'))})!`, 'warn');
        openUpgradeToFull();
        return;
      }
      const doc = getAllDocs().find((x) => x.id === b.dataset.openDoc);
      if (!doc) return;
      activeDocModalItem = doc;
      $('doc-modal-subject').textContent = doc.subject || 'Tài liệu';
      $('doc-modal-title').textContent = doc.title;
      $('doc-modal-meta').textContent = `Nguồn: ${doc.source || 'OceanStudy'}`;
      if (doc.svg) { $('doc-modal-svg').hidden = false; $('doc-modal-svg').innerHTML = doc.svg; }
      else { $('doc-modal-svg').hidden = true; $('doc-modal-svg').innerHTML = ''; }
      $('doc-modal-body').textContent = doc.content || '';
      $('doc-modal').hidden = false;
    }));
    grid.querySelectorAll('[data-del-doc]').forEach((b) => b.addEventListener('click', () => {
      openConfirm('Xóa tài liệu', 'Xóa tài liệu này khỏi thư viện?', () => {
        state.uploadedDocs = state.uploadedDocs.filter((x) => x.id !== b.dataset.delDoc);
        saveState(); renderDocs(); showToast('Đã xóa tài liệu.', 'info');
      });
    }));
  }

  /* -------------------- IMAGE COMPRESSION & SCRIPT LOADER -------------------- */
  function compressImageFile(file, maxWidth = 1100, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Không đọc được ảnh.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Ảnh không hợp lệ.'));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxWidth) { height = Math.round((height * maxWidth) / width); width = maxWidth; }
          const canvas = document.createElement('canvas');
          canvas.width = width; canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  const loadedScripts = new Map();
  function loadExternalScript(src) {
    if (loadedScripts.has(src)) return loadedScripts.get(src);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { loadedScripts.delete(src); reject(new Error('Không thể tải thư viện xử lý. Kiểm tra mạng Internet.')); };
      document.head.appendChild(s);
    });
    loadedScripts.set(src, p);
    return p;
  }

  /* -------------------- SMART QUESTION PARSER -------------------- */
  function parseQuestionsFromText(rawText) {
    const text = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\u00a0/g, ' ').trim();
    if (!text) return [];
    if (text.startsWith('{') || text.startsWith('[')) {
      try {
        const parsed = JSON.parse(text);
        const list = Array.isArray(parsed) ? parsed : parsed.questions;
        if (Array.isArray(list)) return normalizeJsonQuestions(list);
      } catch { /* fallback */ }
    }
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const questions = [];
    let current = null;
    const qStartRe = /^(?:câu|cau|bài|bai|question|q)\s*\d+\s*[:.)\-]\s*(.*)$/i;
    const numStartRe = /^(\d{1,3})\s*[.)]\s+(.+)$/;
    const ansLineRe = /^(?:đáp\s*án(?:\s*đúng)?|dap\s*an|answer|ans|đ\.?\s*a|chọn)\s*[:\-]?\s*([A-D])\b/i;
    const expLineRe = /^(?:giải\s*thích|giai\s*thich|lời\s*giải|explanation|note|hướng\s*dẫn)\s*[:\-]\s*(.+)$/i;
    const optLineRe = /^(\*|\[x\]|\(x\)|✓|✔|✅)?\s*([A-D])\s*[.)\]:]\s*(.+)$/i;

    function pushCur() {
      if (!current) return;
      if (current.text && current.options.some((o) => o.trim() !== '')) {
        while (current.options.length < 4) current.options.push('');
        questions.push({
          id: genId('q'), type: 'mcq', points: 1, text: current.text.trim(),
          options: current.options.slice(0, 4).map((o) => o.trim() || '—'),
          answer: Math.min(3, Math.max(0, Number(current.answer) || 0)),
          explanation: (current.explanation || '').trim(), trap: '', image: null
        });
      }
      current = null;
    }

    for (const line of lines) {
      const inlineMatches = [...line.matchAll(/(\*|\[x\]|✓|✔|✅)?\s*([A-D])[.)]\s+(.+?)(?=(?:\s+(?:\*|\[x\]|✓|✔|✅)?[A-D][.)]\s)|$)/g)];
      if (inlineMatches.length >= 2 && current) {
        for (const m of inlineMatches) {
          const idx = LETTERS.indexOf(m[2].toUpperCase());
          let val = m[3].trim();
          const ok = Boolean(m[1]) || /\((?:đúng|dung|correct)\)\s*$/i.test(val) || /(?:\*|✓|✔|✅)$/.test(val);
          val = val.replace(/\((?:đúng|dung|correct)\)\s*$/i, '').replace(/(?:\*|✓|✔|✅)$/, '').trim();
          if (idx >= 0) { current.options[idx] = val; if (ok) current.answer = idx; }
        }
        current._last = 'opt'; current._oi = -1; continue;
      }
      const expM = line.match(expLineRe);
      if (expM && current) { current.explanation = `${current.explanation} ${expM[1].trim()}`.trim(); current._last = 'exp'; continue; }
      const ansM = line.match(ansLineRe);
      if (ansM && current) { current.answer = LETTERS.indexOf(ansM[1].toUpperCase()); current._last = 'ans'; continue; }
      const optM = line.match(optLineRe);
      if (optM && current) {
        const idx = LETTERS.indexOf(optM[2].toUpperCase());
        let val = optM[3].trim();
        const ok = Boolean(optM[1]) || /\((?:đúng|dung|correct)\)\s*$/i.test(val) || /(?:\*|✓|✔|✅)$/.test(val);
        val = val.replace(/\((?:đúng|dung|correct)\)\s*$/i, '').replace(/(?:\*|✓|✔|✅)$/, '').trim();
        current.options[idx] = val; if (ok) current.answer = idx;
        current._last = 'opt'; current._oi = idx; continue;
      }
      const qM = line.match(qStartRe);
      if (qM) { pushCur(); current = { text: (qM[1] || '').trim(), options: ['', '', '', ''], answer: 0, explanation: '', _last: 'q' }; continue; }
      const nM = line.match(numStartRe);
      if (nM && (!current || current.options.some(Boolean))) { pushCur(); current = { text: nM[2].trim(), options: ['', '', '', ''], answer: 0, explanation: '', _last: 'q' }; continue; }
      if (!current) current = { text: line, options: ['', '', '', ''], answer: 0, explanation: '', _last: 'q' };
      else if (current._last === 'exp') current.explanation = `${current.explanation} ${line}`.trim();
      else if (current._last === 'opt' && current._oi >= 0) current.options[current._oi] = `${current.options[current._oi]} ${line}`.trim();
      else if (!current.options.some(Boolean)) current.text = current.text ? `${current.text}\n${line}` : line;
    }
    pushCur();
    return questions;
  }

  function normalizeJsonQuestions(list) {
    return list.filter((it) => it && (it.text || it.question)).map((it) => {
      if (it.type === 'tf' && Array.isArray(it.statements)) return { id: it.id || genId('q'), ...it };
      if (it.type === 'short') return { id: it.id || genId('q'), ...it };
      const opts = Array.isArray(it.options) ? it.options.slice(0, 4).map(String) : [it.A || '', it.B || '', it.C || '', it.D || ''];
      while (opts.length < 4) opts.push('—');
      let ans = it.answer;
      if (typeof ans === 'string') { const idx = LETTERS.indexOf(ans.trim().toUpperCase()); ans = idx >= 0 ? idx : Number(ans) || 0; }
      return { id: it.id || genId('q'), type: 'mcq', points: Number(it.points) || 1, text: String(it.text || it.question).trim(), options: opts, answer: Math.min(3, Math.max(0, Number(ans) || 0)), explanation: String(it.explanation || '').trim(), trap: String(it.trap || '').trim(), image: it.image || null };
    });
  }

  function parseCSV(raw) {
    const text = String(raw || '').replace(/^\uFEFF/, '');
    const delim = ((text.split(/\r?\n/)[0] || '').split(';').length > (text.split(/\r?\n/)[0] || '').split(',').length) ? ';' : ',';
    const rows = []; let row = [], cell = '', inQ = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i], nx = text[i + 1];
      if (inQ) { if (ch === '"' && nx === '"') { cell += '"'; i++; } else if (ch === '"') inQ = false; else cell += ch; }
      else if (ch === '"') inQ = true;
      else if (ch === delim) { row.push(cell.trim()); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && nx === '\n') i++; row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    row.push(cell.trim()); if (row.some(Boolean)) rows.push(row);
    if (!rows.length) return [];
    const hdr = rows[0].map((h) => h.toLowerCase());
    const dataRows = hdr.some((h) => ['question', 'câu hỏi', 'cau hoi', 'a', 'answer', 'đáp án'].includes(h)) ? rows.slice(1) : rows;
    return dataRows.filter((r) => r.length >= 3 && r[0]).map((r) => {
      const rawA = String(r[5] || 'A').trim().toUpperCase();
      let ans = LETTERS.indexOf(rawA);
      if (ans < 0) { const n = parseInt(rawA, 10); ans = !Number.isNaN(n) ? (n >= 1 && n <= 4 ? n - 1 : n) : 0; }
      return { id: genId('q'), type: 'mcq', points: 1, text: r[0], options: [r[1] || '—', r[2] || '—', r[3] || '—', r[4] || '—'], answer: Math.min(3, Math.max(0, ans)), explanation: r[6] || '', trap: '', image: null };
    });
  }

  /* -------------------- UNIVERSAL FILE & IMAGE IMPORT -------------------- */
  function getBadgeCls(ext) {
    if (['docx', 'doc', 'odt', 'rtf'].includes(ext)) return 'badge-word';
    if (['pptx', 'ppt'].includes(ext)) return 'badge-ppt';
    if (['xlsx', 'xls', 'csv'].includes(ext)) return 'badge-excel';
    if (ext === 'pdf') return 'badge-pdf';
    return 'badge-img';
  }

  function renderFileResults() {
    const list = $('file-results-list');
    list.hidden = fileResults.length === 0;
    $('btn-clear-file-list').hidden = fileResults.length === 0;
    list.innerHTML = fileResults.map((it) => `
      <div class="file-result-row ${it.status === 'ok' ? 'is-ok' : it.status === 'warn' ? 'is-warn' : it.status === 'error' ? 'is-error' : ''}">
        <div class="file-result-left">
          <span class="file-badge ${getBadgeCls(it.ext)}">${escapeHtml((it.ext || 'FILE').toUpperCase())}</span>
          <div class="file-result-meta"><strong>${escapeHtml(it.name)}</strong><p>${escapeHtml(it.message)}</p></div>
        </div>
        <div class="file-result-actions">
          ${it.extractedText ? `<button class="btn btn-soft btn-sm" data-view-ft="${it.id}" type="button">Xem chữ</button>` : ''}
          ${it.imgCount > 0 ? `<button class="btn btn-emerald btn-sm" data-view-fi="${it.id}" type="button">Xem ${it.imgCount} ảnh</button>` : ''}
        </div>
      </div>`).join('');
    list.querySelectorAll('[data-view-ft]').forEach((b) => b.addEventListener('click', () => {
      const f = fileResults.find((x) => x.id === b.dataset.viewFt);
      if (!f) return;
      $('file-extracted-wrap').hidden = false;
      $('file-raw-label').textContent = `— ${f.name}`;
      $('file-raw-text').value = f.extractedText;
      lastExtractedText = f.extractedText; lastExtractedExt = f.ext; lastExtractedName = f.name;
    }));
    list.querySelectorAll('[data-view-fi]').forEach((b) => b.addEventListener('click', () => {
      activateStudioTab('image');
    }));
  }

  async function ensureJSZip() {
    if (!window.JSZip) await loadExternalScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');
    return window.JSZip;
  }

  function extractXmlParas(xmlStr, pTag, tTag) {
    const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
    return [...doc.getElementsByTagName(pTag)]
      .map((p) => [...p.getElementsByTagName(tTag)].map((t) => t.textContent || '').join('').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  }

  async function extractZipMedia(zip, prefix, label) {
    const paths = Object.keys(zip.files).filter((p) => !zip.files[p].dir && p.startsWith(prefix) && /\.(png|jpe?g|webp|gif|bmp)$/i.test(p)).slice(0, 8);
    let added = 0;
    for (const p of paths) {
      try {
        const blob = await zip.files[p].async('blob');
        if (blob.size < 2048) continue;
        const dataUrl = await compressImageFile(new File([blob], p.split('/').pop(), { type: blob.type || 'image/png' }));
        uploadedImages.push({ id: genId('img'), name: `${label} · ${p.split('/').pop()}`, dataUrl });
        added++;
      } catch { /* ignore */ }
    }
    if (added > 0) renderUploadedImages();
    return added;
  }

  function decodeRtf(rtf) {
    let s = String(rtf || '');
    s = s.replace(/\\(?:fonttbl|colortbl|stylesheet|info|pict|object|header|footer)[^}]*\}/gi, ' ');
    s = s.replace(/\\u(-?\d+)\??/g, (_, c) => { const n = parseInt(c, 10); return String.fromCharCode(n < 0 ? n + 65536 : n); });
    s = s.replace(/\\([\\{}])/g, '$1').replace(/\\(?:par|line|sect|page)\b ?/gi, '\n').replace(/\\tab\b ?/gi, '\t');
    s = s.replace(/\\'[0-9a-f]{2}/gi, ' ').replace(/\\[a-z]+-?\d* ?/gi, '').replace(/[{}]/g, '');
    return s.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
  }

  function decodeHtmlText(html) {
    const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
    doc.querySelectorAll('script,style,noscript').forEach((e) => e.remove());
    doc.querySelectorAll('br').forEach((e) => e.replaceWith('\n'));
    doc.querySelectorAll('p,div,li,h1,h2,h3,tr').forEach((e) => e.appendChild(doc.createTextNode('\n')));
    return (doc.body?.textContent || '').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
  }

  async function handleMultipleFiles(fileList) {
    const files = [...fileList];
    const imgs = files.filter((f) => (f.type || '').startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name || ''));
    const docs = files.filter((f) => !imgs.includes(f));
    if (imgs.length) {
      await handleImageFiles(imgs);
      if (!docs.length) { activateStudioTab('image'); return; }
    }
    let totalQ = 0;
    for (const file of docs) totalQ += await handleSingleFile(file);
    if (totalQ > 0) {
      showToast(`Đã tách tự động ${totalQ} câu hỏi mới!`, 'success');
      $('builder-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function handleSingleFile(file) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const base = file.name.replace(/\.[^.]+$/, '');
    const entry = { id: genId('f'), name: file.name, ext, status: 'loading', message: 'Đang xử lý...', extractedText: '', imgCount: 0 };
    fileResults.unshift(entry); renderFileResults();

    try {
      let text = '', parsed = [], note = '';
      if (ext === 'doc' || ext === 'ppt') {
        entry.status = 'warn';
        entry.message = `Định dạng cũ .${ext}. Mở bằng Office → Lưu thành .${ext}x rồi tải lại nhé!`;
        renderFileResults(); showToast(entry.message, 'warn'); return 0;
      }
      if (ext === 'json') {
        text = await file.text();
        const obj = JSON.parse(text);
        if (obj.title && !$('deck-title-input').value.trim()) $('deck-title-input').value = obj.title;
        parsed = normalizeJsonQuestions(Array.isArray(obj) ? obj : obj.questions || []);
      } else if (ext === 'csv') {
        text = await file.text(); parsed = parseCSV(text);
      } else if (ext === 'txt' || ext === 'md') {
        text = await file.text(); parsed = parseQuestionsFromText(text);
      } else if (ext === 'rtf') {
        text = decodeRtf(await file.text()); parsed = parseQuestionsFromText(text);
      } else if (ext === 'html' || ext === 'htm') {
        text = decodeHtmlText(await file.text()); parsed = parseQuestionsFromText(text);
      } else if (ext === 'odt') {
        const JSZip = await ensureJSZip();
        const zip = await JSZip.loadAsync(await file.arrayBuffer());
        const xml = await zip.files['content.xml'].async('string');
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        text = [...doc.querySelectorAll('p,h')].map((n) => (n.textContent || '').trim()).filter(Boolean).join('\n');
        parsed = parseQuestionsFromText(text);
      } else if (ext === 'docx') {
        const ab = await file.arrayBuffer();
        try {
          if (!window.mammoth) await loadExternalScript('https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js');
          text = ((await window.mammoth.extractRawText({ arrayBuffer: ab })).value || '').trim();
        } catch { text = ''; }
        try {
          const JSZip = await ensureJSZip();
          const zip = await JSZip.loadAsync(ab);
          if (!text && zip.files['word/document.xml']) text = extractXmlParas(await zip.files['word/document.xml'].async('string'), 'w:p', 'w:t').join('\n');
          entry.imgCount = await extractZipMedia(zip, 'word/media/', base);
          if (entry.imgCount) note = ` · ${entry.imgCount} ảnh trích xuất`;
        } catch { /* ignore */ }
        parsed = parseQuestionsFromText(text);
      } else if (ext === 'pptx') {
        const JSZip = await ensureJSZip();
        const zip = await JSZip.loadAsync(await file.arrayBuffer());
        const slides = Object.keys(zip.files).filter((p) => /^ppt\/slides\/slide\d+\.xml$/i.test(p)).sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
        const out = [];
        for (let i = 0; i < slides.length; i++) {
          const lines = extractXmlParas(await zip.files[slides[i]].async('string'), 'a:p', 'a:t');
          if (lines.length) out.push(`--- Slide ${i + 1} ---\n${lines.join('\n')}`);
        }
        text = out.join('\n\n');
        entry.imgCount = await extractZipMedia(zip, 'ppt/media/', base);
        note = ` · ${slides.length} slide${entry.imgCount ? ` · ${entry.imgCount} ảnh` : ''}`;
        parsed = parseQuestionsFromText(text);
      } else if (ext === 'xlsx' || ext === 'xls') {
        if (!window.XLSX) await loadExternalScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js');
        const wb = window.XLSX.read(await file.arrayBuffer(), { type: 'array' });
        const blocks = [];
        for (const sn of wb.SheetNames) {
          const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' }).filter((r) => r.some((c) => String(c).trim() !== ''));
          if (!rows.length) continue;
          blocks.push(rows.map((r) => r.map((c) => String(c).trim()).filter(Boolean).join(' | ')).join('\n'));
          const dataRows = rows[0].some((h) => ['question', 'câu hỏi', 'a', 'đáp án'].includes(String(h).toLowerCase().trim())) ? rows.slice(1) : rows;
          const st = dataRows.filter((r) => r.length >= 3 && r[0]).map((r) => {
            const ra = String(r[5] || 'A').trim().toUpperCase();
            let ans = LETTERS.indexOf(ra); if (ans < 0) ans = 0;
            return { id: genId('q'), type: 'mcq', points: 1, text: String(r[0]).trim(), options: [r[1] || '—', r[2] || '—', r[3] || '—', r[4] || '—'].map(String), answer: ans, explanation: String(r[6] || ''), trap: '', image: null };
          });
          if (st.some((x) => x.options[1] !== '—')) parsed.push(...st);
        }
        text = blocks.join('\n\n');
        if (!parsed.length) parsed = parseQuestionsFromText(text.replace(/ \| /g, '\n'));
      } else if (ext === 'pdf') {
        if (!window.pdfjsLib) {
          await loadExternalScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
        const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
        const pages = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const content = await (await pdf.getPage(i)).getTextContent();
          let lines = [], cur = '', lastY = null;
          for (const it of content.items) {
            const y = it.transform ? Math.round(it.transform[5]) : null;
            if (lastY !== null && y !== null && Math.abs(y - lastY) > 3 && cur.trim()) { lines.push(cur.trim()); cur = ''; }
            cur += (cur && !cur.endsWith(' ') && !it.str.startsWith(' ') ? ' ' : '') + it.str;
            if (it.hasEOL && cur.trim()) { lines.push(cur.trim()); cur = ''; lastY = null; } else lastY = y;
          }
          if (cur.trim()) lines.push(cur.trim());
          pages.push(lines.join('\n'));
        }
        text = pages.join('\n\n');
        note = ` · ${pdf.numPages} trang`;
        if (text.trim().length < 20) {
          entry.status = 'warn'; entry.message = 'PDF dạng ảnh scan — chụp màn hình rồi dùng tab Thêm ảnh (OCR) nhé!';
          renderFileResults(); return 0;
        }
        parsed = parseQuestionsFromText(text);
      } else {
        throw new Error(`Chưa hỗ trợ đuôi .${ext}`);
      }

      entry.extractedText = text;
      lastExtractedText = text; lastExtractedExt = ext; lastExtractedName = file.name;
      if (!$('deck-title-input').value.trim()) $('deck-title-input').value = base;

      // AUTO-SAVE STUDY DOCUMENT if toggled
      let docNote = '';
      const autoG = inferGradeFromText(`${base} ${text.slice(0, 300)}`);
      if (autoG && $('deck-grade-select')) $('deck-grade-select').value = autoG;
      if ($('toggle-auto-save-doc')?.checked && text.trim().length >= 20) {
        const addedDoc = autoAddStudyDoc(base, text, `Tải lên từ ${file.name}`, '', $('deck-grade-select')?.value || autoG || '12');
        if (addedDoc) docNote = ` · Đã lưu vào Tài liệu (${addedDoc.subject} · Lớp ${addedDoc.grade})`;
      }

      $('file-extracted-wrap').hidden = false;
      $('file-raw-label').textContent = `— ${file.name}`;
      $('file-raw-text').value = text;

      if (parsed.length > 0) {
        draftQuestions.push(...parsed); renderDraftQuestions();
        entry.status = 'ok'; entry.message = `✅ Tách được ${parsed.length} câu hỏi${note}${docNote}`;
      } else {
        entry.status = 'warn'; entry.message = `Đã đọc nội dung${note}${docNote}. Bấm “Tách theo đoạn / slide” hoặc thêm đáp án A/B/C/D!`;
      }
      renderFileResults();
      return parsed.length;
    } catch (err) {
      entry.status = 'error'; entry.message = `⚠️ ${err.message || 'Lỗi đọc file.'}`;
      renderFileResults(); return 0;
    }
  }

  async function handleImageFiles(files) {
    const imgs = [...files].filter((f) => (f.type || '').startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name || ''));
    let added = 0;
    for (const f of imgs) {
      try {
        const dataUrl = await compressImageFile(f, 1100, 0.78);
        const ocrDataUrl = await compressImageFile(f, 2000, 0.95);
        uploadedImages.push({ id: genId('img'), name: f.name || `anh-${uploadedImages.length + 1}.jpg`, dataUrl, ocrDataUrl });
        added++;
      } catch { /* ignore */ }
    }
    if (added) { renderUploadedImages(); showToast(`Đã thêm ${added} ảnh!`, 'success'); }
  }

  function renderUploadedImages() {
    $('uploaded-img-count').textContent = uploadedImages.length;
    $('image-workspace').hidden = uploadedImages.length === 0;
    const grid = $('uploaded-thumbs-grid');
    grid.innerHTML = uploadedImages.map((img) => `
      <div class="thumb-card">
        <div class="thumb-img-wrap" data-zoom="${img.dataUrl}" data-cap="${escapeHtml(img.name)}">
          <img src="${img.dataUrl}" alt="${escapeHtml(img.name)}" />
          <button class="thumb-remove" data-rm-img="${img.id}" type="button">✕</button>
        </div>
        <div class="thumb-body">
          <div class="thumb-name">${escapeHtml(img.name)}</div>
          <div class="thumb-actions">
            <button class="btn btn-soft btn-sm" data-ocr-img="${img.id}" type="button">OCR</button>
            <button class="btn btn-emerald btn-sm" data-att-img="${img.id}" type="button">Gắn câu</button>
          </div>
        </div>
      </div>`).join('');
    grid.querySelectorAll('[data-zoom]').forEach((el) => el.addEventListener('click', (e) => { if (!e.target.closest('[data-rm-img]')) openLightbox(el.dataset.zoom, el.dataset.cap); }));
    grid.querySelectorAll('[data-rm-img]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); uploadedImages = uploadedImages.filter((x) => x.id !== b.dataset.rmImg); renderUploadedImages(); }));
    grid.querySelectorAll('[data-att-img]').forEach((b) => b.addEventListener('click', () => {
      const img = uploadedImages.find((x) => x.id === b.dataset.attImg);
      if (!img) return;
      draftQuestions.push({ id: genId('q'), type: 'mcq', points: 1, text: 'Quan sát hình ảnh bên dưới và chọn đáp án đúng:', options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'], answer: 0, explanation: '', trap: '', image: img.dataUrl });
      renderDraftQuestions(); showToast('Đã gắn ảnh thành câu hỏi!', 'success');
    }));
    grid.querySelectorAll('[data-ocr-img]').forEach((b) => b.addEventListener('click', () => {
      const img = uploadedImages.find((x) => x.id === b.dataset.ocrImg);
      if (img) runOCR([img]);
    }));
  }

  async function preprocessImageForOCR(srcDataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const minW = 1600;
          const scale = img.width < minW ? Math.min(2.2, minW / Math.max(1, img.width)) : 1;
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const ctx = c.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, w, h);
          const imgData = ctx.getImageData(0, 0, w, h);
          const d = imgData.data;
          // Grayscale + contrast boost + adaptive light background cleanup
          for (let i = 0; i < d.length; i += 4) {
            const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            let v = (lum - 128) * 1.55 + 128;
            if (v > 215) v = 255;
            else if (v < 45) v = 0;
            else v = Math.max(0, Math.min(255, v));
            d[i] = d[i + 1] = d[i + 2] = v;
          }
          ctx.putImageData(imgData, 0, 0);
          resolve(c.toDataURL('image/png'));
        } catch {
          resolve(srcDataUrl);
        }
      };
      img.onerror = () => resolve(srcDataUrl);
      img.src = srcDataUrl;
    });
  }

  function cleanOcrVietnameseText(raw) {
    return String(raw || '')
      .replace(/\r\n/g, '\n')
      .replace(/[|¦]/g, ' ')
      .replace(/\b(Câu|Cau)\s*[lI]\s*([:.)])/gi, '$1 1$2')
      .replace(/([^\n])\s+([A-D]\s*[.)])/g, '$1\n$2')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  async function runOCR(list) {
    if (!list.length) return;
    $('ocr-progress-box').hidden = false;
    $('ocr-status-text').textContent = 'Đang xử lý nét ảnh & tải bộ nhận diện chữ...';
    try {
      if (!window.Tesseract) await loadExternalScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
      const lang = $('ocr-lang').value || 'vie+eng';
      const texts = [];
      for (let i = 0; i < list.length; i++) {
        $('ocr-status-text').textContent = `Đang làm nét ảnh ${i + 1}/${list.length}...`;
        const preImg = await preprocessImageForOCR(list[i].ocrDataUrl || list[i].dataUrl);
        const res = await window.Tesseract.recognize(preImg, lang, {
          preserve_interword_spaces: '1',
          logger: (m) => {
            if (typeof m.progress === 'number') {
              const p = Math.round(((i + m.progress) / list.length) * 100);
              $('ocr-percent-text').textContent = `${p}%`;
              $('ocr-progress-bar').style.width = `${p}%`;
              $('ocr-status-text').textContent = `Đang quét ảnh ${i + 1}/${list.length}...`;
            }
          }
        });
        if (res?.data?.text) texts.push(cleanOcrVietnameseText(res.data.text));
      }
      const full = texts.join('\n\n').trim();
      $('ocr-text-wrap').hidden = false;
      $('ocr-raw-text').value = full;
      $('ocr-status-text').textContent = '✅ Quét xong! Kiểm tra chữ rồi bấm Chuyển thành câu hỏi.';
      showToast('Quét OCR thành công!', 'success');
    } catch {
      $('ocr-status-text').textContent = '⚠️ Không tải được OCR (cần Internet lần đầu). Bạn vẫn có thể bấm Gắn câu!';
      showToast('Cần mạng để chạy OCR lần đầu.', 'warn');
    }
  }

  function activateStudioTab(t) {
    document.querySelectorAll('.studio-tab').forEach((b) => b.classList.toggle('active', b.dataset.studioTab === t));
    document.querySelectorAll('.studio-panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${t}`));
  }

  /* -------------------- DRAFT BUILDER (ABCD / TF / SHORT) -------------------- */
  function renderDraftQuestions() {
    $('draft-count').textContent = draftQuestions.length;
    const box = $('draft-questions-list');
    if (!draftQuestions.length) {
      box.innerHTML = `<div class="draft-empty">Chưa có câu hỏi nào. Hãy tải file Word/PPT/PDF/ảnh ở trên hoặc bấm <strong>+ Câu ABCD / Đúng-Sai / Trả lời ngắn</strong>!</div>`;
      return;
    }
    box.innerHTML = draftQuestions.map((q, idx) => {
      const t = q.type === 'tf' ? 'tf' : q.type === 'short' ? 'short' : 'mcq';
      const body = t === 'tf'
        ? `<div class="tf-grid" style="margin:10px 0;">
            ${q.statements.map((st, si) => `
              <div class="tf-row" style="padding:8px 10px;">
                <span class="tf-letter">${st.label}</span>
                <input class="draft-opt-input" type="text" data-tf-text="${idx}:${si}" value="${escapeHtml(st.text)}" placeholder="Mệnh đề ${st.label}..." />
                <div class="tf-btns">
                  <button class="tf-btn ${st.correct ? 'picked-true' : ''}" type="button" data-tf-ans="${idx}:${si}:true">Đúng</button>
                  <button class="tf-btn ${!st.correct ? 'picked-false' : ''}" type="button" data-tf-ans="${idx}:${si}:false">Sai</button>
                </div>
              </div>`).join('')}
          </div>`
        : t === 'short'
          ? `<div style="display:grid;grid-template-columns:1fr 180px;gap:10px;margin:10px 0;">
              <input class="text-input" type="text" data-short-ans="${idx}" value="${escapeHtml(q.shortAnswer || '')}" placeholder="Đáp án đúng (VD: 600 hoặc 6,67)" />
              <input class="text-input" type="text" data-short-unit="${idx}" value="${escapeHtml(q.unit || '')}" placeholder="Đơn vị (tùy chọn)" />
            </div>`
          : `<div class="draft-options-grid">
              ${q.options.map((o, oi) => `
                <div class="draft-opt-row ${q.answer === oi ? 'is-correct' : ''}">
                  <button class="draft-opt-radio" type="button" data-q-ans="${idx}:${oi}">${LETTERS[oi]}</button>
                  <input class="draft-opt-input" type="text" data-q-opt="${idx}:${oi}" value="${escapeHtml(o)}" placeholder="Đáp án ${LETTERS[oi]}" />
                </div>`).join('')}
            </div>`;
      return `
        <div class="draft-q-card">
          <div class="draft-q-head">
            <span class="draft-q-num">Câu ${idx + 1} · ${t === 'tf' ? 'Đúng/Sai' : t === 'short' ? 'Trả lời ngắn' : 'ABCD'}</span>
            <div class="draft-q-tools">
              <label class="btn btn-soft btn-sm" style="cursor:pointer;">🖼️ ${q.image ? 'Đổi ảnh' : 'Ảnh'}<input type="file" accept="image/*" hidden data-q-img="${idx}" /></label>
              <button class="btn btn-ghost btn-sm" data-q-del="${idx}" type="button">🗑</button>
            </div>
          </div>
          <textarea class="code-textarea" rows="2" data-q-text="${idx}" placeholder="Nhập nội dung câu hỏi (hỗ trợ công thức $x^2$)...">${escapeHtml(q.text)}</textarea>
          ${q.image ? `<div class="draft-q-img-row"><img src="${q.image}" alt="Ảnh" /><button class="btn btn-ghost btn-sm" data-q-rm-img="${idx}" type="button">Gỡ ảnh</button></div>` : ''}
          ${body}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
            <input class="text-input" type="text" data-q-exp="${idx}" value="${escapeHtml(q.explanation || '')}" placeholder="Giải thích chi tiết..." />
            <input class="text-input" type="text" data-q-trap="${idx}" value="${escapeHtml(q.trap || '')}" placeholder="Cảnh báo bẫy (không bắt buộc)..." />
          </div>
        </div>`;
    }).join('');

    box.querySelectorAll('[data-q-text]').forEach((e) => e.addEventListener('input', () => { draftQuestions[+e.dataset.qText].text = e.value; }));
    box.querySelectorAll('[data-q-exp]').forEach((e) => e.addEventListener('input', () => { draftQuestions[+e.dataset.qExp].explanation = e.value; }));
    box.querySelectorAll('[data-q-trap]').forEach((e) => e.addEventListener('input', () => { draftQuestions[+e.dataset.qTrap].trap = e.value; }));
    box.querySelectorAll('[data-q-opt]').forEach((e) => e.addEventListener('input', () => { const [i, j] = e.dataset.qOpt.split(':').map(Number); draftQuestions[i].options[j] = e.value; }));
    box.querySelectorAll('[data-q-ans]').forEach((b) => b.addEventListener('click', () => { const [i, j] = b.dataset.qAns.split(':').map(Number); draftQuestions[i].answer = j; renderDraftQuestions(); }));
    box.querySelectorAll('[data-tf-text]').forEach((e) => e.addEventListener('input', () => { const [i, j] = e.dataset.tfText.split(':').map(Number); draftQuestions[i].statements[j].text = e.value; }));
    box.querySelectorAll('[data-tf-ans]').forEach((b) => b.addEventListener('click', () => { const [i, j, v] = b.dataset.tfAns.split(':'); draftQuestions[+i].statements[+j].correct = v === 'true'; renderDraftQuestions(); }));
    box.querySelectorAll('[data-short-ans]').forEach((e) => e.addEventListener('input', () => { draftQuestions[+e.dataset.shortAns].shortAnswer = e.value; draftQuestions[+e.dataset.shortAns].accepted = [e.value]; }));
    box.querySelectorAll('[data-short-unit]').forEach((e) => e.addEventListener('input', () => { draftQuestions[+e.dataset.shortUnit].unit = e.value; }));
    box.querySelectorAll('[data-q-img]').forEach((inp) => inp.addEventListener('change', async () => {
      if (!inp.files?.[0]) return;
      draftQuestions[+inp.dataset.qImg].image = await compressImageFile(inp.files[0]); renderDraftQuestions();
    }));
    box.querySelectorAll('[data-q-rm-img]').forEach((b) => b.addEventListener('click', () => { draftQuestions[+b.dataset.qRmImg].image = null; renderDraftQuestions(); }));
    box.querySelectorAll('[data-q-del]').forEach((b) => b.addEventListener('click', () => { draftQuestions.splice(+b.dataset.qDel, 1); renderDraftQuestions(); }));
  }

  function resetStudio() {
    editingDeckId = null; uploadedImages = []; draftQuestions = []; fileResults = [];
    $('deck-title-input').value = ''; $('deck-subject-input').value = ''; $('deck-time-input').value = '0';
    if ($('deck-tier-select')) $('deck-tier-select').value = 'quiz';
    populateStudioSubjectSelect($('deck-grade-select')?.value || '12', '');
    $('ocr-raw-text').value = ''; $('ocr-text-wrap').hidden = true; $('ocr-progress-box').hidden = true;
    $('file-raw-text').value = ''; $('file-extracted-wrap').hidden = true; $('paste-raw-text').value = '';
    renderFileResults(); renderUploadedImages(); renderDraftQuestions();
  }

  function loadDeckIntoStudio(deckId) {
    if (!canUseFullSystem()) {
      showToast(`Hãy nâng cấp Gói Toàn hệ thống (${formatVnd(getPlanPrice('full'))}) để chỉnh sửa bộ đề!`, 'warn');
      return;
    }
    const d = state.customDecks.find((x) => x.id === deckId);
    if (!d) return;
    if (!isAdmin() && d.ownerId !== state.currentSessionUser?.id) {
      showToast('Bạn chỉ có thể chỉnh sửa bộ đề do chính mình đăng!', 'warn');
      return;
    }
    editingDeckId = d.id;
    $('deck-title-input').value = d.title;
    if ($('deck-grade-select')) $('deck-grade-select').value = normalizeGrade(d.grade);
    populateStudioSubjectSelect(normalizeGrade(d.grade), d.subjectKey || d.subject || '');
    if ($('deck-tier-select')) $('deck-tier-select').value = d.tier === 'full' ? 'full' : 'quiz';
    $('deck-time-input').value = String(d.timeLimitMin || 0);
    draftQuestions = structuredClone(d.questions);
    switchView('studio'); renderDraftQuestions();
    $('builder-card').scrollIntoView({ behavior: 'smooth' });
  }

  function normalizeQuestionText(str) {
    return String(str || '').replace(/\s+/g, ' ').replace(/\s+([,.;:?!])/g, '$1').trim();
  }

  function saveDraftDeck(startAfter = false, forcePrivate = null) {
    if (!canUseFullSystem()) {
      showToast(`Hãy nâng cấp Gói Toàn hệ thống (${formatVnd(getPlanPrice('full'))}) để đăng bài trắc nghiệm mới!`, 'warn');
      return;
    }
    const aiMode = $('deck-ai-mode')?.value || 'raw';
    const valid = draftQuestions.filter((q) => (q.text || '').trim() || q.image).map((q) => {
      const copy = structuredClone(q);
      if (aiMode === 'normalize') {
        copy.text = normalizeQuestionText(copy.text);
        if (Array.isArray(copy.options)) copy.options = copy.options.map((o) => normalizeQuestionText(o));
        if (copy.explanation) copy.explanation = normalizeQuestionText(copy.explanation);
      }
      const qt = getQType(copy);
      copy.missingAnswer = (qt === 'mcq' && (copy.answer == null || copy.answer < 0))
        || (qt === 'short' && !String(copy.shortAnswer || '').trim());
      return copy;
    });
    if (!valid.length) { showToast('Thêm ít nhất 1 câu hỏi trước khi lưu!', 'warn'); return; }
    const missingCount = valid.filter((q) => q.missingAnswer).length;
    if (missingCount > 0) {
      showToast(`Lưu ý: AI đánh dấu ${missingCount} câu chưa chắc chắn / thiếu đáp án.`, 'warn');
    }
    const title = $('deck-title-input').value.trim() || `Bài trắc nghiệm #${state.customDecks.length + 1}`;
    const grade = normalizeGrade($('deck-grade-select')?.value || inferGradeFromText(title) || '12');
    const selVal = $('deck-subject-select')?.value || '';
    const customVal = $('deck-subject-input')?.value.trim() || '';
    const subjectKey = selVal === '__custom__'
      ? (customVal || detectSubjectFromText(title, valid[0].text || ''))
      : (selVal || customVal || detectSubjectFromText(title, valid[0].text || ''));
    const subject = `${subjectKey}${subjectKey.includes(grade) ? '' : ` ${grade}`}`;
    const tier = $('deck-tier-select')?.value === 'full' ? 'full' : 'quiz';
    const visVal = $('deck-visibility-select')?.value || 'private';
    const isPrivate = forcePrivate !== null ? forcePrivate : (isAdmin() ? visVal === 'private' : visVal !== 'public');
    const customPrice = Math.max(0, parseInt($('deck-custom-price')?.value, 10) || 0);
    const existingDeck = editingDeckId ? state.customDecks.find((x) => x.id === editingDeckId) : null;
    const deckObj = {
      id: editingDeckId || genId('deck'),
      grade,
      subjectKey,
      tier,
      isPrivate,
      customPrice,
      title, subject,
      ownerId: existingDeck?.ownerId || state.currentSessionUser?.id || 'admin',
      ownerName: existingDeck?.ownerName || state.currentSessionUser?.fullName || 'Học viên',
      description: `${valid.length} câu hỏi · Lớp ${grade} · ${subjectKey} · ${isPrivate ? 'Kho cá nhân' : (customPrice > 0 ? formatVnd(customPrice) : (tier === 'full' ? 'Gói 15k' : '2k lẻ / 15k'))}`,
      emoji: valid.some((q) => q.image) ? '🖼️' : (isPrivate ? '🔒' : '📘'),
      timeLimitMin: Math.max(0, Math.min(180, parseInt($('deck-time-input').value, 10) || 0)),
      isSample: false,
      questions: valid,
      updatedAt: Date.now()
    };
    const idx = state.customDecks.findIndex((x) => x.id === deckObj.id);
    if (idx >= 0) state.customDecks[idx] = deckObj; else state.customDecks.unshift(deckObj);
    if (!saveState()) return;
    if (isCloudEnabled() && isAdmin() && !isPrivate) cloudCall('adminSaveDeck', { deck: deckObj }, true).catch(() => {});
    showToast(isPrivate ? `Đã lưu “${title}” vào Kho đề cá nhân!` : `Đã xuất bản “${title}” lên Thư viện Lớp ${grade}!`, 'success');
    if (startAfter) startQuiz(deckObj); else { homeGrade = grade; resetStudio(); switchView(isPrivate ? 'vault' : 'home'); }
  }

  /* -------------------- QUIZ ENGINE (MCQ / TF / SHORT) -------------------- */
  function getQType(q) { return q?.type === 'tf' && Array.isArray(q.statements) ? 'tf' : q?.type === 'short' ? 'short' : 'mcq'; }
  function normShort(v) { return String(v ?? '').trim().toLowerCase().replace(/\s+/g, '').replace(/,/g, '.'); }
  function isShortRight(q, ans) {
    if (ans == null || String(ans).trim() === '') return false;
    const n = normShort(ans);
    const acc = Array.isArray(q.accepted) && q.accepted.length ? q.accepted : [q.shortAnswer];
    if (acc.some((a) => normShort(a) === n)) return true;
    const toNum = (s) => (/^-?\d+\/-?\d+$/.test(s) ? (+s.split('/')[0] / +s.split('/')[1]) : Number(s));
    const u = toNum(n);
    return !Number.isNaN(u) && acc.some((a) => { const r = toNum(normShort(a)); return !Number.isNaN(r) && Math.abs(u - r) <= 0.015; });
  }
  function tfRightCount(q, arr) { return Array.isArray(arr) ? q.statements.filter((st, i) => arr[i] === st.correct).length : 0; }
  function tfFraction(q, arr) { const c = tfRightCount(q, arr); return c === 4 ? 1 : c === 3 ? 0.5 : c === 2 ? 0.25 : c === 1 ? 0.1 : 0; }
  function isQAnswered(q, ans) {
    const t = getQType(q);
    if (t === 'tf') return Array.isArray(ans) && ans.length === q.statements.length && ans.every((v) => typeof v === 'boolean');
    if (t === 'short') return ans != null && String(ans).trim() !== '';
    return ans != null;
  }
  function qFraction(q, ans) {
    if (!isQAnswered(q, ans)) return 0;
    const t = getQType(q);
    if (t === 'tf') return tfFraction(q, ans);
    if (t === 'short') return isShortRight(q, ans) ? 1 : 0;
    return ans === q.answer ? 1 : 0;
  }
  function qKey(q) { return `${(q.text || '').trim().toLowerCase().slice(0, 80)}::${getQType(q)}`; }

  function startQuiz(deck) {
    if (!deck?.questions?.length) { showToast('Bộ đề trống!', 'warn'); return; }
    if (timerInterval) clearInterval(timerInterval);
    session = {
      deck, questions: deck.questions.map((q) => ({ ...q })),
      answers: new Array(deck.questions.length).fill(null),
      recordedWrong: new Set(), submittedTF: new Set(), submittedShort: new Set(),
      currentIdx: 0, instantFeedback: $('toggle-instant-feedback').checked,
      score: 0, streak: 0, bestStreak: 0, elapsedSec: 0,
      timeLimitSec: (deck.timeLimitMin || 0) * 60
    };
    $('quiz-title-display').textContent = deck.title;
    $('quiz-live-score').textContent = session.instantFeedback ? '0' : '—';
    $('quiz-streak-pill').hidden = true;
    $('quiz-timer-pill').classList.remove('warning');
    performSwitchView('quiz');
    renderQuizQuestion();
    timerInterval = setInterval(() => {
      if (!session) return;
      session.elapsedSec++;
      if (session.timeLimitSec > 0) {
        const left = Math.max(0, session.timeLimitSec - session.elapsedSec);
        $('quiz-timer').textContent = formatTime(left);
        $('quiz-timer-pill').classList.toggle('warning', left <= 30);
        if (left === 0) { showToast('Hết giờ làm bài!', 'warn'); finishQuiz(); }
      } else $('quiz-timer').textContent = formatTime(session.elapsedSec);
    }, 1000);
  }

  function recalcLive() {
    if (!session) return;
    let sc = 0, st = 0, best = 0;
    session.questions.forEach((q, i) => {
      const a = session.answers[i]; if (!isQAnswered(q, a)) return;
      const f = qFraction(q, a); sc += Math.round(f * 10);
      if (f >= 0.999) { st++; best = Math.max(best, st); } else st = 0;
    });
    session.score = sc; session.streak = st; session.bestStreak = best;
    $('quiz-live-score').textContent = session.instantFeedback ? sc : '—';
    $('quiz-live-streak').textContent = st;
    $('quiz-streak-pill').hidden = !session.instantFeedback || st < 2;
  }

  function recordWrong(q, deckTitle, picked) {
    const key = qKey(q);
    const ex = state.wrongBank.find((w) => w.key === key);
    if (ex) { ex.lastPicked = picked; ex.wrongCount = (ex.wrongCount || 1) + 1; ex.updatedAt = Date.now(); }
    else state.wrongBank.unshift({ key, question: structuredClone(q), deckTitle, lastPicked: picked, wrongCount: 1, updatedAt: Date.now() });
    if (state.wrongBank.length > 100) state.wrongBank = state.wrongBank.slice(0, 100);
    saveState(); renderHeaderStats();
  }

  function renderQuizQuestion() {
    if (!session) return;
    const idx = session.currentIdx, q = session.questions[idx], t = getQType(q), ans = session.answers[idx];
    const total = session.questions.length;
    const answeredCnt = session.questions.filter((item, i) => isQAnswered(item, session.answers[i])).length;
    const showFb = session.instantFeedback && (
      (t === 'mcq' && ans !== null) || (t === 'tf' && session.submittedTF.has(idx)) || (t === 'short' && session.submittedShort.has(idx))
    );

    $('quiz-progress-label').textContent = `Câu ${idx + 1} / ${total}`;
    $('quiz-progress-fill').style.width = `${Math.round((answeredCnt / total) * 100)}%`;
    $('q-index-badge').textContent = `Câu ${idx + 1}`;
    $('q-type-tag').hidden = !q.partLabel && !q.points;
    $('q-type-tag').textContent = `${q.partLabel || (t === 'tf' ? 'Đúng/Sai' : t === 'short' ? 'Trả lời ngắn' : 'Trắc nghiệm')}${q.points ? ` · ${String(q.points).replace('.', ',')}đ` : ''}`;
    const lv = $('q-level-tag');
    lv.hidden = !q.level; lv.textContent = q.level || '';
    lv.className = `q-level-tag ${String(q.level).includes('VDC') ? 'lvl-vdc' : String(q.level).includes('VD') ? 'lvl-vd' : String(q.level).includes('HIỂU') ? 'lvl-comp' : 'lvl-know'}`;
    $('q-subject-tag').textContent = session.deck.subject || 'Kiến thức';
    $('q-prev-wrong-tag').hidden = !state.wrongBank.some((w) => w.key === qKey(q));
    $('q-source-note').hidden = !q.source; $('q-source-note').textContent = q.source || '';
    $('question-text').innerHTML = formatInlineBold(q.text);
    if (q.svg) { $('question-svg-wrap').hidden = false; $('question-svg-wrap').innerHTML = q.svg; }
    else { $('question-svg-wrap').hidden = true; $('question-svg-wrap').innerHTML = ''; }
    if (q.image) { $('question-image-wrap').hidden = false; $('question-image').src = q.image; }
    else { $('question-image-wrap').hidden = true; $('question-image').src = ''; }

    const og = $('options-grid'), tg = $('tf-grid'), sb = $('short-answer-box');
    og.hidden = t !== 'mcq'; tg.hidden = t !== 'tf'; sb.hidden = t !== 'short';

    if (t === 'mcq') {
      og.innerHTML = q.options.map((opt, oi) => {
        const cls = ['option-btn']; let tag = '';
        if (showFb) {
          if (oi === q.answer) { cls.push('correct'); tag = '<span class="opt-status-tag">✅ Đáp án đúng</span>'; }
          else if (oi === ans) { cls.push('wrong'); tag = '<span class="opt-status-tag">❌ Bạn chọn sai</span>'; }
        } else if (oi === ans) cls.push('selected');
        return `<button class="${cls.join(' ')}" type="button" data-pick="${oi}" ${showFb ? 'disabled' : ''}>
          <span class="opt-letter">${LETTERS[oi]}</span><span class="opt-text">${escapeHtml(opt)}</span>${tag}</button>`;
      }).join('');
      og.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => handlePickMCQ(+b.dataset.pick)));
    } else if (t === 'tf') {
      const arr = Array.isArray(ans) ? ans : new Array(q.statements.length).fill(null);
      const ready = arr.every((v) => typeof v === 'boolean');
      tg.innerHTML = q.statements.map((st, si) => {
        const v = arr[si];
        return `<div class="tf-row ${showFb ? (v === st.correct ? 'is-right' : 'is-wrong') : ''}">
          <span class="tf-letter">${escapeHtml(st.label)}</span>
          <div class="tf-statement">${escapeHtml(st.text)}</div>
          <div class="tf-btns">
            <button class="tf-btn ${v === true ? 'picked-true' : ''}" type="button" data-tf="${si}:true" ${showFb ? 'disabled' : ''}>Đúng</button>
            <button class="tf-btn ${v === false ? 'picked-false' : ''}" type="button" data-tf="${si}:false" ${showFb ? 'disabled' : ''}>Sai</button>
          </div>
          ${showFb ? `<div class="tf-explain-line"><strong>${v === st.correct ? '✅ Đúng' : `❌ Sai (Đ/A: ${st.correct ? 'ĐÚNG' : 'SAI'})`}:</strong> ${escapeHtml(st.explain || '')}</div>` : ''}
        </div>`;
      }).join('') + (session.instantFeedback && !session.submittedTF.has(idx)
        ? `<div class="tf-submit-row"><small style="color:var(--text-subtle);">Chấm bậc: 1 ý=0,1 · 2 ý=0,25 · 3 ý=0,5 · 4 ý=1,0đ</small>
            <button class="btn btn-primary btn-sm" id="btn-check-tf" type="button" ${ready ? '' : 'disabled'}>Kiểm tra 4 ý →</button></div>` : '');
      tg.querySelectorAll('[data-tf]').forEach((b) => b.addEventListener('click', () => {
        const [si, bv] = b.dataset.tf.split(':');
        const cur = Array.isArray(session.answers[idx]) ? [...session.answers[idx]] : new Array(q.statements.length).fill(null);
        cur[+si] = bv === 'true'; session.answers[idx] = cur; renderQuizQuestion();
      }));
      $('btn-check-tf')?.addEventListener('click', () => {
        session.submittedTF.add(idx);
        const f = tfFraction(q, session.answers[idx]);
        if (f >= 0.999) playTone('correct');
        else { playTone('wrong'); if (!session.recordedWrong.has(idx)) { session.recordedWrong.add(idx); recordWrong(q, session.deck.title, session.answers[idx]); } }
        recalcLive(); renderQuizQuestion();
      });
    } else {
      sb.innerHTML = `<div class="short-input-row">
        <input type="text" id="short-answer-input" value="${escapeHtml(typeof ans === 'string' ? ans : '')}" placeholder="Nhập đáp án số (VD: 600 hoặc 1,4)..." ${showFb ? 'disabled' : ''} />
        ${session.instantFeedback && !session.submittedShort.has(idx) ? '<button class="btn btn-primary" id="btn-check-short" type="button">Kiểm tra</button>' : ''}
      </div>
      <p class="short-hint">${q.unit ? `Đơn vị: <strong>${escapeHtml(q.unit)}</strong> · ` : ''}Hỗ trợ dấu phẩy, dấu chấm hoặc phân số.</p>`;
      const inp = $('short-answer-input');
      inp?.addEventListener('input', () => { session.answers[idx] = inp.value; });
      inp?.addEventListener('keydown', (e) => { if (e.key === 'Enter' && session.instantFeedback && !session.submittedShort.has(idx)) { e.preventDefault(); $('btn-check-short')?.click(); } });
      $('btn-check-short')?.addEventListener('click', () => {
        const val = ($('short-answer-input')?.value || '').trim();
        if (!val) { showToast('Hãy nhập đáp án trước!', 'warn'); return; }
        session.answers[idx] = val; session.submittedShort.add(idx);
        if (isShortRight(q, val)) playTone('correct');
        else { playTone('wrong'); if (!session.recordedWrong.has(idx)) { session.recordedWrong.add(idx); recordWrong(q, session.deck.title, val); } }
        recalcLive(); renderQuizQuestion();
      });
    }

    const fb = $('feedback-banner');
    if (showFb) {
      const f = qFraction(q, ans), ok = f >= 0.999;
      fb.hidden = false; fb.className = `feedback-banner ${ok ? 'is-correct' : 'is-wrong'}`;
      $('feedback-icon').textContent = ok ? '✅' : f > 0 ? '🟡' : '❌';
      $('feedback-title').textContent = t === 'tf'
        ? `Đúng ${tfRightCount(q, ans)}/4 ý (${f.toFixed(2).replace('.', ',')} / 1,0đ)`
        : t === 'short'
          ? (ok ? 'Chính xác tuyệt đối!' : `Chưa đúng! Đáp án chuẩn: ${q.shortAnswer}${q.unit ? ' ' + q.unit : ''}`)
          : (ok ? 'Chính xác! +10 điểm' : `Chưa đúng! Đáp án đúng là ${LETTERS[q.answer]}`);
      $('feedback-wish').textContent = ok ? pickRandom(D.CORRECT_MESSAGES) : pickRandom(D.WRONG_MESSAGES);
      $('feedback-trap').hidden = ok || !q.trap;
      if (q.trap) $('feedback-trap-text').textContent = q.trap;
      $('feedback-explanation').hidden = !q.explanation;
      if (q.explanation) $('feedback-explanation-text').innerHTML = formatInlineBold(q.explanation);
    } else fb.hidden = true;

    $('btn-prev-q').disabled = idx === 0;
    const isLast = idx === total - 1;
    $('btn-next-q').textContent = isLast ? 'Hoàn thành & Chấm điểm →' : 'Câu tiếp theo →';
    $('btn-finish-early').hidden = isLast || answeredCnt === 0;

    $('nav-dots-grid').innerHTML = session.questions.map((item, i) => {
      const a = session.answers[i], ty = getQType(item), cls = ['nav-dot'];
      if (i === idx) cls.push('current');
      if (isQAnswered(item, a)) {
        const rev = session.instantFeedback && (ty === 'mcq' || (ty === 'tf' && session.submittedTF.has(i)) || (ty === 'short' && session.submittedShort.has(i)));
        cls.push(rev ? (qFraction(item, a) >= 0.999 ? 'correct' : 'wrong') : 'answered');
      }
      return `<button class="${cls.join(' ')}" type="button" data-jump="${i}">${i + 1}</button>`;
    }).join('');
    $('nav-dots-grid').querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => { session.currentIdx = +b.dataset.jump; renderQuizQuestion(); }));
    renderMath($('question-card'));
  }

  function handlePickMCQ(oi) {
    if (!session) return;
    const idx = session.currentIdx, q = session.questions[idx];
    if (getQType(q) !== 'mcq' || (session.instantFeedback && session.answers[idx] !== null)) return;
    session.answers[idx] = oi;
    if (session.instantFeedback) {
      if (oi === q.answer) playTone('correct');
      else { playTone('wrong'); if (!session.recordedWrong.has(idx)) { session.recordedWrong.add(idx); recordWrong(q, session.deck.title, oi); } }
      recalcLive();
    }
    renderQuizQuestion();
  }

  function finishQuiz() {
    if (!session) return;
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    let correct = 0, wrong = 0, sumF = 0, earnW = 0, totW = 0, curS = 0, bestS = 0;
    const wrongQs = [];
    session.questions.forEach((q, i) => {
      const a = session.answers[i], f = qFraction(q, a), w = Number(q.points) > 0 ? Number(q.points) : 1;
      sumF += f; earnW += f * w; totW += w;
      if (f >= 0.999) {
        correct++; curS++; bestS = Math.max(bestS, curS);
        state.wrongBank = state.wrongBank.filter((wb) => wb.key !== qKey(q));
      } else {
        wrong++; curS = 0; wrongQs.push(q);
        if (isQAnswered(q, a) && !session.recordedWrong.has(i)) { session.recordedWrong.add(i); recordWrong(q, session.deck.title, a); }
      }
    });
    const ansCnt = session.questions.filter((q, i) => isQAnswered(q, session.answers[i])).length;
    const score10 = totW > 0 ? Math.round((earnW / totW) * 100) / 10 : 0;
    const earnedPts = Math.round(sumF * 10) + (score10 >= 9 ? 25 : score10 >= 7 ? 10 : 0);
    ensureDailyDate(); state.totalPoints += earnedPts; state.dailyCount += ansCnt;
    const today = getTodayStr();
    if (state.lastStudyDate !== today) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      const yStr = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
      state.streakDays = state.lastStudyDate === yStr ? state.streakDays + 1 : 1;
      state.lastStudyDate = today;
    }
    state.history.unshift({ id: genId('h'), deckId: session.deck.id, deckTitle: session.deck.title, subject: session.deck.subject || 'Tổng hợp', score10, correct, wrong, total: session.questions.length, earnedPoints: earnedPts, elapsedSec: session.elapsedSec, date: Date.now() });
    if (state.history.length > 60) state.history = state.history.slice(0, 60);
    saveState(); renderHeaderStats();

    lastResultData = { deck: session.deck, questions: session.questions, answers: session.answers, wrongQs, correct, wrong, score10, earnedPts, elapsedSec: session.elapsedSec, bestS };
    session = null; resultFilter = 'all';
    renderResults(); performSwitchView('result');
    if (score10 >= 7) { playTone('celebrate'); launchConfetti(); }
  }

  function renderReviewBody(q, picked, ok) {
    const t = getQType(q);
    if (t === 'tf') {
      const arr = Array.isArray(picked) ? picked : [];
      return `<div class="tf-grid" style="margin-top:6px;">${q.statements.map((st, si) => {
        const v = arr[si], right = v === st.correct;
        return `<div class="tf-row ${right ? 'is-right' : 'is-wrong'}" style="padding:8px 11px;">
          <span class="tf-letter">${st.label}</span>
          <div class="tf-statement" style="font-size:0.86rem;">${escapeHtml(st.text)}</div>
          <small style="font-weight:800;color:${right ? 'var(--emerald)' : 'var(--rose)'};">${v === true ? 'Bạn: Đúng' : v === false ? 'Bạn: Sai' : 'Bỏ trống'} · Đ/A: ${st.correct ? 'ĐÚNG' : 'SAI'}</small>
          ${st.explain ? `<div class="tf-explain-line">${escapeHtml(st.explain)}</div>` : ''}
        </div>`;
      }).join('')}</div>`;
    }
    if (t === 'short') {
      return `<div class="review-options"><div class="rev-opt ${ok ? 'is-correct' : 'is-wrong-picked'}"><span><strong>Bạn nhập:</strong> ${picked ? escapeHtml(picked) : '<em>Bỏ trống</em>'}</span></div>
        <div class="rev-opt is-correct"><span><strong>Đáp án đúng:</strong> ${escapeHtml(q.shortAnswer || '')} ${escapeHtml(q.unit || '')}</span></div></div>`;
    }
    return `<div class="review-options">${(q.options || []).map((o, oi) => {
      const c = ['rev-opt']; let tg = '';
      if (oi === q.answer) { c.push('is-correct'); tg = '✅ Đáp án đúng'; }
      else if (oi === picked && !ok) { c.push('is-wrong-picked'); tg = '❌ Bạn chọn'; }
      return `<div class="${c.join(' ')}"><span><strong>${LETTERS[oi]}.</strong> ${escapeHtml(o)}</span><small>${tg}</small></div>`;
    }).join('')}</div>`;
  }

  function renderResults() {
    if (!lastResultData) return;
    const r = lastResultData, name = getDisplayName();
    const meta = r.score10 >= 9
      ? { b: '🏆 Xuất sắc tuyệt đối', t: `Quá đỉnh, ${name} ơi!`, w: `Chúc mừng ${name} đạt điểm cực cao! Chúc bạn mãi giữ vững phong độ rực rỡ và tiến xa trên hành trình tri thức! 🌟`, c: '#059669' }
      : r.score10 >= 7
        ? { b: '🌟 Kết quả rất tốt', t: `Làm tốt lắm, ${name}!`, w: `Một bài làm đầy nỗ lực! Xem lại một chút các câu sai để lần sau chạm 10,0 trọn vẹn nhé! 💪✨`, c: '#0284c7' }
        : r.score10 >= 5
          ? { b: '🌱 Đang tiến bộ vững vàng', t: `Cố lên, ${name} nhé!`, w: `Nền tảng của bạn rất ổn! Đọc kỹ giải thích và bẫy bên dưới để bứt phá ngay lần làm lại! 🌈`, c: '#d97706' }
          : { b: '❤️ Không bao giờ bỏ cuộc', t: `Mỗi khởi đầu đều đáng quý, ${name}!`, w: `Sai hôm nay để đúng trong phòng thi thật! Ôn lại các câu sai ngay bên dưới nhé — bạn chắc chắn làm được! 🍀`, c: '#e11d48' };
    $('result-badge').textContent = meta.b; $('result-title').textContent = meta.t; $('result-wish').textContent = meta.w;
    $('result-score-10').textContent = r.score10.toFixed(1); $('res-correct').textContent = r.correct; $('res-wrong').textContent = r.wrong;
    $('res-points').textContent = `+${r.earnedPts}`; $('res-time').textContent = formatTime(r.elapsedSec); $('res-streak').textContent = r.bestS;
    $('btn-retry-wrong').hidden = r.wrongQs.length === 0;
    const topicsBox = $('result-review-topics');
    if (topicsBox) {
      if (r.wrongQs.length > 0) {
        topicsBox.hidden = false;
        const subj = r.deck?.subject || 'Chủ đề hiện tại';
        $('result-topics-text').textContent = `Bạn sai ${r.wrongQs.length} câu thuộc ${subj}. Hãy xem lại lời giải bên dưới hoặc tạo đề ôn tập riêng từ các câu sai này!`;
      } else {
        topicsBox.hidden = true;
      }
    }
    const ring = $('result-ring-fill'), circ = 2 * Math.PI * 52;
    ring.style.stroke = meta.c; ring.style.strokeDashoffset = circ;
    setTimeout(() => { ring.style.strokeDashoffset = circ * (1 - r.score10 / 10); }, 60);

    document.querySelectorAll('#result-filters .filter-pill').forEach((p) => p.classList.toggle('active', p.dataset.rfilter === resultFilter));
    const items = r.questions.map((q, i) => ({ q, i, p: r.answers[i], ok: qFraction(q, r.answers[i]) >= 0.999 }))
      .filter((x) => resultFilter === 'all' || (resultFilter === 'wrong' ? !x.ok : x.ok));
    const list = $('result-review-list');
    list.innerHTML = items.length ? items.map(({ q, i, p, ok }) => `
      <article class="review-card ${ok ? 'is-correct' : 'is-wrong'}">
        <div class="review-card-head"><span class="q-badge">Câu ${i + 1}</span><span class="tag">${ok ? '✅ Chính xác' : '❌ Cần ôn lại'}</span></div>
        <p class="review-q-text">${formatInlineBold(q.text)}</p>
        ${q.svg ? `<div class="question-svg-wrap" style="margin-bottom:10px;">${q.svg}</div>` : ''}
        ${q.image ? `<img class="review-img" src="${q.image}" data-zoom="${q.image}" />` : ''}
        ${renderReviewBody(q, p, ok)}
        ${!ok && q.trap ? `<div class="feedback-trap"><strong>⚠️ Bẫy:</strong> ${escapeHtml(q.trap)}</div>` : ''}
        ${q.explanation ? `<div class="review-explain"><strong>💡 Giải thích:</strong> ${formatInlineBold(q.explanation)}</div>` : ''}
      </article>`).join('') : `<div class="empty-state"><h3>Không có câu nào trong mục này!</h3></div>`;
    list.querySelectorAll('[data-zoom]').forEach((img) => img.addEventListener('click', () => openLightbox(img.dataset.zoom)));
    renderMath(list);
  }

  function renderWrongBank() {
    const list = $('wrong-bank-list');
    $('btn-practice-wrong-bank').hidden = state.wrongBank.length === 0;
    $('btn-clear-wrong-bank').hidden = state.wrongBank.length === 0;
    if (!state.wrongBank.length) {
      list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🌟</div><h3>Chưa có câu sai nào!</h3><p>Mỗi lần trả lời sai, câu hỏi sẽ tự động lưu tại đây để bạn ôn kỹ.</p></div>`;
      return;
    }
    list.innerHTML = state.wrongBank.map((it, idx) => `
      <article class="review-card is-wrong">
        <div class="review-card-head">
          <span class="tag">${escapeHtml(it.deckTitle || 'Bộ đề')}</span>
          <div style="display:flex;gap:7px;align-items:center;">
            <span class="tag tag-lock">Sai ${it.wrongCount || 1} lần</span>
            <button class="btn btn-ghost btn-sm" data-rm-wrong="${idx}" type="button">Đã thuộc ✓</button>
          </div>
        </div>
        <p class="review-q-text">${formatInlineBold(it.question.text)}</p>
        ${renderReviewBody(it.question, it.lastPicked, false)}
        ${it.question.explanation ? `<div class="review-explain"><strong>💡 Giải thích:</strong> ${formatInlineBold(it.question.explanation)}</div>` : ''}
      </article>`).join('');
    list.querySelectorAll('[data-rm-wrong]').forEach((b) => b.addEventListener('click', () => {
      state.wrongBank.splice(+b.dataset.rmWrong, 1); saveState(); renderHeaderStats(); renderWrongBank();
    }));
    renderMath(list);
  }

  function renderHistory() {
    $('btn-clear-history').hidden = state.history.length === 0;
    if (!state.history.length) {
      $('history-summary-grid').innerHTML = '';
      $('history-list').innerHTML = `<div class="empty-state"><div class="empty-state-icon">📊</div><h3>Chưa có lịch sử điểm số</h3><p>Hoàn thành bài trắc nghiệm đầu tiên để bắt đầu theo dõi tiến bộ nhé!</p></div>`;
      return;
    }
    const avg = state.history.reduce((s, h) => s + h.score10, 0) / state.history.length;
    const best = Math.max(...state.history.map((h) => h.score10));
    $('history-summary-grid').innerHTML = `
      <div class="stat-tile"><div class="stat-tile-icon">📝</div><div class="stat-tile-val">${state.history.length}</div><div class="stat-tile-lbl">Tổng bài đã làm</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">📈</div><div class="stat-tile-val">${avg.toFixed(1)}</div><div class="stat-tile-lbl">Điểm trung bình</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">🏆</div><div class="stat-tile-val">${best.toFixed(1)}</div><div class="stat-tile-lbl">Điểm cao nhất</div></div>`;
    $('history-list').innerHTML = state.history.map((h) => `
      <div class="history-row">
        <div class="history-score-badge ${h.score10 >= 8 ? 'h-high' : h.score10 >= 5 ? 'h-mid' : 'h-low'}"><strong>${h.score10.toFixed(1)}</strong><small>/10</small></div>
        <div class="history-info"><h4>${escapeHtml(h.deckTitle)}</h4><p>${escapeHtml(h.subject)} · Đúng ${h.correct}/${h.total} · ⏱ ${formatTime(h.elapsedSec)} · +${h.earnedPoints} XP · ${new Date(h.date).toLocaleString('vi-VN')}</p></div>
        <button class="btn btn-soft btn-sm" data-hist-retry="${escapeHtml(h.deckId)}" type="button">Làm lại</button>
      </div>`).join('');
    $('history-list').querySelectorAll('[data-hist-retry]').forEach((b) => b.addEventListener('click', () => {
      const d = getAllDecks().find((x) => x.id === b.dataset.histRetry);
      if (d) startQuiz(d);
    }));
  }

  function userSortPriority(u) {
    if (u.upgradeRequest || u.extra2kRequest) return 0;
    if (u.status === 'pending' && u.paymentSubmitted) return 1;
    if (u.status === 'pending') return 2;
    if (u.status === 'approved') return 3;
    return 4;
  }

  function sortAdminUsers(list) {
    return [...list].sort((a, b) => {
      const pa = userSortPriority(a), pb = userSortPriority(b);
      if (pa !== pb) return pa - pb;
      const ta = Number(a.upgradeSubmittedAt || a.extra2kRequest?.submittedAt || a.paymentSubmittedAt || a.createdAt || 0);
      const tb = Number(b.upgradeSubmittedAt || b.extra2kRequest?.submittedAt || b.paymentSubmittedAt || b.createdAt || 0);
      return tb - ta;
    });
  }

  function buildAdminUserRowHtml(u) {
    const plan = u.plan === 'full' ? 'full' : 'quiz';
    const unlockedCnt = Array.isArray(u.unlockedDeckIds) ? u.unlockedDeckIds.length : 0;
    const credits = getQuizCredits(u);
    const pTag = plan === 'full'
      ? `<span class="tag ${isFullExpired(u) ? 'tag-lock' : 'tag-plan-full'}">🚀 Toàn HT 15k (${formatRemainingFull(u)})</span>`
      : `<span class="tag tag-plan-quiz">📝 Đề ôn 2k (${unlockedCnt} đề vô hạn · ${credits} lượt)</span>`;
    const upgTag = u.upgradeRequest ? `<span class="tag tag-lock">⏳ Xin nâng 15k</span>` : '';
    const extraTag = u.extra2kRequest ? `<span class="tag tag-deck-2k">⏳ Xin mở thêm +2k</span>` : '';
    const subTag = u.status === 'pending'
      ? (u.paymentSubmitted ? '<span class="tag tag-custom">📤 Đã gửi CK</span>' : '<span class="tag tag-lock">Chưa gửi CK</span>')
      : '';
    const noteDetail = u.upgradeRequest
      ? ` · Xin nâng ${formatVnd(u.upgradeAmount || getPlanPrice('full'))} (${escapeHtml(u.upgradeMemo || '')})${u.upgradeTxNote ? `: ${escapeHtml(u.upgradeTxNote)}` : ''}`
      : (u.extra2kRequest
          ? ` · Xin mở đề <b>${escapeHtml(u.extra2kRequest.deckTitle || '')}</b> (+${formatVnd(u.extra2kRequest.amount || getPlanPrice('quiz'))}, mã ${escapeHtml(u.extra2kRequest.memo || '')})${u.extra2kRequest.txNote ? `: ${escapeHtml(u.extra2kRequest.txNote)}` : ''}`
          : (u.txNote ? ` · ${escapeHtml(u.txNote)}` : ''));
    const timeDetail = u.upgradeRequest && u.upgradeSubmittedAt
      ? ` · Gửi lúc ${new Date(u.upgradeSubmittedAt).toLocaleString('vi-VN')}`
      : (u.extra2kRequest?.submittedAt
          ? ` · Gửi lúc ${new Date(u.extra2kRequest.submittedAt).toLocaleString('vi-VN')}`
          : (u.paymentSubmittedAt ? ` · Gửi lúc ${new Date(u.paymentSubmittedAt).toLocaleString('vi-VN')}` : ''));
    return `
      <div class="admin-row is-${(u.upgradeRequest || u.extra2kRequest) ? 'pending' : u.status}">
        <div class="admin-row-info">
          <strong>${escapeHtml(u.fullName)} <span class="tag">${escapeHtml(u.username)}</span> ${gradeBadgeHtml(u.grade || inferGradeFromText(u.className || ''))} ${pTag} ${subTag} ${upgTag} ${extraTag}</strong>
          <small>${u.method === 'vietqr' ? `💳 Tổng CK ${formatVnd(u.paidAmount || getPlanPrice(plan))} · Mã: <code>${escapeHtml(u.memo || '')}</code>` : '🛡️ Xin duyệt miễn phí'}${noteDetail}${timeDetail}</small>
        </div>
        <div class="admin-row-actions">
          ${u.extra2kRequest?.receiptImg ? `<button class="btn btn-amber btn-sm" data-u-extra-receipt="${u.id}" type="button">🖼️ Biên lai +2k</button>` : ''}
          ${u.extra2kRequest ? `<button class="btn btn-emerald btn-sm" data-u-grant-extra="${u.id}" type="button">Duyệt +2k</button><button class="btn btn-ghost btn-sm" data-u-reject-extra="${u.id}" type="button">Từ chối +2k</button>` : ''}
          ${u.upgradeReceiptImg ? `<button class="btn btn-amber btn-sm" data-u-upg-receipt="${u.id}" type="button">🖼️ Biên lai 15k</button>` : ''}
          ${u.receiptImg ? `<button class="btn btn-soft btn-sm" data-u-receipt="${u.id}" type="button">🖼️ Biên lai</button>` : ''}
          ${u.status !== 'approved' || plan !== 'quiz' ? `<button class="btn btn-soft btn-sm" data-u-grant="${u.id}:quiz" type="button">Duyệt 2k</button>` : (!u.extra2kRequest ? `<button class="btn btn-soft btn-sm" data-u-add-credit="${u.id}" type="button" title="Tặng/cộng thêm 1 lượt mở đề 2k">+1 lượt 2k</button>` : '')}
          ${u.status !== 'approved' || plan !== 'full' ? `<button class="btn btn-emerald btn-sm" data-u-grant="${u.id}:full" type="button">Duyệt 15k (2 tuần)</button>` : `<button class="btn btn-emerald btn-sm" data-u-extend-full="${u.id}" type="button" title="Gia hạn thêm 14 ngày">+14 ngày</button>`}
          ${u.upgradeRequest ? `<button class="btn btn-ghost btn-sm" data-u-reject-upg="${u.id}" type="button">Từ chối nâng cấp</button>` : ''}
          ${u.status !== 'blocked' ? `<button class="btn btn-danger btn-sm" data-u-set="${u.id}:blocked" type="button">Khóa</button>` : `<button class="btn btn-soft btn-sm" data-u-set="${u.id}:approved" type="button">Mở</button>`}
          <button class="btn btn-ghost btn-sm" data-u-del="${u.id}" type="button" title="Xóa tài khoản">🗑</button>
        </div>
      </div>`;
  }

  function renderAdminStorageHealth() {
    try {
      const bytes = (localStorage.getItem(STORAGE_KEY) || '').length * 2;
      const mb = bytes / (1024 * 1024);
      const pct = Math.min(100, Math.round((mb / 5) * 100));
      if ($('admin-storage-text')) {
        $('admin-storage-text').textContent = `Bộ nhớ trình duyệt: ${mb.toFixed(2)} / ~5.00 MB (${pct}%)${pct >= 70 ? ' — Sắp đầy, nên dọn ảnh đã duyệt!' : ''}`;
      }
      if ($('admin-storage-fill')) {
        $('admin-storage-fill').style.width = `${pct}%`;
        $('admin-storage-fill').style.background = pct >= 80 ? 'var(--rose)' : pct >= 60 ? 'var(--amber)' : '';
      }
    } catch { /* ignore */ }
  }

  /* -------------------- ADMIN PANEL -------------------- */
  function renderAdmin() {
    renderHeaderStats();
    const pendingQuiz = state.users.filter((u) => u.status === 'pending' && u.plan !== 'full' && !u.upgradeRequest).length;
    const pendingExtra2k = state.users.filter((u) => Boolean(u.extra2kRequest)).length;
    const pendingFullNew = state.users.filter((u) => u.status === 'pending' && u.plan === 'full').length;
    const pendingUpgrade = state.users.filter((u) => Boolean(u.upgradeRequest)).length;
    const pending = state.users.filter(isAwaitingApproval).length;
    const approvedQuiz = state.users.filter((u) => u.status === 'approved' && u.plan !== 'full').length;
    const approvedFull = state.users.filter((u) => u.status === 'approved' && u.plan === 'full').length;
    const estRevenue = state.users
      .filter((u) => u.status === 'approved' && u.method === 'vietqr')
      .reduce((s, u) => s + (Number(u.paidAmount) || getPlanPrice(u.plan || 'quiz')), 0);

    $('admin-stats-grid').innerHTML = `
      <div class="stat-tile"><div class="stat-tile-icon">👥</div><div class="stat-tile-val">${state.users.length}</div><div class="stat-tile-lbl">Tổng học viên</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">⏳</div><div class="stat-tile-val">${pending}</div><div class="stat-tile-lbl">Chờ duyệt</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">📝</div><div class="stat-tile-val">${approvedQuiz}</div><div class="stat-tile-lbl">Gói Đề ôn (2k)</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">🚀</div><div class="stat-tile-val">${approvedFull}</div><div class="stat-tile-lbl">Toàn hệ thống (15k)</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">💰</div><div class="stat-tile-val">${formatVnd(estRevenue)}</div><div class="stat-tile-lbl">Doanh thu dự tính</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">📚</div><div class="stat-tile-val">${getAllDecks().length} / ${getAllDocs().length}</div><div class="stat-tile-lbl">Bộ đề / Tài liệu</div></div>`;

    // Pending summary breakdown so zero requests slip through
    const sumEl = $('admin-pending-summary');
    if (sumEl) {
      if (pending > 0) {
        sumEl.hidden = false;
        sumEl.innerHTML = `⏳ Đang có <strong>${pending} yêu cầu chờ duyệt</strong> — Mục 2k mới: <strong>${pendingQuiz}</strong> · Mở thêm +2k: <strong>${pendingExtra2k}</strong> · Mục 15k mới: <strong>${pendingFullNew}</strong> · Xin nâng 2k → 15k: <strong>${pendingUpgrade}</strong> (đã xếp lên đầu danh sách!)`;
      } else {
        sumEl.hidden = true;
      }
    }

    // Live counts on plan split tabs
    const totalQuiz = state.users.filter((u) => u.plan !== 'full' && !u.upgradeRequest).length;
    const totalFull = state.users.filter((u) => u.plan === 'full' || u.upgradeRequest).length;
    if ($('apc-all')) $('apc-all').textContent = state.users.length;
    if ($('apc-quiz')) $('apc-quiz').textContent = totalQuiz;
    if ($('apc-full')) $('apc-full').textContent = totalFull;
    if ($('apc-upgrade')) $('apc-upgrade').textContent = pendingUpgrade;

    document.querySelectorAll('#admin-plan-tabs .grade-pill').forEach((p) => p.classList.toggle('active', p.dataset.pfilter === adminPlanFilter));
    document.querySelectorAll('#admin-user-filters .filter-pill').forEach((p) => p.classList.toggle('active', p.dataset.ufilter === adminUserFilter));
    document.querySelectorAll('#admin-user-grade-filters .filter-pill').forEach((p) => p.classList.toggle('active', p.dataset.ugrade === adminUserGrade));
    renderAdminStorageHealth();

    const qStr = adminUserSearch.trim().toLowerCase();
    const baseFiltered = state.users.filter((u) => {
      if (adminUserFilter === 'pending' && !isAwaitingApproval(u)) return false;
      if (adminUserFilter === 'approved' && u.status !== 'approved') return false;
      if (adminUserFilter === 'blocked' && u.status !== 'blocked') return false;
      if (adminUserGrade !== 'all' && normalizeGrade(u.grade || inferGradeFromText(u.className || '')) !== adminUserGrade) return false;
      if (qStr) {
        const hay = `${u.fullName || ''} ${u.username || ''} ${u.className || ''} ${u.memo || ''} ${u.txNote || ''} ${u.upgradeMemo || ''} ${u.upgradeTxNote || ''}`.toLowerCase();
        if (!hay.includes(qStr)) return false;
      }
      return true;
    });

    const listEl = $('admin-users-list');
    if (adminPlanFilter === 'all') {
      const qQuiz = sortAdminUsers(baseFiltered.filter((u) => u.method === 'vietqr' && u.plan !== 'full' && !u.upgradeRequest));
      const qFull = sortAdminUsers(baseFiltered.filter((u) => (u.method === 'vietqr' && u.plan === 'full') || u.upgradeRequest));
      const qFree = sortAdminUsers(baseFiltered.filter((u) => u.method !== 'vietqr' && !u.upgradeRequest));
      const quizPend = qQuiz.filter(isAwaitingApproval).length;
      const fullPend = qFull.filter(isAwaitingApproval).length;
      const freePend = qFree.filter(isAwaitingApproval).length;
      const secHtml = [];
      secHtml.push(`
        <div class="admin-queue-section queue-quiz">
          <div class="admin-queue-head">
            <h4 class="admin-queue-title">📝 Mục duyệt Gói Đề ôn (${formatVnd(getPlanPrice('quiz'))}) <span class="tag">${qQuiz.length}</span> ${quizPend ? `<span class="admin-pending-pill">${quizPend} chờ duyệt</span>` : ''}</h4>
          </div>
          ${qQuiz.length ? `<div class="admin-list">${qQuiz.map(buildAdminUserRowHtml).join('')}</div>` : '<div class="draft-empty">Chưa có học viên nào trong mục 2.000đ khớp bộ lọc.</div>'}
        </div>`);
      secHtml.push(`
        <div class="admin-queue-section queue-full">
          <div class="admin-queue-head">
            <h4 class="admin-queue-title">🚀 Mục duyệt Gói Toàn hệ thống (${formatVnd(getPlanPrice('full'))}) &amp; Nâng cấp 2k → 15k <span class="tag">${qFull.length}</span> ${fullPend ? `<span class="admin-pending-pill">${fullPend} chờ duyệt</span>` : ''}</h4>
          </div>
          ${qFull.length ? `<div class="admin-list">${qFull.map(buildAdminUserRowHtml).join('')}</div>` : '<div class="draft-empty">Chưa có học viên nào trong mục 15.000đ khớp bộ lọc.</div>'}
        </div>`);
      if (qFree.length) {
        secHtml.push(`
          <div class="admin-queue-section">
            <div class="admin-queue-head">
              <h4 class="admin-queue-title">🛡️ Mục xin duyệt miễn phí <span class="tag">${qFree.length}</span> ${freePend ? `<span class="admin-pending-pill">${freePend} chờ duyệt</span>` : ''}</h4>
            </div>
            <div class="admin-list">${qFree.map(buildAdminUserRowHtml).join('')}</div>
          </div>`);
      }
      listEl.innerHTML = secHtml.join('');
    } else {
      const targetList = sortAdminUsers(baseFiltered.filter((u) => {
        if (adminPlanFilter === 'quiz') return u.plan !== 'full' && !u.upgradeRequest;
        if (adminPlanFilter === 'full') return u.plan === 'full' || u.upgradeRequest;
        if (adminPlanFilter === 'upgrade') return Boolean(u.upgradeRequest);
        return true;
      }));
      listEl.innerHTML = targetList.length
        ? targetList.map(buildAdminUserRowHtml).join('')
        : `<div class="empty-state"><p>Không có học viên nào khớp bộ lọc trong mục này.</p></div>`;
    }

    listEl.querySelectorAll('[data-u-receipt]').forEach((b) => b.addEventListener('click', () => {
      const u = state.users.find((x) => x.id === b.dataset.uReceipt);
      if (u?.receiptImg) openLightbox(u.receiptImg, `Biên lai của ${u.fullName}`);
    }));
    listEl.querySelectorAll('[data-u-extra-receipt]').forEach((b) => b.addEventListener('click', () => {
      const u = state.users.find((x) => x.id === b.dataset.uExtraReceipt);
      if (u?.extra2kRequest?.receiptImg) openLightbox(u.extra2kRequest.receiptImg, `Biên lai +2k của ${u.fullName}`);
    }));
    listEl.querySelectorAll('[data-u-grant-extra]').forEach((b) => b.addEventListener('click', () => {
      const u = state.users.find((x) => x.id === b.dataset.uGrantExtra);
      if (!u || !u.extra2kRequest) return;
      if (!Array.isArray(u.unlockedDeckIds)) u.unlockedDeckIds = [];
      if (u.extra2kRequest.deckId && !u.unlockedDeckIds.includes(u.extra2kRequest.deckId)) u.unlockedDeckIds.push(u.extra2kRequest.deckId);
      else u.quizCredits = getQuizCredits(u) + 1;
      u.paidAmount = (Number(u.paidAmount) || 0) + (Number(u.extra2kRequest.amount) || getPlanPrice('quiz'));
      u.txNote = `Đã mở thêm đề: ${u.extra2kRequest.deckTitle || ''}`;
      u.extra2kRequest = null;
      saveState(); renderAdmin();
      showToast(`Đã duyệt +2k và mở thêm đề cho ${u.fullName}!`, 'success');
      if (isCloudEnabled()) cloudCall('adminUpdateUser', { op: 'grantExtra2k', userId: u.id }, true).catch(() => {});
    }));
    listEl.querySelectorAll('[data-u-reject-extra]').forEach((b) => b.addEventListener('click', () => {
      const u = state.users.find((x) => x.id === b.dataset.uRejectExtra);
      if (!u) return;
      u.extra2kRequest = null;
      saveState(); renderAdmin();
      showToast(`Đã từ chối yêu cầu +2k của ${u.fullName}.`, 'info');
      if (isCloudEnabled()) cloudCall('adminUpdateUser', { op: 'rejectExtra2k', userId: u.id }, true).catch(() => {});
    }));
    listEl.querySelectorAll('[data-u-add-credit]').forEach((b) => b.addEventListener('click', () => {
      const u = state.users.find((x) => x.id === b.dataset.uAddCredit);
      if (!u) return;
      u.quizCredits = getQuizCredits(u) + 1;
      saveState(); renderAdmin();
      showToast(`Đã cộng +1 lượt mở đề 2k cho ${u.fullName}!`, 'success');
      if (isCloudEnabled()) cloudCall('adminUpdateUser', { op: 'addQuizCredit', userId: u.id }, true).catch(() => {});
    }));
    listEl.querySelectorAll('[data-u-upg-receipt]').forEach((b) => b.addEventListener('click', () => {
      const u = state.users.find((x) => x.id === b.dataset.uUpgReceipt);
      if (u?.upgradeReceiptImg) openLightbox(u.upgradeReceiptImg, `Biên lai nâng cấp 15k của ${u.fullName}`);
    }));
    listEl.querySelectorAll('[data-u-reject-upg]').forEach((b) => b.addEventListener('click', () => {
      const u = state.users.find((x) => x.id === b.dataset.uRejectUpg);
      if (!u) return;
      u.upgradeRequest = false;
      delete u.upgradeAmount; delete u.upgradeMemo; delete u.upgradeTxNote; delete u.upgradeReceiptImg; delete u.upgradeSubmittedAt;
      saveState(); renderAdmin();
      showToast(`Đã từ chối yêu cầu nâng cấp của ${u.fullName} (vẫn giữ gói cũ).`, 'info');
      if (isCloudEnabled()) cloudCall('adminUpdateUser', { op: 'rejectUpgrade', userId: u.id }, true).catch(() => {});
    }));
    listEl.querySelectorAll('[data-u-extend-full]').forEach((b) => b.addEventListener('click', () => {
      const u = state.users.find((x) => x.id === b.dataset.uExtendFull);
      if (!u) return;
      u.plan = 'full'; u.status = 'approved';
      u.fullExpiresAt = Math.max(Date.now(), Number(u.fullExpiresAt) || 0) + FULL_DURATION_MS;
      saveState(); renderAdmin();
      showToast(`Đã gia hạn thêm 2 tuần (đến ${new Date(u.fullExpiresAt).toLocaleDateString('vi-VN')}) cho ${u.fullName}!`, 'success');
      if (isCloudEnabled()) cloudCall('adminUpdateUser', { op: 'extendFull14d', userId: u.id }, true).catch(() => {});
    }));
    listEl.querySelectorAll('[data-u-grant]').forEach((b) => b.addEventListener('click', () => {
      const [id, plan] = b.dataset.uGrant.split(':');
      const u = state.users.find((x) => x.id === id);
      if (!u) return;
      if (plan === 'full' && u.upgradeRequest) {
        if (u.upgradeReceiptImg) u.receiptImg = u.upgradeReceiptImg;
        if (u.upgradeMemo) u.memo = u.upgradeMemo;
        if (u.upgradeTxNote) u.txNote = `Đã nâng cấp 15k: ${u.upgradeTxNote}`;
        u.paidAmount = Number(u.upgradeAmount) || getPlanPrice('full');
        u.method = 'vietqr';
      } else if (u.method === 'vietqr') {
        u.paidAmount = getPlanPrice(plan);
      }
      u.status = 'approved';
      u.plan = plan;
      u.upgradeRequest = false;
      if (plan === 'full') {
        u.fullExpiresAt = Math.max(Date.now(), Number(u.fullExpiresAt) || 0) + FULL_DURATION_MS;
      } else if ((!Array.isArray(u.unlockedDeckIds) || u.unlockedDeckIds.length === 0) && getQuizCredits(u) === 0) {
        u.quizCredits = 1;
      }
      delete u.upgradeAmount; delete u.upgradeMemo; delete u.upgradeTxNote; delete u.upgradeReceiptImg; delete u.upgradeSubmittedAt;
      saveState(); renderAdmin();
      showToast(`Đã duyệt ${plan === 'full' ? `Gói Toàn HT 15k (2 tuần đến ${new Date(u.fullExpiresAt).toLocaleDateString('vi-VN')})` : 'Gói Đề ôn 2k (1 đề vô hạn lượt)'} cho ${u.fullName}!`, 'success');
      if (isCloudEnabled()) cloudCall('adminUpdateUser', { op: 'grant', userId: u.id, plan }, true).catch(() => {});
    }));
    listEl.querySelectorAll('[data-u-set]').forEach((b) => b.addEventListener('click', () => {
      const [id, st] = b.dataset.uSet.split(':');
      const u = state.users.find((x) => x.id === id);
      if (u) {
        u.status = st; saveState(); renderAdmin();
        showToast(`Đã cập nhật ${u.fullName} → ${st === 'approved' ? 'Đã mở khóa' : 'Đã khóa'}`, 'success');
        if (isCloudEnabled()) cloudCall('adminUpdateUser', { op: 'setStatus', userId: u.id, status: st }, true).catch(() => {});
      }
    }));
    listEl.querySelectorAll('[data-u-del]').forEach((b) => b.addEventListener('click', () => {
      const u = state.users.find((x) => x.id === b.dataset.uDel);
      if (!u) return;
      openConfirm('Xóa tài khoản học viên', `Xóa vĩnh viễn tài khoản “${u.fullName}” (${u.username})?`, () => {
        state.users = state.users.filter((x) => x.id !== u.id);
        saveState(); renderAdmin(); showToast(`Đã xóa ${u.fullName}.`, 'info');
        if (isCloudEnabled()) cloudCall('adminUpdateUser', { op: 'delete', userId: u.id }, true).catch(() => {});
      });
    }));

    // License codes
    $('admin-codes-list').innerHTML = state.licenseCodes.length ? state.licenseCodes.map((c) => `
      <div class="admin-row">
        <div class="admin-row-info">
          <span class="license-pill">${escapeHtml(c.code)}</span>
          <span class="tag ${c.plan === 'full' ? 'tag-plan-full' : c.plan === 'deck_key' ? 'tag-custom' : 'tag-plan-quiz'}" style="margin-left:6px;">${c.plan === 'full' ? '15k Toàn HT' : c.plan === 'deck_key' ? '🔑 Key bộ đề' : '2k Đề ôn'}</span>
          <small>${escapeHtml(c.note || 'Mã kích hoạt')} · Đã dùng: <strong>${c.usedCount || 0} / ${c.maxUses || 1}</strong></small>
        </div>
        <div class="admin-row-actions">
          <button class="btn btn-soft btn-sm" data-copy-code="${escapeHtml(c.code)}" type="button">Chép mã</button>
          <button class="btn btn-ghost btn-sm" data-del-code="${c.id}" type="button">🗑</button>
        </div>
      </div>`).join('') : `<div class="empty-state"><p>Chưa có mã kích hoạt nào.</p></div>`;
    $('admin-codes-list').querySelectorAll('[data-copy-code]').forEach((b) => b.addEventListener('click', () => {
      navigator.clipboard?.writeText(b.dataset.copyCode).catch(() => {});
      showToast(`Đã chép mã ${b.dataset.copyCode}!`, 'success');
    }));
    $('admin-codes-list').querySelectorAll('[data-del-code]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.delCode;
      state.licenseCodes = state.licenseCodes.filter((x) => x.id !== id); saveState(); renderAdmin();
      if (isCloudEnabled()) cloudCall('adminDeleteCode', { codeId: id }, true).catch(() => {});
    }));

    // Content list (filtered by grade) + Subject Quick Picker for Admin
    document.querySelectorAll('#admin-content-grade-filters .filter-pill').forEach((p) => p.classList.toggle('active', p.dataset.cgrade === adminContentGrade));
    const pickerBox = $('admin-subject-picker');
    if (pickerBox) {
      const pGrade = adminContentGrade === 'all' ? '12' : adminContentGrade;
      const pSubjects = getSubjectsForGrade(pGrade);
      const allNow = getAllDecks().filter((d) => normalizeGrade(d.grade) === pGrade);
      pickerBox.innerHTML = pSubjects.map((s) => {
        const cnt = allNow.filter((d) => normalizeSubjectKey(d.subjectKey || d.subject || '') === s.key).length;
        return `<button class="admin-subject-chip" type="button" data-admin-pick-subj="${escapeHtml(s.key)}" data-admin-pick-grade="${pGrade}">${s.emoji} ${escapeHtml(s.name)} <span class="tag">${cnt} đề</span> + Đăng</button>`;
      }).join('');
      pickerBox.querySelectorAll('[data-admin-pick-subj]').forEach((btn) => btn.addEventListener('click', () => {
        const g = btn.dataset.adminPickGrade, sk = btn.dataset.adminPickSubj;
        if ($('deck-grade-select')) $('deck-grade-select').value = g;
        populateStudioSubjectSelect(g, sk);
        $('deck-title-input').value = `${sk} ${g} · Đề mới`;
        switchView('studio');
        showToast(`Đã chọn sẵn ${sk} — Lớp ${g} để đăng đề!`, 'info');
      }));
    }
    const filteredDecks = state.customDecks.filter((d) => adminContentGrade === 'all' || normalizeGrade(d.grade) === adminContentGrade);
    const filteredDocs = state.uploadedDocs.filter((doc) => adminContentGrade === 'all' || normalizeGrade(doc.grade) === adminContentGrade);
    $('admin-decks-list').innerHTML = filteredDecks.length ? filteredDecks.map((d) => `
      <div class="admin-row">
        <div class="admin-row-info"><strong>${escapeHtml(d.title)} ${gradeBadgeHtml(d.grade)}</strong><small>${escapeHtml(d.subject)} · ${d.questions.length} câu</small></div>
        <div class="admin-row-actions">
          <button class="btn btn-soft btn-sm" data-ad-edit="${d.id}" type="button">Sửa</button>
          <button class="btn btn-danger btn-sm" data-ad-del="${d.id}" type="button">Xóa</button>
        </div>
      </div>`).join('') : `<div class="draft-empty">Chưa có bài trắc nghiệm mới nào${adminContentGrade === 'all' ? '' : ` cho Lớp ${adminContentGrade}`}. Bấm <strong>+ Đăng đề / Thêm tài liệu</strong> để tạo ngay!</div>`;
    $('admin-decks-list').querySelectorAll('[data-ad-edit]').forEach((b) => b.addEventListener('click', () => loadDeckIntoStudio(b.dataset.adEdit)));
    $('admin-decks-list').querySelectorAll('[data-ad-del]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.adDel;
      state.customDecks = state.customDecks.filter((x) => x.id !== id); saveState(); renderAdmin();
      if (isCloudEnabled()) cloudCall('adminDeleteDeck', { deckId: id }, true).catch(() => {});
    }));

    $('admin-docs-list').innerHTML = filteredDocs.length ? filteredDocs.map((doc) => `
      <div class="admin-row">
        <div class="admin-row-info"><strong>${escapeHtml(doc.title)} ${gradeBadgeHtml(doc.grade)}</strong><small>${escapeHtml(doc.subject)} · ${escapeHtml(doc.source || '')}</small></div>
        <div class="admin-row-actions"><button class="btn btn-danger btn-sm" data-adoc-del="${doc.id}" type="button">Xóa</button></div>
      </div>`).join('') : `<div class="draft-empty">Chưa có tài liệu tự động thêm nào${adminContentGrade === 'all' ? '' : ` cho Lớp ${adminContentGrade}`}.</div>`;
    $('admin-docs-list').querySelectorAll('[data-adoc-del]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.adocDel;
      state.uploadedDocs = state.uploadedDocs.filter((x) => x.id !== id); saveState(); renderAdmin();
      if (isCloudEnabled()) cloudCall('adminDeleteDoc', { docId: id }, true).catch(() => {});
    }));

    // Settings values
    $('cfg-bank-id').value = state.settings.bankId;
    $('cfg-account-no').value = normalizeAccountNo(state.settings.accountNo);
    $('cfg-account-name').value = state.settings.accountName;
    $('cfg-price-quiz').value = getPlanPrice('quiz');
    $('cfg-price-full').value = getPlanPrice('full');
    $('cfg-zalo').value = state.settings.zaloContact || '';
    if ($('cfg-announce-text')) $('cfg-announce-text').value = state.settings.announceText || '';
    if ($('cfg-announce-on')) $('cfg-announce-on').checked = Boolean(state.settings.announceEnabled);
    if ($('cfg-cloud-url')) $('cfg-cloud-url').value = state.settings.cloudApiUrl || DEFAULT_CLOUD_API_URL || '';
    updateCloudStatusBadge(isCloudEnabled() ? '🟢 Đã gắn URL Google Sheets' : 'Chưa kết nối (đang lưu trên máy)', isCloudEnabled() ? true : null);
    renderWebhookSettingsUI();
    if ($('cfg-qr-preview')) $('cfg-qr-preview').src = state.settings.customQrImage || 'qr-pham-minh-hoang.png';
    const deckSel = $('admin-code-deck');
    if (deckSel) {
      const publicDecks = getAllDecks().filter((d) => !d.isPrivate);
      deckSel.innerHTML = publicDecks.map((d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.title)} (${formatVnd(getDeckPrice(d))})</option>`).join('');
    }
    renderAdminRevenue();
    renderAdminPricing();
    renderAdminVault();
    renderAdminChat();
  }

  function renderWebhookSettingsUI() {
    const tok = String(state.settings.webhookToken || '').trim();
    const url = getCloudUrl();
    if ($('cfg-webhook-token')) $('cfg-webhook-token').value = tok;
    if ($('cfg-webhook-url')) {
      $('cfg-webhook-url').value = (url && tok) ? `${url}?webhook=1&token=${encodeURIComponent(tok)}` : '';
    }
    const badge = $('auto-approve-badge');
    if (badge) {
      if (!isCloudEnabled()) {
        badge.textContent = 'Cần kết nối Google Sheets trước';
        badge.className = 'tag tag-lock';
      } else if (tok) {
        badge.textContent = '🟢 Sẵn sàng nhận SePay Webhook';
        badge.className = 'tag tag-plan-full';
      } else {
        badge.textContent = 'Chưa đặt mã bí mật';
        badge.className = 'tag';
      }
    }
    const txBox = $('admin-tx-list');
    if (!txBox) return;
    if (!cloudTransactions.length) {
      txBox.innerHTML = `<div class="draft-empty" style="font-size:0.82rem;">Chưa có giao dịch webhook nào. Khi SePay bắn biến động số dư về, lịch sử sẽ hiện tại đây.</div>`;
      return;
    }
    txBox.innerHTML = cloudTransactions.map((tx) => {
      const ok = String(tx.result || '').startsWith('DA_DUYET');
      return `
        <div class="admin-row is-${ok ? 'approved' : 'pending'}" style="padding:8px 11px;">
          <div class="admin-row-info">
            <strong>${formatVnd(tx.transferAmount)} · <code>${escapeHtml(tx.matchedMemo || '—')}</code> <span class="tag ${ok ? 'tag-plan-full' : 'tag-lock'}">${escapeHtml(tx.result || '')}</span></strong>
            <small>${escapeHtml(tx.gateway || 'SePay')} · ${tx.matchedUser ? `User: <b>${escapeHtml(tx.matchedUser)}</b> · ` : ''}${escapeHtml(String(tx.content || '').slice(0, 90))} · ${escapeHtml(tx.time || '')}</small>
          </div>
        </div>`;
    }).join('');
  }

  /* -------------------- PERSONAL DECK VAULT (USER & ADMIN) -------------------- */
  function renderVault() {
    const grid = $('vault-decks-grid');
    if (!grid) return;
    const uid = state.currentSessionUser?.id || 'guest';
    const q = vaultSearch.trim().toLowerCase();
    const myDecks = state.customDecks.filter((d) => {
      if (!isAdmin() && d.ownerId !== uid) return false;
      if (isAdmin() && !d.isPrivate && d.ownerId !== 'admin') return false;
      if (!d.isPrivate && d.ownerId !== uid) return false;
      if (vaultGradeFilter !== 'all' && normalizeGrade(d.grade) !== vaultGradeFilter) return false;
      if (q && !`${d.title} ${d.subject}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (!myDecks.length) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🗂️</div><h3>Kho đề cá nhân đang trống</h3><p>Tạo đề riêng hoặc tải Word/PDF/Ảnh ở mục <strong>Tự tạo đề</strong> và chọn <strong>Lưu vào Kho cá nhân</strong>.</p><button class="btn btn-primary" id="btn-vault-empty-new" type="button">+ Tạo đề cá nhân ngay</button></div>`;
      $('btn-vault-empty-new')?.addEventListener('click', () => {
        if ($('deck-visibility-select')) $('deck-visibility-select').value = 'private';
        switchView('studio');
      });
      return;
    }
    grid.innerHTML = myDecks.map((d) => `
      <article class="deck-card">
        <div class="deck-card-top">
          <div class="deck-emoji">${escapeHtml(d.emoji || '🔒')}</div>
          <div class="deck-badges">
            ${gradeBadgeHtml(d.grade)}
            <span class="tag">${escapeHtml(d.subject || 'Tổng hợp')}</span>
            <span class="tag tag-custom">Riêng tư</span>
          </div>
        </div>
        <h3 class="deck-title">${escapeHtml(d.title)}</h3>
        <p class="deck-desc">${escapeHtml(d.description || `${(d.questions || []).length} câu hỏi`)}</p>
        <div class="deck-actions">
          <button class="btn btn-primary" data-v-start="${escapeHtml(d.id)}" type="button">▶ Làm bài</button>
          <button class="deck-icon-action" data-v-edit="${escapeHtml(d.id)}" title="Sửa" type="button">✏️</button>
          <button class="deck-icon-action" data-v-dup="${escapeHtml(d.id)}" title="Sao chép" type="button">📋</button>
          <button class="deck-icon-action delete" data-v-del="${escapeHtml(d.id)}" title="Xóa" type="button">🗑</button>
        </div>
      </article>`).join('');
    grid.querySelectorAll('[data-v-start]').forEach((b) => b.addEventListener('click', () => {
      const deck = state.customDecks.find((x) => x.id === b.dataset.vStart);
      if (deck) startQuiz(deck);
    }));
    grid.querySelectorAll('[data-v-edit]').forEach((b) => b.addEventListener('click', () => loadDeckIntoStudio(b.dataset.vEdit)));
    grid.querySelectorAll('[data-v-dup]').forEach((b) => b.addEventListener('click', () => {
      const src = state.customDecks.find((x) => x.id === b.dataset.vDup);
      if (!src) return;
      const copy = { ...structuredClone(src), id: genId('deck'), title: `${src.title} (Bản sao)`, isPrivate: true, updatedAt: Date.now() };
      state.customDecks.unshift(copy);
      saveState(); renderVault();
      showToast('Đã sao chép đề vào kho cá nhân!', 'success');
    }));
    grid.querySelectorAll('[data-v-del]').forEach((b) => b.addEventListener('click', () => {
      const d = state.customDecks.find((x) => x.id === b.dataset.vDel);
      if (!d) return;
      openConfirm('Xóa đề cá nhân', `Xóa vĩnh viễn “${d.title}”?`, () => {
        state.customDecks = state.customDecks.filter((x) => x.id !== d.id);
        saveState(); renderVault(); showToast('Đã xóa đề cá nhân.', 'info');
      });
    }));
  }

  function renderAdminVault() {
    const box = $('admin-vault-list');
    if (!box) return;
    const q = adminVaultSearch.trim().toLowerCase();
    const list = state.customDecks.filter((d) => {
      if (!d.isPrivate && d.ownerId === 'admin') return false;
      if (!q) return true;
      return `${d.title} ${d.ownerName || ''} ${d.ownerId || ''} ${d.subject || ''}`.toLowerCase().includes(q);
    });
    if (!list.length) {
      box.innerHTML = `<div class="draft-empty">Chưa có bộ đề cá nhân nào của học viên khớp tìm kiếm.</div>`;
      return;
    }
    box.innerHTML = list.map((d) => `
      <div class="admin-row">
        <div class="admin-row-info">
          <strong>${escapeHtml(d.title)} ${gradeBadgeHtml(d.grade)} <span class="tag">${d.isPrivate ? '🔒 Riêng tư' : '🌐 Công khai'}</span></strong>
          <small>Chủ sở hữu: <b>${escapeHtml(d.ownerName || d.ownerId || 'Học viên')}</b> · ${escapeHtml(d.subject || '')} · ${(d.questions || []).length} câu</small>
        </div>
        <div class="admin-row-actions">
          <button class="btn btn-soft btn-sm" data-av-view="${escapeHtml(d.id)}" type="button">👁️ Xem đề</button>
          <button class="btn btn-soft btn-sm" data-av-edit="${escapeHtml(d.id)}" type="button">✏️ Hỗ trợ sửa</button>
        </div>
      </div>`).join('');
    box.querySelectorAll('[data-av-view]').forEach((b) => b.addEventListener('click', () => {
      const d = state.customDecks.find((x) => x.id === b.dataset.avView);
      if (d) { logAdminAction('Xem kho đề cá nhân', `Xem đề "${d.title}" của ${d.ownerName || d.ownerId}`); saveState(); startQuiz(d); }
    }));
    box.querySelectorAll('[data-av-edit]').forEach((b) => b.addEventListener('click', () => {
      const d = state.customDecks.find((x) => x.id === b.dataset.avEdit);
      if (d) { logAdminAction('Chỉnh sửa kho đề cá nhân', `Mở sửa đề "${d.title}" của ${d.ownerName || d.ownerId}`); saveState(); loadDeckIntoStudio(d.id); }
    }));
  }

  /* -------------------- FLEXIBLE PRICING & REVENUE DASHBOARD -------------------- */
  function renderAdminPricing() {
    const s = state.settings || {};
    if ($('cfg-price-full-orig')) $('cfg-price-full-orig').value = Number(s.priceFullOriginalVnd) || 30000;
    if ($('cfg-price-full-promo')) $('cfg-price-full-promo').value = Number(s.priceFullVnd) || 15000;
    if ($('cfg-full-duration-days')) $('cfg-full-duration-days').value = Number(s.fullDurationDays) || 14;
    if ($('cfg-promo-full-on')) $('cfg-promo-full-on').checked = Boolean(s.promoFullEnabled);
    if ($('cfg-promo-full-start')) $('cfg-promo-full-start').value = s.promoFullStart || '';
    if ($('cfg-promo-full-end')) $('cfg-promo-full-end').value = s.promoFullEnd || '';

    if ($('cfg-price-quiz-orig')) $('cfg-price-quiz-orig').value = Number(s.priceQuizOriginalVnd) || 5000;
    if ($('cfg-price-quiz-promo')) $('cfg-price-quiz-promo').value = Number(s.priceQuizVnd) || 2000;
    if ($('cfg-promo-quiz-on')) $('cfg-promo-quiz-on').checked = Boolean(s.promoQuizEnabled);
    if ($('cfg-promo-quiz-start')) $('cfg-promo-quiz-start').value = s.promoQuizStart || '';
    if ($('cfg-promo-quiz-end')) $('cfg-promo-quiz-end').value = s.promoQuizEnd || '';

    const cList = $('admin-coupons-list');
    if (cList) {
      const coupons = state.promoCoupons || [];
      cList.innerHTML = coupons.length ? coupons.map((c) => `
        <div class="admin-row">
          <div class="admin-row-info">
            <span class="license-pill">${escapeHtml(c.code)}</span>
            <small>Giảm ${c.discountType === 'percent' ? `${c.value}%` : formatVnd(c.value)} · Áp dụng: ${c.target === 'all' ? 'Mọi gói' : c.target === 'full' ? 'Gói 15K' : 'Gói 2K'}</small>
          </div>
          <button class="btn btn-ghost btn-sm" data-del-coupon="${escapeHtml(c.id)}" type="button">🗑</button>
        </div>`).join('') : `<div class="draft-empty">Chưa có mã giảm giá nào.</div>`;
      cList.querySelectorAll('[data-del-coupon]').forEach((b) => b.addEventListener('click', () => {
        state.promoCoupons = (state.promoCoupons || []).filter((x) => x.id !== b.dataset.delCoupon);
        saveState(); renderAdminPricing();
      }));
    }

    const hList = $('admin-price-history');
    if (hList) {
      const hist = state.priceHistory || [];
      hList.innerHTML = hist.length ? hist.slice(0, 30).map((h) => `
        <div class="admin-row" style="padding:8px 11px;">
          <div class="admin-row-info">
            <strong>${escapeHtml(h.target)}</strong>
            <small>${escapeHtml(h.detail)} · ${new Date(h.changedAt).toLocaleString('vi-VN')}</small>
          </div>
        </div>`).join('') : `<div class="draft-empty">Chưa có lịch sử thay đổi giá.</div>`;
    }
  }

  function renderAdminRevenue() {
    const statsEl = $('admin-rev-stats');
    if (!statsEl) return;
    const now = Date.now();
    const startOfDay = new Date().setHours(0, 0, 0, 0);
    const inPeriod = (ts) => {
      if (!ts) return adminRevPeriod === 'all';
      if (adminRevPeriod === 'day') return ts >= startOfDay;
      if (adminRevPeriod === 'week') return ts >= now - 7 * 86400000;
      if (adminRevPeriod === 'month') return new Date(ts).getMonth() === new Date().getMonth() && new Date(ts).getFullYear() === new Date().getFullYear();
      if (adminRevPeriod === 'year') return new Date(ts).getFullYear() === new Date().getFullYear();
      return true;
    };
    const approvedUsers = state.users.filter((u) => u.status === 'approved' && u.method === 'vietqr' && inPeriod(u.createdAt));
    const guestPaid = (state.guestOrders || []).filter((o) => o.status === 'paid' && inPeriod(o.createdAt));
    const deckRev = approvedUsers.filter((u) => u.plan !== 'full').reduce((s, u) => s + (Number(u.paidAmount) || 2000), 0)
      + guestPaid.reduce((s, o) => s + (Number(o.amount) || 2000), 0);
    const fullRev = approvedUsers.filter((u) => u.plan === 'full').reduce((s, u) => s + (Number(u.paidAmount) || 15000), 0);
    const totalRev = deckRev + fullRev;
    const pendingUsers = state.users.filter(isAwaitingApproval).length;
    const pendingOrders = (state.guestOrders || []).filter((o) => o.status === 'pending').length;
    const personalCount = state.customDecks.filter((d) => d.isPrivate).length;

    statsEl.innerHTML = `
      <div class="stat-tile"><div class="stat-tile-icon">💰</div><div class="stat-tile-val">${formatVnd(totalRev)}</div><div class="stat-tile-lbl">Doanh thu thực nhận</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">📝</div><div class="stat-tile-val">${formatVnd(deckRev)}</div><div class="stat-tile-lbl">Doanh thu bộ đề</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">🚀</div><div class="stat-tile-val">${formatVnd(fullRev)}</div><div class="stat-tile-lbl">Doanh thu gói thành viên</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">✅</div><div class="stat-tile-val">${approvedUsers.length + guestPaid.length}</div><div class="stat-tile-lbl">Đơn thành công</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">⏳</div><div class="stat-tile-val">${pendingUsers + pendingOrders}</div><div class="stat-tile-lbl">Đơn chờ thanh toán</div></div>
      <div class="stat-tile"><div class="stat-tile-icon">🗂️</div><div class="stat-tile-val">${personalCount}</div><div class="stat-tile-lbl">Bộ đề cá nhân</div></div>`;

    const chartEl = $('admin-rev-chart');
    if (chartEl) {
      const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now - (6 - i) * 86400000);
        const key = d.toISOString().slice(0, 10);
        const sum = state.users.filter((u) => u.status === 'approved' && u.method === 'vietqr' && new Date(u.createdAt || 0).toISOString().slice(0, 10) === key)
          .reduce((s, u) => s + (Number(u.paidAmount) || 0), 0);
        return { label: `${d.getDate()}/${d.getMonth() + 1}`, sum };
      });
      const maxVal = Math.max(15000, ...days.map((x) => x.sum));
      chartEl.innerHTML = `<strong style="font-size:0.86rem;">📈 Biểu đồ doanh thu 7 ngày gần nhất</strong>
        <div class="rev-bars">${days.map((d) => `
          <div class="rev-bar-col">
            <span class="rev-bar-val">${d.sum > 0 ? formatVnd(d.sum) : ''}</span>
            <div class="rev-bar-fill" style="height:${Math.max(4, Math.round((d.sum / maxVal) * 100))}%;"></div>
            <span class="rev-bar-lbl">${d.label}</span>
          </div>`).join('')}</div>`;
    }

    const logEl = $('admin-activity-logs');
    if (logEl) {
      const logs = state.adminLogs || [];
      logEl.innerHTML = logs.length ? logs.slice(0, 40).map((l) => `
        <div class="admin-row" style="padding:8px 11px;">
          <div class="admin-row-info">
            <strong>${escapeHtml(l.action)}</strong>
            <small>${escapeHtml(l.detail)} · Bởi: <b>${escapeHtml(l.actor || 'Admin')}</b> · ${new Date(l.createdAt).toLocaleString('vi-VN')}</small>
          </div>
        </div>`).join('') : `<div class="draft-empty">Chưa có nhật ký thao tác nào.</div>`;
    }
  }

  function exportRevenueCsv() {
    const rows = [['HoTen', 'Username', 'Khoi', 'Goi', 'SoTienVND', 'TrangThai', 'MaCK', 'NgayTao']];
    state.users.forEach((u) => {
      rows.push([
        `"${(u.fullName || '').replace(/"/g, '""')}"`,
        `"${u.username || ''}"`,
        u.grade || '',
        u.plan || 'quiz',
        Number(u.paidAmount) || 0,
        u.status || '',
        `"${u.memo || ''}"`,
        new Date(u.createdAt || Date.now()).toLocaleDateString('vi-VN')
      ]);
    });
    downloadFile(`bao-cao-doanh-thu-${getTodayStr()}.csv`, '\uFEFF' + rows.map((r) => r.join(',')).join('\n'), 'text/csv;charset=utf-8');
    showToast('Đã xuất file báo cáo Excel (.CSV)!', 'success');
  }

  /* -------------------- AI IMAGE DECK SEARCH (15K PERK) -------------------- */
  function openImageSearchModal() {
    const allowed = canUseFullSystem();
    $('img-search-gate').hidden = allowed;
    $('img-search-body').hidden = !allowed;
    $('ai-img-search-status').hidden = true;
    $('ai-img-search-extracted').hidden = true;
    $('ai-img-search-results').innerHTML = '';
    $('image-search-modal').hidden = false;
  }

  async function runImageDeckSearch(file) {
    if (!file) return;
    $('ai-img-search-status').hidden = false;
    $('ai-img-search-status').textContent = '⏳ AI đang đọc nội dung từ ảnh và đối chiếu kho đề...';
    try {
      await loadExternalScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
      const dataUrl = await compressImageFile(file, 2000, 0.95);
      const preImg = await preprocessImageForOCR(dataUrl);
      const res = await window.Tesseract.recognize(preImg, 'vie+eng', { preserve_interword_spaces: '1' });
      const text = cleanOcrVietnameseText(res?.data?.text || '');
      $('ai-img-search-extracted').hidden = false;
      $('ai-img-search-text').textContent = text || '(Không nhận diện được chữ rõ ràng từ ảnh)';
      const words = text.toLowerCase().split(/[\s,.;:?!()[\]{}"']+/).filter((w) => w.length >= 3);
      const wordSet = new Set(words);
      const allDecks = getAllDecks().filter((d) => !d.isPrivate || d.ownerId === state.currentSessionUser?.id);
      const scored = allDecks.map((d) => {
        const hay = `${d.title} ${d.subject} ${d.description || ''} ${(d.questions || []).map((q) => q.text).join(' ')}`.toLowerCase();
        let hits = 0;
        wordSet.forEach((w) => { if (hay.includes(w)) hits++; });
        const score = words.length ? Math.round((hits / Math.min(words.length, 25)) * 100) : 0;
        return { deck: d, hits, score: Math.min(100, score) };
      }).filter((x) => x.hits > 0).sort((a, b) => b.hits - a.hits).slice(0, 6);

      $('ai-img-search-status').textContent = scored.length ? `✅ Tìm thấy ${scored.length} bộ đề phù hợp!` : '⚠️ Chưa thấy bộ đề trùng khớp trong kho.';
      $('ai-img-search-results').innerHTML = scored.map(({ deck, score }) => `
        <div class="ai-search-match-card">
          <div>
            <strong>${escapeHtml(deck.title)} ${gradeBadgeHtml(deck.grade)}</strong>
            <div style="font-size:0.82rem;color:var(--text-muted);">${escapeHtml(deck.subject)} · ${(deck.questions || []).length} câu · Độ khớp ~${score}%</div>
          </div>
          <button class="btn btn-primary btn-sm" data-ais-open="${escapeHtml(deck.id)}" type="button">Mở đề ngay →</button>
        </div>`).join('');
      $('ai-img-search-results').querySelectorAll('[data-ais-open]').forEach((b) => b.addEventListener('click', () => {
        const d = getAllDecks().find((x) => x.id === b.dataset.aisOpen);
        if (d) { $('image-search-modal').hidden = true; startQuiz(d); }
      }));
    } catch {
      $('ai-img-search-status').textContent = '❌ Không thể quét ảnh lúc này. Vui lòng thử ảnh rõ nét hơn.';
    }
  }

  /* -------------------- CREATE REVIEW DECK FROM WRONG BANK -------------------- */
  function createReviewDeckFromWrongBank(qsOverride = null, titleSuffix = 'Sổ câu sai') {
    const qs = qsOverride && qsOverride.length ? qsOverride : state.wrongBank.map((w) => structuredClone(w.question));
    if (!qs.length) { showToast('Chưa có câu sai nào để tạo đề ôn tập!', 'warn'); return; }
    const deck = {
      id: genId('review'),
      grade: homeGrade !== 'all' && homeGrade !== 'thcs' && homeGrade !== 'thpt' ? homeGrade : '12',
      subjectKey: 'Ôn tập lỗi sai',
      subject: 'Ôn tập lỗi sai',
      tier: 'quiz',
      isPrivate: true,
      ownerId: state.currentSessionUser?.id || 'guest',
      title: `Đề ôn tập câu sai (${qs.length} câu) — ${titleSuffix}`,
      description: `Tổng hợp ${qs.length} câu sai để luyện lại.`,
      emoji: '🎯',
      timeLimitMin: 0,
      isSample: false,
      questions: structuredClone(qs),
      updatedAt: Date.now()
    };
    state.customDecks.unshift(deck);
    saveState();
    showToast(`Đã tạo “${deck.title}” trong Kho cá nhân!`, 'success');
    startQuiz(deck);
  }

  /* -------------------- EVENT BINDINGS -------------------- */
  function bindEvents() {
    // Gate Auth tabs
    document.querySelectorAll('.auth-tab').forEach((t) => t.addEventListener('click', () => setAuthTab(t.dataset.authTab)));
    $('btn-gate-theme').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); saveState(); });
    $('btn-gate-open-admin')?.addEventListener('click', () => { setAuthTab('login'); $('login-username').value = 'admin'; $('login-password').focus(); });
    $('btn-gate-try-demo').addEventListener('click', () => loginUser({ id: 'demo', username: 'guest', fullName: 'Khách xem thử', role: 'student', isDemo: true }));

    // Login
    $('auth-panel-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const un = $('login-username').value.trim().toLowerCase();
      const pw = $('login-password').value;
      const box = $('login-status-box'); box.hidden = true;

      if (isCloudEnabled()) {
        try {
          const res = await cloudCall('login', { username: un, password: pw });
          if (res.ok && res.role === 'admin') {
            state.settings.adminPass = pw;
            if (res.settings) state.settings = { ...state.settings, ...res.settings };
            loginUser({ id: 'admin', username: 'admin', fullName: 'Phạm Hoàng', role: 'admin', isDemo: false });
            pullFromCloud(true);
            return;
          }
          if (res.ok && res.role === 'student' && res.user) {
            const u = res.user;
            const exIdx = state.users.findIndex((x) => x.id === u.id || x.username.toLowerCase() === u.username.toLowerCase());
            if (exIdx >= 0) state.users[exIdx] = { ...state.users[exIdx], ...u }; else state.users.unshift(u);
            saveState();
            if (u.status === 'pending') {
              box.hidden = false;
              const p = u.plan === 'full' ? 'full' : 'quiz';
              const pLabel = p === 'full' ? `Gói Toàn HT (${formatVnd(getPlanPrice('full'))})` : `Gói Đề ôn (${formatVnd(getPlanPrice('quiz'))})`;
              box.innerHTML = u.paymentSubmitted
                ? `⏳ Tài khoản <strong>${escapeHtml(u.fullName)}</strong> đã gửi xác nhận chuyển khoản <strong>${pLabel}</strong> (mã: <code>${escapeHtml(u.memo || '')}</code>).<br><small>Vui lòng chờ <strong>Admin Phạm Minh Hoàng duyệt</strong> mới vào học được!</small><br><button class="btn btn-soft btn-sm" id="btn-pending-pay-now" type="button" style="margin-top:8px;">📤 Xem / bổ sung biên lai</button>`
                : `⏳ Tài khoản <strong>${escapeHtml(u.fullName)}</strong> đang <strong>chờ gửi xác nhận chuyển khoản &amp; duyệt</strong> (${pLabel}).<br><button class="btn btn-amber btn-sm" id="btn-pending-pay-now" type="button" style="margin-top:8px;">💳 Quét QR &amp; gửi xác nhận</button>`;
              $('btn-pending-pay-now')?.addEventListener('click', () => openPaymentModal(u, p));
              return;
            }
            if (u.status === 'blocked') {
              box.hidden = false; box.innerHTML = '🔒 Tài khoản này đang tạm khóa bởi Admin.'; return;
            }
            loginUser({ id: u.id, username: u.username, fullName: u.fullName, className: u.className, grade: normalizeGrade(u.grade || inferGradeFromText(u.className || '')), role: 'student', plan: u.plan === 'full' ? 'full' : 'quiz', isDemo: false });
            syncPublicContentFromCloud();
            return;
          }
          if (!res.offline) {
            box.hidden = false; box.innerHTML = `❌ ${escapeHtml(res.error || 'Sai tên đăng nhập hoặc mật khẩu.')}`;
            return;
          }
        } catch {
          showToast('Mất kết nối Google Sheets, đang thử đăng nhập cục bộ...', 'warn');
        }
      }

      if (un === 'admin' && pw === (state.settings.adminPass || 'hoang2026')) {
        loginUser({ id: 'admin', username: 'admin', fullName: 'Phạm Hoàng', role: 'admin', isDemo: false });
        return;
      }
      const user = state.users.find((u) => u.username.toLowerCase() === un);
      if (!user || user.password !== pw) {
        box.hidden = false; box.innerHTML = '❌ Sai tên đăng nhập hoặc mật khẩu. Vui lòng kiểm tra lại!';
        return;
      }
      if (user.status === 'pending') {
        box.hidden = false;
        const p = user.plan === 'full' ? 'full' : 'quiz';
        const pLabel = p === 'full' ? `Gói Toàn HT (${formatVnd(getPlanPrice('full'))})` : `Gói Đề ôn (${formatVnd(getPlanPrice('quiz'))})`;
        const sentTime = user.paymentSubmittedAt ? ` lúc ${new Date(user.paymentSubmittedAt).toLocaleString('vi-VN')}` : '';
        box.innerHTML = user.paymentSubmitted
          ? `⏳ Tài khoản <strong>${escapeHtml(user.fullName)}</strong> đã gửi xác nhận chuyển khoản <strong>${pLabel}</strong>${sentTime} (mã: <code>${escapeHtml(user.memo || '')}</code>${user.receiptImg ? ' · có ảnh biên lai' : ''}).<br><small>Vui lòng chờ <strong>Admin Phạm Minh Hoàng duyệt</strong> mới vào học được!</small><br><button class="btn btn-soft btn-sm" id="btn-pending-pay-now" type="button" style="margin-top:8px;">📤 Xem / bổ sung biên lai</button>`
          : `⏳ Tài khoản <strong>${escapeHtml(user.fullName)}</strong> đang <strong>chờ gửi xác nhận chuyển khoản &amp; duyệt</strong> (${pLabel}).<br><button class="btn btn-amber btn-sm" id="btn-pending-pay-now" type="button" style="margin-top:8px;">💳 Quét QR &amp; gửi xác nhận</button>`;
        $('btn-pending-pay-now')?.addEventListener('click', () => openPaymentModal(user, p));
        return;
      }
      if (user.status === 'blocked') {
        box.hidden = false; box.innerHTML = '🔒 Tài khoản này đang tạm khóa bởi Admin.'; return;
      }
      loginUser({ id: user.id, username: user.username, fullName: user.fullName, className: user.className, grade: normalizeGrade(user.grade || inferGradeFromText(user.className || '')), role: 'student', plan: user.plan === 'full' ? 'full' : 'quiz', isDemo: false });
    });

    // Register
    $('auth-panel-register').addEventListener('submit', (e) => {
      e.preventDefault();
      const fullName = $('reg-fullname').value.trim();
      const grade = normalizeGrade($('reg-grade')?.value || '12');
      const className = $('reg-class').value.trim() || `Khối ${grade}`;
      const username = $('reg-username').value.trim().toLowerCase();
      const password = $('reg-password').value;
      const choice = document.querySelector('input[name="reg-method"]:checked')?.value || 'quiz';
      if (!fullName || !username || password.length < 4) { showToast('Điền đủ họ tên, tên đăng nhập & mật khẩu tối thiểu 4 chữ hoặc số.', 'warn'); return; }
      if (username === 'admin' || state.users.some((u) => u.username.toLowerCase() === username)) {
        showToast('Tên đăng nhập này đã tồn tại!', 'warn'); return;
      }
      const plan = choice === 'full' ? 'full' : 'quiz';
      const isQR = choice === 'quiz' || choice === 'full';
      const newUser = {
        id: genId('u'), fullName, username, password, className, grade, role: 'student', plan, status: 'pending',
        method: isQR ? 'vietqr' : 'approval',
        paidAmount: isQR ? getPlanPrice(plan) : 0,
        memo: `${plan === 'full' ? 'HCH15K' : 'HCH2K'}-${slugify(username).replace(/-/g, '').toUpperCase().slice(0, 10)}`,
        txNote: '', receiptImg: null, createdAt: Date.now()
      };
      state.users.unshift(newUser); saveState();
      if (isCloudEnabled()) {
        cloudCall('register', {
          id: newUser.id, fullName, username, password, grade, className, plan,
          method: newUser.method, paidAmount: newUser.paidAmount, memo: newUser.memo, txNote: ''
        }).catch(() => {});
      }
      if (isQR) openPaymentModal(newUser, plan);
      else {
        showToast('Đã gửi yêu cầu chờ Admin Phạm Minh Hoàng duyệt!', 'success');
        setAuthTab('login'); $('login-username').value = username;
        const box = $('login-status-box');
        box.hidden = false;
        box.innerHTML = `⏳ Đã gửi yêu cầu đăng ký của <strong>${escapeHtml(fullName)}</strong> tới hệ thống.<br><small>Vui lòng chờ <strong>Admin Phạm Minh Hoàng duyệt</strong> mới vào học được nhé!</small>`;
      }
    });

    // License code login
    $('auth-panel-code').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('code-name').value.trim() || 'Bạn học';
      const codeStr = $('code-input').value.trim().toUpperCase();
      if (isCloudEnabled()) {
        try {
          const res = await cloudCall('redeemCode', { fullName: name, code: codeStr, grade: '12' });
          if (res.ok && res.user) {
            state.users.unshift(res.user); saveState();
            loginUser({ id: res.user.id, username: res.user.username, fullName: name, role: 'student', plan: res.user.plan, grade: res.user.grade || '12', isDemo: false });
            syncPublicContentFromCloud();
            return;
          }
          if (!res.offline) { showToast(res.error || 'Mã kích hoạt không đúng!', 'error'); return; }
        } catch { /* fallback local */ }
      }
      const found = state.licenseCodes.find((c) => c.code.toUpperCase() === codeStr);
      if (!found) { showToast('Mã kích hoạt không đúng!', 'error'); return; }
      if ((found.usedCount || 0) >= (found.maxUses || 1)) { showToast('Mã này đã hết lượt sử dụng!', 'warn'); return; }
      found.usedCount = (found.usedCount || 0) + 1;
      const plan = found.plan === 'full' ? 'full' : 'quiz';
      const u = { id: genId('u'), fullName: name, username: `key-${found.usedCount}-${Date.now().toString(36).slice(-3)}`, password: '', className: plan === 'full' ? 'Mã 15k (2 tuần)' : 'Mã 2k (1 đề)', role: 'student', plan, status: 'approved', method: 'vietqr', paidAmount: getPlanPrice(plan), memo: codeStr, txNote: `Mở khóa ${plan === 'full' ? '15k (2 tuần)' : '2k (1 đề vô hạn lượt)'} bằng mã ${codeStr}`, receiptImg: null, unlockedDeckIds: [], quizCredits: plan === 'quiz' ? 1 : 0, fullExpiresAt: plan === 'full' ? (Date.now() + FULL_DURATION_MS) : 0, createdAt: Date.now() };
      state.users.unshift(u); saveState();
      loginUser({ id: u.id, username: u.username, fullName: name, role: 'student', plan, isDemo: false });
    });

    // Payment Modal
    $('btn-close-pay').addEventListener('click', () => { stopPaymentPolling(); $('payment-modal').hidden = true; });
    $('pay-qr-img').addEventListener('click', () => {
      if ($('pay-qr-img').src) openLightbox($('pay-qr-img').src, `QR chuyển khoản ${$('pay-acc-name').textContent} · ${$('pay-amount-val').textContent}`);
    });
    $('btn-toggle-qr-mode').addEventListener('click', () => {
      activeQrMode = activeQrMode === 'custom' ? 'dynamic' : 'custom';
      applyPaymentQrDisplay();
    });
    $('pay-receipt-input').addEventListener('change', async (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      try {
        pendingReceiptData = await compressImageFile(f, 720, 0.65);
        $('pay-receipt-preview').src = pendingReceiptData; $('pay-receipt-preview').hidden = false;
      } catch { showToast('Không đọc được ảnh biên lai.', 'error'); }
    });
    $('btn-copy-memo').addEventListener('click', () => {
      navigator.clipboard?.writeText($('pay-memo').textContent).catch(() => {});
      showToast('Đã chép nội dung chuyển khoản!', 'success');
    });
    $('btn-submit-payment').addEventListener('click', () => {
      const note = $('pay-tx-note').value.trim();
      const errBox = $('pay-submit-error');
      const tgtPlan = pendingPaymentUser ? (pendingPaymentUser._pendingPlan || pendingPaymentUser.plan || 'quiz') : 'quiz';
      const isExtra2kFlow = tgtPlan === 'extra2k';
      const isUpgradeFlow = Boolean(!isExtra2kFlow && pendingPaymentUser && pendingPaymentUser.status === 'approved' && tgtPlan === 'full' && pendingPaymentUser.plan !== 'full');
      const hasPrevReceipt = Boolean(pendingPaymentUser && (isUpgradeFlow ? pendingPaymentUser.upgradeReceiptImg : (isExtra2kFlow ? pendingPaymentUser.extra2kRequest?.receiptImg : pendingPaymentUser.receiptImg)));
      if (!pendingReceiptData && !hasPrevReceipt && note.length < 4) {
        if (errBox) {
          errBox.hidden = false;
          errBox.textContent = '⚠️ Vui lòng đính kèm ảnh biên lai chuyển khoản HOẶC nhập rõ mã giao dịch / tên người chuyển (≥ 4 ký tự) để gửi Admin duyệt!';
        }
        showToast('Hãy gửi ảnh biên lai hoặc ghi rõ mã giao dịch trước nhé!', 'warn');
        return;
      }
      if (errBox) { errBox.hidden = true; errBox.textContent = ''; }

      const submittedUser = pendingPaymentUser;
      const submittedDeck = pendingPaymentDeck;
      if (submittedUser) {
        const memoVal = submittedUser._pendingMemo || submittedUser.memo || '';
        if (isExtra2kFlow) {
          submittedUser.extra2kRequest = {
            deckId: submittedDeck?.id || '',
            deckTitle: submittedDeck?.title || 'Đề mới',
            subject: submittedDeck?.subject || '',
            amount: getPlanPrice('quiz'),
            memo: memoVal,
            txNote: note || 'Đã gửi biên lai mở thêm đề +2k',
            receiptImg: pendingReceiptData || submittedUser.extra2kRequest?.receiptImg || null,
            submittedAt: Date.now()
          };
        } else if (isUpgradeFlow) {
          // Keep paidAmount & plan at 2k until Admin approves upgrade!
          submittedUser.upgradeRequest = true;
          submittedUser.upgradeAmount = getPlanPrice('full');
          submittedUser.upgradeMemo = memoVal;
          submittedUser.upgradeTxNote = note || 'Đã gửi biên lai nâng cấp 15k';
          submittedUser.upgradeSubmittedAt = Date.now();
          if (pendingReceiptData) submittedUser.upgradeReceiptImg = pendingReceiptData;
        } else {
          submittedUser.status = 'pending';
          submittedUser.plan = tgtPlan;
          submittedUser.method = 'vietqr';
          submittedUser.paidAmount = getPlanPrice(tgtPlan);
          submittedUser.memo = memoVal;
          submittedUser.txNote = note || 'Đã gửi ảnh biên lai chuyển khoản';
          submittedUser.paymentSubmitted = true;
          submittedUser.paymentSubmittedAt = Date.now();
          if (pendingReceiptData) submittedUser.receiptImg = pendingReceiptData;
        }
        delete submittedUser._pendingPlan;
        delete submittedUser._pendingMemo;
        if (!saveState()) {
          if (errBox) {
            errBox.hidden = false;
            errBox.textContent = '⚠️ Bộ nhớ trình duyệt đang đầy nên chưa lưu được biên lai! Hãy gửi lại không kèm ảnh (chỉ ghi mã giao dịch) hoặc nhờ Admin dọn biên lai đã duyệt.';
          }
          return;
        }
        if (isCloudEnabled()) {
          cloudCall('submitPayment', {
            userId: submittedUser.id, username: submittedUser.username,
            isUpgrade: isUpgradeFlow,
            isExtra2k: isExtra2kFlow,
            targetDeckId: submittedDeck?.id || '',
            targetDeckTitle: submittedDeck?.title || '',
            plan: isExtra2kFlow ? 'quiz' : tgtPlan,
            amount: isExtra2kFlow ? getPlanPrice('quiz') : getPlanPrice(tgtPlan),
            memo: isExtra2kFlow ? submittedUser.extra2kRequest.memo : (submittedUser.upgradeMemo || submittedUser.memo),
            txNote: isExtra2kFlow ? submittedUser.extra2kRequest.txNote : (isUpgradeFlow ? submittedUser.upgradeTxNote : submittedUser.txNote),
            receiptImg: isExtra2kFlow ? submittedUser.extra2kRequest.receiptImg : (isUpgradeFlow ? submittedUser.upgradeReceiptImg : submittedUser.receiptImg)
          }).catch(() => {});
        }
      }
      stopPaymentPolling();
      $('payment-modal').hidden = true;
      pendingReceiptData = null;
      pendingPaymentDeck = null;

      if (isExtra2kFlow) {
        updateGateUI(); renderHome();
        showToast('📤 Đã gửi yêu cầu mở thêm đề (+2.000đ)! Chờ Admin duyệt (hoặc tự mở sau vài giây nếu SePay đã bật).', 'success');
      } else if (isUpgradeFlow) {
        updateGateUI();
        showToast('📤 Đã gửi yêu cầu & biên lai nâng cấp 15k! Chờ Admin duyệt để mở khóa.', 'success');
      } else {
        if (!state.currentSessionUser) {
          setAuthTab('login');
          if (submittedUser) {
            $('login-username').value = submittedUser.username;
            const box = $('login-status-box');
            box.hidden = false;
            const pLabel = tgtPlan === 'full' ? `Gói Toàn HT (${formatVnd(getPlanPrice('full'))})` : `Gói Đề ôn (${formatVnd(getPlanPrice('quiz'))})`;
            box.innerHTML = `✅ Đã gửi xác nhận chuyển khoản <strong>${pLabel}</strong> (mã: <code>${escapeHtml(submittedUser.memo || '')}</code>${submittedUser.receiptImg ? ' · có ảnh biên lai' : ''}) cho <strong>${escapeHtml(submittedUser.fullName)}</strong>.<br><small>⏳ Tài khoản đang ở trạng thái <strong>CHỜ ADMIN DUYỆT</strong>. Bạn sẽ chỉ vào học được sau khi Admin Phạm Minh Hoàng kiểm tra &amp; duyệt!</small>`;
          }
        }
        showToast('📤 Đã gửi xác nhận lên hệ thống! Chờ Admin Phạm Minh Hoàng duyệt mới vào được.', 'success');
      }
    });

    // Navigation & Header
    document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
    $('btn-brand-home').addEventListener('click', () => switchView('home'));
    $('btn-guide-open-chat')?.addEventListener('click', openSupportChatModal);
    $('btn-dismiss-announce')?.addEventListener('click', () => {
      window.__announceDismissed = true;
      if ($('system-announce-banner')) $('system-announce-banner').hidden = true;
    });
    $('btn-notif-toggle')?.addEventListener('click', async () => {
      const turningOn = state.notifications === false;
      if (turningOn && 'Notification' in window && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch { /* ignore */ }
      }
      state.notifications = turningOn;
      saveState(); applyNotifUI();
      showToast(turningOn ? 'Đã bật thông báo học tập & duyệt gói!' : 'Đã tắt thông báo trình duyệt.', 'info');
      if (turningOn) sendBrowserNotification('OceanStudy', 'Thông báo đã được bật! Bạn sẽ nhận tin khi được duyệt gói hoặc có phản hồi từ Admin.');
    });
    $('btn-hero-math').addEventListener('click', () => {
      const bar = $('home-grade-bar');
      if (bar) {
        bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast('Chọn cấp học, khối lớp và môn học bên dưới để bắt đầu làm bài!', 'info');
      }
    });
    $('btn-hero-upload').addEventListener('click', () => switchView('studio'));
    $('btn-hero-share')?.addEventListener('click', async () => {
      const baseUrl = window.location.href.startsWith('http')
        ? window.location.origin + window.location.pathname
        : 'https://phamhoangmatacc2025.github.io/hoc-cung-hoang-01/';
      const shareUrl = `${baseUrl}?ref=CHIASE20`;
      const shareText = `🎁 Tặng bạn mã giảm 20% (CHIASE20) khi học tại OceanStudy — Nền tảng luyện đề THCS (6-9) & THPT (10-12)!\n✅ Chấm điểm tức thì, giải thích lỗi sai chi tiết\n✅ AI quét ảnh & tài liệu tự tạo đề ôn tập\n👉 Vào học & nhận ưu đãi 20%: ${shareUrl}`;
      const shareCoupon = (state.promoCoupons || []).find((c) => c.code.toUpperCase() === 'CHIASE20');
      if (shareCoupon) {
        activeCouponDiscount = shareCoupon;
        state.pendingShareDiscount = shareCoupon.code;
        saveState();
      }
      if ($('pay-coupon-input')) $('pay-coupon-input').value = 'CHIASE20';
      if (navigator.share) {
        try { await navigator.share({ title: 'OceanStudy · Giảm 20%', text: shareText, url: shareUrl }); showToast('Đã mở chia sẻ! Mã CHIASE20 (-20%) đã sẵn sàng cho bạn.', 'success'); return; } catch { /* fallback copy */ }
      }
      navigator.clipboard?.writeText(shareText).catch(() => {});
      showToast('Đã chép link chia sẻ & tự áp mã CHIASE20 (giảm 20%) cho bạn!', 'success');
    });
    $('btn-hero-admin').addEventListener('click', () => switchView('admin'));
    $('btn-demo-unlock').addEventListener('click', openUpgradeToFull);
    $('btn-studio-upgrade').addEventListener('click', openUpgradeToFull);
    $('btn-studio-back-home').addEventListener('click', () => switchView('home'));
    $('btn-home-review-wrong').addEventListener('click', () => switchView('review'));
    $('btn-docs-go-upload').addEventListener('click', () => switchView('studio'));
    $('btn-theme-toggle').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); saveState(); });
    $('btn-sound-toggle').addEventListener('click', () => { state.sound = !state.sound; applySoundUI(); saveState(); });
    $('btn-new-wish').addEventListener('click', () => { wishIdx++; quoteIdx++; renderWishAndQuote(); });

    // Profile / Logout Modal
    $('btn-user-menu').addEventListener('click', () => {
      const plan = getUserPlan();
      const rec = getCurrentUserRecord();
      $('profile-name').textContent = getDisplayName();
      $('profile-meta').textContent = `Gói hiện tại: ${getPlanLabel(plan)}`;
      $('btn-profile-admin').hidden = !isAdmin();
      $('btn-profile-pay').hidden = isAdmin();
      $('btn-profile-pay').textContent = (plan === 'full' && rec?.fullExpiresAt)
        ? `🔄 Gia hạn Toàn HT +2 tuần (${formatVnd(getPlanPrice('full'))})`
        : `🚀 Nâng cấp Toàn HT 2 tuần (${formatVnd(getPlanPrice('full'))})`;
      $('profile-modal').hidden = false;
    });
    $('btn-profile-admin').addEventListener('click', () => { $('profile-modal').hidden = true; switchView('admin'); });
    $('btn-profile-pay').addEventListener('click', () => { $('profile-modal').hidden = true; openUpgradeToFull(); });
    $('btn-profile-logout').addEventListener('click', () => { $('profile-modal').hidden = true; state.currentSessionUser = null; saveState(); updateGateUI(); });
    $('btn-profile-close').addEventListener('click', () => { $('profile-modal').hidden = true; });

    // Name Edit
    $('btn-edit-name').addEventListener('click', () => { $('student-name-input').value = getDisplayName(); $('name-modal').hidden = false; });
    $('btn-cancel-name').addEventListener('click', () => { $('name-modal').hidden = true; });
    $('btn-save-name').addEventListener('click', () => {
      const v = $('student-name-input').value.trim();
      if (v && state.currentSessionUser) {
        state.currentSessionUser.fullName = v;
        const userRec = state.users.find((u) => u.id === state.currentSessionUser.id);
        if (userRec) userRec.fullName = v;
        saveState(); updateGateUI(); renderWishAndQuote();
      }
      $('name-modal').hidden = true;
    });

    // Home Filters & Docs Filters (including 3-grade switchers + Subject Search)
    document.querySelectorAll('#home-grade-pills .grade-pill').forEach((b) => b.addEventListener('click', () => {
      homeGrade = b.dataset.grade;
      homeSubject = 'all';
      renderHome();
    }));
    $('subject-search')?.addEventListener('input', (e) => {
      subjectSearch = e.target.value;
      renderHome();
    });
    $('deck-grade-select')?.addEventListener('change', (e) => {
      populateStudioSubjectSelect(e.target.value, '');
    });
    $('deck-subject-select')?.addEventListener('change', (e) => {
      const inp = $('deck-subject-input');
      if (!inp) return;
      const isCustom = e.target.value === '__custom__';
      inp.hidden = !isCustom;
      if (isCustom) inp.focus();
    });
    $('btn-pay-switch-full')?.addEventListener('click', () => {
      if (pendingPaymentUser) openPaymentModal(pendingPaymentUser, 'full');
    });
    document.querySelectorAll('#doc-grade-pills .grade-pill').forEach((b) => b.addEventListener('click', () => {
      docGrade = b.dataset.dgrade;
      renderDocs();
    }));
    $('deck-search').addEventListener('input', (e) => { deckSearch = e.target.value; renderHome(); });
    document.querySelectorAll('#deck-filters .filter-pill').forEach((p) => p.addEventListener('click', () => {
      deckFilter = p.dataset.filter;
      document.querySelectorAll('#deck-filters .filter-pill').forEach((x) => x.classList.remove('active'));
      p.classList.add('active'); renderHome();
    }));
    $('doc-search').addEventListener('input', (e) => { docSearch = e.target.value; renderDocs(); });
    document.querySelectorAll('#doc-filters .filter-pill').forEach((p) => p.addEventListener('click', () => {
      docFilter = p.dataset.dfilter;
      document.querySelectorAll('#doc-filters .filter-pill').forEach((x) => x.classList.remove('active'));
      p.classList.add('active'); renderDocs();
    }));

    // Doc Modal
    $('btn-close-doc').addEventListener('click', () => { $('doc-modal').hidden = true; });
    $('btn-doc-download').addEventListener('click', () => {
      if (activeDocModalItem) downloadFile(`${slugify(activeDocModalItem.title)}.txt`, activeDocModalItem.content || '');
    });
    $('btn-doc-to-quiz').addEventListener('click', () => {
      if (!activeDocModalItem) return;
      $('doc-modal').hidden = true;
      const p = parseQuestionsFromText(activeDocModalItem.content || '');
      if (p.length) draftQuestions.push(...p);
      else draftQuestions.push({ id: genId('q'), type: 'mcq', points: 1, text: (activeDocModalItem.content || '').slice(0, 300), options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'], answer: 0, explanation: '', trap: '', image: null });
      $('deck-title-input').value = activeDocModalItem.title;
      switchView('studio'); renderDraftQuestions();
      showToast('Đã chuyển tài liệu sang trình soạn câu hỏi!', 'success');
    });

    // Studio Tabs, Upload & Builder
    document.querySelectorAll('.studio-tab').forEach((t) => t.addEventListener('click', () => activateStudioTab(t.dataset.studioTab)));
    const fileDrop = $('file-dropzone'), fileInp = $('quiz-file-input');
    $('btn-pick-file').addEventListener('click', () => fileInp.click());
    $('btn-clear-file-list').addEventListener('click', () => { fileResults = []; $('file-extracted-wrap').hidden = true; renderFileResults(); });
    fileInp.addEventListener('change', () => { if (fileInp.files?.length) handleMultipleFiles(fileInp.files); fileInp.value = ''; });
    ['dragenter', 'dragover'].forEach((ev) => fileDrop.addEventListener(ev, (e) => { e.preventDefault(); fileDrop.classList.add('dragover'); }));
    ['dragleave', 'drop'].forEach((ev) => fileDrop.addEventListener(ev, (e) => { e.preventDefault(); fileDrop.classList.remove('dragover'); }));
    fileDrop.addEventListener('drop', (e) => { if (e.dataTransfer?.files?.length) handleMultipleFiles(e.dataTransfer.files); });

    const imgDrop = $('image-dropzone'), imgInp = $('image-file-input');
    $('btn-pick-image').addEventListener('click', () => imgInp.click());
    $('btn-paste-hint').addEventListener('click', () => showToast('Nhấn Ctrl + V ngay trên trang này để dán ảnh chụp màn hình!', 'info'));
    imgInp.addEventListener('change', () => { if (imgInp.files?.length) handleImageFiles(imgInp.files); imgInp.value = ''; });
    ['dragenter', 'dragover'].forEach((ev) => imgDrop.addEventListener(ev, (e) => { e.preventDefault(); imgDrop.classList.add('dragover'); }));
    ['dragleave', 'drop'].forEach((ev) => imgDrop.addEventListener(ev, (e) => { e.preventDefault(); imgDrop.classList.remove('dragover'); }));
    imgDrop.addEventListener('drop', (e) => { if (e.dataTransfer?.files?.length) handleMultipleFiles(e.dataTransfer.files); });
    document.addEventListener('paste', (e) => {
      if (!$('view-studio').classList.contains('active') || !canUseFullSystem()) return;
      const files = [...(e.clipboardData?.items || [])].filter((x) => x.type.startsWith('image/')).map((x) => x.getAsFile()).filter(Boolean);
      if (files.length) { activateStudioTab('image'); handleImageFiles(files); }
    });

    $('btn-ocr-all').addEventListener('click', () => runOCR(uploadedImages));
    $('btn-attach-all').addEventListener('click', () => {
      uploadedImages.forEach((im) => draftQuestions.push({ id: genId('q'), type: 'mcq', points: 1, text: `Quan sát ảnh (${im.name}) và chọn đáp án đúng:`, options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'], answer: 0, explanation: '', trap: '', image: im.dataUrl }));
      renderDraftQuestions(); showToast(`Đã tạo ${uploadedImages.length} câu kèm ảnh!`, 'success');
    });
    $('btn-parse-ocr-text').addEventListener('click', () => {
      const p = parseQuestionsFromText($('ocr-raw-text').value);
      if (!p.length) { showToast('Chưa tách được câu A/B/C/D.', 'warn'); return; }
      draftQuestions.push(...p); renderDraftQuestions(); showToast(`Đã thêm ${p.length} câu từ OCR!`, 'success');
    });
    $('btn-ocr-save-doc').addEventListener('click', () => {
      const g = $('deck-grade-select')?.value || '12';
      const doc = autoAddStudyDoc($('deck-title-input').value.trim() || 'Tài liệu quét OCR', $('ocr-raw-text').value, 'Quét ảnh OCR', '', g);
      if (doc) showToast(`Đã lưu tài liệu (${doc.subject} · Lớp ${doc.grade})!`, 'success');
    });
    $('btn-save-extracted-doc').addEventListener('click', () => {
      const g = $('deck-grade-select')?.value || '12';
      const doc = autoAddStudyDoc(lastExtractedName || $('deck-title-input').value.trim() || 'Tài liệu mới', $('file-raw-text').value, 'Lưu thủ công', '', g);
      if (doc) showToast(`Đã lưu vào Tài liệu (${doc.subject} · Lớp ${doc.grade})!`, 'success');
    });
    $('btn-file-reparse').addEventListener('click', () => {
      const txt = $('file-raw-text').value || lastExtractedText;
      const p = lastExtractedExt === 'csv' ? parseCSV(txt) : parseQuestionsFromText(txt);
      if (p.length) { draftQuestions.push(...p); renderDraftQuestions(); showToast(`Đã thêm ${p.length} câu hỏi!`, 'success'); }
      else showToast('Chưa tách được dạng A/B/C/D.', 'warn');
    });
    $('btn-file-notes-to-q').addEventListener('click', () => {
      const txt = $('file-raw-text').value || lastExtractedText;
      const blocks = /^---\s*Slide\s+\d+\s*---$/m.test(txt) ? txt.split(/^---\s*Slide\s+\d+\s*---$/m) : txt.split(/\n{2,}/);
      const added = blocks.map((b) => b.trim()).filter((b) => b.length >= 6).slice(0, 40);
      added.forEach((b) => draftQuestions.push({ id: genId('q'), type: 'mcq', points: 1, text: b, options: ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'], answer: 0, explanation: '', trap: '', image: null }));
      renderDraftQuestions(); showToast(`Đã tạo ${added.length} câu nháp từ các đoạn / slide!`, 'success');
    });

    document.querySelectorAll('[data-download-template]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.downloadTemplate;
      if (k === 'txt') downloadFile('mau-de.txt', 'Câu 1: 2 + 2 = ?\nA. 3\n*B. 4\nC. 5\nD. 6\nGiải thích: 2 + 2 = 4.');
      if (k === 'csv') downloadFile('mau-de.csv', '\uFEFFquestion,A,B,C,D,answer,explanation\n"2 + 2 = ?","3","4","5","6","B","2 + 2 = 4."');
      if (k === 'json') downloadFile('mau-de.json', JSON.stringify({ title: 'Đề mẫu', questions: [{ text: '2 + 2 = ?', options: ['3', '4', '5', '6'], answer: 1, explanation: '2 + 2 = 4.' }] }, null, 2), 'application/json');
    }));

    $('btn-fill-paste-example').addEventListener('click', () => { $('paste-raw-text').value = 'Câu 1: Giá trị cực đại của hàm số $y = -x^2 + 4$ là:\nA. 2\n*B. 4\nC. 0\nD. -4\nGiải thích: Đạt tại $x = 0$, $y(0) = 4$.'; });
    $('btn-parse-paste').addEventListener('click', () => {
      const p = parseQuestionsFromText($('paste-raw-text').value);
      if (p.length) { draftQuestions.push(...p); renderDraftQuestions(); showToast(`Đã tách ${p.length} câu!`, 'success'); }
      else showToast('Chưa đúng định dạng Câu 1: ... A. ... B. ...', 'warn');
    });
    $('btn-load-sample-studio').addEventListener('click', () => {
      const selG = $('deck-grade-select')?.value || '12';
      const sample = D.SAMPLE_DECKS.find((d) => d.grade === selG && String(d.subject || '').includes('Toán'))
        || D.SAMPLE_DECKS.find((d) => d.id === 'sample-math12')
        || D.SAMPLE_DECKS[0];
      $('deck-title-input').value = `Đề ôn tập mẫu — Lớp ${sample.grade || selG}`;
      $('deck-subject-input').value = sample.subject || `Toán ${sample.grade || selG}`;
      if ($('deck-grade-select')) $('deck-grade-select').value = sample.grade || selG;
      draftQuestions = structuredClone(sample.questions.slice(0, 3));
      renderDraftQuestions(); showToast(`Đã nạp 3 câu mẫu Lớp ${sample.grade || selG}!`, 'success');
    });
    $('btn-reset-studio').addEventListener('click', () => openConfirm('Làm mới', 'Xóa các câu hỏi nháp chưa lưu?', resetStudio));
    $('btn-add-blank-q').addEventListener('click', () => { draftQuestions.push({ id: genId('q'), type: 'mcq', points: 1, text: '', options: ['', '', '', ''], answer: 0, explanation: '', trap: '', image: null }); renderDraftQuestions(); });
    $('btn-add-tf-q').addEventListener('click', () => { draftQuestions.push({ id: genId('q'), type: 'tf', points: 1, text: '', statements: ['a', 'b', 'c', 'd'].map((l) => ({ label: l, text: '', correct: true, explain: '' })), explanation: '', trap: '', image: null }); renderDraftQuestions(); });
    $('btn-add-short-q').addEventListener('click', () => { draftQuestions.push({ id: genId('q'), type: 'short', points: 0.5, text: '', shortAnswer: '', accepted: [], unit: '', explanation: '', trap: '', image: null }); renderDraftQuestions(); });
    $('btn-export-draft').addEventListener('click', () => {
      if (!draftQuestions.length) return;
      downloadFile(`${slugify($('deck-title-input').value || 'de-moi')}.json`, JSON.stringify({ title: $('deck-title-input').value || 'Đề mới', subject: $('deck-subject-input').value || 'Tổng hợp', questions: draftQuestions }, null, 2), 'application/json');
    });
    $('btn-save-deck').addEventListener('click', () => saveDraftDeck(false, false));
    $('btn-save-vault')?.addEventListener('click', () => saveDraftDeck(false, true));
    $('btn-save-and-start').addEventListener('click', () => saveDraftDeck(true));

    // Vault & Library new filters
    $('vault-search')?.addEventListener('input', (e) => { vaultSearch = e.target.value; renderVault(); });
    $('vault-grade-filter')?.addEventListener('change', (e) => { vaultGradeFilter = e.target.value; renderVault(); });
    $('btn-vault-create')?.addEventListener('click', () => {
      if ($('deck-visibility-select')) $('deck-visibility-select').value = 'private';
      switchView('studio');
    });
    $('deck-type-filter')?.addEventListener('change', (e) => { deckTypeFilter = e.target.value; renderHome(); });
    $('deck-count-filter')?.addEventListener('change', (e) => { deckCountFilter = e.target.value; renderHome(); });

    // Color & Theme Customizer
    $('btn-customizer-open')?.addEventListener('click', () => {
      const c = state.customColors || {};
      if ($('cust-primary')) $('cust-primary').value = c.primary || '#0284c7';
      if ($('cust-secondary')) $('cust-secondary').value = c.secondary || '#06b6d4';
      if ($('cust-bg')) $('cust-bg').value = c.bg || '#eaf5fc';
      if ($('cust-btn')) $('cust-btn').value = c.btn || '#0369a1';
      document.querySelectorAll('#customizer-mode-pills .filter-pill').forEach((p) => {
        p.classList.toggle('active', p.dataset.tmode === (state.themeMode || state.theme || 'light'));
      });
      $('customizer-modal').hidden = false;
    });
    $('btn-close-customizer')?.addEventListener('click', () => { $('customizer-modal').hidden = true; });
    $('btn-done-customizer')?.addEventListener('click', () => { $('customizer-modal').hidden = true; showToast('Đã lưu giao diện cá nhân!', 'success'); });
    document.querySelectorAll('#customizer-mode-pills .filter-pill').forEach((p) => p.addEventListener('click', () => {
      state.themeMode = p.dataset.tmode;
      applyTheme(); saveState();
      document.querySelectorAll('#customizer-mode-pills .filter-pill').forEach((x) => x.classList.toggle('active', x === p));
    }));
    [['cust-primary', 'primary'], ['cust-secondary', 'secondary'], ['cust-bg', 'bg'], ['cust-btn', 'btn']].forEach(([id, key]) => {
      $(id)?.addEventListener('input', (e) => {
        if (!state.customColors) state.customColors = {};
        state.customColors[key] = e.target.value;
        applyCustomColors(); saveState();
      });
    });
    $('btn-reset-customizer')?.addEventListener('click', () => {
      state.customColors = { primary: '', secondary: '', bg: '', btn: '' };
      state.themeMode = 'light';
      applyTheme(); saveState();
      $('customizer-modal').hidden = true;
      showToast('Đã khôi phục màu Xanh Biển mặc định!', 'info');
    });

    // AI Image Deck Search
    $('btn-open-ai-img-search')?.addEventListener('click', openImageSearchModal);
    $('btn-close-img-search')?.addEventListener('click', () => { $('image-search-modal').hidden = true; });
    $('btn-img-search-upgrade')?.addEventListener('click', () => { $('image-search-modal').hidden = true; openUpgradeToFull(); });
    $('btn-pick-ai-search-img')?.addEventListener('click', () => $('ai-img-search-input')?.click());
    $('ai-img-search-input')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) runImageDeckSearch(f);
      e.target.value = '';
    });

    // Guest Key Lookup (buy deck without account)
    $('btn-guest-key-lookup')?.addEventListener('click', () => {
      const gName = ($('guest-key-name')?.value || '').trim();
      const keyVal = ($('guest-key-code')?.value || '').trim().toUpperCase();
      const resBox = $('guest-key-result');
      if (!gName || !keyVal) { showToast('Vui lòng nhập họ tên và mã Key bộ đề!', 'warn'); return; }
      const found = (state.licenseCodes || []).find((c) => c.code.toUpperCase() === keyVal && c.plan === 'deck_key');
      if (!found) {
        resBox.hidden = false;
        resBox.innerHTML = `<div class="auth-status-box" style="color:var(--rose);">Không tìm thấy mã Key bộ đề “${escapeHtml(keyVal)}”.</div>`;
        return;
      }
      const deck = getAllDecks().find((d) => d.id === found.deckId);
      if (!deck) { showToast('Bộ đề gắn với mã Key này không còn tồn tại.', 'error'); return; }
      const price = getDeckPrice(deck);
      const orderId = `ORD-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      const accessCode = `ACC-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      if (!Array.isArray(state.guestOrders)) state.guestOrders = [];
      state.guestOrders.unshift({ id: orderId, guestName: gName, keyCode: keyVal, deckId: deck.id, deckTitle: deck.title, amount: price, accessCode, status: 'pending', createdAt: Date.now() });
      saveState();
      resBox.hidden = false;
      resBox.innerHTML = `
        <div class="auth-pending-box" style="font-size:0.84rem;">
          <strong>📘 ${escapeHtml(deck.title)}</strong> (${(deck.questions || []).length} câu)<br/>
          Giá: <strong>${formatVnd(price)}</strong> · Mã đơn: <code>${orderId}</code><br/>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="btn-guest-pay-qr" type="button">💳 Tạo QR SePay thanh toán</button>
          </div>
        </div>`;
      $('btn-guest-pay-qr')?.addEventListener('click', () => {
        openPaymentModal({ id: orderId, username: orderId, fullName: gName, plan: 'quiz', status: 'pending', method: 'vietqr' }, 'extra2k', deck);
      });
    });
    $('btn-guest-access-open')?.addEventListener('click', () => {
      const code = prompt('Nhập Mã truy cập (ACC-...) sau khi thanh toán thành công:');
      if (!code) return;
      const ord = (state.guestOrders || []).find((o) => o.accessCode === code.trim().toUpperCase());
      if (!ord) { showToast('Mã truy cập không đúng!', 'error'); return; }
      const deck = getAllDecks().find((d) => d.id === ord.deckId);
      if (deck) {
        loginUser({ id: ord.id, username: ord.id, fullName: ord.guestName, role: 'student', plan: 'quiz', isDemo: false });
        startQuiz(deck);
      }
    });

    // Coupon apply in Payment Modal
    $('btn-apply-coupon')?.addEventListener('click', () => {
      const code = ($('pay-coupon-input')?.value || '').trim().toUpperCase();
      const msgEl = $('pay-coupon-msg');
      const found = (state.promoCoupons || []).find((c) => c.code.toUpperCase() === code);
      if (!found) {
        activeCouponDiscount = null;
        if (msgEl) { msgEl.hidden = false; msgEl.style.color = 'var(--rose)'; msgEl.textContent = 'Mã giảm giá không hợp lệ.'; }
        return;
      }
      activeCouponDiscount = found;
      if (msgEl) { msgEl.hidden = false; msgEl.style.color = 'var(--emerald)'; msgEl.textContent = `Đã áp dụng giảm ${found.discountType === 'percent' ? `${found.value}%` : formatVnd(found.value)}!`; }
      if (pendingPaymentUser) openPaymentModal(pendingPaymentUser, pendingPaymentUser._pendingPlan, pendingPaymentDeck);
    });

    // Quiz Controls
    $('btn-exit-quiz').addEventListener('click', () => openConfirm('Thoát bài làm', 'Tiến độ sẽ không được lưu. Thoát ngay?', () => { session = null; if (timerInterval) clearInterval(timerInterval); performSwitchView('home'); }));
    $('toggle-instant-feedback').addEventListener('change', (e) => { if (!session) return; session.instantFeedback = e.target.checked; recalcLive(); renderQuizQuestion(); });
    $('btn-prev-q').addEventListener('click', () => { if (session && session.currentIdx > 0) { session.currentIdx--; renderQuizQuestion(); } });
    $('btn-next-q').addEventListener('click', () => { if (!session) return; if (session.currentIdx < session.questions.length - 1) { session.currentIdx++; renderQuizQuestion(); } else finishQuiz(); });
    $('btn-finish-early').addEventListener('click', () => $('btn-submit-quiz').click());
    $('btn-submit-quiz').addEventListener('click', () => {
      if (!session) return;
      const left = session.questions.filter((q, i) => !isQAnswered(q, session.answers[i])).length;
      if (left > 0) openConfirm('Nộp bài sớm', `Còn ${left} câu chưa làm. Vẫn nộp bài?`, finishQuiz); else finishQuiz();
    });
    $('btn-zoom-q-img').addEventListener('click', () => { if ($('question-image').src) openLightbox($('question-image').src); });

    document.querySelectorAll('#result-filters .filter-pill').forEach((p) => p.addEventListener('click', () => { resultFilter = p.dataset.rfilter; renderResults(); }));
    $('btn-retry-all').addEventListener('click', () => { if (lastResultData?.deck) startQuiz(lastResultData.deck); });
    $('btn-retry-wrong').addEventListener('click', () => { if (lastResultData?.wrongQs.length) startQuiz({ id: `retry-${Date.now()}`, title: `Ôn câu sai — ${lastResultData.deck.title}`, subject: lastResultData.deck.subject, timeLimitMin: 0, questions: lastResultData.wrongQs }); });
    $('btn-create-review-deck-res')?.addEventListener('click', () => createReviewDeckFromWrongBank(lastResultData?.wrongQs, lastResultData?.deck?.title || 'Bài vừa làm'));
    $('btn-create-review-deck')?.addEventListener('click', () => createReviewDeckFromWrongBank());
    $('btn-result-home').addEventListener('click', () => performSwitchView('home'));

    $('btn-practice-wrong-bank').addEventListener('click', () => { if (state.wrongBank.length) startQuiz({ id: 'wrong-bank', title: 'Ôn lại câu hay sai', subject: 'Sổ câu sai', timeLimitMin: 0, questions: state.wrongBank.map((w) => structuredClone(w.question)) }); });
    $('btn-clear-wrong-bank').addEventListener('click', () => openConfirm('Xóa sổ câu sai', 'Làm sạch danh sách?', () => { state.wrongBank = []; saveState(); renderHeaderStats(); renderWrongBank(); }));
    $('btn-clear-history').addEventListener('click', () => openConfirm('Xóa lịch sử', 'Xóa toàn bộ lịch sử điểm?', () => { state.history = []; saveState(); renderHistory(); }));

    // Admin bindings
    document.querySelectorAll('.admin-tab').forEach((t) => t.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach((x) => x.classList.toggle('active', x === t));
      document.querySelectorAll('.admin-panel').forEach((p) => p.classList.toggle('active', p.id === `admin-panel-${t.dataset.adminTab}`));
    }));
    document.querySelectorAll('#admin-user-filters .filter-pill').forEach((p) => p.addEventListener('click', () => { adminUserFilter = p.dataset.ufilter; renderAdmin(); }));
    document.querySelectorAll('#admin-plan-tabs .grade-pill').forEach((p) => p.addEventListener('click', () => { adminPlanFilter = p.dataset.pfilter; renderAdmin(); }));
    document.querySelectorAll('#admin-user-grade-filters .filter-pill').forEach((p) => p.addEventListener('click', () => { adminUserGrade = p.dataset.ugrade; renderAdmin(); }));
    $('admin-user-search')?.addEventListener('input', (e) => { adminUserSearch = e.target.value; renderAdmin(); });
    $('btn-admin-refresh')?.addEventListener('click', async () => {
      state = loadState();
      if (isCloudEnabled()) {
        await pullFromCloud(false);
        return;
      }
      updateGateUI();
      renderAdmin();
      showToast('Đã đồng bộ lại danh sách mới nhất!', 'success');
    });
    $('btn-admin-clean-receipts')?.addEventListener('click', () => {
      let cleaned = 0;
      state.users.forEach((u) => {
        if (u.status === 'approved' && !u.upgradeRequest && u.receiptImg) {
          u.receiptImg = null;
          cleaned++;
        }
      });
      if (!cleaned) { showToast('Không có ảnh biên lai đã duyệt nào cần dọn.', 'info'); return; }
      saveState(); renderAdmin();
      showToast(`Đã dọn ${cleaned} ảnh biên lai đã duyệt (vẫn giữ nguyên tài khoản, mã CK & doanh thu)!`, 'success');
    });
    document.querySelectorAll('#admin-content-grade-filters .filter-pill').forEach((p) => p.addEventListener('click', () => { adminContentGrade = p.dataset.cgrade; renderAdmin(); }));
    $('btn-admin-new-quiz').addEventListener('click', () => switchView('studio'));
    $('btn-admin-open-studio').addEventListener('click', () => switchView('studio'));
    $('btn-admin-export-backup').addEventListener('click', () => downloadFile(`hoc-cung-hoang-backup-${getTodayStr()}.json`, JSON.stringify(state, null, 2), 'application/json'));
    $('admin-import-backup').addEventListener('change', async (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      try {
        const obj = JSON.parse(await f.text());
        state = {
          ...structuredClone(defaultState),
          ...obj,
          settings: { ...defaultState.settings, ...(obj.settings || {}) }
        };
        ['users', 'licenseCodes', 'customDecks', 'uploadedDocs', 'history', 'wrongBank', 'supportThreads'].forEach((k) => {
          if (!Array.isArray(state[k])) state[k] = structuredClone(defaultState[k]);
        });
        state.users = state.users.map((u) => ({
          ...u,
          plan: u.plan === 'full' ? 'full' : 'quiz',
          grade: normalizeGrade(u.grade || inferGradeFromText(u.className || u.username || ''))
        }));
        state.customDecks = state.customDecks.map((d) => ({
          ...d,
          grade: normalizeGrade(d.grade || inferGradeFromText(`${d.title || ''} ${d.subject || ''}`))
        }));
        state.uploadedDocs = state.uploadedDocs.map((doc) => ({
          ...doc,
          grade: normalizeGrade(doc.grade || inferGradeFromText(`${doc.title || ''} ${doc.subject || ''}`))
        }));
        state.licenseCodes = state.licenseCodes.map((c) => ({ ...c, plan: c.plan === 'full' ? 'full' : 'quiz' }));
        saveState(); renderAdmin(); updateGateUI(); showToast('Đã khôi phục sao lưu!', 'success');
      } catch { showToast('File sao lưu không hợp lệ!', 'error'); }
    });
    $('admin-code-plan')?.addEventListener('change', (e) => {
      if ($('admin-code-deck')) $('admin-code-deck').hidden = e.target.value !== 'deck_key';
    });
    $('btn-admin-gen-code').addEventListener('click', () => {
      const plan = $('admin-code-plan')?.value || 'quiz';
      const prefix = plan === 'full' ? 'HCH15K' : plan === 'deck_key' ? 'KEY' : 'HCH2K';
      const rand = `${prefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const deckId = plan === 'deck_key' ? ($('admin-code-deck')?.value || '') : '';
      const newCode = {
        id: genId('code'), code: rand, plan, deckId, note: $('admin-code-note').value.trim() || `Mã ${plan === 'full' ? 'Toàn HT 15k' : plan === 'deck_key' ? 'Key bộ đề' : 'Đề ôn 2k'}`,
        maxUses: Math.max(1, parseInt($('admin-code-max').value, 10) || 1), usedCount: 0, createdAt: Date.now()
      };
      state.licenseCodes.unshift(newCode);
      logAdminAction('Tạo mã Key/Kích hoạt', `${rand} (${plan})`);
      $('admin-code-note').value = ''; saveState(); renderAdmin(); showToast(`Đã tạo mã mới: ${rand}`, 'success');
      if (isCloudEnabled()) cloudCall('adminSaveCode', { codeObj: newCode }, true).catch(() => {});
    });

    // Admin Pricing & Revenue & Vault bindings
    $('admin-rev-period')?.addEventListener('change', (e) => { adminRevPeriod = e.target.value; renderAdminRevenue(); });
    $('btn-export-revenue-csv')?.addEventListener('click', exportRevenueCsv);
    $('admin-vault-search')?.addEventListener('input', (e) => { adminVaultSearch = e.target.value; renderAdminVault(); });
    $('btn-save-pricing')?.addEventListener('click', () => {
      const s = state.settings;
      const oldFull = s.priceFullVnd;
      const oldQuiz = s.priceQuizVnd;
      s.priceFullOriginalVnd = Math.max(0, parseInt($('cfg-price-full-orig').value, 10) || 30000);
      s.priceFullVnd = Math.max(0, parseInt($('cfg-price-full-promo').value, 10) || 15000);
      s.fullDurationDays = Math.max(1, parseInt($('cfg-full-duration-days').value, 10) || 14);
      s.promoFullEnabled = Boolean($('cfg-promo-full-on').checked);
      s.promoFullStart = $('cfg-promo-full-start').value || '';
      s.promoFullEnd = $('cfg-promo-full-end').value || '';

      s.priceQuizOriginalVnd = Math.max(0, parseInt($('cfg-price-quiz-orig').value, 10) || 5000);
      s.priceQuizVnd = Math.max(0, parseInt($('cfg-price-quiz-promo').value, 10) || 2000);
      s.promoQuizEnabled = Boolean($('cfg-promo-quiz-on').checked);
      s.promoQuizStart = $('cfg-promo-quiz-start').value || '';
      s.promoQuizEnd = $('cfg-promo-quiz-end').value || '';

      if (!Array.isArray(state.priceHistory)) state.priceHistory = [];
      state.priceHistory.unshift({
        id: genId('ph'),
        target: 'Cập nhật bảng giá & khuyến mãi',
        detail: `Gói thành viên: ${formatVnd(oldFull)} → ${formatVnd(s.priceFullVnd)} (Gốc ${formatVnd(s.priceFullOriginalVnd)}, ${s.fullDurationDays} ngày) · Gói lẻ: ${formatVnd(oldQuiz)} → ${formatVnd(s.priceQuizVnd)}`,
        changedAt: Date.now()
      });
      logAdminAction('Cập nhật giá & khuyến mãi', `Gói thành viên: ${formatVnd(s.priceFullVnd)}, Gói lẻ: ${formatVnd(s.priceQuizVnd)}`);
      saveState(); updateGateUI(); renderAdminPricing(); renderAdminRevenue();
      showToast('Đã lưu cấu hình giá & khuyến mãi mới!', 'success');
    });
    $('btn-add-coupon')?.addEventListener('click', () => {
      const code = ($('coupon-code-inp')?.value || '').trim().toUpperCase();
      const val = Math.max(1, parseInt($('coupon-val-inp')?.value, 10) || 0);
      if (!code || !val) { showToast('Nhập mã giảm giá và mức giảm hợp lệ!', 'warn'); return; }
      if (!Array.isArray(state.promoCoupons)) state.promoCoupons = [];
      state.promoCoupons.unshift({
        id: genId('cp'),
        code,
        discountType: $('coupon-type-sel')?.value || 'fixed',
        value: val,
        target: $('coupon-target-sel')?.value || 'all',
        createdAt: Date.now()
      });
      $('coupon-code-inp').value = '';
      logAdminAction('Tạo mã giảm giá', code);
      saveState(); renderAdminPricing();
      showToast(`Đã tạo mã giảm giá ${code}!`, 'success');
    });
    $('cfg-qr-upload')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      try {
        state.settings.customQrImage = await compressImageFile(f, 900, 0.85);
        if ($('cfg-qr-preview')) $('cfg-qr-preview').src = state.settings.customQrImage;
        saveState(); showToast('Đã cập nhật ảnh mã QR cho cả gói 2k & 15k!', 'success');
      } catch { showToast('Không đọc được ảnh mã QR.', 'error'); }
    });
    $('btn-cfg-qr-reset')?.addEventListener('click', () => {
      state.settings.customQrImage = 'qr-pham-minh-hoang.png';
      if ($('cfg-qr-preview')) $('cfg-qr-preview').src = state.settings.customQrImage;
      saveState(); showToast('Đã khôi phục mã QR gốc của Hoàng!', 'info');
    });
    $('btn-save-settings').addEventListener('click', () => {
      state.settings.bankId = $('cfg-bank-id').value;
      state.settings.accountNo = normalizeAccountNo($('cfg-account-no').value);
      state.settings.accountName = $('cfg-account-name').value.trim().toUpperCase();
      state.settings.priceQuizVnd = Math.max(0, parseInt($('cfg-price-quiz').value, 10) || 0);
      state.settings.priceFullVnd = Math.max(0, parseInt($('cfg-price-full').value, 10) || 0);
      state.settings.zaloContact = $('cfg-zalo').value.trim();
      if ($('cfg-announce-text')) state.settings.announceText = $('cfg-announce-text').value.trim();
      if ($('cfg-announce-on')) state.settings.announceEnabled = Boolean($('cfg-announce-on').checked);
      window.__announceDismissed = false;
      if ($('cfg-cloud-url')) state.settings.cloudApiUrl = $('cfg-cloud-url').value.trim();
      if ($('cfg-webhook-token')) state.settings.webhookToken = $('cfg-webhook-token').value.trim();
      const np = $('cfg-admin-pass').value.trim();
      const oldAdminPass = state.settings.adminPass || 'hoang2026';
      if (np) { state.settings.adminPass = np; $('cfg-admin-pass').value = ''; }
      saveState(); updateGateUI();
      updateCloudStatusBadge(isCloudEnabled() ? '🟢 Đã gắn URL Google Sheets' : 'Chưa kết nối (đang lưu trên máy)', isCloudEnabled() ? true : null);
      renderWebhookSettingsUI();
      showToast('Đã lưu cấu hình VietQR, giá 2k/15k, Google Sheets, Webhook & bảo mật!', 'success');
      if (isCloudEnabled()) {
        fetch(getCloudUrl(), {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'adminSaveSettings',
            adminKey: oldAdminPass,
            newAdminPass: np || '',
            settings: {
              bankId: state.settings.bankId, accountNo: state.settings.accountNo,
              accountName: state.settings.accountName, priceQuizVnd: state.settings.priceQuizVnd,
              priceFullVnd: state.settings.priceFullVnd, zaloContact: state.settings.zaloContact,
              announceText: state.settings.announceText, announceEnabled: state.settings.announceEnabled,
              webhookToken: state.settings.webhookToken
            }
          })
        }).catch(() => {});
      }
    });
    $('btn-gen-webhook-token')?.addEventListener('click', () => {
      const tok = `hch_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 8)}`;
      state.settings.webhookToken = tok;
      saveState();
      renderWebhookSettingsUI();
      showToast('Đã tạo mã bí mật mới! Nhớ bấm "Lưu cấu hình" để đồng bộ lên Google Sheets.', 'success');
    });
    $('btn-copy-webhook-url')?.addEventListener('click', () => {
      const val = $('cfg-webhook-url')?.value || '';
      if (!val) { showToast('Hãy tạo mã bí mật và bấm Lưu cấu hình trước!', 'warn'); return; }
      navigator.clipboard?.writeText(val).catch(() => {});
      showToast('Đã chép Link Webhook để dán vào SePay!', 'success');
    });
    $('btn-refresh-tx-log')?.addEventListener('click', () => pullFromCloud(false));
    $('btn-cloud-test')?.addEventListener('click', async () => {
      if ($('cfg-cloud-url')) state.settings.cloudApiUrl = $('cfg-cloud-url').value.trim();
      saveState();
      if (!isCloudEnabled()) {
        updateCloudStatusBadge('URL chưa hợp lệ (phải kết thúc bằng /exec)', false);
        showToast('Hãy dán đúng link Web App Google Apps Script (https://script.google.com/macros/s/.../exec)!', 'warn');
        return;
      }
      updateCloudStatusBadge('⏳ Đang kiểm tra...', null);
      try {
        const res = await cloudCall('ping');
        if (res.ok) {
          updateCloudStatusBadge('🟢 Kết nối Google Sheets thành công!', true);
          showToast('Kết nối Google Sheets thành công! 🎉', 'success');
        } else {
          updateCloudStatusBadge('⚠️ Phản hồi lỗi', false);
          showToast(res.error || 'Chưa kết nối được.', 'error');
        }
      } catch {
        updateCloudStatusBadge('❌ Không kết nối được', false);
        showToast('Lỗi mạng hoặc chưa bật quyền "Bất kỳ ai (Anyone)" khi Deploy Apps Script!', 'error');
      }
    });
    $('btn-cloud-pull')?.addEventListener('click', () => pullFromCloud(false));
    $('btn-cloud-push')?.addEventListener('click', async () => {
      if ($('cfg-cloud-url')) state.settings.cloudApiUrl = $('cfg-cloud-url').value.trim();
      saveState();
      if (!isCloudEnabled()) { showToast('Hãy dán URL Google Apps Script trước nhé!', 'warn'); return; }
      updateCloudStatusBadge('⏳ Đang đẩy dữ liệu...', null);
      try {
        const res = await cloudCall('adminPushBackup', {
          users: state.users,
          licenseCodes: state.licenseCodes,
          customDecks: state.customDecks,
          uploadedDocs: state.uploadedDocs,
          supportThreads: state.supportThreads
        }, true);
        if (res.ok) {
          updateCloudStatusBadge('🟢 Đã đẩy dữ liệu lên Google Sheets', true);
          showToast(res.message || 'Đã đẩy toàn bộ dữ liệu lên Google Sheets!', 'success');
        } else {
          updateCloudStatusBadge('⚠️ Lỗi đẩy dữ liệu', false);
          showToast(res.error || 'Không đẩy được dữ liệu.', 'error');
        }
      } catch {
        updateCloudStatusBadge('❌ Lỗi kết nối', false);
        showToast('Không kết nối được Google Sheets.', 'error');
      }
    });

    // Support Chat bindings (FAB + User/Guest modal + Admin inbox filters)
    $('btn-fab-support')?.addEventListener('click', openSupportChatModal);
    $('btn-close-support-chat')?.addEventListener('click', () => { $('support-chat-modal').hidden = true; });
    $('btn-copy-chat-zalo')?.addEventListener('click', () => {
      navigator.clipboard?.writeText('0398328943').catch(() => {});
      showToast('Đã chép SĐT Zalo: 0398328943!', 'success');
    });
    $('support-chat-modal')?.addEventListener('click', (e) => { if (e.target === $('support-chat-modal')) $('support-chat-modal').hidden = true; });
    document.querySelectorAll('#chat-user-quick-chips [data-ai-faq]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const k = chip.dataset.aiFaq;
        const answers = {
          guide: '🤖 Trợ lý AI: Bạn chọn khối lớp & môn học ở Trang chủ để làm bài. Đáp án đúng hiện màu xanh lá, sai hiện màu đỏ kèm giải thích chi tiết!',
          plan15k: `🤖 Trợ lý AI: Gói Thành viên hiện tại giá ${formatVnd(getPlanPrice('full'))} (${state.settings?.fullDurationDays || 14} ngày) mở toàn bộ bộ đề, tài liệu, AI tạo đề từ file/ảnh và AI tìm đề bằng hình ảnh.`,
          sepay: '🤖 Trợ lý AI: Khi thanh toán qua QR SePay, hệ thống tự động đối chiếu mã đơn và số tiền để cấp quyền trong 3-10 giây. Nếu gặp sự cố chưa nhận quyền, bấm nút "Đã CK chưa nhận quyền" bên trên để Admin kiểm tra thủ công!'
        };
        const ident = getSupportIdentity();
        let thread = state.supportThreads.find((t) => t.id === ident.threadId);
        if (!thread) {
          thread = { id: ident.threadId, userId: ident.userId, username: ident.username, fullName: ident.fullName, grade: ident.grade, plan: ident.plan, topic: 'AI FAQ', unreadForAdmin: 0, unreadForUser: 0, status: 'open', updatedAt: Date.now(), messages: [] };
          state.supportThreads.unshift(thread);
        }
        thread.messages.push({ id: genId('msg'), sender: 'admin', text: answers[k] || answers.guide, image: null, createdAt: Date.now() });
        saveState(); renderUserSupportChat();
      });
    });
    $('btn-chat-sepay-issue')?.addEventListener('click', () => {
      if ($('chat-sepay-fallback-box')) $('chat-sepay-fallback-box').hidden = false;
    });
    $('btn-close-sepay-fallback')?.addEventListener('click', () => {
      if ($('chat-sepay-fallback-box')) $('chat-sepay-fallback-box').hidden = true;
    });
    $('btn-send-sepay-fallback')?.addEventListener('click', () => {
      const ord = ($('sepay-fb-order')?.value || '').trim();
      const amt = ($('sepay-fb-amount')?.value || '').trim();
      const tm = ($('sepay-fb-time')?.value || '').trim();
      if (!ord || !amt) { showToast('Vui lòng nhập mã đơn và số tiền đã chuyển!', 'warn'); return; }
      sendUserSupportMessage(`🛠️ [Yêu cầu kiểm tra SePay thủ công]\n• Mã đơn / Nội dung CK: ${ord}\n• Số tiền: ${Number(amt).toLocaleString('vi-VN')}đ\n• Thời gian GD: ${tm || 'Vừa chuyển'}\nNhờ Admin kiểm tra tiền thực nhận và duyệt giúp mình ạ!`);
      $('chat-sepay-fallback-box').hidden = true;
    });
    document.querySelectorAll('#chat-user-quick-chips [data-quick-msg]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const inp = $('support-chat-input');
        if (inp) { inp.value = chip.dataset.quickMsg; inp.focus(); }
      });
    });
    $('support-attach-input')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      try {
        pendingUserChatImg = await compressImageFile(f, 720, 0.68);
        $('support-attach-img').src = pendingUserChatImg;
        $('support-attach-preview').hidden = false;
      } catch { showToast('Không đọc được ảnh chụp màn hình.', 'error'); }
    });
    $('btn-support-rm-attach')?.addEventListener('click', () => {
      pendingUserChatImg = null;
      $('support-attach-preview').hidden = true;
      if ($('support-attach-input')) $('support-attach-input').value = '';
    });
    $('support-chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      sendUserSupportMessage($('support-chat-input')?.value || '');
    });
    document.querySelectorAll('#admin-chat-filters .filter-pill').forEach((p) => p.addEventListener('click', () => {
      adminChatFilter = p.dataset.chfilter;
      renderAdminChat();
    }));
    $('admin-chat-search')?.addEventListener('input', (e) => {
      adminChatSearch = e.target.value;
      renderAdminChat();
    });

    // Global modal & keyboard
    $('btn-close-lightbox').addEventListener('click', () => { $('lightbox-modal').hidden = true; });
    ['lightbox-modal', 'name-modal', 'confirm-modal', 'profile-modal', 'doc-modal', 'payment-modal', 'customizer-modal', 'image-search-modal'].forEach((id) => {
      $(id)?.addEventListener('click', (e) => {
        if (e.target === $(id)) {
          if (id === 'payment-modal') stopPaymentPolling();
          $(id).hidden = true;
        }
      });
    });
    $('btn-confirm-cancel').addEventListener('click', () => { $('confirm-modal').hidden = true; confirmCallback = null; });
    $('btn-confirm-ok').addEventListener('click', () => { const fn = confirmCallback; $('confirm-modal').hidden = true; confirmCallback = null; if (fn) fn(); });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isAnyModalOpen()) { closeAllModals(); return; }
      if (isAnyModalOpen() || !$('view-quiz').classList.contains('active') || !session) return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (['1', '2', '3', '4'].includes(k)) handlePickMCQ(+k - 1);
      if (['a', 'b', 'c', 'd'].includes(k)) handlePickMCQ(LETTERS.indexOf(k.toUpperCase()));
      if (k === 'enter' || k === 'arrowright') $('btn-next-q').click();
      if (k === 'arrowleft') $('btn-prev-q').click();
    });
  }

  /* -------------------- INIT -------------------- */
  try {
    const refCode = new URLSearchParams(window.location.search).get('ref');
    if (refCode) {
      const foundRef = (state.promoCoupons || []).find((c) => c.code.toUpperCase() === refCode.trim().toUpperCase());
      if (foundRef) {
        activeCouponDiscount = foundRef;
        state.pendingShareDiscount = foundRef.code;
        saveState();
        if ($('pay-coupon-input')) $('pay-coupon-input').value = foundRef.code;
      }
    }
  } catch { /* ignore */ }
  applyTheme();
  applySoundUI();
  applyNotifUI();
  bindEvents();
  updateGateUI();
  renderSupportBadges();
  if (state.currentSessionUser) renderHome();
  populateStudioSubjectSelect($('deck-grade-select')?.value || '12', '');
  renderDraftQuestions();
  if (isCloudEnabled()) {
    syncPublicContentFromCloud();
    if (isAdmin()) pullFromCloud(true);
  }
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return;
    state = loadState();
    updateGateUI();
    renderHeaderStats();
    if ($('view-admin').classList.contains('active') && isAdmin()) renderAdmin();
    if ($('view-home').classList.contains('active')) renderHome();
    if ($('view-docs').classList.contains('active')) renderDocs();
    if (!$('support-chat-modal').hidden) renderUserSupportChat();
  });
  window.addEventListener('load', () => {
    const active = document.querySelector('.view.active');
    if (active) renderMath(active);
  });
})();
