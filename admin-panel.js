(() => {
  'use strict';

  const ROOT_ID = 'adminPanelRoot';
  const SECTION_ID = 'section-admin';

  let state = {
    loading: false,
    loaded: false,
    error: '',
    users: [],
    query: '',
    filter: 'all',
    lastFetchedAt: null
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safePhotoUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || !rawUrl.trim()) return '';
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch {
      return '';
    }
  }

  function toMillis(ts) {
    if (!ts) return 0;
    if (typeof ts.toMillis === 'function') return ts.toMillis();
    if (typeof ts.seconds === 'number') return ts.seconds * 1000;
    if (ts instanceof Date) return ts.getTime();
    const parsed = Date.parse(ts);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function formatRelative(ms) {
    if (!ms) return 'Noma’lum';
    const diff = Date.now() - ms;
    const min = Math.floor(diff / 60000);
    if (min < 2) return 'Hozirgina';
    if (min < 60) return `${min} daqiqa oldin`;
    const hours = Math.floor(min / 60);
    if (hours < 24) return `${hours} soat oldin`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} kun oldin`;
    return new Intl.DateTimeFormat('uz-UZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date(ms));
  }

  function formatExact(ms) {
    if (!ms) return '—';
    return new Intl.DateTimeFormat('uz-UZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(ms));
  }

  function injectStyles() {
    if (document.getElementById('adminPanelStyles')) return;
    const style = document.createElement('style');
    style.id = 'adminPanelStyles';
    style.textContent = `
      .adm-shell { display: grid; gap: 16px; }
      .adm-gate {
        display: grid;
        justify-items: center;
        text-align: center;
        gap: 12px;
        padding: 30px 18px;
        border-radius: 16px;
        border: 1px dashed var(--line);
        background: var(--field, rgba(255,255,255,0.55));
      }
      [data-theme="dark"] .adm-gate { background: rgba(255,255,255,0.03); }
      .adm-gate-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
        background: rgba(29, 78, 216, 0.12);
        color: var(--blue-primary, #1D4ED8);
      }
      .adm-gate h3 { margin: 0; font-size: 18px; }
      .adm-gate p { margin: 0; max-width: 480px; color: var(--quiet); font-size: 14px; }

      .adm-top-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .adm-title-meta h3 { margin: 0; font-size: 17px; }
      .adm-title-meta p { margin: 3px 0 0; font-size: 13px; color: var(--quiet); }
      .adm-actions { display: flex; flex-wrap: wrap; gap: 8px; }

      .adm-kpis {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
      }
      .adm-kpi {
        padding: 13px 14px;
        border-radius: 14px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.68));
      }
      [data-theme="dark"] .adm-kpi { background: rgba(255,255,255,0.04); }
      .adm-kpi-label {
        display: block;
        font-size: 11.5px;
        font-weight: 700;
        color: var(--quiet);
        margin-bottom: 4px;
      }
      .adm-kpi-val {
        font-family: "JetBrains Mono", monospace;
        font-size: 22px;
        font-weight: 800;
        color: var(--ink);
      }

      .adm-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .adm-search {
        flex: 1 1 260px;
        min-width: 0;
      }
      .adm-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .adm-chip-btn {
        min-height: 34px;
        padding: 5px 12px;
        border-radius: 10px;
        border: 1px solid var(--line);
        background: var(--surface, rgba(255,255,255,0.7));
        color: var(--ink);
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
      }
      .adm-chip-btn[aria-pressed="true"] {
        background: var(--blue-primary, #1D4ED8);
        border-color: var(--blue-primary, #1D4ED8);
        color: #ffffff;
      }

      .adm-list {
        display: grid;
        gap: 10px;
      }
      .adm-user-card {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: center;
        gap: 14px;
        padding: 13px 15px;
        border-radius: 14px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.72));
        transition: border-color 0.16s ease, transform 0.16s ease;
      }
      [data-theme="dark"] .adm-user-card { background: rgba(255,255,255,0.035); }
      .adm-user-card:hover { border-color: rgba(37, 99, 235, 0.45); }

      .adm-avatar {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        object-fit: cover;
        border: 2px solid rgba(37,99,235,0.22);
      }
      .adm-avatar-fallback {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        font-weight: 800;
        font-size: 16px;
        color: #ffffff;
        background: linear-gradient(135deg, #1D4ED8, #2563EB);
      }
      .adm-user-main { min-width: 0; display: grid; gap: 4px; }
      .adm-name-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .adm-name {
        font-size: 14.5px;
        font-weight: 700;
        color: var(--ink);
      }
      .adm-email {
        font-family: "JetBrains Mono", monospace;
        font-size: 12px;
        color: var(--blue-primary, #1D4ED8);
        word-break: break-all;
      }
      [data-theme="dark"] .adm-email { color: #93C5FD; }
      .adm-meta-tags {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }
      .adm-tag {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 600;
        border: 1px solid var(--line);
        background: var(--surface, rgba(255,255,255,0.65));
        color: var(--muted);
      }
      [data-theme="dark"] .adm-tag { background: rgba(255,255,255,0.05); }
      .adm-tag-live {
        border-color: rgba(22, 163, 74, 0.35);
        background: rgba(22, 163, 74, 0.12);
        color: #15803D;
      }
      [data-theme="dark"] .adm-tag-live { color: #86EFAC; }
      .adm-tag-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: currentColor;
      }
      .adm-user-time {
        text-align: right;
        display: grid;
        gap: 3px;
        flex-shrink: 0;
      }
      .adm-time-rel {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--ink);
      }
      .adm-time-abs {
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        color: var(--quiet);
      }
      .adm-empty {
        padding: 22px;
        text-align: center;
        border-radius: 14px;
        border: 1px dashed var(--line);
        color: var(--quiet);
        font-size: 13.5px;
      }
      @media (max-width: 820px) {
        .adm-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      @media (max-width: 600px) {
        .adm-user-card {
          grid-template-columns: auto minmax(0, 1fr);
        }
        .adm-user-time {
          grid-column: 1 / -1;
          text-align: left;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 6px;
          border-top: 1px solid var(--line);
        }
      }
    `;
    document.head.appendChild(style);
  }

  function getFilteredUsers() {
    const now = Date.now();
    const dayAgo = now - 24 * 60 * 60 * 1000;
    const q = state.query.trim().toLowerCase();

    return state.users
      .slice()
      .sort((a, b) => {
        const ta = Math.max(toMillis(a.lastSeenAt), toMillis(a.updatedAt));
        const tb = Math.max(toMillis(b.lastSeenAt), toMillis(b.updatedAt));
        return tb - ta;
      })
      .filter(u => {
        const lastMs = Math.max(toMillis(u.lastSeenAt), toMillis(u.updatedAt));
        if (state.filter === 'today' && lastMs < dayAgo) return false;
        if (state.filter === 'group' && !u.myGroup?.groupCode && !u.myGroup?.program) return false;
        if (state.filter === 'identified' && !u.email && !u.displayName) return false;
        if (!q) return true;
        const hay = [
          u.displayName,
          u.email,
          u.myGroup?.groupCode,
          u.myGroup?.program,
          u.grantPrognoz?.code,
          u.lang,
          u.uid
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
  }

  function exportCsv(rows) {
    const header = ['Ism', 'Gmail', 'Guruh', 'Yonalish', 'Kurs', 'Til', 'Oxirgi faollik', 'Royxatdan otgan', 'UID'];
    const escapeCell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const lines = [header.map(escapeCell).join(',')];
    for (const u of rows) {
      const lastMs = Math.max(toMillis(u.lastSeenAt), toMillis(u.updatedAt));
      const createdMs = toMillis(u.createdAt);
      lines.push([
        u.displayName || '',
        u.email || '',
        u.myGroup?.groupCode || u.grantPrognoz?.code || '',
        u.myGroup?.program || '',
        u.myGroup?.course || u.grantPrognoz?.course || '',
        u.lang || '',
        formatExact(lastMs),
        formatExact(createdMs),
        u.uid || u.id || ''
      ].map(escapeCell).join(','));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `talaba-mate-users-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function fetchUsers(force = false) {
    if (state.loading) return;
    if (!force && state.loaded) return;
    const api = window.TSUEAuth;
    if (!api?.isAdmin?.() || typeof api.listUsers !== 'function') return;

    state.loading = true;
    state.error = '';
    render();
    try {
      const list = await api.listUsers(200);
      state.users = Array.isArray(list) ? list : [];
      state.loaded = true;
      state.lastFetchedAt = Date.now();
    } catch (err) {
      state.error = err?.message || 'Foydalanuvchilarni yuklab bo‘lmadi.';
    } finally {
      state.loading = false;
      render();
    }
  }

  function renderUserCard(u) {
    const name = (u.displayName || '').trim() || 'Ism hali sinxronlanmagan';
    const email = (u.email || '').trim() || 'Gmail keyingi tashrifda saqlanadi';
    const avatar = safePhotoUrl(u.photoURL);
    const initial = ((u.displayName || u.email || 'T').trim().charAt(0) || 'T').toUpperCase();
    const lastMs = Math.max(toMillis(u.lastSeenAt), toMillis(u.updatedAt));
    const createdMs = toMillis(u.createdAt);
    const isLive = lastMs > 0 && (Date.now() - lastMs) <= 15 * 60 * 1000;

    const tags = [];
    if (isLive) {
      tags.push('<span class="adm-tag adm-tag-live"><span class="adm-tag-dot"></span>Hozir faol</span>');
    }
    if (u.myGroup?.groupCode) {
      tags.push(`<span class="adm-tag">Guruh: ${esc(u.myGroup.groupCode)}</span>`);
    }
    if (u.myGroup?.course) {
      tags.push(`<span class="adm-tag">${esc(u.myGroup.course)}-kurs</span>`);
    }
    if (u.myGroup?.program) {
      tags.push(`<span class="adm-tag">${esc(u.myGroup.program)}</span>`);
    }
    if (u.lang) {
      const langNames = { uz: 'O‘z', ru: 'Ru', en: 'En', kaa: 'Qq' };
      tags.push(`<span class="adm-tag">Til: ${esc(langNames[u.lang] || u.lang)}</span>`);
    }
    if (Array.isArray(u.paymentTracker?.receipts) && u.paymentTracker.receipts.length > 0) {
      tags.push(`<span class="adm-tag">${u.paymentTracker.receipts.length} chek</span>`);
    }
    if (createdMs) {
      tags.push(`<span class="adm-tag">Qo‘shilgan: ${esc(new Intl.DateTimeFormat('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(createdMs)))}</span>`);
    }

    const avatarHtml = avatar
      ? `<img class="adm-avatar" src="${esc(avatar)}" alt="${esc(name)}" referrerpolicy="no-referrer" loading="lazy">`
      : `<span class="adm-avatar-fallback">${esc(initial)}</span>`;

    return `
      <article class="adm-user-card">
        ${avatarHtml}
        <div class="adm-user-main">
          <div class="adm-name-row">
            <span class="adm-name">${esc(name)}</span>
            <span class="adm-email">${esc(email)}</span>
          </div>
          <div class="adm-meta-tags">${tags.join('')}</div>
        </div>
        <div class="adm-user-time">
          <span class="adm-time-rel">${esc(formatRelative(lastMs))}</span>
          <span class="adm-time-abs">${esc(formatExact(lastMs))}</span>
        </div>
      </article>
    `;
  }

  function render() {
    injectStyles();
    const root = document.getElementById(ROOT_ID);
    if (!root) return;

    const api = window.TSUEAuth;
    const user = api?.getUser?.() || null;
    const isAdmin = Boolean(api?.isAdmin?.());

    if (!user) {
      root.innerHTML = `
        <div class="adm-gate">
          <span class="adm-gate-badge">🔒 Admin</span>
          <h3>Admin paneli</h3>
          <button type="button" class="action" data-adm-signin>Google orqali kirish</button>
        </div>
      `;
      root.querySelector('[data-adm-signin]')?.addEventListener('click', () => api?.signIn?.());
      return;
    }

    if (!isAdmin) {
      root.innerHTML = `
        <div class="adm-gate">
          <span class="adm-gate-badge">⛔ Ruxsat yo‘q</span>
          <h3>Kirish taqiqlangan</h3>
        </div>
      `;
      return;
    }

    const now = Date.now();
    const totalCount = state.users.length;
    const activeToday = state.users.filter(u => Math.max(toMillis(u.lastSeenAt), toMillis(u.updatedAt)) >= now - 24 * 60 * 60 * 1000).length;
    const activeHour = state.users.filter(u => Math.max(toMillis(u.lastSeenAt), toMillis(u.updatedAt)) >= now - 60 * 60 * 1000).length;
    const withGroup = state.users.filter(u => u.myGroup?.groupCode || u.myGroup?.program).length;

    const filtered = getFilteredUsers();
    const filterButtons = [
      { id: 'all', label: 'Barchasi' },
      { id: 'today', label: 'Bugun faol' },
      { id: 'group', label: 'Guruhi bor' },
      { id: 'identified', label: 'Ism / Gmail bor' }
    ];

    root.innerHTML = `
      <div class="adm-shell">
        <div class="adm-top-bar">
          <div class="adm-title-meta">
            <h3>Foydalanuvchilar</h3>
            ${state.lastFetchedAt ? `<p>${esc(formatExact(state.lastFetchedAt))}</p>` : ''}
          </div>
          <div class="adm-actions">
            <button type="button" class="action secondary" data-adm-refresh ${state.loading ? 'disabled' : ''}>${state.loading ? 'Yuklanmoqda…' : '↻ Yangilash'}</button>
            <button type="button" class="action" data-adm-csv ${filtered.length ? '' : 'disabled'}>⬇ CSV yuklab olish</button>
          </div>
        </div>

        <div class="adm-kpis">
          <div class="adm-kpi"><span class="adm-kpi-label">Jami kirganlar</span><span class="adm-kpi-val">${totalCount}</span></div>
          <div class="adm-kpi"><span class="adm-kpi-label">Bugun faol (24s)</span><span class="adm-kpi-val">${activeToday}</span></div>
          <div class="adm-kpi"><span class="adm-kpi-label">Oxirgi 1 soat</span><span class="adm-kpi-val">${activeHour}</span></div>
          <div class="adm-kpi"><span class="adm-kpi-label">Guruh tanlagan</span><span class="adm-kpi-val">${withGroup}</span></div>
        </div>

        <div class="adm-toolbar">
          <input type="search" class="adm-search" data-adm-search value="${esc(state.query)}" placeholder="Ism, Gmail, guruh kodi yoki yo‘nalish bo‘yicha qidirish…" aria-label="Foydalanuvchilarni qidirish">
          <div class="adm-filters" role="group" aria-label="Filtrlar">
            ${filterButtons.map(b => `<button type="button" class="adm-chip-btn" data-adm-filter="${b.id}" aria-pressed="${state.filter === b.id ? 'true' : 'false'}">${b.label}</button>`).join('')}
          </div>
        </div>

        ${state.error ? `<div class="adm-empty">Xatolik: ${esc(state.error)}</div>` : ''}

        <div class="adm-list">
          ${state.loading && !state.loaded
            ? '<div class="adm-empty">Firestore’dan foydalanuvchilar yuklanmoqda…</div>'
            : (filtered.length
              ? filtered.map(renderUserCard).join('')
              : '<div class="adm-empty">Mos foydalanuvchi topilmadi.</div>')}
        </div>
      </div>
    `;

    root.querySelector('[data-adm-refresh]')?.addEventListener('click', () => fetchUsers(true));
    root.querySelector('[data-adm-csv]')?.addEventListener('click', () => exportCsv(filtered));

    const searchInput = root.querySelector('[data-adm-search]');
    searchInput?.addEventListener('input', e => {
      const pos = e.target.selectionStart;
      state.query = e.target.value;
      render();
      const nextInput = document.querySelector(`#${ROOT_ID} [data-adm-search]`);
      if (nextInput) {
        nextInput.focus({ preventScroll: true });
        try { nextInput.setSelectionRange(pos, pos); } catch {}
      }
    });

    root.querySelectorAll('[data-adm-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.admFilter || 'all';
        render();
      });
    });
  }

  function maybeLoadOnVisible() {
    const sec = document.getElementById(SECTION_ID);
    if (!sec || sec.hidden) return;
    if (window.TSUEAuth?.isAdmin?.() && !state.loaded && !state.loading) {
      fetchUsers(false);
    } else {
      render();
    }
  }

  function init() {
    render();
    window.addEventListener('tsue:auth-change', () => {
      if (!window.TSUEAuth?.isAdmin?.()) {
        state.users = [];
        state.loaded = false;
        state.error = '';
      }
      render();
      maybeLoadOnVisible();
    });
    window.addEventListener('hashchange', () => {
      setTimeout(maybeLoadOnVisible, 20);
    });
    const sec = document.getElementById(SECTION_ID);
    if (sec && 'MutationObserver' in window) {
      new MutationObserver(() => {
        if (!sec.hidden) maybeLoadOnVisible();
      }).observe(sec, { attributes: true, attributeFilter: ['hidden'] });
    }
    setTimeout(maybeLoadOnVisible, 50);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
