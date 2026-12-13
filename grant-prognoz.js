(() => {
  'use strict';

  const STORAGE_KEY = 'tsue-grant-prognoz-v2';
  const DATA_URL = './grant-bazasi.json';
  const BASE_SCHOLARSHIP_MONTH = 609584;
  const ALO_SCHOLARSHIP_MONTH = 731501;
  const SAFE_MARGIN = 2;

  const SOCIAL_CRITERIA = [
    { id: 'c1', max: 20, def: 14, title: '1. Kitobxonlik madaniyati', desc: 'Talabalarning o‘quv yili davomida o‘qigan (tavsiya etilgan) badiiy adabiyotlar bo‘yicha test savollariga javoblari asosida.' },
    { id: 'c2', max: 20, def: 14, title: '2. «5 muhim tashabbus» doirasidagi to‘garaklarda faol ishtiroki', desc: 'Talabalarning universitetda tashkil etilgan har bir to‘garakdagi faol ishtiroki va talaba tomonidan to‘garak tashkil etganligi asosida.' },
    { id: 'c3', max: 10, def: 8, title: '3. Talabaning akademik o‘zlashtirishi', desc: 'Talabaning GPA ko‘rsatkichi asosida.' },
    { id: 'c4', max: 5, def: 5, title: '4. Universitet ichki tartib qoidalari va Odob-axloq kodeksiga rioya etishi', desc: 'Talabalarning universitetning ichki tartib qoidalari va Odob-axloq kodeksida belgilangan talablarga rioya etishi bo‘yicha guruh tyutori va boshqa mas’ullar xulosasi asosida.' },
    { id: 'c5', max: 10, def: 4, title: '5. Ko‘rik-tanlov, fan olimpiadalari va sport musobaqalarida erishgan natijalari', desc: 'Talabalarning xalqaro, respublika, viloyat miqyosidagi ko‘rik-tanlov, fan olimpiadalari va sport musobaqalarida erishgan natijalari bo‘yicha asoslovchi hujjat (diplom, sertifikat) asosida.' },
    { id: 'c6', max: 5, def: 5, title: '6. Talabaning darslarga to‘liq va kechikmasdan kelishi', desc: 'Talabalarning darslarga o‘z vaqtida kelishi hamda dars jadvaliga muvofiq tegishli auditoriyalarda darslarga to‘liq ishtirok etishi bo‘yicha davomat natijalari asosida.' },
    { id: 'c7', max: 10, def: 8, title: '7. Talabalarning «Ma’rifat darslari»dagi faol ishtiroki', desc: 'Talabalarning «Ma’rifat darslari»dagi davomat natijalari va «Ma’rifat darslari»dagi faolligi asosida.' },
    { id: 'c8', max: 5, def: 4, title: '8. Volontyorlik va jamoat ishlaridagi faolligi', desc: 'Talabalarning volontyorlik va jamoat ishlaridagi faolligini tasdiqlovchi hujjat va guruh tyutori, fakultet dekan o‘rinbosarining xulosasi asosida.' },
    { id: 'c9', max: 5, def: 3, title: '9. Teatr va muzey, xiyobon, kino, tarixiy qadamjolarga tashriflar', desc: 'Talabalarning teatr va muzey, xiyobon, kino, tarixiy qadamjolarga tashriflarini tasdiqlovchi hujjat va guruh tyutori, fakultet dekan o‘rinbosarining xulosasi asosida.' },
    { id: 'c10', max: 5, def: 3, title: '10. Sport bilan shug‘ullanishi va sog‘lom turmush tarziga amal qilishi', desc: 'Talabaning sport klubiga a’zoligi, ma’lum sport turi bo‘yicha universitet terma jamoasi a’zoligi, sport seksiya yoki to‘garaklaridan birida faol shug‘ullanishi bo‘yicha tasdiqlovchi hujjat va guruh tyutori, fakultet dekan o‘rinbosarining xulosasi asosida.' },
    { id: 'c11', max: 5, def: 2, title: '11. Ma’naviy-ma’rifiy sohaga oid boshqa yo‘nalishlardagi faolligi', desc: 'Talabaning tengdoshlari o‘rtasida hamda ijtimoiy tarmoqlarda ijobiy faolligi, vatanparvarlik, taraqqiyparvarlik, ilm-ma’rifat, tarbiya yo‘nalishlaridagi targ‘ibot ishlarida ishtirok etishi va boshqa tashabbuskorligi asosida.' }
  ];

  const DEFAULT_SUBJECTS = [
    { id: 'gp1', name: 'Makroiqtisodiyot', credits: 6, score: 88 },
    { id: 'gp2', name: 'Statistika', credits: 6, score: 82 },
    { id: 'gp3', name: 'Moliya', credits: 4, score: 91 },
    { id: 'gp4', name: 'Xorijiy til', credits: 4, score: 76 }
  ];

  const uzNumber = new Intl.NumberFormat('uz-UZ');
  const formatMoney = value => uzNumber.format(Math.round(Number(value) || 0)) + ' so‘m';
  const formatCredits = value => {
    const n = Number(value) || 0;
    return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '');
  };

  function makeId() {
    return 'gp-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function clamp(val, min, max) {
    const n = Number(val);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function getGradePoint(score) {
    const s = clamp(score, 0, 100);
    if (s >= 90) return 5;
    if (s >= 71) return 4;
    if (s >= 60) return 3;
    return 2;
  }

  function injectStyles() {
    if (document.getElementById('grantPrognozStyles')) return;
    const style = document.createElement('style');
    style.id = 'grantPrognozStyles';
    style.textContent = `
      .gp-shell { display: grid; gap: 16px; }
      .gp-filter-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr));
        gap: 12px;
      }
      .gp-locked-field {
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.55));
        font-size: 13.5px;
        font-weight: 700;
        color: var(--ink);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      [data-theme="dark"] .gp-locked-field {
        background: rgba(255,255,255,0.05);
      }
      .gp-auto-badge {
        font-size: 11px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(37, 99, 235, 0.14);
        color: #1d4ed8;
      }
      [data-theme="dark"] .gp-auto-badge {
        background: rgba(96, 165, 250, 0.18);
        color: #93c5fd;
      }
      .gp-cutoff-strip {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
        gap: 12px;
        margin-top: 12px;
      }
      .gp-cutoff-box {
        padding: 13px 15px;
        border-radius: 13px;
        border: 1px solid rgba(37, 99, 235, 0.28);
        border-left: 4px solid #2563EB;
        background: linear-gradient(135deg, rgba(219, 234, 254, 0.55), rgba(239, 246, 255, 0.72));
        display: grid;
        gap: 5px;
      }
      .gp-cutoff-box.is-half {
        border-color: rgba(13, 148, 136, 0.28);
        border-left-color: #0D9488;
        background: linear-gradient(135deg, rgba(204, 251, 241, 0.5), rgba(240, 253, 250, 0.72));
      }
      [data-theme="dark"] .gp-cutoff-box {
        border-color: rgba(96, 165, 250, 0.3);
        border-left-color: #60A5FA;
        background: rgba(30, 58, 138, 0.22);
      }
      [data-theme="dark"] .gp-cutoff-box.is-half {
        border-color: rgba(45, 212, 191, 0.3);
        border-left-color: #2DD4BF;
        background: rgba(17, 94, 89, 0.22);
      }
      .gp-info-tag {
        display: inline-block;
        width: fit-content;
        font-size: 11px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(37, 99, 235, 0.14);
        color: #1D4ED8;
      }
      .gp-cutoff-box.is-half .gp-info-tag {
        background: rgba(13, 148, 136, 0.14);
        color: #0F766E;
      }
      [data-theme="dark"] .gp-info-tag {
        background: rgba(96, 165, 250, 0.2);
        color: #93C5FD;
      }
      [data-theme="dark"] .gp-cutoff-box.is-half .gp-info-tag {
        background: rgba(45, 212, 191, 0.2);
        color: #5EEAD4;
      }
      .gp-cutoff-title {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--quiet);
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }
      .gp-cutoff-score {
        font-size: 20px;
        font-weight: 800;
        color: var(--ink);
        font-variant-numeric: tabular-nums;
      }
      .gp-cutoff-meta {
        font-size: 12.5px;
        color: var(--quiet);
      }
      .gp-zone-card.is-safe-100 { border-color: rgba(16, 185, 129, 0.55); background: rgba(16, 185, 129, 0.10); }
      .gp-zone-card.is-edge { border-color: rgba(245, 158, 11, 0.55); background: rgba(245, 158, 11, 0.10); }
      .gp-zone-card.is-50 { border-color: rgba(37, 99, 235, 0.45); background: rgba(37, 99, 235, 0.08); }
      .gp-zone-card.is-contract { border-color: rgba(239, 68, 68, 0.40); background: rgba(239, 68, 68, 0.07); }
      .gp-slider-row {
        display: grid;
        grid-template-columns: 1fr 84px;
        gap: 10px;
        align-items: center;
      }
      .gp-advice-list {
        display: grid;
        gap: 10px;
      }
      .gp-advice-item {
        padding: 12px 14px;
        border-radius: 12px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.5));
        font-size: 13.5px;
        line-height: 1.5;
      }
      [data-theme="dark"] .gp-advice-item {
        background: rgba(255,255,255,0.04);
      }
      .gp-advice-item.is-warn {
        border-color: rgba(245, 158, 11, 0.55);
        background: rgba(245, 158, 11, 0.10);
      }
      .gp-advice-item.is-danger {
        border-color: rgba(239, 68, 68, 0.50);
        background: rgba(239, 68, 68, 0.09);
      }
      .gp-advice-item.is-good {
        border-color: rgba(16, 185, 129, 0.50);
        background: rgba(16, 185, 129, 0.09);
      }
      .gp-estimate-banner {
        margin: 0;
        padding: 10px 13px;
        border-radius: 11px;
        font-size: 13px;
        line-height: 1.45;
        background: rgba(37, 99, 235, 0.08);
        border: 1px solid rgba(37, 99, 235, 0.25);
        color: var(--ink);
      }
      [data-theme="dark"] .gp-estimate-banner {
        background: rgba(96, 165, 250, 0.10);
        border-color: rgba(96, 165, 250, 0.28);
      }
      .gp-soft-warn {
        margin: 10px 0 0;
        padding: 9px 12px;
        border-radius: 10px;
        font-size: 13px;
        background: rgba(245, 158, 11, 0.12);
        border: 1px solid rgba(245, 158, 11, 0.40);
        color: var(--ink);
      }
      .gp-quota-pill {
        font-size: 11.5px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        border: 1px solid var(--line);
        color: var(--ink);
      }
      .gp-social-details {
        padding: 14px 16px;
      }
      .gp-social-summary {
        cursor: pointer;
        font-size: 14px;
        font-weight: 700;
        color: var(--blue-primary, #1D4ED8);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        list-style: none;
      }
      .gp-social-summary::-webkit-details-marker { display: none; }
      .gp-social-list {
        display: grid;
        gap: 10px;
        margin-top: 14px;
        padding-top: 12px;
        border-top: 1px solid var(--line);
      }
      .gp-social-row {
        display: grid;
        gap: 6px;
        padding: 10px 12px;
        border-radius: 11px;
        border: 1px solid var(--line);
        background: var(--field, rgba(255,255,255,0.55));
      }
      [data-theme="dark"] .gp-social-row {
        background: rgba(255,255,255,0.03);
      }
      .gp-social-row-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .gp-social-row-head strong {
        color: var(--ink);
        font-size: 13.2px;
        line-height: 1.35;
      }
      .gp-social-row small {
        display: block;
        color: var(--quiet);
        font-size: 12px;
        line-height: 1.45;
      }
      .gp-social-input-wrap {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-weight: 700;
        color: var(--quiet);
        white-space: nowrap;
      }
      .gp-social-input-wrap input {
        width: 64px;
        padding: 5px 8px;
        text-align: center;
      }
      .gp-penalty-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border-radius: 9px;
        border: 1px solid rgba(239, 68, 68, 0.35);
        background: rgba(239, 68, 68, 0.08);
        font-size: 12.5px;
        color: var(--ink);
        cursor: pointer;
      }
      .gp-social-total-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 8px;
        border-top: 1px solid var(--line);
        font-size: 12.5px;
        font-weight: 700;
      }
    `;
    document.head.appendChild(style);
  }

  function readState(items) {
    const first = items[0];
    const fallback = {
      course: first ? first.course : 2,
      faculty: first ? first.faculty : 'Asosiy',
      code: first ? first.code : '60410100',
      lang: first ? first.lang : "O'zbekcha",
      annualCredits: 60,
      socialScore: 14,
      socialBreakdown: Object.fromEntries(SOCIAL_CRITERIA.map(c => [c.id, c.def])),
      socialPenalty: false,
      contractOverride: null,
      subjects: DEFAULT_SUBJECTS.map(s => ({ ...s, id: makeId() }))
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('tsue-grant-prognoz-v1');
      if (!raw) return fallback;
      const p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return fallback;
      const subjects = Array.isArray(p.subjects) && p.subjects.length
        ? p.subjects.slice(0, 20).map(s => ({
            id: typeof s.id === 'string' && s.id ? s.id : makeId(),
            name: typeof s.name === 'string' ? s.name : '',
            credits: clamp(s.credits, 0.5, 60) || 4,
            score: clamp(s.score, 0, 100)
          }))
        : fallback.subjects;
      return {
        course: Number.isFinite(Number(p.course)) ? Number(p.course) : fallback.course,
        faculty: typeof p.faculty === 'string' ? p.faculty : fallback.faculty,
        code: typeof p.code === 'string' ? p.code : fallback.code,
        lang: typeof p.lang === 'string' ? p.lang : fallback.lang,
        annualCredits: clamp(p.annualCredits || 60, 12, 120),
        socialScore: clamp(p.socialScore ?? 14, 0, 20),
        socialBreakdown: Object.fromEntries(SOCIAL_CRITERIA.map(c => [c.id, clamp(p.socialBreakdown?.[c.id] ?? c.def, 0, c.max)])),
        socialPenalty: Boolean(p.socialPenalty),
        contractOverride: Number.isFinite(Number(p.contractOverride)) && Number(p.contractOverride) >= 0
          ? Math.round(Number(p.contractOverride))
          : null,
        subjects
      };
    } catch {
      return fallback;
    }
  }

  let isApplyingExternal = false;

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    if (!isApplyingExternal) {
      try {
        window.dispatchEvent(new CustomEvent('tsue:grant-change'));
      } catch {}
    }
  }

  function computePrognosis(state, entry) {
    const validSubjects = state.subjects.filter(s => Number(s.credits) > 0);
    let totalCredits = 0;
    let totalWeighted = 0;
    let failedCredits = 0;
    let failedCount = 0;

    const evaluated = state.subjects.map(s => {
      const credits = clamp(s.credits, 0, 60);
      const score = clamp(s.score, 0, 100);
      const grade = getGradePoint(score);
      const isRetake = grade === 2;
      if (credits > 0) {
        totalCredits += credits;
        totalWeighted += credits * grade;
        if (isRetake) {
          failedCount += 1;
          failedCredits += credits;
        }
      }
      return { ...s, credits, score, grade, isRetake };
    });

    const gpa = totalCredits > 0 ? totalWeighted / totalCredits : 0;
    const gpaGrantScore = gpa * 16;
    const socialScore = clamp(state.socialScore, 0, 20);
    const totalGrantScore = gpaGrantScore + socialScore;
    const annualCredits = clamp(state.annualCredits, 12, 120);
    const remainingCredits = Math.max(0, annualCredits - totalCredits);
    const contractFee = (state.contractOverride !== null && state.contractOverride > 0)
      ? state.contractOverride
      : (entry?.contractFee || 12600000);
    const creditPrice = annualCredits > 0 ? contractFee / annualCredits : 0;
    const retakeCost = failedCredits * creditPrice;

    const g100 = entry?.grant100?.minBall ?? null;
    const g50 = entry?.grant50?.quota > 0 ? (entry?.grant50?.minBall ?? null) : null;

    let zone = 'contract';
    let zoneLabel = 'Kontrakt zonasi';
    let zoneSub = 'Hozirgi taxminiy sur’atda grant chegarasidan pastda';

    if (g100 !== null && totalGrantScore >= g100) {
      if (totalGrantScore >= g100 + SAFE_MARGIN) {
        zone = 'safe-100';
        zoneLabel = '100% grant — Xavfsiz zona';
        zoneSub = `Chegaradan +${(totalGrantScore - g100).toFixed(2)} ball yuqori`;
      } else {
        zone = 'edge';
        zoneLabel = '100% grant — Chegara zonasi';
        zoneSub = `Chegaradan +${(totalGrantScore - g100).toFixed(2)} ball yuqori (zaxira kam)`;
      }
    } else if (g50 !== null && totalGrantScore >= g50) {
      if (totalGrantScore >= g50 + SAFE_MARGIN) {
        zone = '50';
        zoneLabel = '50% grant — Xavfsiz zona';
        zoneSub = `50% chegaradan +${(totalGrantScore - g50).toFixed(2)} ball yuqori`;
      } else {
        zone = 'edge';
        zoneLabel = '50% grant — Chegara zonasi';
        zoneSub = `50% chegaradan +${(totalGrantScore - g50).toFixed(2)} ball yuqori (zaxira kam)`;
      }
    } else if (g50 !== null) {
      zoneSub = `50% grantgacha ${(g50 - totalGrantScore).toFixed(2)} ball yetmayapti`;
    } else if (g100 !== null) {
      zoneSub = `100% grantgacha ${(g100 - totalGrantScore).toFixed(2)} ball yetmayapti`;
    }

    const monthlyStip = gpa >= 4.75 ? ALO_SCHOLARSHIP_MONTH : BASE_SCHOLARSHIP_MONTH;
    const yearlyStip = monthlyStip * 12;
    let savingsMoney = 0;
    let savingsSub = 'Grantga kirish uchun ballni oshirish kerak';

    if (zone === 'safe-100' || (zone === 'edge' && g100 !== null && totalGrantScore >= g100)) {
      savingsMoney = contractFee + yearlyStip;
      savingsSub = `Kontrakt (${formatMoney(contractFee)}) + 12 oylik stipendiya`;
    } else if (zone === '50' || (zone === 'edge' && g50 !== null && totalGrantScore >= g50)) {
      savingsMoney = contractFee * 0.5;
      savingsSub = `Yillik kontraktning 50% qismi tejaladi`;
    }

    const advices = [];

    if (g100 !== null && g100 > 80) {
      const minSocialNeeded = g100 - 80;
      if (socialScore < minSocialNeeded) {
        advices.push({
          type: 'danger',
          text: `Faqat GPA yetmaydi: 100% grant chegarasi ${g100} ball. Barcha fanlardan 5 (GPA 5.0 = 80 ball) olganingizda ham, ijtimoiy faollikdan kamida ${minSocialNeeded.toFixed(2)} ball shart (sizda hozir ${socialScore}, yana +${(minSocialNeeded - socialScore).toFixed(2)} ball kerak).`
        });
      }
    }

    function neededGpaText(targetBall, label) {
      if (targetBall === null || totalGrantScore >= targetBall) return;
      const neededTotalGpa = (targetBall - socialScore) / 16;
      if (neededTotalGpa > 5) {
        const minSocial = Math.max(0, targetBall - 80);
        advices.push({
          type: 'warn',
          text: `${label} (${targetBall} ball) uchun hozirgi ${socialScore} ijtimoiy ball bilan GPA 5.0 dan yuqori bo‘lishi kerak bo‘lyapti. Ijtimoiy faollikni kamida ${minSocial.toFixed(2)} ballga yetkazing.`
        });
        return;
      }
      if (remainingCredits > 0) {
        const neededRemainingWeighted = neededTotalGpa * annualCredits - totalWeighted;
        const neededRemainingGpa = neededRemainingWeighted / remainingCredits;
        if (neededRemainingGpa <= 5) {
          advices.push({
            type: 'good',
            text: `${label} uchun qolgan ${formatCredits(remainingCredits)} kreditlik fanlardan kamida o‘rtacha ${Math.max(2, neededRemainingGpa).toFixed(2)} GPA olishingiz kerak.`
          });
        } else {
          advices.push({
            type: 'warn',
            text: `${label} uchun hozirgi fanlar hisobiga qolgan ${formatCredits(remainingCredits)} kreditdan ham 5.0 GPA yetarli bo‘lmaydi — ijtimoiy faollikni oshirish yoki past baholi fanlarni ko‘tarish zarur.`
          });
        }
      } else {
        advices.push({
          type: 'warn',
          text: `${label} (${targetBall} ball) uchun umumiy GPA ni kamida ${neededTotalGpa.toFixed(2)} ga yetkazish kerak (yana ${(targetBall - totalGrantScore).toFixed(2)} ball).`
        });
      }
    }

    if (g50 !== null && totalGrantScore < g50) {
      neededGpaText(g50, '50% grant');
    }
    if (g100 !== null && totalGrantScore < g100) {
      neededGpaText(g100, '100% grant');
    }

    const improvable = evaluated
      .filter(s => s.credits > 0 && s.grade < 5)
      .sort((a, b) => (b.credits * (5 - b.grade)) - (a.credits * (5 - a.grade)));

    if (improvable.length > 0 && totalCredits > 0) {
      const top = improvable[0];
      const gainGpa = (top.credits * (5 - top.grade)) / totalCredits;
      const gainGrant = gainGpa * 16;
      const title = top.name.trim() || 'Tanlangan fan';
      advices.push({
        type: 'info',
        text: `Eng katta ta’sir (ROI): «${title}» (${formatCredits(top.credits)} kredit, hozirgi baho ${top.grade}) fanini 5 ga ko‘tarsangiz, taxminiy grant balingiz darhol +${gainGrant.toFixed(2)} ballga oshadi.`
      });
    }

    if (failedCount > 0) {
      advices.push({
        type: 'danger',
        text: `Retake ogohlantirishi: ${failedCount} ta fan (${formatCredits(failedCredits)} kredit) 60 balldan past. Bu taxminan ${formatMoney(retakeCost)} qo‘shimcha retake to‘loviga tushadi va grant imkoniyatini keskin pasaytiradi.`
      });
    }

    if (advices.length === 0 && g100 !== null && totalGrantScore >= g100) {
      advices.push({
        type: 'good',
        text: `Ajoyib natija! Hozirgi taxminiy sur’atingizda 100% grant zonasidasiz. Qolgan fanlarda ham barqaror 4–5 baho va ijtimoiy faollikni saqlab qolish kifoya.`
      });
    }

    return {
      evaluated,
      totalCredits,
      remainingCredits,
      subjectCount: validSubjects.length,
      gpa,
      gpaGrantScore,
      socialScore,
      totalGrantScore,
      contractFee,
      zone,
      zoneLabel,
      zoneSub,
      savingsMoney,
      savingsSub,
      advices
    };
  }

  async function initGrantPrognoz(root) {
    if (!root || root.dataset.grantReady === 'true') return;
    root.dataset.grantReady = 'true';
    injectStyles();

    let dataset;
    try {
      const res = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      dataset = await res.json();
    } catch {
      root.innerHTML = `<div class="bento-card"><p>Grant chegaralari bazasini yuklab bo‘lmadi (<code>grant-bazasi.json</code>).</p></div>`;
      return;
    }

    const items = Array.isArray(dataset?.items) ? dataset.items : [];
    if (!items.length) {
      root.innerHTML = `<div class="bento-card"><p>Grant ma’lumotlari topilmadi.</p></div>`;
      return;
    }

    let state = readState(items);

    root.innerHTML = `
      <div class="gp-shell">
        <p class="meta gpa-intro">Avval kurs va yo‘nalishingizni tanlang, so‘ng bir nechta fan balingiz orqali <strong>taxminiy GPA</strong> ni prognoz qiling — tizim o‘tgan yilgi 100% va 50% grant chegaralari bilan solishtirib beradi.</p>

        <div class="gpa-summary-grid" aria-live="polite">
          <article class="bento-card gpa-summary-card gp-zone-card" data-gp-zone-card>
            <span class="gpa-card-label">Grant prognozi</span>
            <strong class="gpa-card-value" data-gp="zoneLabel">—</strong>
            <span class="gpa-card-sub" data-gp="zoneSub">—</span>
          </article>
          <article class="bento-card gpa-summary-card">
            <span class="gpa-card-label">Taxminiy grant bali</span>
            <strong class="gpa-card-value" data-gp="totalScore">0.00 / 100</strong>
            <span class="gpa-card-sub" data-gp="scoreBreak">GPA ulushi: 0.00 + Ijtimoiy: 0</span>
          </article>
          <article class="bento-card gpa-summary-card">
            <span class="gpa-card-label">Taxminiy GPA (dastlabki)</span>
            <strong class="gpa-card-value" data-gp="gpa">0.00 / 5.00</strong>
            <span class="gpa-card-sub" data-gp="creditsSub">0 / 60 kredit · yakuniy emas</span>
          </article>
          <article class="bento-card gpa-summary-card">
            <span class="gpa-card-label">Yillik moliyaviy foyda</span>
            <strong class="gpa-card-value" data-gp="savings">0 so‘m</strong>
            <span class="gpa-card-sub" data-gp="savingsSub">—</span>
          </article>
        </div>

        <section class="bento-card gpa-control-card">
          <div class="gpa-card-head">
            <h3>1. Kurs, yo‘nalish va ta’lim tilini tanlang</h3>
            <span class="gpa-effective-pill" data-gp-course-pill>2-kurs · Kunduzgi</span>
          </div>
          <div class="gp-filter-grid">
            <label class="gpa-field">
              <span>Hozirgi kursingiz</span>
              <select data-gp-course></select>
            </label>
            <div class="gpa-field">
              <span>Ta’lim shakli</span>
              <div class="gp-locked-field">
                <span>Kunduzgi</span>
                <span class="gp-auto-badge">Avtomatik</span>
              </div>
            </div>
            <label class="gpa-field">
              <span>Ta’lim yo‘nalishi</span>
              <select data-gp-program></select>
            </label>
            <label class="gpa-field">
              <span>Ta’lim tili</span>
              <select data-gp-lang></select>
            </label>
          </div>

          <div class="gp-cutoff-strip" data-gp-cutoffs></div>
        </section>

        <div class="gpa-controls-grid">
          <section class="bento-card gpa-control-card">
            <div class="gpa-card-head">
              <h3>2. Ijtimoiy faollik va yillik me’yor</h3>
              <span class="gpa-effective-pill" data-gp-social-pill>14 / 20 ball</span>
            </div>
            <label class="gpa-field">
              <span>Ijtimoiy faollik bali (0–20, 100 ballik mezon ÷ 5)</span>
              <div class="gp-slider-row">
                <input type="range" min="0" max="20" step="0.2" data-gp-social-range>
                <input type="number" min="0" max="20" step="0.1" data-gp-social-input>
              </div>
            </label>

            <label class="gpa-field">
              <span>Yillik jami kredit me’yori (odatda 60)</span>
              <input type="number" min="12" max="120" step="1" data-gp-annual-credits>
            </label>
            <label class="gpa-field">
              <span>Yillik kontrakt summasi (so‘m, foydani hisoblash uchun)</span>
              <input type="number" min="0" max="500000000" step="10000" data-gp-contract>
            </label>
          </section>

          <section class="bento-card gpa-control-card">
            <div class="gpa-card-head">
              <h3>Buxgalter maslahatlari</h3>
            </div>
            <div class="gp-advice-list" data-gp-advices></div>
          </section>
        </div>

        <details class="bento-card gp-social-details">
          <summary class="gp-social-summary">
            <span>Ijtimoiy faollik indeksini 11 ta rasmiy mezon bo‘yicha hisoblash (100 ball ÷ 5)</span>
            <span class="gp-auto-badge" data-gp-social-100-badge>70 / 100 → 14</span>
          </summary>
          <div class="gp-social-list" data-gp-social-list></div>
        </details>

        <section class="bento-card gpa-subjects-card">
          <div class="gpa-subjects-top">
            <div>
              <h3>3. Dastlabki GPA ni taxmin qilish (kamida 3–4 ta fan)</h3>
              <p class="meta">Fan nomini yozish ixtiyoriy. Kredit va 0–100 balingizni kiriting (90+ → 5, 71–89 → 4, 60–70 → 3, &lt;60 → 2).</p>
            </div>
            <div class="gpa-subjects-tools">
              <button type="button" class="action" data-gp-add>+ Fan qo‘shish</button>
              <button type="button" class="action secondary" data-gp-reset>Namuna fanlar</button>
            </div>
          </div>
          <p class="gp-estimate-banner" data-gp-estimate-banner>Bu yakuniy GPA emas — hozir kiritilgan fanlar asosida yillik <strong>taxminiy GPA</strong> prognoz qilinmoqda. Yil oxirida barcha (~12 ta) fanlar yakunlangach yakuniy GPA aniqlanadi.</p>
          <p class="gp-soft-warn" data-gp-min-warn hidden>Aniqroq prognoz uchun kamida 3–4 ta fanning kredit va balini kiriting (bir yilda o‘rtacha ~12 ta fan o‘tiladi).</p>
          <div class="gpa-subject-list" data-gp-subjects></div>
        </section>
      </div>
    `;

    const els = {
      zoneCard: root.querySelector('[data-gp-zone-card]'),
      zoneLabel: root.querySelector('[data-gp="zoneLabel"]'),
      zoneSub: root.querySelector('[data-gp="zoneSub"]'),
      totalScore: root.querySelector('[data-gp="totalScore"]'),
      scoreBreak: root.querySelector('[data-gp="scoreBreak"]'),
      gpa: root.querySelector('[data-gp="gpa"]'),
      creditsSub: root.querySelector('[data-gp="creditsSub"]'),
      savings: root.querySelector('[data-gp="savings"]'),
      savingsSub: root.querySelector('[data-gp="savingsSub"]'),
      coursePill: root.querySelector('[data-gp-course-pill]'),
      course: root.querySelector('[data-gp-course]'),
      program: root.querySelector('[data-gp-program]'),
      lang: root.querySelector('[data-gp-lang]'),
      cutoffs: root.querySelector('[data-gp-cutoffs]'),
      socialPill: root.querySelector('[data-gp-social-pill]'),
      socialRange: root.querySelector('[data-gp-social-range]'),
      socialInput: root.querySelector('[data-gp-social-input]'),
      social100Badge: root.querySelector('[data-gp-social-100-badge]'),
      socialList: root.querySelector('[data-gp-social-list]'),
      annualCredits: root.querySelector('[data-gp-annual-credits]'),
      contract: root.querySelector('[data-gp-contract]'),
      advices: root.querySelector('[data-gp-advices]'),
      addBtn: root.querySelector('[data-gp-add]'),
      resetBtn: root.querySelector('[data-gp-reset]'),
      estimateBanner: root.querySelector('[data-gp-estimate-banner]'),
      minWarn: root.querySelector('[data-gp-min-warn]'),
      subjects: root.querySelector('[data-gp-subjects]')
    };

    function getCourses() {
      return [...new Set(items.map(i => i.course))].sort((a, b) => a - b);
    }

    function makeProgramKey(faculty, code) {
      return `${faculty}::${code}`;
    }

    function parseProgramKey(key) {
      const idx = String(key || '').indexOf('::');
      if (idx === -1) return { faculty: 'Asosiy', code: String(key || '') };
      return { faculty: key.slice(0, idx), code: key.slice(idx + 2) };
    }

    function getPrograms(course) {
      const courseItems = items.filter(i => i.course === course);
      const codeFaculties = new Map();
      for (const item of courseItems) {
        if (!codeFaculties.has(item.code)) codeFaculties.set(item.code, new Set());
        codeFaculties.get(item.code).add(item.faculty || 'Asosiy');
      }
      const map = new Map();
      for (const item of courseItems) {
        const hasDuplicate = (codeFaculties.get(item.code)?.size || 0) > 1;
        const facLabel = hasDuplicate && item.faculty && item.faculty !== 'Asosiy' ? ` (${item.faculty})` : '';
        const key = makeProgramKey(item.faculty || 'Asosiy', item.code);
        if (!map.has(key)) {
          map.set(key, {
            key,
            faculty: item.faculty || 'Asosiy',
            code: item.code,
            label: `${item.code} — ${item.name}${facLabel}`
          });
        }
      }
      return [...map.values()];
    }

    function getLangs(course, faculty, code) {
      return items.filter(i => i.course === course && i.faculty === faculty && i.code === code).map(i => i.lang);
    }

    function getActiveEntry() {
      return items.find(i => i.course === state.course && i.faculty === state.faculty && i.code === state.code && i.lang === state.lang)
        || items.find(i => i.course === state.course && i.faculty === state.faculty && i.code === state.code)
        || items.find(i => i.course === state.course && i.code === state.code)
        || items.find(i => i.course === state.course)
        || items[0];
    }

    function populateSelectors() {
      const lang = document.documentElement.lang || 'uz';
      const courseOptions = [
        { target: 2, uz: '1-kursman → 2-kurs granti', ru: '1 курс → грант 2 курса', en: 'Year 1 → Year 2 grant', kaa: '1-kurs → 2-kurs grantı' },
        { target: 3, uz: '2-kursman → 3-kurs granti', ru: '2 курс → грант 3 курса', en: 'Year 2 → Year 3 grant', kaa: '2-kurs → 3-kurs grantı' },
        { target: 4, uz: '3-kursman → 4-kurs granti (baza yo‘q)', ru: '3 курс → грант 4 курса (нет базы)', en: 'Year 3 → Year 4 grant (no data)', kaa: '3-kurs → 4-kurs grantı (baza joq)' }
      ];
      if (![2, 3, 4].includes(Number(state.course))) state.course = 2;
      els.course.replaceChildren(...courseOptions.map(c => {
        const opt = document.createElement('option');
        opt.value = String(c.target);
        opt.textContent = c[lang] || c.uz;
        return opt;
      }));
      els.course.value = String(state.course);
      const pillMap = {
        2: { uz: '1-kurs → 2-kurs granti (Avtomatik)', ru: '1 курс → грант 2 курса (Авто)', en: 'Year 1 → Year 2 grant (Auto)', kaa: '1-kurs → 2-kurs grantı (Avto)' },
        3: { uz: '2-kurs → 3-kurs granti (Avtomatik)', ru: '2 курс → грант 3 курса (Авто)', en: 'Year 2 → Year 3 grant (Auto)', kaa: '2-kurs → 3-kurs grantı (Avto)' },
        4: { uz: '3-kurs → 4-kurs granti (Baza yo‘q)', ru: '3 курс → грант 4 курса (Нет базы)', en: 'Year 3 → Year 4 grant (No data)', kaa: '3-kurs → 4-kurs grantı (Baza joq)' }
      };
      els.coursePill.textContent = (pillMap[state.course]?.[lang] || pillMap[state.course]?.uz || `${state.course}-kurs`);

      const lookupCourse = state.course === 4 ? 3 : state.course;
      const progs = getPrograms(lookupCourse);
      let currentKey = makeProgramKey(state.faculty || 'Asosiy', state.code);
      if (progs.length && !progs.some(p => p.key === currentKey)) {
        state.faculty = progs[0].faculty;
        state.code = progs[0].code;
        currentKey = progs[0].key;
      }
      els.program.replaceChildren(...progs.map(p => {
        const opt = document.createElement('option');
        opt.value = p.key;
        opt.textContent = p.label;
        return opt;
      }));
      if (progs.length) els.program.value = currentKey;

      const langs = getLangs(lookupCourse, state.faculty, state.code);
      if (langs.length && !langs.includes(state.lang)) {
        state.lang = langs[0];
      }
      els.lang.replaceChildren(...langs.map(l => {
        const opt = document.createElement('option');
        opt.value = l;
        opt.textContent = l;
        return opt;
      }));
      if (langs.length) els.lang.value = state.lang;
    }

    function renderCutoffs(entry) {
      if (Number(state.course) === 4) {
        const lang = document.documentElement.lang || 'uz';
        const msg = {
          uz: '4-kurs granti uchun rasmiy chegara va kvotalar bazasi hozircha mavjud emas (faqat 1→2 va 2→3-kurs o‘tishlari bazasi kiritilgan). Quyida taxminiy GPA va 11 ta ijtimoiy faollik balingizni hisoblashingiz mumkin.',
          ru: 'Официальная база порогов и квот для 4-го курса пока отсутствует (доступны переходы 1→2 и 2→3 курсов). Ниже можно рассчитать ваш расчётный GPA и 11 критериев активности.',
          en: 'Official cutoffs and quotas for Year 4 are not available yet (only Year 1→2 and 2→3 data are included). You can still calculate your estimated GPA and 11 social activity criteria below.',
          kaa: '4-kurs grantı ushın rásmiy shegara hám kvotalar bazası házirshe joq (tek 1→2 hám 2→3-kurs ótiwleri bazası kiritilgen). Tómende shamalaw GPA hám 11 belsendilik balıńızdı esaplawıńız múmkin.'
        }[lang] || '';
        const box = document.createElement('div');
        box.className = 'gp-cutoff-box';
        box.style.gridColumn = '1 / -1';
        box.innerHTML = `<div class="gp-cutoff-title"><span>4-kurs grant bazasi mavjud emas</span><span class="gp-quota-pill">Ma’lumot yo‘q</span></div><span class="gp-cutoff-meta">${msg}</span>`;
        els.cutoffs.replaceChildren(box);
        return;
      }
      const g100 = entry.grant100;
      const g50 = entry.grant50;

      const lang = document.documentElement.lang || 'uz';
      const infoLbl = {
        uz: 'Ma’lumot uchun · O‘tgan yilgi minimal ball',
        ru: 'Справочно · Мин. балл прошлого года',
        en: 'Reference · Last year’s minimum score',
        kaa: 'Maǵlıwmat ushın · Ótken jılǵı minimal ball'
      }[lang] || 'Ma’lumot uchun · O‘tgan yilgi minimal ball';

      const box100 = document.createElement('div');
      box100.className = 'gp-cutoff-box';
      box100.innerHTML = `
        <span class="gp-info-tag">${infoLbl}</span>
        <div class="gp-cutoff-title"><span>100% Grant (${entry.course}-kurs)</span><span class="gp-quota-pill">${g100.quota} ta kvota</span></div>
        <strong class="gp-cutoff-score">${g100.minBall !== null ? 'Min: ' + g100.minBall + ' ball' : '—'}</strong>
        <span class="gp-cutoff-meta">O‘tgan yili oxirgi o‘tgan: O‘zlashtirish ${g100.ozlash ?? '—'} + Ijtimoiy ${g100.ijtimoiy ?? '—'}</span>
      `;

      const box50 = document.createElement('div');
      box50.className = 'gp-cutoff-box is-half';
      if (g50.quota > 0 && g50.minBall !== null) {
        box50.innerHTML = `
          <span class="gp-info-tag">${infoLbl}</span>
          <div class="gp-cutoff-title"><span>50% Grant (${entry.course}-kurs)</span><span class="gp-quota-pill">${g50.quota} ta kvota</span></div>
          <strong class="gp-cutoff-score">Min: ${g50.minBall} ball</strong>
          <span class="gp-cutoff-meta">O‘tgan yili oxirgi o‘tgan: O‘zlashtirish ${g50.ozlash ?? '—'} + Ijtimoiy ${g50.ijtimoiy ?? '—'}</span>
        `;
      } else {
        box50.innerHTML = `
          <span class="gp-info-tag">${infoLbl}</span>
          <div class="gp-cutoff-title"><span>50% Grant (${entry.course}-kurs)</span><span class="gp-quota-pill">0 ta kvota</span></div>
          <strong class="gp-cutoff-score">Ajratilmagan</strong>
          <span class="gp-cutoff-meta">O‘tgan yili bu oqimda 50% grant ro‘yxati bo‘lmagan</span>
        `;
      }

      els.cutoffs.replaceChildren(box100, box50);
    }

    const rowMap = new Map();

    function createRow(sub, idx) {
      const row = document.createElement('div');
      row.className = 'gpa-subject-row';

      const nameWrap = document.createElement('label');
      nameWrap.className = 'gpa-row-field gpa-row-name';
      const nameLbl = document.createElement('span');
      nameLbl.textContent = 'Fan nomi (ixtiyoriy)';
      const nameInp = document.createElement('input');
      nameInp.type = 'text';
      nameInp.maxLength = 80;
      nameInp.placeholder = `Fan ${idx + 1}`;
      nameInp.value = sub.name;
      nameWrap.append(nameLbl, nameInp);

      const crWrap = document.createElement('label');
      crWrap.className = 'gpa-row-field gpa-row-credits';
      const crLbl = document.createElement('span');
      crLbl.textContent = 'Kredit';
      const crInp = document.createElement('input');
      crInp.type = 'number';
      crInp.min = '0.5';
      crInp.max = '60';
      crInp.step = '0.5';
      crInp.value = String(sub.credits);
      crWrap.append(crLbl, crInp);

      const scWrap = document.createElement('label');
      scWrap.className = 'gpa-row-field gpa-row-score';
      const scLbl = document.createElement('span');
      scLbl.textContent = 'Ball (0–100)';
      const scInp = document.createElement('input');
      scInp.type = 'number';
      scInp.min = '0';
      scInp.max = '100';
      scInp.step = '1';
      scInp.value = String(sub.score);
      scWrap.append(scLbl, scInp);

      const statusBox = document.createElement('div');
      statusBox.className = 'gpa-row-status';
      const badge = document.createElement('span');
      badge.className = 'gpa-status-badge';
      const hint = document.createElement('span');
      hint.className = 'gpa-row-submeta';
      statusBox.append(badge, hint);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'action secondary gpa-delete-btn';
      delBtn.textContent = 'O‘chirish';

      nameInp.addEventListener('input', () => {
        sub.name = nameInp.value;
        saveState(state);
        updateOutputs();
      });
      crInp.addEventListener('input', () => {
        sub.credits = clamp(crInp.value, 0, 60);
        saveState(state);
        updateOutputs();
      });
      scInp.addEventListener('input', () => {
        sub.score = clamp(scInp.value, 0, 100);
        saveState(state);
        updateOutputs();
      });
      delBtn.addEventListener('click', () => {
        state.subjects = state.subjects.filter(item => item.id !== sub.id);
        rowMap.delete(sub.id);
        row.remove();
        saveState(state);
        updateOutputs();
      });

      row.append(nameWrap, crWrap, scWrap, statusBox, delBtn);
      rowMap.set(sub.id, { row, badge, hint });
      return row;
    }

    function renderRows() {
      rowMap.clear();
      els.subjects.replaceChildren(...state.subjects.map((s, i) => createRow(s, i)));
    }

    function updateOutputs() {
      const entry = getActiveEntry();
      renderCutoffs(entry);
      const res = computePrognosis(state, entry);

      const lang = document.documentElement.lang || 'uz';
      if (Number(state.course) === 4) {
        els.zoneCard.className = 'bento-card gpa-summary-card gp-zone-card is-mid';
        els.zoneLabel.textContent = { uz: '4-kurs bazasi yo‘q', ru: 'Нет базы 4 курса', en: 'No Year 4 data', kaa: '4-kurs bazası joq' }[lang] || '4-kurs bazasi yo‘q';
        els.zoneSub.textContent = { uz: 'Faqat GPA va ijtimoiy faollik (100 ball) hisoblandi', ru: 'Рассчитаны только GPA и активность (100 баллов)', en: 'Calculated GPA & social score (100 pts) only', kaa: 'Tek GPA hám belsendilik (100 ball) esaplandı' }[lang] || '';
      } else {
        els.zoneCard.className = 'bento-card gpa-summary-card gp-zone-card is-' + res.zone;
        els.zoneLabel.textContent = res.zoneLabel;
        els.zoneSub.textContent = res.zoneSub;
      }
      els.totalScore.textContent = `${res.totalGrantScore.toFixed(2)} / 100`;
      els.scoreBreak.textContent = `GPA ulushi: ${res.gpaGrantScore.toFixed(2)} + Ijtimoiy: ${res.socialScore}`;
      els.gpa.textContent = `${res.gpa.toFixed(2)} / 5.00`;
      els.creditsSub.textContent = res.remainingCredits > 0
        ? `${formatCredits(res.totalCredits)} / ${formatCredits(state.annualCredits)} kredit · taxminiy (yakuniy emas)`
        : `${formatCredits(res.totalCredits)} / ${formatCredits(state.annualCredits)} kredit kiritildi`;
      els.savings.textContent = formatMoney(res.savingsMoney);
      els.savingsSub.textContent = res.savingsSub;

      els.socialPill.textContent = `${res.socialScore} / 20 ball`;
      els.contract.value = String(res.contractFee);
      els.minWarn.hidden = res.subjectCount >= 3;
      if (res.remainingCredits > 0) {
        const cr = formatCredits(res.totalCredits);
        const tot = formatCredits(state.annualCredits);
        const rem = formatCredits(res.remainingCredits);
        const banners = {
          uz: `Tizim hozir kiritilgan <strong>${res.subjectCount} ta fan (${cr} / ${tot} kredit)</strong> bali orqali yilning qolgan ${rem} kreditlik fanlarini ham shu sur’atda taxmin qilib yillik GPA ni hisoblamoqda. Yil davomida qolgan fanlar bahosiga qarab natija o‘zgaradi.`,
          ru: `Система прогнозирует годовой GPA по введённым <strong>${res.subjectCount} предметам (${cr} из ${tot} кр.)</strong>, предполагая аналогичную успеваемость по оставшимся ${rem} кредитам года.`,
          en: `The system extrapolates your annual GPA from the entered <strong>${res.subjectCount} subjects (${cr} / ${tot} credits)</strong> across the remaining ${rem} credits of the year.`,
          kaa: `Sistema házir kiritilgen <strong>${res.subjectCount} pán (${cr} / ${tot} kredit)</strong> balı arqalı jıldıń qalǵan ${rem} kreditlik pánlerin de usı pátte shamalap jıllıq GPA nı esaplamaqta.`
        };
        els.estimateBanner.innerHTML = banners[lang] || banners.uz;
      } else {
        els.estimateBanner.innerHTML = `Siz yillik ${formatCredits(state.annualCredits)} kreditni to‘liq kiritdingiz — natija yakuniy yillik GPA ga yaqinlashdi.`;
      }

      els.advices.replaceChildren(...res.advices.map(a => {
        const div = document.createElement('div');
        div.className = 'gp-advice-item' + (a.type ? ' is-' + a.type : '');
        div.textContent = a.text;
        return div;
      }));

      for (const s of res.evaluated) {
        const ref = rowMap.get(s.id);
        if (!ref) continue;
        ref.row.classList.toggle('is-retake', s.isRetake);
        ref.row.classList.toggle('is-passed', !s.isRetake);
        ref.badge.classList.toggle('is-retake', s.isRetake);
        ref.badge.classList.toggle('is-passed', !s.isRetake);
        ref.badge.textContent = s.isRetake ? 'Baho: 2 (Retake)' : `Baho: ${s.grade}`;
        ref.hint.textContent = `${s.score} ball · ${formatCredits(s.credits)} kredit`;
      }
    }

    els.course.addEventListener('change', () => {
      state.course = Number(els.course.value) || 2;
      state.contractOverride = null;
      populateSelectors();
      saveState(state);
      updateOutputs();
    });
    els.program.addEventListener('change', () => {
      const parsed = parseProgramKey(els.program.value);
      state.faculty = parsed.faculty;
      state.code = parsed.code;
      state.contractOverride = null;
      populateSelectors();
      saveState(state);
      updateOutputs();
    });
    els.lang.addEventListener('change', () => {
      state.lang = els.lang.value;
      saveState(state);
      updateOutputs();
    });

    function syncSocialBreakdown(recomputeScore = false) {
      let raw100 = 0;
      for (const c of SOCIAL_CRITERIA) {
        raw100 += clamp(state.socialBreakdown?.[c.id] ?? c.def, 0, c.max);
      }
      const final100 = state.socialPenalty ? Math.max(0, raw100 - 15) : raw100;
      const divided20 = Number((final100 / 5).toFixed(2));
      if (recomputeScore) {
        state.socialScore = divided20;
        els.socialRange.value = String(divided20);
        els.socialInput.value = String(divided20);
      }
      if (els.social100Badge) {
        els.social100Badge.textContent = `${final100} / 100 → ${divided20}`;
      }
      if (totalSpan) {
        totalSpan.textContent = state.socialPenalty
          ? `Jami: ${raw100} − 15 (intizomiy jazo) = ${final100} / 100 ball → ${divided20} / 20`
          : `Jami: ${final100} / 100 ball ÷ 5 = ${divided20} / 20 grant bali`;
      }
    }

    let totalSpan = null;
    const socialInputs = {};
    let penaltyChkEl = null;
    if (els.socialList) {
      const frag = document.createDocumentFragment();
      for (const c of SOCIAL_CRITERIA) {
        const row = document.createElement('div');
        row.className = 'gp-social-row';
        const rowHead = document.createElement('div');
        rowHead.className = 'gp-social-row-head';
        const st = document.createElement('strong');
        st.textContent = c.title;

        const wrap = document.createElement('label');
        wrap.className = 'gp-social-input-wrap';
        const inp = document.createElement('input');
        inp.type = 'number';
        inp.min = '0';
        inp.max = String(c.max);
        inp.step = '0.5';
        inp.value = String(state.socialBreakdown?.[c.id] ?? c.def);
        socialInputs[c.id] = inp;
        inp.addEventListener('input', () => {
          state.socialBreakdown[c.id] = clamp(inp.value, 0, c.max);
          syncSocialBreakdown(true);
          saveState(state);
          updateOutputs();
        });
        const maxLbl = document.createElement('span');
        maxLbl.textContent = `/ ${c.max}`;
        wrap.append(inp, maxLbl);
        rowHead.append(st, wrap);

        const sm = document.createElement('small');
        sm.textContent = c.desc;
        row.append(rowHead, sm);
        frag.append(row);
      }

      const penaltyLabel = document.createElement('label');
      penaltyLabel.className = 'gp-penalty-row';
      const penaltyChk = document.createElement('input');
      penaltyChkEl = penaltyChk;
      penaltyChk.type = 'checkbox';
      penaltyChk.checked = Boolean(state.socialPenalty);
      penaltyChk.addEventListener('change', () => {
        state.socialPenalty = penaltyChk.checked;
        syncSocialBreakdown(true);
        saveState(state);
        updateOutputs();
      });
      const penaltyTxt = document.createElement('span');
      penaltyTxt.textContent = 'Intizomiy jazo bor (−15 ball olib tashlanadi)';
      penaltyLabel.append(penaltyChk, penaltyTxt);
      frag.append(penaltyLabel);

      const totalBar = document.createElement('div');
      totalBar.className = 'gp-social-total-bar';
      totalSpan = document.createElement('span');
      totalBar.append(totalSpan);
      frag.append(totalBar);

      els.socialList.replaceChildren(frag);
      syncSocialBreakdown(false);
    }

    els.socialRange.value = String(state.socialScore);
    els.socialInput.value = String(state.socialScore);
    els.annualCredits.value = String(state.annualCredits);

    els.socialRange.addEventListener('input', () => {
      state.socialScore = clamp(els.socialRange.value, 0, 20);
      els.socialInput.value = String(state.socialScore);
      saveState(state);
      updateOutputs();
    });
    els.socialInput.addEventListener('input', () => {
      state.socialScore = clamp(els.socialInput.value, 0, 20);
      els.socialRange.value = String(state.socialScore);
      saveState(state);
      updateOutputs();
    });
    els.annualCredits.addEventListener('input', () => {
      state.annualCredits = clamp(els.annualCredits.value || 60, 12, 120);
      saveState(state);
      updateOutputs();
    });
    els.contract.addEventListener('input', () => {
      const raw = els.contract.value.trim();
      state.contractOverride = (raw === '' || Number(raw) <= 0) ? null : Math.round(Number(raw));
      saveState(state);
      updateOutputs();
    });

    els.addBtn.addEventListener('click', () => {
      const sub = { id: makeId(), name: '', credits: 4, score: 85 };
      state.subjects.push(sub);
      els.subjects.append(createRow(sub, state.subjects.length - 1));
      saveState(state);
      updateOutputs();
    });

    els.resetBtn.addEventListener('click', () => {
      state.subjects = DEFAULT_SUBJECTS.map(s => ({ ...s, id: makeId() }));
      saveState(state);
      renderRows();
      updateOutputs();
    });

    populateSelectors();
    renderRows();
    updateOutputs();

    window.TSUEGrantPrognoz = {
      getState() {
        return JSON.parse(JSON.stringify(state));
      },
      applyState(next) {
        if (!next || typeof next !== 'object') return;
        isApplyingExternal = true;
        try {
          if (Number.isFinite(Number(next.course))) state.course = Number(next.course);
          if (typeof next.faculty === 'string') state.faculty = next.faculty;
          if (typeof next.code === 'string') state.code = next.code;
          if (typeof next.lang === 'string') state.lang = next.lang;
          if (Number.isFinite(Number(next.annualCredits))) state.annualCredits = clamp(next.annualCredits, 12, 120);
          if (Number.isFinite(Number(next.socialScore))) state.socialScore = clamp(next.socialScore, 0, 20);
          if (next.socialBreakdown && typeof next.socialBreakdown === 'object') {
            state.socialBreakdown = Object.fromEntries(
              SOCIAL_CRITERIA.map(c => [c.id, clamp(next.socialBreakdown[c.id] ?? state.socialBreakdown?.[c.id] ?? c.def, 0, c.max)])
            );
          }
          if (typeof next.socialPenalty === 'boolean') state.socialPenalty = next.socialPenalty;
          state.contractOverride = (next.contractOverride !== null && next.contractOverride !== undefined && Number.isFinite(Number(next.contractOverride)) && Number(next.contractOverride) >= 0)
            ? Math.round(Number(next.contractOverride))
            : null;
          if (Array.isArray(next.subjects) && next.subjects.length) {
            state.subjects = next.subjects.slice(0, 20).map(s => ({
              id: typeof s.id === 'string' && s.id ? s.id : makeId(),
              name: typeof s.name === 'string' ? s.name : '',
              credits: clamp(s.credits, 0.5, 60) || 4,
              score: clamp(s.score, 0, 100)
            }));
          }
          saveState(state);
          for (const c of SOCIAL_CRITERIA) {
            if (socialInputs[c.id]) socialInputs[c.id].value = String(state.socialBreakdown[c.id]);
          }
          if (penaltyChkEl) penaltyChkEl.checked = Boolean(state.socialPenalty);
          els.socialRange.value = String(state.socialScore);
          els.socialInput.value = String(state.socialScore);
          els.annualCredits.value = String(state.annualCredits);
          els.contract.value = state.contractOverride !== null ? String(state.contractOverride) : '';
          syncSocialBreakdown(false);
          populateSelectors();
          renderRows();
          updateOutputs();
        } finally {
          isApplyingExternal = false;
        }
      },
      refreshLanguage() {
        populateSelectors();
        updateOutputs();
      }
    };
  }


  const GP_UI_I18N = {
    ru: {
      'Grant prognozi': 'Прогноз гранта',
      'Taxminiy grant bali': 'Расчётный балл гранта',
      'Taxminiy GPA (dastlabki)': 'Расчётный GPA (предварит.)',
      'Yillik moliyaviy foyda': 'Годовая финансовая выгода',
      '1. Kurs, yo‘nalish va ta’lim tilini tanlang': '1. Выберите курс, направление и язык',
      'Hozirgi kursingiz': 'Ваш текущий курс',
      'Ta’lim shakli': 'Форма обучения',
      'Kunduzgi': 'Очная',
      'Avtomatik': 'Авто',
      'Ta’lim yo‘nalishi': 'Направление обучения',
      'Ta’lim tili': 'Язык обучения',
      '2. Ijtimoiy faollik va yillik me’yor': '2. Соц. активность и годовая норма',
      'Ijtimoiy faollik bali (0–20, 100 ballik mezon ÷ 5)': 'Балл соц. активности (0–20, шкала 100 ÷ 5)',
      'Yillik jami kredit me’yori (odatda 60)': 'Годовая норма кредитов (обычно 60)',
      'Yillik kontrakt summasi (so‘m, foydani hisoblash uchun)': 'Годовой контракт (сум, для расчёта выгоды)',
      'Buxgalter maslahatlari': 'Советы бухгалтера',
      'Ijtimoiy faollik indeksini 11 ta rasmiy mezon bo‘yicha hisoblash (100 ball ÷ 5)': 'Расчёт соц. активности по 11 официальным критериям (100 ÷ 5)',
      '3. Dastlabki GPA ni taxmin qilish (kamida 3–4 ta fan)': '3. Оцените предварительный GPA (от 3–4 предметов)',
      '+ Fan qo‘shish': '+ Добавить предмет',
      'Namuna fanlar': 'Примеры предметов',
      'Fan nomi (ixtiyoriy)': 'Название предмета (необязат.)',
      'Kredit': 'Кредиты',
      'Ball (0–100)': 'Балл (0–100)',
      'O‘chirish': 'Удалить',
      'Intizomiy jazo bor (−15 ball olib tashlanadi)': 'Есть дисциплинарное взыскание (−15 баллов)'
    },
    en: {
      'Grant prognozi': 'Grant prognosis',
      'Taxminiy grant bali': 'Estimated grant score',
      'Taxminiy GPA (dastlabki)': 'Estimated GPA (preliminary)',
      'Yillik moliyaviy foyda': 'Annual financial benefit',
      '1. Kurs, yo‘nalish va ta’lim tilini tanlang': '1. Select year, programme & language',
      'Hozirgi kursingiz': 'Your current year',
      'Ta’lim shakli': 'Study mode',
      'Kunduzgi': 'Full-time',
      'Avtomatik': 'Auto',
      'Ta’lim yo‘nalishi': 'Study programme',
      'Ta’lim tili': 'Language of instruction',
      '2. Ijtimoiy faollik va yillik me’yor': '2. Social activity & annual credits',
      'Ijtimoiy faollik bali (0–20, 100 ballik mezon ÷ 5)': 'Social activity score (0–20, 100-pt scale ÷ 5)',
      'Yillik jami kredit me’yori (odatda 60)': 'Annual total credit norm (usually 60)',
      'Yillik kontrakt summasi (so‘m, foydani hisoblash uchun)': 'Annual tuition fee (UZS, for benefit calculation)',
      'Buxgalter maslahatlari': 'Accountant advice',
      'Ijtimoiy faollik indeksini 11 ta rasmiy mezon bo‘yicha hisoblash (100 ball ÷ 5)': 'Calculate social index via 11 official criteria (100 ÷ 5)',
      '3. Dastlabki GPA ni taxmin qilish (kamida 3–4 ta fan)': '3. Estimate preliminary GPA (at least 3–4 subjects)',
      '+ Fan qo‘shish': '+ Add subject',
      'Namuna fanlar': 'Sample subjects',
      'Fan nomi (ixtiyoriy)': 'Subject name (optional)',
      'Kredit': 'Credits',
      'Ball (0–100)': 'Score (0–100)',
      'O‘chirish': 'Delete',
      'Intizomiy jazo bor (−15 ball olib tashlanadi)': 'Disciplinary sanction (−15 points deducted)'
    },
    kaa: {
      'Grant prognozi': 'Grant boljawı',
      'Taxminiy grant bali': 'Shamalaw grant balı',
      'Taxminiy GPA (dastlabki)': 'Shamalaw GPA (dáslepki)',
      'Yillik moliyaviy foyda': 'Jıllıq finanslıq payda',
      '1. Kurs, yo‘nalish va ta’lim tilini tanlang': '1. Kurs, baǵdar hám oqıw tilin tańlań',
      'Hozirgi kursingiz': 'Házirgi kursıńız',
      'Ta’lim shakli': 'Oqıw túri',
      'Kunduzgi': 'Kúndizgi',
      'Avtomatik': 'Avtomat',
      'Ta’lim yo‘nalishi': 'Oqıw baǵdarı',
      'Ta’lim tili': 'Oqıw tili',
      '2. Ijtimoiy faollik va yillik me’yor': '2. Sociallıq belsendilik hám jıllıq norma',
      'Ijtimoiy faollik bali (0–20, 100 ballik mezon ÷ 5)': 'Sociallıq belsendilik balı (0–20, 100 ball ÷ 5)',
      'Yillik jami kredit me’yori (odatda 60)': 'Jıllıq jámi kredit norması (ádetde 60)',
      'Yillik kontrakt summasi (so‘m, foydani hisoblash uchun)': 'Jıllıq kontrakt summası (swm, paydanı esaplaw ushın)',
      'Buxgalter maslahatlari': 'Buxgalter másláhátleri',
      'Ijtimoiy faollik indeksini 11 ta rasmiy mezon bo‘yicha hisoblash (100 ball ÷ 5)': 'Sociallıq belsendilikti 11 rásmiy mezon boyınsha esaplaw (100 ÷ 5)',
      '3. Dastlabki GPA ni taxmin qilish (kamida 3–4 ta fan)': '3. Dáslepki GPA nı shamalaw (keminde 3–4 pán)',
      '+ Fan qo‘shish': '+ Pán qosıw',
      'Namuna fanlar': 'Úlgi pánler',
      'Fan nomi (ixtiyoriy)': 'Pán atı (ıqtıyarlı)',
      'Kredit': 'Kredit',
      'Ball (0–100)': 'Ball (0–100)',
      'O‘chirish': 'Óshiriw',
      'Intizomiy jazo bor (−15 ball olib tashlanadi)': 'Tártip jazası bar (−15 ball alınıp taslanadı)'
    }
  };

  function applyGrantUiLanguage(root) {
    if (!root) return;
    const lang = document.documentElement.lang || 'uz';
    const dict = GP_UI_I18N[lang] || {};
    root.querySelectorAll('.gpa-card-label, .gpa-card-head h3, .gpa-subjects-top h3, .gpa-field > span, .gp-locked-field > span:first-child, .gp-auto-badge, .gp-social-summary > span:first-child, .gpa-row-field > span, button, .gp-penalty-row span').forEach(el => {
      if (el.children.length > 0) return;
      if (!el.dataset.uzText) el.dataset.uzText = el.textContent.trim();
      const orig = el.dataset.uzText;
      if (lang === 'uz') {
        if (orig) el.textContent = orig;
      } else if (dict[orig]) {
        el.textContent = dict[orig];
      }
    });
  }

  function boot() {
    const root = document.getElementById('grantPrognozRoot');
    if (root) {
      initGrantPrognoz(root).then(() => applyGrantUiLanguage(root));
      new MutationObserver(() => {
        window.TSUEGrantPrognoz?.refreshLanguage?.();
        applyGrantUiLanguage(root);
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
