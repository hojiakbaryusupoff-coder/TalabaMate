(() => {
  'use strict';

  const NOTES_KEY = 'tsue-kabinet-notes-v1';
  const DATA_URL = './grant-bazasi.json';
  const BASE_STIPEND_MONTH = 609584;
  const ALO_STIPEND_MONTH = 731501;

  const SOCIAL_META = [
    { id: 'c1', max: 20, title: '1. Kitobxonlik madaniyati' },
    { id: 'c2', max: 20, title: '2. «5 muhim tashabbus» to‘garaklari' },
    { id: 'c3', max: 10, title: '3. Akademik o‘zlashtirish (GPA)' },
    { id: 'c4', max: 5, title: '4. Ichki tartib va odob-axloq' },
    { id: 'c5', max: 10, title: '5. Olimpiada, tanlov va sport natijalari' },
    { id: 'c6', max: 5, title: '6. Darslarga kechikmasdan kelish' },
    { id: 'c7', max: 10, title: '7. «Ma’rifat darslari» faolligi' },
    { id: 'c8', max: 5, title: '8. Volontyorlik va jamoat ishlari' },
    { id: 'c9', max: 5, title: '9. Teatr, muzey va tarixiy tashriflar' },
    { id: 'c10', max: 5, title: '10. Sport va sog‘lom turmush tarzi' },
    { id: 'c11', max: 5, title: '11. Ma’naviy-ma’rifiy tashabbuslar' }
  ];

  const DEFAULT_NOTES = [
    { id: 'n1', text: 'To‘lov cheklarini 12% soliq qaytarimi uchun saqlab qo‘yish', done: false },
    { id: 'n2', text: 'Navbatdagi kontrakt bosqichini muddatidan oldin tekshirish', done: false }
  ];


  const SK_I18N = {
    uz: {
      gateTitle: 'Shaxsiy kabinet — faqat Google akkaunt orqali',
      gateDesc: 'Shaxsiy moliyaviy pasportingiz, to‘lov cheklari arxivi, ota-onaga 1-klik hisobot va grant natijangizga mos shaxsiy maslahatlarni ko‘rish uchun Google orqali kiring.',
      signInBtn: 'Google orqali kirish',
      signOutBtn: 'Chiqish',
      sec1: '1. Talaba moliyaviy pasporti',
      changeGroup: 'Guruhni o‘zgartirish',
      kContract: 'Yillik kontrakt',
      kPaid: 'To‘langan summa',
      kRemain: 'Qolgan qarz',
      kTax: '12% soliq qaytarimi',
      sec2: '2. Grant natijalari va shaxsiy maslahatlar',
      editGrant: 'Grantni tahrirlash',
      sec3: '3. To‘lov cheklari arxivi',
      addReceipt: 'Chek qo‘shish',
      sec4: '4. Ota-onaga 1-klik hisobot',
      copyBtn: 'Matnni nusxalash',
      copiedBtn: 'Nusxalandi ✓',
      tgShare: 'Telegramda ulashish',
      sec5: '5. Shaxsiy eslatmalar va zaxira',
      notePh: 'Masalan: 1-dekabrgacha 50% to‘lovni yakunlash',
      addNote: 'Qo‘shish'
    },
    ru: {
      gateTitle: 'Личный кабинет — вход только через Google',
      gateDesc: 'Войдите через Google, чтобы открыть финансовый паспорт, архив чеков, отчёт для родителей в 1 клик и персональные советы по гранту.',
      signInBtn: 'Войти через Google',
      signOutBtn: 'Выйти',
      sec1: '1. Финансовый паспорт студента',
      changeGroup: 'Изменить группу',
      kContract: 'Годовой контракт',
      kPaid: 'Оплачено',
      kRemain: 'Остаток долга',
      kTax: 'Налоговый вычет 12%',
      sec2: '2. Результаты гранта и личные советы',
      editGrant: 'Редактировать грант',
      sec3: '3. Архив чеков оплаты',
      addReceipt: 'Добавить чек',
      sec4: '4. Отчёт родителям в 1 клик',
      copyBtn: 'Скопировать текст',
      copiedBtn: 'Скопировано ✓',
      tgShare: 'Поделиться в Telegram',
      sec5: '5. Личные заметки и резервная копия',
      notePh: 'Например: закрыть 50% оплаты до 1 декабря',
      addNote: 'Добавить'
    },
    kaa: {
      gateTitle: 'Jeke kabinet — tek Google akkaunt arqalı',
      gateDesc: 'Jeke finanslıq pasportıńız, tólem chekleri arxivi, ata-anaǵa 1-klik esabat hám grant nátiyjeńizge sáykes másláhátlerdi kóriw ushın Google arqalı kiriń.',
      signInBtn: 'Google arqalı kiriw',
      signOutBtn: 'Shıǵıw',
      sec1: '1. Studenttiń finanslıq pasportı',
      changeGroup: 'Topardı ózgertiw',
      kContract: 'Jıllıq kontrakt',
      kPaid: 'Tólengen summa',
      kRemain: 'Qalǵan qarız',
      kTax: '12% salıq qaytarımı',
      sec2: '2. Grant nátiyjeleri hám jeke másláhátler',
      editGrant: 'Granttı ózgertiw',
      sec3: '3. Tólem chekleri arxivi',
      addReceipt: 'Chek qosıw',
      sec4: '4. Ata-anaǵa 1-klik esabat',
      copyBtn: 'Tekstti kóshiriw',
      copiedBtn: 'Kóshirildi ✓',
      tgShare: 'Telegramda bólisiw',
      sec5: '5. Jeke esletpeler hám rezerv',
      notePh: 'Mısalı: 1-dekabrge shekem 50% tólemdi juwmaqlaw',
      addNote: 'Qosıw'
    },
    en: {
      gateTitle: 'Personal Cabinet — Google Sign-In Only',
      gateDesc: 'Sign in with Google to access your financial passport, receipt archive, 1-click parent report, and personalized grant advice.',
      signInBtn: 'Sign in with Google',
      signOutBtn: 'Sign out',
      sec1: '1. Student Financial Passport',
      changeGroup: 'Change group',
      kContract: 'Annual tuition',
      kPaid: 'Paid so far',
      kRemain: 'Remaining balance',
      kTax: '12% tax refund',
      sec2: '2. Grant Results & Smart Advice',
      editGrant: 'Edit grant',
      sec3: '3. Payment Receipt Archive',
      addReceipt: 'Add receipt',
      sec4: '4. 1-Click Parent Report',
      copyBtn: 'Copy text',
      copiedBtn: 'Copied ✓',
      tgShare: 'Share on Telegram',
      sec5: '5. Personal Notes & Backup',
      notePh: 'e.g., Complete 50% payment before Dec 1',
      addNote: 'Add'
    }
  };
  const skT = () => SK_I18N[document.documentElement.lang || 'uz'] || SK_I18N.uz;

  const uzNum = new Intl.NumberFormat('uz-UZ');
  const fmtMoney = v => uzNum.format(Math.round(Number(v) || 0)) + ' so‘m';

  let grantDbCache = null;
  let grantDbPromise = null;

  function loadGrantDb() {
    if (grantDbCache) return Promise.resolve(grantDbCache);
    if (!grantDbPromise) {
      grantDbPromise = fetch(DATA_URL, { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          grantDbCache = Array.isArray(d?.items) ? d.items : [];
          return grantDbCache;
        })
        .catch(() => []);
    }
    return grantDbPromise;
  }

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

  function injectStyles() {
    if (document.getElementById('shaxsiyKabinetStyles')) return;
    const style = document.createElement('style');
    style.id = 'shaxsiyKabinetStyles';
    style.textContent = `
      .sk-shell { display: grid; gap: 16px; }
      .sk-gate {
        display: grid;
        justify-items: center;
        text-align: center;
        gap: 12px;
        padding: 28px 18px;
        border-radius: 16px;
        border: 1px dashed var(--line);
        background: var(--field, rgba(255,255,255,0.55));
      }
      [data-theme="dark"] .sk-gate { background: rgba(255,255,255,0.03); }
      .sk-gate-icon {
        width: 54px;
        height: 54px;
        border-radius: 16px;
        display: grid;
        place-items: center;
        background: rgba(37, 99, 235, 0.14);
        color: var(--blue-primary, #1D4ED8);
      }
      .sk-gate h3 { margin: 0; font-size: 18px; }
      .sk-gate p { margin: 0; max-width: 520px; color: var(--quiet); font-size: 14px; }
      .sk-gate-list {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        margin: 4px 0;
      }
      .sk-chip {
        font-size: 12px;
        font-weight: 700;
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid var(--line);
        background: var(--glass, rgba(255,255,255,0.72));
      }
      .sk-profile-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 16px;
        border-radius: 14px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.65));
      }
      [data-theme="dark"] .sk-profile-bar { background: rgba(255,255,255,0.04); }
      .sk-user-meta { display: flex; align-items: center; gap: 12px; min-width: 0; }
      .sk-avatar {
        width: 46px;
        height: 46px;
        border-radius: 50%;
        object-fit: cover;
        flex-shrink: 0;
        border: 2px solid rgba(37,99,235,0.28);
      }
      .sk-avatar-fallback {
        width: 46px;
        height: 46px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        font-weight: 800;
        font-size: 18px;
        color: #fff;
        background: linear-gradient(135deg, #1D4ED8, #2563EB);
        flex-shrink: 0;
      }
      .sk-user-text { min-width: 0; }
      .sk-user-text strong { display: block; font-size: 15.5px; }
      .sk-user-text span { display: block; font-size: 12.5px; color: var(--quiet); overflow: hidden; text-overflow: ellipsis; }
      .sk-sync-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(22, 163, 74, 0.14);
        color: #15803D;
      }
      [data-theme="dark"] .sk-sync-pill { background: rgba(34,197,94,0.18); color: #4ADE80; }
      .sk-kpi-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 175px), 1fr));
        gap: 10px;
      }
      .sk-kpi {
        padding: 12px 14px;
        border-radius: 12px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.6));
      }
      [data-theme="dark"] .sk-kpi { background: rgba(255,255,255,0.04); }
      .sk-kpi small { display: block; font-size: 12px; color: var(--quiet); font-weight: 600; }
      .sk-kpi strong { display: block; margin-top: 4px; font-size: 17px; font-weight: 800; font-variant-numeric: tabular-nums; }
      .sk-kpi em { display: block; margin-top: 2px; font-style: normal; font-size: 11.5px; color: var(--muted); }
      .sk-card {
        padding: 14px 16px;
        border-radius: 14px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.6));
        display: grid;
        gap: 10px;
      }
      [data-theme="dark"] .sk-card { background: rgba(255,255,255,0.04); }
      .sk-card-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .sk-card-head h3 { margin: 0; font-size: 15.5px; }
      .sk-advice-list { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
      .sk-advice-item {
        padding: 10px 12px;
        border-radius: 10px;
        border-left: 3px solid var(--blue-primary, #1D4ED8);
        background: var(--glass, rgba(255,255,255,0.72));
        font-size: 13.5px;
        line-height: 1.48;
      }
      .sk-advice-item.warn { border-left-color: #D97706; }
      .sk-advice-item.ok { border-left-color: #16A34A; }
      [data-theme="dark"] .sk-advice-item { background: rgba(15,23,42,0.55); }
      .sk-receipts-list { display: grid; gap: 8px; }
      .sk-receipt-row {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        padding: 9px 11px;
        border-radius: 10px;
        border: 1px solid var(--line);
        font-size: 13px;
      }
      .sk-btn-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .sk-notes-form { display: flex; gap: 8px; flex-wrap: wrap; }
      .sk-notes-form input {
        flex: 1 1 220px;
        min-height: 38px;
        padding: 7px 11px;
        border-radius: 10px;
        border: 1px solid var(--line);
        background: var(--glass-strong, #fff);
        color: var(--ink);
        font: inherit;
        font-size: 13.5px;
      }
      .sk-note-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid var(--line);
        font-size: 13.5px;
      }
      .sk-note-item label { display: flex; align-items: center; gap: 8px; cursor: pointer; flex: 1; }
      .sk-note-item.done span { text-decoration: line-through; opacity: 0.6; }
      .sk-report-pre {
        margin: 0;
        padding: 11px 12px;
        border-radius: 10px;
        border: 1px solid var(--line);
        background: var(--glass, rgba(255,255,255,0.72));
        font: 12.5px/1.5 "Plus Jakarta Sans", system-ui, sans-serif;
        white-space: pre-wrap;
        color: var(--ink);
      }
      [data-theme="dark"] .sk-report-pre { background: rgba(15,23,42,0.55); }
    `;
    document.head.appendChild(style);
  }

  function readNotes() {
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      if (!raw) return DEFAULT_NOTES.map(n => ({ ...n }));
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : DEFAULT_NOTES.map(n => ({ ...n }));
    } catch {
      return DEFAULT_NOTES.map(n => ({ ...n }));
    }
  }

  function saveNotes(notes) {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {}
  }

  function computeGrantSummary(gpState, dbItems, contractFee) {
    if (!gpState) return null;
    const subjects = Array.isArray(gpState.subjects) ? gpState.subjects : [];
    let totalCred = 0;
    let totalWeighted = 0;
    let failedCount = 0;
    let failedCred = 0;

    for (const s of subjects) {
      const cred = Number(s.credits) || 0;
      const score = Number(s.score) || 0;
      if (cred <= 0) continue;
      let grade = 2;
      if (score >= 90) grade = 5;
      else if (score >= 71) grade = 4;
      else if (score >= 60) grade = 3;
      totalCred += cred;
      totalWeighted += cred * grade;
      if (grade === 2) {
        failedCount += 1;
        failedCred += cred;
      }
    }

    const gpa = totalCred > 0 ? totalWeighted / totalCred : 0;
    const academic80 = Number((gpa * 16).toFixed(2));
    const social20 = Math.min(20, Math.max(0, Number(gpState.socialScore) || 0));
    const total100 = Number((academic80 + social20).toFixed(2));

    const entry = (dbItems || []).find(
      it => Number(it.course) === Number(gpState.course)
        && String(it.faculty || 'Asosiy') === String(gpState.faculty || 'Asosiy')
        && String(it.code) === String(gpState.code)
        && String(it.lang) === String(gpState.lang)
    ) || (dbItems || []).find(
      it => Number(it.course) === Number(gpState.course) && String(it.code) === String(gpState.code) && String(it.lang) === String(gpState.lang)
    ) || (dbItems || []).find(
      it => Number(it.course) === Number(gpState.course) && String(it.code) === String(gpState.code)
    ) || null;

    const fullCutoff = entry?.grant100?.minBall ?? entry?.fullCutoff ?? null;
    const halfCutoff = (entry?.grant50?.quota > 0 ? entry?.grant50?.minBall : null) ?? entry?.halfCutoff ?? null;

    const gapFull = fullCutoff !== null ? Number((fullCutoff - total100).toFixed(2)) : null;
    const gapHalf = halfCutoff !== null ? Number((halfCutoff - total100).toFixed(2)) : null;

    const annualCredits = Number(gpState.annualCredits) || 60;
    const effectiveFee = Number(gpState.contractOverride) > 0
      ? Number(gpState.contractOverride)
      : (Number(contractFee) || Number(entry?.contractFee) || 0);
    const retakeCost = failedCred > 0 && effectiveFee > 0 ? Math.round((effectiveFee / annualCredits) * failedCred) : 0;

    return {
      gpa: Number(gpa.toFixed(2)),
      academic80,
      social20,
      total100,
      failedCount,
      failedCred,
      retakeCost,
      entry,
      fullCutoff,
      halfCutoff,
      gapFull,
      gapHalf,
      effectiveFee
    };
  }

  function buildSmartAdvice(gpState, summary, paidAmount, contractFee) {
    const items = [];
    if (!gpState || !summary) {
      items.push({
        tone: '',
        html: 'Grant prognozi bo‘limiga kirib yo‘nalishingiz va fan baholaringizni kiritsangiz, bu yerda shaxsiy tavsiyalar avtomatik chiqadi.'
      });
      return items;
    }

    if (gpState.socialPenalty) {
      items.push({
        tone: 'warn',
        html: '<strong>Intizomiy jazo (−15 ball) belgilangan:</strong> Ijtimoiy faollik indeksidan 15 ball ayiriladi (grant balida −3 ball). Dekanat/tyutor orqali intizomiy holatni yumshatish imkonini tekshiring.'
      });
    }

    if (summary.failedCount > 0) {
      items.push({
        tone: 'warn',
        html: `<strong>Akademik qarzdorlik (${summary.failedCount} ta fan, ${summary.failedCred} kredit):</strong> 60 balldan past fanlar qayta o‘qish (Retake) talab qiladi${summary.retakeCost > 0 ? ` — taxminiy xarajat <b>${fmtMoney(summary.retakeCost)}</b>` : ''}. Grant tanlovida qatnashish uchun avval qarzdorlikni yoping.`
      });
    }

    if (summary.fullCutoff !== null) {
      if (summary.total100 >= summary.fullCutoff) {
        const saved = summary.effectiveFee > 0 ? `${fmtMoney(summary.effectiveFee)} kontrakt tejaladi va ` : '';
        items.push({
          tone: 'ok',
          html: `<strong>100% grant zonasidasiz (+${(summary.total100 - summary.fullCutoff).toFixed(2)} ball zaxira):</strong> Shu natija saqlansa, ${saved}oyiga <b>${fmtMoney(BASE_STIPEND_MONTH)}</b> – <b>${fmtMoney(ALO_STIPEND_MONTH)}</b> stipendiya olish imkoniyati bor.`
        });
      } else if (summary.halfCutoff !== null && summary.total100 >= summary.halfCutoff) {
        items.push({
          tone: 'ok',
          html: `<strong>50% grant zonasidasiz:</strong> 100% to‘liq grantga yetish uchun yana <b>${summary.gapFull} ball</b> kerak. Quyidagi ijtimoiy faollik zaxiralari yordam berishi mumkin.`
        });
      } else {
        const target = summary.halfCutoff !== null ? `50% grantga <b>${summary.gapHalf} ball</b>` : `100% grantga <b>${summary.gapFull} ball</b>`;
        items.push({
          tone: 'warn',
          html: `<strong>Grant chegarasidan pastroqda:</strong> Hozirgi ball (${summary.total100}) bilan ${target} yetmayapti. GPA va ijtimoiy faollikni oshirish ustida ishlash tavsiya etiladi.`
        });
      }
    }

    const breakdown = gpState.socialBreakdown || {};
    const topOpportunities = SOCIAL_META
      .map(m => ({ ...m, cur: Number(breakdown[m.id] ?? 0), room: Math.max(0, m.max - Number(breakdown[m.id] ?? 0)) }))
      .filter(m => m.room >= 1)
      .sort((a, b) => b.room - a.room)
      .slice(0, 3);

    if (topOpportunities.length) {
      const totalRoom100 = topOpportunities.reduce((s, x) => s + x.room, 0);
      const gain20 = Number((totalRoom100 / 5).toFixed(2));
      const names = topOpportunities.map(x => `${x.title.replace(/^\d+\.\s*/, '')} (+${x.room})`).join(', ');
      items.push({
        tone: '',
        html: `<strong>Ijtimoiy faollikda eng katta zaxira (+${gain20} grant bali):</strong> ${names} mezonlarini to‘ldirsangiz, umumiy grant balingiz <b>+${gain20}</b> ga ko‘tariladi.`
      });
    }

    if (contractFee > 0 && paidAmount > 0) {
      const taxBack = Math.round(paidAmount * 0.12);
      items.push({
        tone: 'ok',
        html: `<strong>12% soliq qaytarimi imkoniyati:</strong> Hozirgacha to‘langan ${fmtMoney(paidAmount)} summadan soliq deklaratsiyasi orqali <b>${fmtMoney(taxBack)}</b> gacha qaytarib olishingiz mumkin.`
      });
    }

    return items;
  }

  function resolveGroupInfo(sel, tracker) {
    const mg = tracker?.myGroup || {};
    const groupCode = (typeof sel?.group === 'string' ? sel.group : sel?.group?.groupCode) || mg.groupCode || '';
    const program = sel?.row?.name || sel?.row?.program || mg.program || '';
    const course = sel?.row?.course || mg.course || '';
    const degree = sel?.row?.degree || mg.degree || '';
    const form = sel?.row?.form || mg.form || '';
    const fee = Number(sel?.total || sel?.row?.fee || mg.fee || 0);
    return { groupCode, program, course, degree, form, fee };
  }

  function buildParentReport(user, info, paidAmount, remaining, taxRefund, gpSummary) {
    const lines = [
      'TDIU (Student Accountant) — Talaba moliyaviy hisoboti',
      `Talaba: ${user?.displayName || user?.email || 'Talaba'}`,
      info.groupCode
        ? `Guruh: ${info.groupCode}${info.program || info.course ? ` (${[info.program, info.course ? `${info.course}-kurs` : ''].filter(Boolean).join(', ')})` : ''}`
        : 'Guruh: tanlanmagan',
      `Yillik kontrakt: ${info.fee > 0 ? fmtMoney(info.fee) : 'belgilanmagan'}`,
      `To‘langan summa: ${fmtMoney(paidAmount)}`,
      `Qolgan qarz: ${fmtMoney(remaining)}`,
      `12% soliq qaytarimi (taxminiy): ${fmtMoney(taxRefund)}`
    ];
    if (gpSummary) {
      lines.push(`Joriy GPA: ${gpSummary.gpa.toFixed(2)} (${gpSummary.academic80} / 80 ball)`);
      lines.push(`Ijtimoiy faollik: ${gpSummary.social20} / 20 ball`);
      lines.push(`Umumiy grant bali: ${gpSummary.total100} / 100`);
      if (gpSummary.fullCutoff !== null) {
        lines.push(`100% grant chegarasi: ${gpSummary.fullCutoff} | 50% grant: ${gpSummary.halfCutoff ?? '—'}`);
      }
    }
    return lines.join('\n');
  }

  async function renderCabinet() {
    const root = document.getElementById('shaxsiyKabinetRoot');
    if (!root) return;
    injectStyles();

    function resolveUserFallback() {
      const u = window.TSUEAuth?.getUser?.();
      if (u) return u;
      const pill = document.getElementById('authUserPill');
      if (pill && !pill.hidden) {
        const name = document.getElementById('authDropdownName')?.textContent?.trim()
          || document.getElementById('authPillName')?.textContent?.trim()
          || 'Talaba';
        const email = document.getElementById('authDropdownEmail')?.textContent?.trim() || '';
        const avatarEl = document.getElementById('authPillAvatar');
        const photoURL = (avatarEl && !avatarEl.hidden && avatarEl.getAttribute('src')) ? avatarEl.getAttribute('src') : '';
        return { displayName: name, email, photoURL };
      }
      return null;
    }

    const user = resolveUserFallback();

    if (!user) {
      root.innerHTML = `
        <div class="sk-shell">
          <div class="sk-gate">
            <div class="sk-gate-icon" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <h3>${skT().gateTitle}</h3>
            <p>${skT().gateDesc}</p>
            <div class="sk-gate-list">
              <span class="sk-chip">Moliyaviy pasport</span>
              <span class="sk-chip">Cheklar arxivi</span>
              <span class="sk-chip">Ota-onaga hisobot</span>
              <span class="sk-chip">Grant maslahatlari</span>
              <span class="sk-chip">Bulutli sinxronizatsiya</span>
            </div>
            <button type="button" class="action" id="skSignInBtn">${skT().signInBtn}</button>
          </div>
        </div>
      `;
      root.querySelector('#skSignInBtn')?.addEventListener('click', () => {
        if (window.TSUEAuth?.signIn) {
          window.TSUEAuth.signIn();
        } else {
          document.getElementById('authSignInBtn')?.click();
        }
      });
      return;
    }

    const dbItems = await loadGrantDb();
    const sel = window.TSUEApp?.getSelected?.() || null;
    const tracker = window.TSUETracker?.getSyncPayload?.() || {};
    const gpState = window.TSUEGrantPrognoz?.getState?.() || null;

    const groupInfo = resolveGroupInfo(sel, tracker);
    const fee = groupInfo.fee;
    const paidAmount = Number(tracker?.paymentTracker?.paidAmount || 0);
    const remaining = Math.max(0, fee - paidAmount);
    const paidPct = fee > 0 ? Math.min(100, Math.round((paidAmount / fee) * 100)) : 0;
    const taxRefund = Math.round(paidAmount * 0.12);
    const receipts = Array.isArray(tracker?.paymentTracker?.receipts) ? tracker.paymentTracker.receipts : [];

    const gpSummary = computeGrantSummary(gpState, dbItems, fee);
    const adviceList = buildSmartAdvice(gpState, gpSummary, paidAmount, fee);
    const reportText = buildParentReport(user, groupInfo, paidAmount, remaining, taxRefund, gpSummary);
    const notes = readNotes();
    const syncText = window.TSUEAuth?.getSyncStatus?.() || 'Ma’lumotlar sinxronlangan ✓';
    const safeAvatar = safePhotoUrl(user.photoURL);

    const avatarHtml = safeAvatar
      ? `<img class="sk-avatar" src="${esc(safeAvatar)}" alt="">`
      : `<div class="sk-avatar-fallback">${esc((user.displayName || user.email || 'T').charAt(0).toUpperCase())}</div>`;

    const groupTitle = groupInfo.groupCode
      ? `${groupInfo.groupCode}${groupInfo.program ? ' · ' + groupInfo.program : ''}`
      : 'Guruh tanlanmagan';

    const groupSub = (groupInfo.course || groupInfo.degree || groupInfo.form)
      ? [groupInfo.course ? `${groupInfo.course}-kurs` : '', groupInfo.degree, groupInfo.form].filter(Boolean).join(' · ')
      : 'To‘lov-kontrakt bo‘limidan guruhingizni tanlang';

    const receiptsHtml = receipts.length
      ? receipts.slice().reverse().map(r => `
          <div class="sk-receipt-row">
            <div>
              <strong>${esc(fmtMoney(r.amount))}</strong>
              <span style="color:var(--quiet);margin-left:8px">${esc(r.system || 'To‘lov')} · ${esc(r.date || '')}</span>
              ${r.note ? `<div style="font-size:12px;color:var(--muted)">${esc(r.note)}</div>` : ''}
            </div>
          </div>
        `).join('')
      : `<p style="margin:0;color:var(--quiet);font-size:13.5px">Hali to‘lov cheklari kiritilmagan. <b>To‘lov-kontrakt</b> bo‘limidan cheklaringizni qo‘shishingiz mumkin.</p>`;

    const grantBlockHtml = gpSummary
      ? `
        <div class="sk-kpi-grid">
          <div class="sk-kpi">
            <small>Joriy GPA (80 ball)</small>
            <strong>${gpSummary.gpa.toFixed(2)} GPA</strong>
            <em>${gpSummary.academic80} / 80 ball</em>
          </div>
          <div class="sk-kpi">
            <small>Ijtimoiy faollik</small>
            <strong>${gpSummary.social20} / 20</strong>
            <em>11 ta mezon ÷ 5</em>
          </div>
          <div class="sk-kpi">
            <small>Umumiy grant bali</small>
            <strong>${gpSummary.total100} / 100</strong>
            <em>${gpSummary.entry ? `${esc(gpSummary.entry.course)}-kurs · ${esc(gpSummary.entry.name || gpSummary.entry.program || '')}` : 'Yo‘nalish bo‘yicha'}</em>
          </div>
          <div class="sk-kpi">
            <small>Grant chegarasi</small>
            <strong>${gpSummary.fullCutoff !== null ? gpSummary.fullCutoff : '—'} / ${gpSummary.halfCutoff !== null ? gpSummary.halfCutoff : '—'}</strong>
            <em>100% / 50% o‘tish bali</em>
          </div>
        </div>
      `
      : `<p style="margin:0;color:var(--quiet);font-size:13.5px">Grant prognozi hali hisoblanmagan. <a href="#grant-prognozi">Grant prognozi</a> bo‘limiga o‘ting.</p>`;

    root.innerHTML = `
      <div class="sk-shell">
        <div class="sk-profile-bar">
          <div class="sk-user-meta">
            ${avatarHtml}
            <div class="sk-user-text">
              <strong>${esc(user.displayName || 'Talaba')}</strong>
              <span>${esc(user.email || '')}</span>
            </div>
          </div>
          <div class="sk-btn-row">
            <span class="sk-sync-pill">${esc(syncText)}</span>
            <button type="button" class="action secondary" id="skSignOutBtn" style="min-height:34px;padding:5px 12px;font-size:12.5px">${skT().signOutBtn}</button>
          </div>
        </div>

        <div class="sk-card">
          <div class="sk-card-head">
            <div>
              <h3>${skT().sec1}</h3>
              <span style="font-size:13px;color:var(--quiet)">${esc(groupTitle)} — ${esc(groupSub)}</span>
            </div>
            <a class="action secondary" href="#kalkulyator" style="min-height:34px;padding:5px 12px;font-size:12.5px">${skT().changeGroup}</a>
          </div>
          <div class="sk-kpi-grid">
            <div class="sk-kpi">
              <small>${skT().kContract}</small>
              <strong>${fee > 0 ? esc(fmtMoney(fee)) : 'Tanlanmagan'}</strong>
              <em>2026/2027 o‘quv yili</em>
            </div>
            <div class="sk-kpi">
              <small>${skT().kPaid}</small>
              <strong>${esc(fmtMoney(paidAmount))}</strong>
              <em>${paidPct}% bajarildi</em>
            </div>
            <div class="sk-kpi">
              <small>${skT().kRemain}</small>
              <strong>${esc(fmtMoney(remaining))}</strong>
              <em>${remaining === 0 && fee > 0 ? 'To‘liq yopilgan ✓' : 'To‘lov rejasi bo‘yicha'}</em>
            </div>
            <div class="sk-kpi">
              <small>${skT().kTax}</small>
              <strong>${esc(fmtMoney(taxRefund))}</strong>
              <em>To‘langan summadan</em>
            </div>
          </div>
        </div>

        <div class="sk-card">
          <div class="sk-card-head">
            <h3>${skT().sec2}</h3>
            <a class="action secondary" href="#grant-prognozi" style="min-height:34px;padding:5px 12px;font-size:12.5px">${skT().editGrant}</a>
          </div>
          ${grantBlockHtml}
          <ul class="sk-advice-list">
            ${adviceList.map(a => `<li class="sk-advice-item ${esc(a.tone)}">${a.html}</li>`).join('')}
          </ul>
        </div>

        <div class="sk-card">
          <div class="sk-card-head">
            <h3>${skT().sec3} (${receipts.length})</h3>
            <a class="action secondary" href="#tolov-kuzatuvchisi" style="min-height:34px;padding:5px 12px;font-size:12.5px">${skT().addReceipt}</a>
          </div>
          <div class="sk-receipts-list">${receiptsHtml}</div>
        </div>

        <div class="sk-card">
          <div class="sk-card-head">
            <h3>${skT().sec4}</h3>
            <div class="sk-btn-row">
              <button type="button" class="action" id="skCopyReportBtn" style="min-height:34px;padding:5px 12px;font-size:12.5px">${skT().copyBtn}</button>
              <a class="action secondary" id="skShareTgBtn" target="_blank" rel="noopener noreferrer" href="https://t.me/share/url?url=${encodeURIComponent(location.origin + location.pathname)}&text=${encodeURIComponent(reportText)}" style="min-height:34px;padding:5px 12px;font-size:12.5px">${skT().tgShare}</a>
            </div>
          </div>
          <pre class="sk-report-pre" id="skReportText">${esc(reportText)}</pre>
        </div>

        <div class="sk-card">
          <div class="sk-card-head">
            <h3>${skT().sec5}</h3>
            <div class="sk-btn-row">
              <button type="button" class="action secondary" id="skExportTxtBtn" style="min-height:34px;padding:5px 12px;font-size:12.5px">Hisobot (.txt)</button>
              <button type="button" class="action secondary" id="skExportJsonBtn" style="min-height:34px;padding:5px 12px;font-size:12.5px">Zaxira (.json)</button>
            </div>
          </div>
          <form class="sk-notes-form" id="skNotesForm">
            <input id="skNoteInput" type="text" maxlength="140" placeholder="${skT().notePh}">
            <button type="submit" class="action" style="min-height:38px;padding:6px 14px;font-size:13px">${skT().addNote}</button>
          </form>
          <div id="skNotesList" style="display:grid;gap:6px">
            ${notes.map(n => `
              <div class="sk-note-item ${n.done ? 'done' : ''}" data-note-id="${esc(n.id)}">
                <label>
                  <input type="checkbox" ${n.done ? 'checked' : ''}>
                  <span>${esc(n.text)}</span>
                </label>
                <button type="button" class="action secondary" data-del-note="${esc(n.id)}" style="min-height:28px;padding:2px 8px;font-size:12px">×</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    root.querySelector('#skSignOutBtn')?.addEventListener('click', () => {
      if (window.TSUEAuth?.signOut) {
        window.TSUEAuth.signOut();
      } else {
        document.getElementById('authSignOutBtn')?.click();
      }
    });

    root.querySelector('#skCopyReportBtn')?.addEventListener('click', async btnEv => {
      const btn = btnEv.currentTarget;
      try {
        await navigator.clipboard.writeText(reportText);
        const orig = btn.textContent;
        btn.textContent = skT().copiedBtn;
        setTimeout(() => { btn.textContent = orig; }, 2000);
      } catch {}
    });

    root.querySelector('#skExportTxtBtn')?.addEventListener('click', () => {
      const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'student-accountant-hisobot.txt';
      a.click();
      URL.revokeObjectURL(a.href);
    });

    root.querySelector('#skExportJsonBtn')?.addEventListener('click', () => {
      const dump = {
        exportedAt: new Date().toISOString(),
        myGroup: tracker?.myGroup || null,
        paymentTracker: tracker?.paymentTracker || null,
        gpaRetake: window.TSUEGpaRetake?.getState?.() || null,
        grantPrognoz: gpState || null,
        notes: readNotes()
      };
      const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'student-accountant-zaxira.json';
      a.click();
      URL.revokeObjectURL(a.href);
    });

    root.querySelector('#skNotesForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const inp = root.querySelector('#skNoteInput');
      const val = inp?.value.trim();
      if (!val) return;
      const list = readNotes();
      list.unshift({ id: 'n-' + Date.now().toString(36), text: val, done: false });
      saveNotes(list);
      renderCabinet();
    });

    root.querySelectorAll('#skNotesList .sk-note-item').forEach(row => {
      const id = row.dataset.noteId;
      row.querySelector('input[type="checkbox"]')?.addEventListener('change', e => {
        const list = readNotes().map(n => (n.id === id ? { ...n, done: e.target.checked } : n));
        saveNotes(list);
        renderCabinet();
      });
      row.querySelector('[data-del-note]')?.addEventListener('click', () => {
        const list = readNotes().filter(n => n.id !== id);
        saveNotes(list);
        renderCabinet();
      });
    });
  }

  for (const ev of ['tsue:auth-change', 'tsue:ready', 'tsue:selection', 'tsue:paid-change', 'tsue:tracker-change', 'tsue:gpa-change', 'tsue:grant-change', 'hashchange']) {
    window.addEventListener(ev, () => renderCabinet());
  }

  new MutationObserver(() => renderCabinet()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function watchAuthPill() {
    const pill = document.getElementById('authUserPill');
    if (!pill || typeof MutationObserver === 'undefined') return;
    const obs = new MutationObserver(() => renderCabinet());
    obs.observe(pill, { attributes: true, attributeFilter: ['hidden'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { watchAuthPill(); renderCabinet(); });
  } else {
    watchAuthPill();
    renderCabinet();
  }
})();
