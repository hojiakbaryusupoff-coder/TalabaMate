(() => {
  'use strict';

  const fmtNum = (val, lang) => new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-US' : 'uz-UZ').format(Math.round(Number(val) || 0));
  const fmtSum = (val, lang) => {
    const unit = lang === 'ru' ? 'сум' : lang === 'en' ? 'UZS' : 'so‘m';
    return `${fmtNum(val, lang)} ${unit}`;
  };

  function normalizeText(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[‘’ʻʼ`']/g, '')
      .replace(/[^\p{L}\p{N}\s%+]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hasAny(norm, words) {
    const tokens = norm.split(' ');
    return words.some(w => (w.length <= 4 && !w.includes(' ')) ? tokens.some(t => t === w || t.startsWith(w + ' ')) : norm.includes(w));
  }

  function detectLang(rawMessage) {
    if (/[а-яё]/i.test(String(rawMessage || ''))) return 'ru';
    const docLang = (typeof document !== 'undefined' && document.documentElement?.lang) ? document.documentElement.lang : 'uz';
    if (docLang === 'ru' || docLang === 'en' || docLang === 'kaa') return docLang;
    const norm = normalizeText(rawMessage);
    if (hasAny(norm, ['hello', 'thanks', 'thank you', 'scholarship', 'tuition', 'deadline', 'discount', 'campus', 'what can you do', 'who are you'])) return 'en';
    return 'uz';
  }

  function readGrantSnapshot() {
    try {
      const raw = localStorage.getItem('tsue-grant-prognoz-v2');
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return null;
      return {
        course: p.course || 2,
        code: p.code || '',
        socialScore: p.socialScore ?? 14,
        subjectsCount: Array.isArray(p.subjects) ? p.subjects.length : 0
      };
    } catch {
      return null;
    }
  }

  function selectedSummary(ctx, lang) {
    if (!ctx || (!ctx.group && !ctx.program && !ctx.annualBaseFee)) return '';
    const parts = [];
    if (ctx.group) parts.push(`${lang === 'ru' ? 'Группа' : lang === 'en' ? 'Group' : 'Guruh'}: ${ctx.group}`);
    if (ctx.program) parts.push(`${lang === 'ru' ? 'Направление' : lang === 'en' ? 'Program' : 'Yo‘nalish'}: ${ctx.program}`);
    if (ctx.annualBaseFee) {
      const disc = ctx.discounted
        ? (lang === 'ru' ? ' (со скидкой 30%)' : lang === 'en' ? ' (with 30% discount)' : ' (30% chegirma bilan)')
        : '';
      parts.push(`${lang === 'ru' ? 'Годовой контракт' : lang === 'en' ? 'Annual tuition' : 'Yillik kontrakt'}: ${fmtSum(ctx.annualBaseFee, lang)}${disc}`);
    }
    const hdr = lang === 'ru' ? 'Ваш текущий выбор:' : lang === 'en' ? 'Your current selection:' : 'Sizning joriy tanlovingiz:';
    return parts.length ? `\n\n📌 ${hdr}\n• ${parts.join('\n• ')}` : '';
  }

  function getCreditsForForm(ctx) {
    const f = String(ctx?.form || '').toLowerCase();
    return (f.includes('sirtqi') || f.includes('kechki')) ? 48 : 60;
  }

  function reply(rawMessage, ctx = {}) {
    const lang = detectLang(rawMessage);
    const norm = normalizeText(rawMessage);

    if (!norm) {
      if (lang === 'ru') return 'Задайте вопрос — помогу по контракту, прогнозу гранта, GPA/retake, стипендии, кампусу или приложению.';
      if (lang === 'en') return 'Ask me anything about TSUE tuition, grant prognosis, GPA/retake, scholarships, campus map, or the app.';
      if (lang === 'kaa') return 'Sorawıńızdı jazıń — kontrakt, grant boljawı, GPA/retake, stipendiya, karta yamasa qosımsha boyınsha dárhal juwap beremen.';
      return 'Savolingizni yozing — kontrakt, grant prognozi, GPA/retake, stipendiya, xarita yoki ilova bo‘yicha darhol javob beraman.';
    }

    const isGreeting = hasAny(norm, [
      'assalom', 'salom', 'aleykum', 'alaykum', 'hayrli', 'xayrli',
      'qalesiz', 'qalaysiz', 'qandaysiz', 'yaxshimisiz', 'nima gap',
      'privet', 'zdravstvuy', 'привет', 'здравств', 'добрый', 'салом',
      'hello', 'hi', 'hey'
    ]);
    const isThanks = hasAny(norm, ['rahmat', 'raxmat', 'tashakkur', 'spasibo', 'спасибо', 'благодар', 'thank', 'baraka top', 'minnatdor']);
    const isBye = hasAny(norm, ['xayr', 'hayr', 'korishguncha', 'poka', 'пока', 'до свидания', 'bye', 'salomat bol']);
    const isAboutBot = hasAny(norm, [
      'kimsan', 'kimsiz', 'nima qila olasan', 'nima qilasan', 'vazifang',
      'qanday yordam', 'sayt haqida', 'bu nima sayt', 'yordam ber',
      'кто ты', 'что умеешь', 'помощь', 'о сайте',
      'who are you', 'what can you do', 'help me', 'about site'
    ]);

    // 1. Grant
    if (hasAny(norm, ['grant', 'ijtimoiy', 'faollik', 'kvota', 'chegara', 'byudjet', 'budjet', 'грант', 'активност', 'квот', 'порог', 'бюджет', 'scholarship', 'quota', 'social'])) {
      if (hasAny(norm, ['stipendiya', 'stipend', 'стипенд']) && !hasAny(norm, ['grant', 'грант', 'квот', 'quota', 'ijtimoiy'])) {
        // let stipend block handle pure stipend questions
      } else {
        const snap = readGrantSnapshot();
        if (lang === 'ru') {
          const extra = snap ? `\n\n📊 Ваше сохранённое состояние: ${snap.course}-й курс, соц. активность ${snap.socialScore}/20 (${snap.subjectsCount} предметов).` : '';
          return `Конкурс на грант в ТГЭУ (2 и 3 курсы) рассчитывается по 100-балльной шкале:\n• Академическая успеваемость (GPA × 16) — до 80 баллов\n• Индекс социальной активности — до 20 баллов (сумма по 11 критериям до 100 ÷ 5; дисциплинарное взыскание −15 баллов)\n\nВ разделе «Прогноз гранта» выберите курс и направление и рассчитайте каждый из 11 критериев.${extra}`;
        }
        if (lang === 'en') {
          const extra = snap ? `\n\n📊 Saved progress: Year ${snap.course}, social activity ${snap.socialScore}/20 (${snap.subjectsCount} subjects).` : '';
          return `TSUE grant reallocation (Years 2 & 3) uses a 100-point scale:\n• Academic GPA (GPA × 16) — up to 80 points\n• Social activity index — up to 20 points (11 official criteria out of 100 ÷ 5; disciplinary penalty −15 points)\n\nOpen "Grant prognosis" to pick your major and calculate all 11 criteria.${extra}`;
        }
        const extra = snap ? `\n\n📊 Sizda saqlangan holat: ${snap.course}-kurs, ijtimoiy faollik ${snap.socialScore}/20 ball (${snap.subjectsCount} ta fan kiritilgan).` : '';
        return `TDIUda 2- va 3-kurslar uchun grant tanlovi 100 ballik tizimda hisoblanadi:\n• Akademik o‘zlashtirish (GPA × 16) — maksimal 80 ball\n• Ijtimoiy faollik indeksi — maksimal 20 ball (11 ta rasmiy mezon bo‘yicha 100 ball yig‘ilib, oxirida 5 ga bo‘linadi; intizomiy jazo bo‘lsa −15 ball ayriladi)\n\n"Grant prognozi" bo‘limida 2- yoki 3-kursingizni, yo‘nalishingizni tanlab, 11 ta faollik mezonini ham bandma-band hisoblashingiz mumkin.${extra}`;
      }
    }

    // 2. Retake & GPA
    if (hasAny(norm, ['retake', 'reteyk', 'qayta oqish', 'qarzdor', 'gpa', 'kredit modul', 'baholash', 'пересдач', 'долг', 'кредит модул', 'оценк', 'credit', 'fail'])) {
      const credits = getCreditsForForm(ctx);
      if (lang === 'ru') {
        let calc = '';
        if (ctx?.annualBaseFee) {
          const per = ctx.annualBaseFee / credits;
          calc = `\n\n📌 По вашему тарифу (${credits} кр./год): 1 кредит = ${fmtSum(per, 'ru')}, 4 кредита = ${fmtSum(per * 4, 'ru')}.`;
        }
        return `Кредитно-модульная система и Retake:\n• 90–100 = 5 | 71–89 = 4 | 60–70 = 3 | ниже 60 = Retake\nФормула retake: (Годовой контракт ÷ Годовые кредиты) × Кредиты предмета (обычно 60 кр. очно, 48 кр. заочно/вечерне).${calc}`;
      }
      if (lang === 'en') {
        let calc = '';
        if (ctx?.annualBaseFee) {
          const per = ctx.annualBaseFee / credits;
          calc = `\n\n📌 For your selected plan (${credits} cr/yr): 1 credit = ${fmtSum(per, 'en')}, 4 credits = ${fmtSum(per * 4, 'en')}.`;
        }
        return `Credit-module & Retake rules:\n• 90–100 = 5 | 71–89 = 4 | 60–70 = 3 | below 60 = Retake\nRetake cost = (Annual tuition ÷ Annual credits) × Subject credits (60 full-time, 48 part-time/evening).${calc}`;
      }
      let calc = '';
      if (ctx?.annualBaseFee) {
        const per = ctx.annualBaseFee / credits;
        calc = `\n\n📌 Joriy tanlovingiz (${ctx.group || ctx.program || 'tarif'}) bo‘yicha:\n• Yillik bazaviy kontrakt: ${fmtSum(ctx.annualBaseFee, 'uz')}\n• 1 kredit narxi (${credits} kredit/yil): ${fmtSum(per, 'uz')}\n• 4 kreditlik fan retake: ${fmtSum(per * 4, 'uz')}`;
      }
      return `Kredit-modul va Retake qoidalari:\n• 90–100 ball = 5 (A’lo)\n• 71–89 ball = 4 (Yaxshi)\n• 60–70 ball = 3 (Qoniqarli)\n• 60 balldan past = Retake (qarzdorlik)\n\nRetake narxi: (Yillik bazaviy kontrakt ÷ Yillik kreditlar soni) × Fan krediti (kunduzgida 60, sirtqi/kechkida 48 kredit).${calc}`;
    }

    // 3. Payment deadlines
    if (hasAny(norm, ['muddat', 'qachon', 'tolov', 'bolib tolash', 'bosqich', 'noyabr', 'dekabr', 'mart', 'may', 'срок', 'оплат', 'этап', 'ноябр', 'декабр', 'март', 'deadline', 'payment', 'installment'])) {
      if (lang === 'ru') {
        return `Этапы оплаты контракта ТГЭУ:\n• 25% — до 15 ноября\n• 50% — до 31 декабря\n• 75% — до 1 марта\n• 100% — до 1 мая\n\nВ «Личном кабинете» и трекере можно вести архив чеков и считать остаток долга.`;
      }
      if (lang === 'en') {
        return `TSUE 4-stage tuition deadlines:\n• 25% — by Nov 15\n• 50% — by Dec 31\n• 75% — by Mar 1\n• 100% — by May 1\n\nUse the Payment Tracker or Personal Cabinet to log receipts and track your remaining balance.`;
      }
      let stages = '• 25% — 15-noyabrgacha\n• 50% — 31-dekabrgacha\n• 75% — 1-martgacha\n• 100% — 1-maygacha';
      if (ctx?.annualBaseFee) {
        const f = ctx.annualBaseFee;
        stages = `• 25% (15-noyabrgacha): ${fmtSum(f * 0.25, 'uz')}\n• 50% (31-dekabrgacha): ${fmtSum(f * 0.5, 'uz')}\n• 75% (1-martgacha): ${fmtSum(f * 0.75, 'uz')}\n• 100% (1-maygacha): ${fmtSum(f, 'uz')}`;
      }
      return `TDIU shartnoma to‘lovlari 4 bosqichda amalga oshiriladi:\n${stages}\n\n"To‘lov kuzatuvchisi" bo‘limida hozirgacha to‘lagan summangizni kiritsangiz, qolgan qarz avtomatik chiqadi.`;
    }

    // 4. Stipend
    if (hasAny(norm, ['stipendiya', 'stipend', 'oylik', 'стипенд', 'месяч', 'allowance'])) {
      if (lang === 'ru') return `Размеры стипендии ТГЭУ:\n• Базовая: 609 584 сум/мес (7 315 008 сум/год)\n• Отличная (+20%): 731 501 сум/мес (8 778 012 сум/год).`;
      if (lang === 'en') return `TSUE monthly stipends:\n• Standard: 609,584 UZS/month (7,315,008 UZS/year)\n• Honors (+20%): 731,501 UZS/month (8,778,012 UZS/year).`;
      return `Hozirgi TDIU stipendiya miqdorlari:\n• Bazaviy stipendiya: oyiga 609 584 so‘m (12 oyda 7 315 008 so‘m)\n• A’lo stipendiya (+20%): oyiga 731 501 so‘m (12 oyda 8 778 012 so‘m).`;
    }

    // 5. 30% discount & 12% tax
    if (hasAny(norm, ['30%', '30 foiz', 'chegirma', 'skidka', 'скидк', 'discount', 'soliq', '12%', '12 foiz', 'налог', 'вычет', 'tax'])) {
      if (lang === 'ru') return `Льготы по контракту:\n• 30% скидка (очная форма): покрывает 4-й и часть 3-го этапа оплаты.\n• 12% налоговый вычет: можно вернуть 12% подоходного налога с официально оплаченной суммы контракта.`;
      if (lang === 'en') return `Tuition benefits:\n• 30% discount (full-time): applies to Stage 4 and remaining Stage 3 payments.\n• 12% income tax refund: claim back 12% tax on tuition paid from official salary.`;
      return `Imtiyozlar:\n• 30% chegirma (kunduzgi bakalavriat): avval 4-bosqichni, ortgani 3-bosqichni qoplaydi.\n• 12% soliq qaytarimi: rasmiy ish haqidan to‘langan kontrakt summasining 12% daromad solig‘ini qaytarib olish mumkin.`;
    }

    // 6. Campus Map / Kabinet / App
    if (hasAny(norm, ['xarita', 'kampus', 'bino', 'korpus', 'карт', 'кампус', 'корпус', 'map', 'campus', 'building', 'kabinet', 'кабинет', 'cabinet', 'ilova', 'ornat', 'установ', 'install', 'приложен', 'app'])) {
      if (lang === 'ru') return `На сайте доступны:\n• «Карта кампуса» — интерактивная схема главного кампуса (корпуса 1, 2, 3, 4, 5, 7, библиотека и общежития №2, №7) со ссылками на Яндекс.Карты.\n• «Личный кабинет» — вход через Google, финансовый паспорт, архив чеков, советы по гранту и отчёт для родителей.\n• Меню → «Установить приложение» (быстрая установка на телефон и компьютер).`;
      if (lang === 'en') return `Available tools:\n• "Campus map" — interactive Main Campus map (Buildings 1–7, Library, Dorms 2 & 7) with Yandex/Google Maps links.\n• "Personal cabinet" — Google sign-in, financial passport, receipt archive, smart grant advice, and 1-click parent report.\n• Menu → "Install app" (quick installation on phone or desktop).`;
      return `Sayt imkoniyatlari:\n• "Kampuslar xaritasi": Asosiy kampusdagi 1, 2, 3, 4, 5, 7-korpuslar, Kutubxona va 2/7-yotoqxonalar Yandex Maps havolalari bilan.\n• "Shaxsiy kabinet": Google bilan kirish, moliyaviy pasport, cheklar arxivi, grant maslahatlari va ota-onaga 1-klik hisobot.\n• Menyu → "Ilovani o‘rnatish" (telefon yoki kompyuterga tezkor o‘rnatish).`;
    }

    if (isThanks) {
      if (lang === 'ru') return 'Пожалуйста! Рад помочь. Если появятся вопросы по контракту, гранту или кампусу — обращайтесь.';
      if (lang === 'en') return "You're welcome! Let me know if you need help with tuition, grants, or the campus map.";
      if (lang === 'kaa') return 'Arzımaydı, hár qashan járdem beriwge tayarman! Jáne sorawıńız bolsa, bemalol jazıń.';
      return 'Arzimaydi, doim yordam berishga tayyorman! Kontrakt, grant yoki o‘qish bo‘yicha yana savolingiz bo‘lsa, bemalol yozing.';
    }

    if (isBye) {
      if (lang === 'ru') return 'До встречи! Успехов в учёбе в ТГЭУ!';
      if (lang === 'en') return 'Goodbye! Best of luck with your studies at TSUE!';
      if (lang === 'kaa') return 'Saw bolıń, oqıwlarıńızda hám grant tańlawlarında tabıslar tileymen!';
      return 'Xayr, o‘qishlaringizda va grant tanlovlarida omad tilayman!';
    }

    if (isGreeting || isAboutBot) {
      const sel = selectedSummary(ctx, lang);
      if (lang === 'ru') return `Здравствуйте! Я виртуальный ассистент **Talaba Mate (ТГЭУ)**. Помогу рассчитать контракт и этапы оплаты, прогноз гранта (GPA + 11 критериев активности), retake, стипендии, налоговый вычет 12% и сориентироваться по кампусу.${sel}`;
      if (lang === 'en') return `Hello! I'm the **Talaba Mate (TSUE)** assistant. I can help with tuition plans, payment deadlines, grant prognosis (GPA + 11 social criteria), retake costs, stipends, 12% tax refunds, and the campus map.${sel}`;
      if (lang === 'kaa') return `Assalawma áleykum! Men **Talaba Mate (TMIU)** virtual járdemshisimen. Kontrakt bahası, 4 basqıshlı tólem, Grant boljawı (GPA + 11 mezon), Retake, stipendiya, 12% salıq jeńilligi, Jeke kabinet hám Kampuslar kartası boyınsha járdem beremen.${sel}`;
      return `Assalomu alaykum! Men **Talaba Mate (TDIU)** virtual yordamchisiman. Sizga kontrakt narxi, 4 bosqichli to‘lov, Grant prognozi (GPA + 11 mezon), Retake, stipendiya, 12% soliq qaytarimi, Shaxsiy kabinet va Kampuslar xaritasi bo‘yicha yordam beraman.${sel}`;
    }

    const sel = selectedSummary(ctx, lang);
    if (lang === 'ru') return `Уточните вопрос — например, спросите про **прогноз гранта**, **стоимость retake**, **сроки оплаты**, **стипендию**, **налог 12%** или **карту кампуса**.${sel}`;
    if (lang === 'en') return `Please clarify your question — ask about **grant prognosis**, **retake cost**, **payment deadlines**, **stipends**, **12% tax refund**, or the **campus map**.${sel}`;
    return `Savolingizni biroz aniqroq yozing — masalan, **grant prognozi**, **retake narxi**, **to‘lov muddatlari**, **stipendiya**, **12% soliq** yoki **kampus xaritasi** haqida so‘rashingiz mumkin.${sel}`;
  }

  window.TSUEAiAssistant = { reply };
})();
