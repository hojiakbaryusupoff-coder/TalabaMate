(() => {
  'use strict';

  // Global lossless 4-language (uz, ru, en, kaa) DOM translator for static HTML & auxiliary modules
  // Skips modules with dedicated i18n (#grantPrognozRoot, #shaxsiyKabinetRoot, #kampuslarMapRoot, #floatingAiCard, .navigation-rail)

  const EXACT = {
    // Sub-tabs (pillNav)
    'Tezkor hisob': ['Быстрый расчёт', 'Quick calc', 'Tez esap'],
    'Bosqichma-bosqich tanlash': ['Пошаговый выбор', 'Step-by-step', 'Basqıshpa-basqısh'],
    'To‘lov kuzatuvchisi': ['Трекер оплаты', 'Payment tracker', 'Tólem baqlawshısı'],
    'Kredit-modul': ['Кредит-модуль', 'Credit-module', 'Kredit-modul'],
    'GPA va Retake': ['GPA и Retake', 'GPA & Retake', 'GPA hám Retake'],
    'Retake tezkor hisobi': ['Расчёт Retake', 'Retake calc', 'Retake esabı'],
    'Narxlar jadvali': ['Таблица цен', 'Price table', 'Baha kestesi'],
    '12% soliq imtiyozi': ['Налоговый вычет 12%', '12% tax refund', '12% salıq jeńilligi'],
    'Ta’lim krediti': ['Образовательный кредит', 'Education loan', 'Bilim krediti'],
    'Statistika': ['Статистика', 'Statistics', 'Statistika'],

    // Header, Auth & FAQ
    'Toshkent davlat iqtisodiyot universiteti': ['Ташкентский государственный экономический университет', 'Tashkent State University of Economics', 'Tashkent mámleketlik ekonomika universiteti'],
    'Kirish': ['Войти', 'Sign in', 'Kiriw'],
    'Google orqali kirish': ['Войти через Google', 'Sign in with Google', 'Google arqalı kiriw'],
    'Talaba': ['Студент', 'Student', 'Student'],
    'Chiqish': ['Выйти', 'Sign out', 'Shıǵıw'],
    'Ma’lumotlar sinxronlangan ✓': ['Данные синхронизированы ✓', 'Data synced ✓', 'Maǵlıwmatlar sinxronlandı ✓'],
    'Yordam / FAQ': ['Помощь / FAQ', 'Help / FAQ', 'Járdem / FAQ'],
    'Yordam va ko‘p so‘raligan savollar': ['Помощь и частые вопросы', 'Help & FAQ', 'Járdem hám jiyi sorawlar'],
    'Yordam va ko‘p so‘raladigan savollar': ['Помощь и частые вопросы', 'Help & FAQ', 'Járdem hám jiyi sorawlar'],
    'Kontrakt summasi qanday aniqlanadi?': ['Как определяется сумма контракта?', 'How is the tuition fee calculated?', 'Kontrakt summası qalay anıqlanadı?'],
    'Guruh kodingizni kiriting yoki ta’lim darajasi, kurs, shakl va yo‘nalishni tanlang. Hisob-kitob xulosasi o‘ng panelda avtomatik shakllanadi.': [
      'Введите код группы или выберите степень, курс, форму и направление. Итог расчёта сформируется справа автоматически.',
      'Enter your group code or select degree, course, study form, and major. The summary updates automatically on the right.',
      'Topar kodıńızdı kiritiń yamasa dáreje, kurs, forma hám baǵdardı tańlań. Esap-kitap nátiyjesi oń panelde avtomat payda boladı.'
    ],
    'To‘lov muddatlari qanday taqsimlangan?': ['Как распределены сроки оплаты?', 'How are payment deadlines split?', 'Tólem múddetleri qalay bólingen?'],
    'Umumiy grafikda yillik summa 4 bosqichga (25%, 50%, 75%, 100%) bo‘linadi. Shartnomangizdagi maxsus muddatlar ustuvor hisoblanadi.': [
      'По общему графику годовая сумма делится на 4 этапа (25%, 50%, 75%, 100%). Индивидуальные сроки в вашем договоре имеют приоритет.',
      'The annual amount is split into 4 milestones (25%, 50%, 75%, 100%). Specific dates in your contract take priority.',
      'Ulıwma grafikte jıllıq summa 4 basqıshqa (25%, 50%, 75%, 100%) bólinedi. Shártnamańızdaǵı arnawlı múddetler tiykarǵı esaplanadı.'
    ],
    '30% chegirma va Retake qanday hisoblanadi?': ['Как рассчитываются скидка 30% и Retake?', 'How are the 30% discount and Retake calculated?', '30% jeńillik hám Retake qalay esaplanadı?'],
    'Kunduzgi bakalavriat bazaviy kontrakti uchun 30% taxminiy chegirma tugmasi mavjud. Qarzdor fanlar bo‘yicha 1 kredit narxi va jami retake summasini «GPA va Retake» bo‘limida hisoblashingiz mumkin.': [
      'Для базового контракта очного бакалавриата доступна кнопка ориентировочной скидки 30%. Стоимость 1 кредита и сумму пересдачи можно рассчитать в разделе «GPA и Retake».',
      'An estimated 30% discount toggle is available for full-time bachelor tuition. Calculate 1-credit cost and total retake fees in «GPA & Retake».',
      'Kúndizgi bakalavriat bazalıq kontraktı ushın 30% shama menen jeńillik túymesi bar. Qarzdar pánler boyınsha 1 kredit bahasın «GPA hám Retake» bóliminde esaplay alasız.'
    ],
    'Qish rejimi': ['Зимний режим', 'Winter mode', 'Qıs rejimi'],
    'Bazani yangilash': ['Обновить базу', 'Refresh database', 'Bazanı jańalaw'],
    'Portal menyusi': ['Меню портала', 'Portal menu', 'Portal menyusı'],
    'Hisob va bulut sinxronizatsiyasi': ['Аккаунт и облачная синхронизация', 'Account & cloud sync', 'Esap hám bultlı sinxronizaciya'],
    'Tezkor amallar': ['Быстрые действия', 'Quick actions', 'Tez ámeller'],
    '📲 Ilovani o‘rnatish': ['📲 Установить приложение', '📲 Install app', '📲 Qosımshanı ornatıw'],
    '⬇ Android (.apk) yuklab olish': ['⬇ Скачать Android (.apk)', '⬇ Download Android (.apk)', '⬇ Android (.apk) júklep alıw'],
    'Toshkent': ['Ташкент', 'Tashkent', 'Tashkent'],
    'Yuklanmoqda…': ['Загрузка…', 'Loading…', 'Júklenbekte…'],
    'Tariflar yuklanmoqda…': ['Загрузка тарифов…', 'Loading tariffs…', 'Tarifler júklenbekte…'],

    // Main calculator (#section-kalkulyator)
    'To‘lov-kontrakt kalkulyatori': ['Калькулятор контракта', 'Tuition Fee Calculator', 'Tólem-kontrakt kalkulyatorı'],
    'Guruh yoki yo‘nalishni tanlang va yillik tarif hamda to‘lov jadvalini ko‘ring.': [
      'Выберите группу или направление, чтобы увидеть годовой тариф и график платежей.',
      'Select your group or major to view annual tuition and the payment schedule.',
      'Topar yamasa baǵdardı tańlań hám jıllıq tarif penen tólem kestesin kóriń.'
    ],
    '1-qadam · Guruh yoki yo‘nalishni tanlash': ['Шаг 1 · Выбор группы или направления', 'Step 1 · Select group or major', '1-qádem · Topar yamasa baǵdardı tańlaw'],
    'Guruh yoki yo‘nalish': ['Группа или направление', 'Group or major', 'Topar yamasa baǵdar'],
    'Guruh kodi (ixtiyoriy)': ['Код группы (необязательно)', 'Group code (optional)', 'Topar kodı (ıqtıyarlı)'],
    'Masalan: I-51/24 yoki I51': ['Например: I-51/24 или I51', 'e.g. I-51/24 or I51', 'Mısalı: I-51/24 yamasa I51'],
    'Guruh kodining bir qismini yozing va ro‘yxatdan tanlang.': ['Введите часть кода группы и выберите из списка.', 'Type part of your group code and pick from the list.', 'Topar kodınıń bir bólegin jazıń hám dizimnen tańlań.'],
    '2-qadam · Yo‘nalish va filtrlar': ['Шаг 2 · Направление и фильтры', 'Step 2 · Major & filters', '2-qádem · Baǵdar hám filtrler'],
    'Yo‘nalish nomi yoki shifri': ['Название или шифр направления', 'Major name or code', 'Baǵdar atı yamasa shifri'],
    'Masalan: Iqtisodiyot, 60410100': ['Например: Экономика, 60410100', 'e.g. Economics, 60410100', 'Mısalı: Ekonomika, 60410100'],
    'Ta’lim darajasi': ['Степень образования', 'Degree level', 'Bilim dárejesi'],
    'Barchasi': ['Все', 'All', 'Bárshesi'],
    'Bakalavriat': ['Бакалавриат', 'Bachelor', 'Bakalavriat'],
    'Magistratura': ['Магистратура', 'Master', 'Magistratura'],
    'Kurs': ['Курс', 'Year / Course', 'Kurs'],
    '1-kurs': ['1-курс', 'Year 1', '1-kurs'],
    '2-kurs': ['2-курс', 'Year 2', '2-kurs'],
    '3-kurs': ['3-курс', 'Year 3', '3-kurs'],
    '4-kurs': ['4-курс', 'Year 4', '4-kurs'],
    '5-kurs': ['5-курс', 'Year 5', '5-kurs'],
    'Ta’lim shakli': ['Форма обучения', 'Study form', 'Bilim alıw forması'],
    'Kunduzgi': ['Очная', 'Full-time', 'Kúndizgi'],
    'Kechki': ['Вечерняя', 'Evening', 'Keshki'],
    'Masofaviy': ['Дистанционная', 'Distance / Online', 'Aralıqtan'],
    'Sirtqi': ['Заочная', 'Part-time', 'Sırtqı'],
    'Ikkinchi oliy': ['Второе высшее', 'Second degree', 'Ekinshi joqarı'],
    'Sirtqi (Tavsiyanoma)': ['Заочная (Рекомендация)', 'Part-time (Recommendation)', 'Sırtqı (Usınısnama)'],
    'Tozalash': ['Очистить', 'Clear', 'Tazalaw'],
    'Hisob-kitob xulosasini ko‘rish': ['Посмотреть итог расчёта', 'View calculation summary', 'Esap-kitap nátiyjesin kóriw'],
    'Barcha yo‘nalishlarni ko‘rish': ['Показать все направления', 'Show all majors', 'Barlıq baǵdarlardı kóriw'],
    'Hisob-kitob xulosasi': ['Итог расчёта', 'Calculation Summary', 'Esap-kitap nátiyjesi'],
    'TDIU rasmiy tarif asosida': ['На основе официальных тарифов ТГЭУ', 'Based on official TSUE tariffs', 'TMIU rásmiy tarifi tiykarında'],
    'PDF / Chop etish': ['PDF / Печать', 'PDF / Print', 'PDF / Basıp shıǵarıw'],
    'Manba: TDIU universitet kengashining 26.08.2026 kungi tarif jadvali.': [
      'Источник: таблица тарифов Совета ТГЭУ от 26.08.2026.',
      'Source: TSUE Academic Council tariff schedule (26.08.2026).',
      'Derek: TMIU universitet keńesiniń 26.08.2026 kúngi tarif kestesi.'
    ],
    'Adminga murojaat': ['Написать администратору', 'Contact admin', 'Adminǵa múrájaat'],

    // Coming soon cards
    'Tez orada': ['Скоро', 'Coming soon', 'Tez arada'],
    'Yo‘nalishingiz va kursingizdagi boshqa talabalarning anonim ballari asosida bu yilgi real raqobat va o‘tish ehtimolini jonli kuzatish.': [
      'Отслеживайте реальную конкуренцию и проходной балл в реальном времени на основе анонимных баллов однокурсников.',
      'Track real-time competition and passing odds based on anonymous scores from peers in your major and year.',
      'Baǵdarıńız hám kursıńızdaǵı basqa studentlerdiń anonim balları tiykarında bıyılǵı real básekini janlı baqlaw.'
    ],
    'HEMIS tizimidagi baholar, kreditlar va davomat ko‘rsatkichlarini qo‘lda kiritmasdan avtomatik sinxronlash.': [
      'Автоматическая синхронизация оценок, кредитов и посещаемости из системы HEMIS без ручного ввода.',
      'Automatically sync your grades, credits, and attendance directly from HEMIS without manual entry.',
      'HEMIS sistemasındaǵı bahalar, kreditler hám qatnastı qoldan kiritpey avtomat sinxronlaw.'
    ],
    'Kontrakt to‘lovidan 12% daromad solig‘ini qaytarib olish uchun tayyor ariza shabloni va talaba chegirmalari.': [
      'Готовый шаблон заявления на возврат 12% подоходного налога с контракта и студенческие скидки.',
      'Ready-to-use 12% income tax refund application template and student partner discounts.',
      'Kontrakt tóleminen 12% dáramat salıǵın qaytarıp alıw ushın tayar arza úlgisi hám student jeńillikleri.'
    ],
    'Banklar, Markaziy bank va xalqaro dasturlardagi stajirovka hamda qo‘shimcha grant imkoniyatlari radari.': [
      'Радар стажировок и дополнительных грантов в коммерческих банках, ЦБ и международных программах.',
      'Live radar for internships and extra grants at commercial banks, the Central Bank, and global programs.',
      'Bankler, Oraylıq bank hám xalıqaralıq baǵdarlamalardaǵı stajirovka hám qosımsha grantlar radarı.'
    ],
    'Yo‘nalish va kurs tanlanganda semestr fanlari va ularning kreditlari avtomatik chiqishi.': [
      'Автоматический вывод предметов семестра и их кредитов при выборе направления и курса.',
      'Automatic display of semester subjects and credits when you select your major and year.',
      'Baǵdar hám kurs tańlanǵanda semestr pánleri hám olardıń kreditleri avtomat shıǵıwı.'
    ],
    'Tanlangan guruh bo‘yicha haftalik dars jadvali, fanlar va auditoriyalar.': [
      'Еженедельное расписание занятий, предметы и аудитории для выбранной группы.',
      'Weekly class schedule, subjects, and rooms for your selected group.',
      'Tańlanǵan topar boyınsha háptelik sabaq kestesi, pánler hám auditoriyalar.'
    ],

    // Wizard (#section-bosqichma-bosqich)
    'Ta’lim turi': ['Тип обучения', 'Degree type', 'Bilim túri'],
    'Fakultet': ['Факультет', 'Faculty', 'Fakultet'],
    'Yo‘nalish': ['Направление', 'Major', 'Baǵdar'],
    'Guruh': ['Группа', 'Group', 'Topar'],
    'Tarif varianti': ['Вариант тарифа', 'Tariff option', 'Tarif variantı'],
    'Fakulteti ko‘rsatilmagan': ['Факультет не указан', 'Faculty not specified', 'Fakulteti kórsetilmegen'],
    'Guruh bog‘lanishi yo‘q': ['Без привязки к группе', 'No group linked', 'Topar baylanısı joq'],
    'Tarif kiritilmagan': ['Тариф не указан', 'Tariff not entered', 'Tarif kiritilmegen'],
    'Bu tanlov uchun bazaviy tarif hali kiritilmagan.': ['Для этого выбора базовый тариф ещё не внесён.', 'Base tariff is not yet available for this selection.', 'Bul tańlaw ushın bazalıq tarif ele kiritilmegen.'],
    'Boshqa tanlov': ['Другой выбор', 'Choose another', 'Basqa tańlaw'],
    'Yillik bazaviy kontrakt': ['Годовой базовый контракт', 'Annual base tuition', 'Jıllıq bazalıq kontrakt'],
    'Kalkulyatorda ochish': ['Открыть в калькуляторе', 'Open in calculator', 'Kalkulyatorda ashıw'],
    'To‘lov grafigi': ['График оплаты', 'Payment schedule', 'Tólem grafigi'],
    'Shartnomangizdagi muddatlar ustuvor.': ['Сроки в вашем договоре имеют приоритет.', 'Dates in your contract take priority.', 'Shártnamańızdaǵı múddetler tiykarǵı.'],
    'Tanlov yo‘li': ['Путь выбора', 'Selection path', 'Tańlaw jolı'],
    'Oldingi bosqichga qayting yoki yangi tanlovni boshlang.': ['Вернитесь на предыдущий шаг или начните новый выбор.', 'Go back a step or start a new selection.', 'Aldınǵı basqıshqa qaytıń yamasa jańa tańlawdı baslań.'],
    'Ayrim tariflar uchun fakultet bog‘lanishi berilmagan. Ular «Fakulteti ko‘rsatilmagan» bandida.': [
      'Для некоторых тарифов факультет не привязан — они находятся в разделе «Факультет не указан».',
      'Some tariffs are not linked to a faculty and appear under «Faculty not specified».',
      'Ayırım tarifler ushın fakultet kórsetilmegen — olar «Fakulteti kórsetilmegen» bóliminde.'
    ],

    // Stats (#section-statistika)
    'Diagramma qiymatlari': ['Значения диаграммы', 'Chart values', 'Diagramma mánisleri'],
    'Diagramma uchun internet kerak. Qiymatlar quyidagi ro‘yxatda.': ['Для графика нужен интернет. Значения показаны ниже.', 'Internet required for chart rendering. Values listed below.', 'Diagramma ushın internet kerek. Mánisler tómendegi dizimde.'],
    'Shakl va daraja bo‘yicha o‘rtacha summa': ['Средняя сумма по форме и степени', 'Average fee by form & degree', 'Forma hám dáreje boyınsha ortasha summa'],
    'Kod': ['Код', 'Code', 'Kod'],
    'Daraja': ['Степень', 'Degree', 'Dáreje'],
    'Shakl': ['Форма', 'Form', 'Forma'],
    'Yillik summa (so‘m)': ['Годовая сумма (сум)', 'Annual amount (UZS)', 'Jıllıq summa (swm)'],
    'CSV yuklab olish': ['Скачать CSV', 'Download CSV', 'CSV júklep alıw'],
    'Filtrlarni tozalash': ['Сбросить фильтры', 'Reset filters', 'Filtrlerdi tazalaw'],
    'Bu tanlov bo‘yicha tarif topilmadi. Filtrlarni o‘zgartirib ko‘ring.': ['По этому фильтру тарифы не найдены. Измените параметры.', 'No tariffs matched these filters. Try adjusting them.', 'Bul tańlaw boyınsha tarif tabılmadı. Filtrlerdi ózgertip kóriń.'],
    'Eng katta yillik summa': ['Максимальный контракт', 'Highest annual fee', 'Eń úlken jıllıq summa'],
    'Eng kichik yillik summa': ['Минимальный контракт', 'Lowest annual fee', 'Eń kishi jıllıq summa'],
    'O‘rtacha yillik summa': ['Средний контракт', 'Average annual fee', 'Ortasha jıllıq summa'],
    'Jami tariflar': ['Всего тарифов', 'Total tariffs', 'Jámi tarifler'],
    'Yo‘nalishlar soni': ['Кол-во направлений', 'Number of majors', 'Baǵdarlar sanı'],
    'Eng qimmat 10 yo‘nalish': ['Топ-10 самых дорогих направлений', 'Top 10 highest-tuition majors', 'Eń qımbat 10 baǵdar'],
    'Eng arzon 10 yo‘nalish': ['Топ-10 самых доступных направлений', 'Top 10 most affordable majors', 'Eń arzan 10 baǵdar'],
    'Ta’lim shakllari bo‘yicha o‘rtacha summa': ['Средняя сумма по формам обучения', 'Average fee by study form', 'Bilim formaları boyınsha ortasha summa'],
    'Ta’lim darajalari bo‘yicha o‘rtacha summa': ['Средняя сумма по степеням', 'Average fee by degree level', 'Dárejeler boyınsha ortasha summa'],
    'Kurslar bo‘yicha o‘rtacha summa': ['Средняя сумма по курсам', 'Average fee by course year', 'Kurslar boyınsha ortasha summa'],
    'Narxlar taqsimoti (so‘m)': ['Распределение цен (сум)', 'Price distribution (UZS)', 'Bahalar bólistiriliwi (swm)'],

    // Tracker (#section-tolov-kuzatuvchisi)
    'Tezkor to‘lov ilovalari': ['Приложения для быстрой оплаты', 'Quick payment apps', 'Tez tólem qosımshaları'],
    'Click orqali to‘lash': ['Оплатить через Click', 'Pay via Click', 'Click arqalı tólew'],
    'Payme orqali to‘lash': ['Оплатить через Payme', 'Pay via Payme', 'Payme arqalı tólew'],
    'Zoomrad orqali to‘lash': ['Оплатить через Zoomrad', 'Pay via Zoomrad', 'Zoomrad arqalı tólew'],
    'Click ilovasi · my.click.uz': ['Приложение Click · my.click.uz', 'Click app · my.click.uz', 'Click qosımshası · my.click.uz'],
    'Payme ilovasi · payme.uz': ['Приложение Payme · payme.uz', 'Payme app · payme.uz', 'Payme qosımshası · payme.uz'],
    'Zoomrad ilovasi (Google Play)': ['Приложение Zoomrad (Google Play)', 'Zoomrad app (Google Play)', 'Zoomrad qosımshası (Google Play)'],
    'Zoomrad ilovasi · zoomrad.uz': ['Приложение Zoomrad · zoomrad.uz', 'Zoomrad app · zoomrad.uz', 'Zoomrad qosımshası · zoomrad.uz'],
    'Mening guruhimni tanlash': ['Выбрать мою группу', 'Select my group', 'Meniń toparımdı tańlaw'],
    'Mening guruhim: tanlang…': ['Моя группа: выберите…', 'My group: select…', 'Meniń toparım: tańlań…'],
    '1 bosishda guruhingiz tarifini oching': ['Откройте тариф группы в 1 клик', 'Open your group tariff in 1 click', '1 basıwda toparıńız tarifin ashıń'],
    'Guruhingizni tanlang — keyingi safar 1 bosishda ochiladi.': ['Выберите группу — в следующий раз откроется в 1 клик.', 'Select your group to open it in 1 click next time.', 'Toparıńızdı tańlań — kelesi sapar 1 basıwda ashıladı.'],
    'Jami to‘langan': ['Всего оплачено', 'Total paid', 'Jámi tólengen'],
    'Qolgan qarz': ['Остаток долга', 'Remaining balance', 'Qalǵan qarız'],
    'Bajarildi': ['Выполнено', 'Completed', 'Orınlandı'],
    'Sana': ['Дата', 'Date', 'Sáne'],
    'To‘lov sanasi': ['Дата оплаты', 'Payment date', 'Tólem sánesi'],
    'Summa (so‘m)': ['Сумма (сум)', 'Amount (UZS)', 'Summa (swm)'],
    'To‘lov tizimi': ['Платёжная система', 'Payment method', 'Tólem sisteması'],
    'Chek raqami / izoh': ['Номер чека / заметка', 'Receipt # / note', 'Chek nomeri / túsinik'],
    'Chek rasmi (ixtiyoriy)': ['Фото чека (необязательно)', 'Receipt photo (optional)', 'Chek súwreti (ıqtıyarlı)'],
    'Chek qo‘shish': ['Добавить чек', 'Add receipt', 'Chek qosıw'],
    'Rasm yuklashga tayyor': ['Фото готово к загрузке', 'Image ready to upload', 'Súwret júklewge tayar'],
    'Rasmni olib tashlash': ['Удалить фото', 'Remove image', 'Súwretti alıp taslaw'],
    'Kalkulyatorga o‘tkazish': ['Перенести в калькулятор', 'Open in calculator', 'Kalkulyatorǵa ótkeriw'],
    'Barcha cheklarni o‘chirish': ['Удалить все чеки', 'Delete all receipts', 'Barlıq cheklerdi óshiriw'],
    'Chek o‘chirildi.': ['Чек удалён.', 'Receipt deleted.', 'Chek óshirildi.'],
    'Chek saqlandi.': ['Чек сохранён.', 'Receipt saved.', 'Chek saqlandı.'],
    'Barcha cheklar o‘chirildi.': ['Все чеки удалены.', 'All receipts deleted.', 'Barlıq chekler óshirildi.'],
    'Qoldiqni ko‘rish uchun kalkulyatorda tarif tanlang.': ['Выберите тариф в калькуляторе, чтобы увидеть остаток.', 'Select a tariff in the calculator to view remaining balance.', 'Qaldıqtı kóriw ushın kalkulyatorda tarif tańlań.'],
    'O‘chirish': ['Удалить', 'Delete', 'Óshiriw'],
    'To‘lov cheki': ['Платёжный чек', 'Payment receipt', 'Tólem cheki'],

    // Extras (Super-kontrakt, Kredit-modul, Ta'lim krediti, 12% soliq)
    'Guruh bo‘yicha qidirish va tanlash': ['Поиск и выбор по группе', 'Search & select by group', 'Topar boyınsha izlew hám tańlaw'],
    'Guruh kodi (masalan: FFT-41/26), fakultet yoki yo‘nalish yozing…': ['Введите код группы (напр. FFT-41/26), факультет или направление…', 'Enter group code (e.g. FFT-41/26), faculty, or major…', 'Topar kodı (mısalı: FFT-41/26), fakultet yamasa baǵdar jazıń…'],
    'Mos guruh topilmadi. Filtrlarni tozalab ko‘ring.': ['Подходящая группа не найдена. Сбросьте фильтры.', 'No matching group found. Try clearing filters.', 'Sáykes topar tabılmadı. Filtrlerdi tazalap kóriń.'],
    'Bazaviy kontrakt (1×)': ['Базовый контракт (1×)', 'Base tuition (1×)', 'Bazalıq kontrakt (1×)'],
    'Barobar': ['Коэффициент', 'Multiplier', 'Ese'],
    '4,05 ballgacha · ssenariylar': ['До 4,05 балла · сценарии', 'Up to 4.05 pts · scenarios', '4,05 ballǵa shekem · scenariyler'],
    '4,05 balldan ortiq · ssenariylar': ['Свыше 4,05 балла · сценарии', 'Above 4.05 pts · scenarios', '4,05 balldan joqarı · scenariyler'],
    'Super-kontrakt bo‘yicha rasmiy ma’lumot': ['Официальная информация по супер-контракту', 'Official super-contract guidelines', 'Super-kontrakt boyınsha rásmiy maǵlıwmat'],
    'Tanlanmagan': ['Не выбрано', 'Not selected', 'Tańlanmaǵan'],
    'Hisoblash uchun guruh yoki yo‘nalishni tanlang va barobarni kiriting.': ['Для расчёта выберите группу или направление и введите коэффициент.', 'Select a group or major and enter a multiplier to calculate.', 'Esaplaw ushın topar yamasa baǵdardı tańlań hám eseni kiritiń.'],
    'Bir kredit narxi stipendiyasiz yillik kontraktni yillik kreditlar soniga bo‘lish orqali hisoblanadi.': [
      'Стоимость 1 кредита рассчитывается делением годового контракта без стипендии на годовое количество кредитов.',
      'Cost per credit is calculated by dividing annual tuition (without stipend) by annual credits.',
      'Bir kredit bahası stipendiyasız jıllıq kontrakttı jıllıq kreditler sanına bóliw arqalı esaplanadı.'
    ],
    'Yillik kreditlar': ['Годовые кредиты', 'Annual credits', 'Jıllıq kreditler'],
    'Har bir fan krediti': ['Кредитов за предмет', 'Credits per subject', 'Hár bir pán krediti'],
    'Qarzdor fanlar soni': ['Кол-во задолженностей', 'Failed subjects count', 'Qarzdar pánler sanı'],
    'Asosiy kalkulyatorda ochish': ['Открыть в основном калькуляторе', 'Open in main calculator', 'Tiykarǵı kalkulyatorda ashıw'],
    'Tarif va kredit sonlarini kiriting.': ['Введите тариф и количество кредитов.', 'Enter tariff and credit counts.', 'Tarif hám kredit sanların kiritiń.'],
    'Vazirlar Mahkamasining 824-son qarori': ['Постановление Кабмина № 824', 'Cabinet Resolution No. 824', 'Ministrler Kabinetiniń 824-sanlı qararı'],
    'Kredit rejimi': ['Режим кредита', 'Loan mode', 'Kredit rejimi'],
    'Standart': ['Стандарт', 'Standard', 'Standart'],
    'Xotin-qizlar uchun · 0%': ['Для девушек · 0%', 'For women · 0%', 'Hayal-qızlar ushın · 0%'],
    'Yillik stavka (%)': ['Годовая ставка (%)', 'Annual rate (%)', 'Jıllıq stavka (%)'],
    'O‘qish yillari': ['Лет обучения', 'Study years', 'Oqıw jılları'],
    'Qaytarish oylari': ['Месяцев погашения', 'Repayment months', 'Qaytarıw ayları'],
    'Rasmiy tartibda asosiy qarzni qaytarish o‘qish tugaganidan keyingi yettinchi oydan boshlanadi.': [
      'По официальным правилам погашение основного долга начинается с 7-го месяца после окончания учёбы.',
      'Officially, principal repayment begins in the 7th month after graduation.',
      'Rásmiy tártipte tiykarǵı qarızdı qaytarıw oqıw pitkennen keyingi jetinshi aydan baslanadı.'
    ],
    'Ta’lim krediti tartibi': ['Порядок образовательного кредита', 'Education loan rules', 'Bilim krediti tártibi'],
    'Markaziy bank stavkasi': ['Ставка Центрального банка', 'Central Bank rate', 'Oraylıq bank stavkası'],
    'Ta’lim kreditini olish bo‘yicha qisqa yo‘riqnoma': ['Краткая инструкция по получению кредита', 'Quick guide to applying for an education loan', 'Bilim kreditin alıw boyınsha qısqa kórsetpe'],
    'Kimlar olishi mumkin:': ['Кто может получить:', 'Who is eligible:', 'Kimler ala aladı:'],
    'Kunduzgi ta’limda kontrakt asosida o‘qiydigan barcha kurs talabalari.': ['Все студенты очной формы обучения на контрактной основе.', 'All full-time contract-basis students across all years.', 'Kúndizgi tálimde kontrakt tiykarında oqıytuǵın barlıq kurs studentleri.'],
    'Shartlari:': ['Условия:', 'Terms:', 'Shártleri:'],
    '0% foizsiz': ['0% беспроцентно', '0% interest-free', '0% percentsiz'],
    'Kerakli hujjatlar:': ['Необходимые документы:', 'Required documents:', 'Kerekli hújjetler:'],
    'Ariza yuborish:': ['Подача заявки:', 'How to apply:', 'Arza jiberiw:'],
    'my.gov.uz orqali ariza berish': ['Подать заявку через my.gov.uz', 'Apply via my.gov.uz', 'my.gov.uz arqalı arza beriw'],
    'Eng ommabop banklardagi ta’lim kreditlari': ['Образовательные кредиты в популярных банках', 'Education loans at popular banks', 'Eń tanımal banklerdegi bilim kreditleri'],
    'Batafsil / Ariza': ['Подробнее / Заявка', 'Details / Apply', 'Tolıǵıraq / Arza'],
    'Imtiyozli': ['Льготный', 'Preferential', 'Jeńillikli'],
    'Eslatma: foiz stavkalari va bank shartlari o‘zgarishi mumkin, yakuniy shartlarni tanlangan bank sahifasidan tekshiring.': [
      'Примечание: ставки и условия банков могут меняться — проверяйте актуальные условия на сайте банка.',
      'Note: rates and bank terms may change; verify final terms on the chosen bank’s website.',
      'Esletpe: procent stavkaları hám bank shártleri ózgeriwi múmkin, aqırǵı shártlerdi bank betinen tekseriń.'
    ],
    'Kim ariza bera oladi?': ['Кто может подать заявление?', 'Who can apply?', 'Kim arza bere aladı?'],
    'O‘z kontraktini to‘lagan talaba.': ['Студент, оплативший свой контракт.', 'A student who paid their own tuition.', 'Óz kontraktın tólegen student.'],
    'Farzandining kontraktini to‘lagan ota yoki ona.': ['Родитель, оплативший контракт ребёнка.', 'A parent who paid their child’s tuition.', 'Perzentiniń kontraktın tólegen ata yamasa ana.'],
    '26 yoshga to‘lmagan turmush o‘rtog‘ining kontraktini to‘lagan shaxs.': ['Супруг(а), оплативший(ая) контракт супруга до 26 лет.', 'Spouse who paid tuition for a partner under 26.', '26 jasqa tolmaǵan joldasınıń kontraktın tólegen shaxs.'],
    'Bitta PDF uchun hujjatlar': ['Документы для единого PDF', 'Documents for single PDF', 'Bir PDF ushın hújjetler'],
    'To‘lov-kontrakt shartnomasi.': ['Договор об оплате контракта.', 'Tuition contract agreement.', 'Tólem-kontrakt shártnaması.'],
    'Arizaga tegishli to‘lov cheklari yoki bank to‘lov hujjatlari.': ['Платёжные чеки или банковские квитанции.', 'Payment receipts or bank transfer slips.', 'Arzaǵa tiyisli tólem chekleri yamasa bank hújjetleri.'],
    'Ariza yuborish': ['Подача заявления', 'Submit application', 'Arza jiberiw'],
    'Soliq qo‘mitasi yo‘riqnomasi': ['Инструкция Налогового комитета', 'Tax Committee guide', 'Salıq komiteti kórsetpesi'],
    '378-modda bo‘yicha izoh': ['Комментарий к статье 378', 'Article 378 reference', '378-statya boyınsha túsinik'],

    // GPA & Retake (#section-gpa-retake)
    'Joriy GPA': ['Текущий GPA', 'Current GPA', 'Házirgi GPA'],
    '1 kredit narxi': ['Стоимость 1 кредита', 'Cost of 1 credit', '1 kredit bahası'],
    'Qarzdorlik (Retake)': ['Задолженность (Retake)', 'Failed credits (Retake)', 'Qarzdarlıq (Retake)'],
    'Jami Retake to‘lovi': ['Итого к оплате за Retake', 'Total Retake fee', 'Jámi Retake tólemi'],
    'Qarzdorlik yo‘q': ['Задолженности нет', 'No failed subjects', 'Qarzdarlıq joq'],
    'Barcha fanlardan o‘tilgan': ['Все предметы сданы', 'All subjects passed', 'Barlıq pánlerden ótilgen'],
    '1. Yillik kreditni aniqlash': ['1. Определение годовых кредитов', '1. Determine annual credits', '1. Jıllıq kreditti anıqlaw'],
    'Yillik kreditni aniqlash usuli': ['Способ расчёта годовых кредитов', 'Annual credit method', 'Jıllıq kreditti anıqlaw usılı'],
    'Fanlarimdan aniqla': ['По моим предметам', 'From my subjects', 'Pánlerimnen anıqla'],
    'Qo‘lda kiritish': ['Ввести вручную', 'Manual entry', 'Qoldan kiritiw'],
    'Ta’lim shakli va davomiyligi': ['Форма обучения и длительность', 'Study form & duration', 'Bilim forması hám dawamlılıǵı'],
    'Semestr fanlari jami × 2 = yillik kredit': ['Кредиты семестра × 2 = в год', 'Semester credits × 2 = annual', 'Semestr pánleri jámi × 2 = jıllıq kredit'],
    'Yillik kreditlar sonini kiriting': ['Введите годовые кредиты', 'Enter annual credits', 'Jıllıq kreditler sanın kiritiń'],
    '2. Kontrakt va o‘tish bali': ['2. Контракт и проходной балл', '2. Tuition & passing score', '2. Kontrakt hám ótiw balı'],
    'Yillik bazaviy (stipendiyasiz) kontrakt (so‘m)': ['Годовой базовый контракт без стипендии (сум)', 'Annual base tuition without stipend (UZS)', 'Jıllıq bazalıq (stipendiyasız) kontrakt (swm)'],
    'Minimal o‘tish bali': ['Минимальный проходной балл', 'Minimum passing score', 'Minimal ótiw balı'],
    '3. Semestr fanlari ro‘yxati': ['3. Список предметов семестра', '3. Semester subjects list', '3. Semestr pánleri dizimi'],
    'Har bir fan nomi, krediti va 0–100 oraliqdagi balini kiriting yoki tahrirlang.': [
      'Введите или измените название предмета, кредиты и балл (0–100).',
      'Enter or edit each subject’s name, credits, and score (0–100).',
      'Hár bir pán atın, kreditin hám 0–100 aralıǵındaǵı balın kiritiń yamasa ózgertiń.'
    ],
    'Namuna fanlar': ['Примеры предметов', 'Sample subjects', 'Úlgi pánler'],
    'Yangi fan nomi': ['Название предмета', 'New subject name', 'Jańa pán atı'],
    'Fan nomi': ['Предмет', 'Subject', 'Pán atı'],
    'Kredit': ['Кредит', 'Credits', 'Kredit'],
    'Ball (0–100)': ['Балл (0–100)', 'Score (0–100)', 'Ball (0–100)'],
    '+ Fan qo‘shish': ['+ Добавить предмет', '+ Add subject', '+ Pán qosıw'],
    'Hozircha fanlar kiritilmagan. Yuqoridagi forma orqali fan qo‘shing yoki «Namuna fanlar» tugmasini bosing.': [
      'Предметы пока не добавлены. Добавьте их выше или нажмите «Примеры предметов».',
      'No subjects added yet. Add subjects above or click «Sample subjects».',
      'Házirshe pánler kiritilmegen. Joqarıdaǵı forma arqalı qosıń yamasa «Úlgi pánler»di basıń.'
    ],

    // Portal (Stipendiya & Narxlar jadvali)
    'Yo‘nalish yoki shifr bo‘yicha tezkor qidirish': ['Быстрый поиск по направлению или шифру', 'Quick search by major or code', 'Baǵdar yamasa shifr boyınsha tez izlew'],
    'Stipendiya turi': ['Тип стипендии', 'Stipend type', 'Stipendiya túri'],
    'Bazaviy stipendiya (609 584 so‘m/oy)': ['Базовая стипендия (609 584 сум/мес)', 'Base stipend (609,584 UZS/mo)', 'Bazalıq stipendiya (609 584 swm/ay)'],
    'A’lo stipendiya (+20% — 731 501 so‘m/oy)': ['Отличная стипендия (+20% — 731 501 сум/мес)', 'Honors stipend (+20% — 731,501 UZS/mo)', 'A’lo stipendiya (+20% — 731 501 swm/ay)'],
    'Boshqa miqdor (qo‘lda)': ['Другая сумма (вручную)', 'Custom amount (manual)', 'Basqa muǵdar (qoldan)'],
    'Oylik stipendiya (so‘m)': ['Ежемесячная стипендия (сум)', 'Monthly stipend (UZS)', 'Aylıq stipendiya (swm)'],
    '1-variant · Asosiy': ['Вариант 1 · Базовый', 'Option 1 · Base', '1-variant · Tiykarǵı'],
    'Stipendiyasiz kontrakt': ['Контракт без стипендии', 'Tuition without stipend', 'Stipendiyasız kontrakt'],
    'Yillik sof o‘qish to‘lovi. Stipendiya ajratilmaydi, dastlabki kontrakt yuklamasi pastroq.': [
      'Чистая стоимость обучения за год. Стипендия не выплачивается, начальный платёж ниже.',
      'Net annual tuition. No stipend included, keeping upfront contract payments lower.',
      'Jıllıq taza oqıw tólemi. Stipendiya berilmeydi, dáslepki kontrakt júklemesi tómenirek.'
    ],
    'Choraklik (25%)': ['За этап (25%)', 'Quarterly (25%)', 'Shereklik (25%)'],
    'Yillik stipendiya qaytimi': ['Годовой возврат стипендии', 'Annual stipend return', 'Jıllıq stipendiya qaytımı'],
    'Sof yillik xarajat': ['Чистый годовой расход', 'Net annual cost', 'Taza jıllıq shıǵın'],
    '2-variant · Stipendiyali': ['Вариант 2 · Со стипендией', 'Option 2 · With stipend', '2-variant · Stipendiyalı'],
    'Stipendiyali kontrakt': ['Контракт со стипендией', 'Tuition with stipend', 'Stipendiyalı kontrakt'],
    'Shartnomaga 12 oylik stipendiya jamg‘armasi qo‘shiladi va har oy talaba kartasiga qaytariladi.': [
      'В контракт добавляется годовой фонд стипендии (12 мес.), который возвращается на карту студента каждый месяц.',
      'A 12-month stipend fund is added to the contract and paid back to the student card monthly.',
      'Shártnamaǵa 12 aylıq stipendiya qorı qosıladı hám hár ay student kartasına qaytarıladı.'
    ],
    '12 oyda qaytadigan stipendiya': ['Возврат за 12 месяцев', 'Returned over 12 months', '12 ayda qaytatugın stipendiya'],
    'Sof yillik xarajat (qaytimdan so‘ng)': ['Чистый расход (после возврата)', 'Net annual cost (after return)', 'Taza jıllıq shıǵın (qaytımnan soń)'],
    'Bosqichma-bosqich to‘lovlar farqi': ['Разница по этапам оплаты', 'Installment difference', 'Basqıshpa-basqısh tólemler parqı'],
    'Bosqich': ['Этап', 'Stage', 'Basqısh'],
    'Muddat': ['Срок', 'Deadline', 'Múddet'],
    'Stipendiyasiz': ['Без стипендии', 'Without stipend', 'Stipendiyasız'],
    'Stipendiyali': ['Со стипендией', 'With stipend', 'Stipendiyalı'],
    'Farq (ustama)': ['Разница', 'Difference', 'Parq (ústeme)'],
    'Mos yo‘nalish topilmadi.': ['Подходящее направление не найдено.', 'No matching major found.', 'Sáykes baǵdar tabılmadı.'],
    'Kontrakt narxlari jadvali': ['Таблица цен контракта', 'Tuition price table', 'Kontrakt bahaları kestesi'],
    'Qidiruv (yo‘nalish yoki shifr)': ['Поиск (направление или шифр)', 'Search (major or code)', 'Izlew (baǵdar yamasa shifr)'],
    'Saralash': ['Сортировка', 'Sort by', 'Saralaw'],
    'Alifbo bo‘yicha': ['По алфавиту', 'Alphabetical', 'Álipbe boyınsha'],
    'Arzonidan qimmatiga': ['От дешёвых к дорогим', 'Lowest to highest', 'Arzanınan qımbatına'],
    'Qimmatidan arzoniga': ['От дорогих к дешёвым', 'Highest to lowest', 'Qımbatınan arzanına'],
    'Jadvalni CSV yuklash': ['Скачать таблицу в CSV', 'Download table CSV', 'Kesteni CSV júklew'],
    'Shifr': ['Шифр', 'Code', 'Shifr'],
    'Yo‘nalish nomi': ['Направление', 'Major name', 'Baǵdar atı'],
    'Yillik kontrakt': ['Годовой контракт', 'Annual tuition', 'Jıllıq kontrakt'],
    '25% bosqich': ['Этап 25%', '25% stage', '25% basqısh'],
    'Amal': ['Действие', 'Action', 'Ámel'],
    'Mos keladigan tarif topilmadi.': ['Подходящих тарифов не найдено.', 'No matching tariffs found.', 'Sáykes keletuǵın tarif tabılmadı.'],
    'Tanlash': ['Выбрать', 'Select', 'Tańlaw'],
    'To‘lov-kontrakt kalkulyatoriga': ['К калькулятору контракта', 'Go to tuition calculator', 'Tólem-kontrakt kalkulyatorına']
  };

  const REGEX_RULES = [
    [
      /^Jami (\d+)% · (.+)$/,
      [
        (_, p, t) => `Итого ${p}% · ${t}`,
        (_, p, t) => `Total ${p}% · ${t}`,
        (_, p, t) => `Jámi ${p}% · ${t}`
      ]
    ],
    [
      /^(\d+) ta mos variant$/,
      [
        (_, n) => `${n} подходящих вариантов`,
        (_, n) => `${n} matching options`,
        (_, n) => `${n} sáykes variant`
      ]
    ],
    [
      /^(\d+) ta tarif · CSV tanlangan tarif qatorlarini yuklaydi$/,
      [
        (_, n) => `${n} тарифов · CSV выгрузит выбранные строки`,
        (_, n) => `${n} tariffs · CSV exports filtered rows`,
        (_, n) => `${n} tarif · CSV tańlanǵan qatarlardı júkleydi`
      ]
    ],
    [
      /^(\d[\d\s\u00a0]*) ta tarif ko‘rsatilmoqda$/,
      [
        (_, n) => `Показано тарифов: ${n}`,
        (_, n) => `Showing ${n} tariffs`,
        (_, n) => `${n} tarif kórsetilmekte`
      ]
    ],
    [
      /^Kalkulyatordan olish \((.+)\)$/,
      [
        (_, v) => `Взять из калькулятора (${v})`,
        (_, v) => `Import from calculator (${v})`,
        (_, v) => `Kalkulyatordan alıw (${v})`
      ]
    ],
    [
      /^(\d+(?:\.\d+)?) kredit\/yil asosida$/,
      [
        (_, c) => `Из расчёта ${c} кредитов/год`,
        (_, c) => `Based on ${c} credits/year`,
        (_, c) => `${c} kredit/jıl tiykarında`
      ]
    ],
    [
      /^(\d+) ta fan · (\d+(?:\.\d+)?) kredit$/,
      [
        (_, f, c) => `${f} предметов · ${c} кредитов`,
        (_, f, c) => `${f} subjects · ${c} credits`,
        (_, f, c) => `${f} pán · ${c} kredit`
      ]
    ],
    [
      /^O‘tish bali: (\d+) ball$/,
      [
        (_, s) => `Проходной балл: ${s}`,
        (_, s) => `Passing score: ${s} pts`,
        (_, s) => `Ótiw balı: ${s} ball`
      ]
    ],
    [
      /^(\d+) ta qarzdor fan uchun to‘lov$/,
      [
        (_, n) => `Оплата за ${n} задолженности`,
        (_, n) => `Fee for ${n} failed subjects`,
        (_, n) => `${n} qarzdar pán ushın tólem`
      ]
    ],
    [
      /^(\d+(?:\.\d+)?) kredit\/yil$/,
      [
        (_, c) => `${c} кредитов/год`,
        (_, c) => `${c} credits/year`,
        (_, c) => `${c} kredit/jıl`
      ]
    ],
    [
      /^Semestr kreditlari: (\d+(?:\.\d+)?) × 2 = (\d+(?:\.\d+)?) kredit\/yil$/,
      [
        (_, s, y) => `Кредиты семестра: ${s} × 2 = ${y} кредитов/год`,
        (_, s, y) => `Semester credits: ${s} × 2 = ${y} credits/year`,
        (_, s, y) => `Semestr kreditleri: ${s} × 2 = ${y} kredit/jıl`
      ]
    ],
    [
      /^Baholash: 90–100 → 5 · 71–89 → 4 · (\d+)–70 → 3 · <(\d+) → 2 \(Retake\)$/,
      [
        (_, a, b) => `Оценка: 90–100 → 5 · 71–89 → 4 · ${a}–70 → 3 · <${b} → 2 (Retake)`,
        (_, a, b) => `Grading: 90–100 → 5 · 71–89 → 4 · ${a}–70 → 3 · <${b} → 2 (Retake)`,
        (_, a, b) => `Bahalaw: 90–100 → 5 · 71–89 → 4 · ${a}–70 → 3 · <${b} → 2 (Retake)`
      ]
    ],
    [
      /^(\d+) ball · (\d+(?:\.\d+)?) kredit$/,
      [
        (_, s, c) => `${s} б. · ${c} кредитов`,
        (_, s, c) => `${s} pts · ${c} credits`,
        (_, s, c) => `${s} ball · ${c} kredit`
      ]
    ],
    [
      /^Baho: (\d+) · (\d+(?:\.\d+)?) kredit$/,
      [
        (_, g, c) => `Оценка: ${g} · ${c} кредитов`,
        (_, g, c) => `Grade: ${g} · ${c} credits`,
        (_, g, c) => `Baha: ${g} · ${c} kredit`
      ]
    ],
    [
      /^Baho: (\d+)$/,
      [
        (_, g) => `Оценка: ${g}`,
        (_, g) => `Grade: ${g}`,
        (_, g) => `Baha: ${g}`
      ]
    ],
    [
      /^Taxminiy jami \(([\d.]+)×\) · (.+)$/,
      [
        (_, m, a) => `Итого (${m}×) · ${a}`,
        (_, m, a) => `Estimated total (${m}×) · ${a}`,
        (_, m, a) => `Shama menen jámi (${m}×) · ${a}`
      ]
    ],
    [
      /^1 kredit · (.+)$/,
      [
        (_, a) => `1 кредит · ${a}`,
        (_, a) => `1 credit · ${a}`,
        (_, a) => `1 kredit · ${a}`
      ]
    ],
    [
      /^✓ Mening guruhim: (.+)$/,
      [
        (_, g) => `✓ Моя группа: ${g}`,
        (_, g) => `✓ My group: ${g}`,
        (_, g) => `✓ Meniń toparım: ${g}`
      ]
    ],
    [
      /^📌 Mening guruhim: (.+)$/,
      [
        (_, g) => `📌 Моя группа: ${g}`,
        (_, g) => `📌 My group: ${g}`,
        (_, g) => `📌 Meniń toparım: ${g}`
      ]
    ],
    [
      /^(.+) ni saqlash$/,
      [
        (_, g) => `Сохранить ${g}`,
        (_, g) => `Save ${g}`,
        (_, g) => `${g} ni saqlaw`
      ]
    ],
    [
      /^(\d+) ta guruh mos kelmoqda — kod, fakultet yoki yo‘nalish bo‘yicha qidiring\.$/,
      [
        (_, n) => `Найдено групп: ${n} — ищите по коду, факультету или направлению.`,
        (_, n) => `${n} groups match — search by code, faculty, or major.`,
        (_, n) => `${n} topar sáykes kelmekte — kod, fakultet yamasa baǵdar boyınsha izleń.`
      ]
    ],
    [
      /^Tanlangan guruh: (.+)$/,
      [
        (_, rest) => `Выбранная группа: ${rest}`,
        (_, rest) => `Selected group: ${rest}`,
        (_, rest) => `Tańlanǵan topar: ${rest}`
      ]
    ],
    [
      /^(\d+)-ball$/,
      [
        (_, n) => `${n} б.`,
        (_, n) => `${n} pts`,
        (_, n) => `${n} ball`
      ]
    ],
    [
      /^(\d+) ball$/,
      [
        (_, n) => `${n} б.`,
        (_, n) => `${n} pts`,
        (_, n) => `${n} ball`
      ]
    ]
  ];

  const SKIP_SELECTOR = '#grantPrognozRoot, #shaxsiyKabinetRoot, #adminPanelRoot, #kampuslarMapRoot, #floatingAiCard, #headerPageTitle, #legalFooterBar, .section-pill-nav, [data-section-view] > h2, .navigation-rail, .mobile-bottom-nav, .lang-segmented, script, style, svg';
  const origText = new WeakMap();
  const translatedText = new WeakSet();
  const origAttrs = new WeakMap();
  const translatedAttrs = new WeakMap();

  function getLangIdx(lang) {
    if (lang === 'ru') return 0;
    if (lang === 'en') return 1;
    if (lang === 'kaa') return 2;
    return -1;
  }

  function translateString(raw, langIdx) {
    if (langIdx < 0 || !raw) return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;

    let translated = null;
    if (EXACT[trimmed]) {
      translated = EXACT[trimmed][langIdx];
    } else {
      for (const [rx, builders] of REGEX_RULES) {
        const m = trimmed.match(rx);
        if (m) {
          translated = builders[langIdx](...m);
          break;
        }
      }
    }
    if (!translated) return null;
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    return lead + translated + trail;
  }

  let applying = false;
  let rafId = null;
  let hasTranslatedBefore = false;
  const pendingRoots = new Set();

  function applyGlobalI18n(customRoots) {
    if (applying) return;
    const lang = document.documentElement.lang || 'uz';
    const idx = getLangIdx(lang);
    if (idx < 0 && !hasTranslatedBefore) return;
    if (idx >= 0) hasTranslatedBefore = true;

    applying = true;
    try {
      const roots = Array.isArray(customRoots) && customRoots.length
        ? customRoots.filter(r => r && r.isConnected)
        : [
            document.querySelector('.site-header'),
            document.querySelector('main'),
            document.getElementById('faqDialog'),
            document.getElementById('sectionDrawer')
          ].filter(Boolean);

      const incremental = Array.isArray(customRoots) && customRoots.length > 0;

      for (const root of roots) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            const p = node.parentElement;
            if (!p || p.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
            if (incremental) {
              const sec = p.closest('[data-section-view][hidden]');
              if (sec) return NodeFilter.FILTER_REJECT;
            }
            if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_SKIP;
            return NodeFilter.FILTER_ACCEPT;
          }
        });
        let n;
        while ((n = walker.nextNode())) {
          if (!origText.has(n)) {
            origText.set(n, n.nodeValue);
          }
          const base = origText.get(n);
          if (idx < 0) {
            if (translatedText.has(n) && n.nodeValue !== base) {
              n.nodeValue = base;
            }
          } else {
            const nextVal = translateString(base, idx);
            if (nextVal !== null) {
              translatedText.add(n);
              if (n.nodeValue !== nextVal) n.nodeValue = nextVal;
            }
          }
        }

        // Translate placeholder, title, aria-label on inputs/buttons
        root.querySelectorAll('[placeholder], [title], [aria-label]').forEach(el => {
          if (el.closest(SKIP_SELECTOR)) return;
          if (incremental && el.closest('[data-section-view][hidden]')) return;
          let rec = origAttrs.get(el);
          if (!rec) {
            rec = {
              placeholder: el.getAttribute('placeholder'),
              title: el.getAttribute('title'),
              'aria-label': el.getAttribute('aria-label')
            };
            origAttrs.set(el, rec);
          }
          let tFlags = translatedAttrs.get(el);
          if (!tFlags) {
            tFlags = {};
            translatedAttrs.set(el, tFlags);
          }
          for (const attr of ['placeholder', 'title', 'aria-label']) {
            if (rec[attr] != null) {
              if (idx < 0) {
                if (tFlags[attr] && el.getAttribute(attr) !== rec[attr]) {
                  el.setAttribute(attr, rec[attr]);
                }
              } else {
                const targetVal = translateString(rec[attr], idx);
                if (targetVal !== null) {
                  tFlags[attr] = true;
                  if (el.getAttribute(attr) !== targetVal) {
                    el.setAttribute(attr, targetVal);
                  }
                }
              }
            }
          }
        });
      }
    } finally {
      applying = false;
    }
  }

  function scheduleApply(rootNode) {
    if (applying) return;
    if (rootNode) pendingRoots.add(rootNode);
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      const roots = pendingRoots.size ? [...pendingRoots] : undefined;
      pendingRoots.clear();
      applyGlobalI18n(roots);
    });
  }

  // Re-run whenever lang changes
  new MutationObserver(() => {
    pendingRoots.clear();
    applyGlobalI18n();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang']
  });

  // Re-run only on mutated visible subtrees when dynamic modules update DOM
  const domObs = new MutationObserver(mutations => {
    if (applying) return;
    const lang = document.documentElement.lang || 'uz';
    if (getLangIdx(lang) < 0 && !hasTranslatedBefore) return;
    for (const m of mutations) {
      const target = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (target && !target.closest(SKIP_SELECTOR) && !target.closest('[data-section-view][hidden]')) {
        scheduleApply(target);
      }
    }
  });

  function init() {
    const main = document.querySelector('main');
    if (main) domObs.observe(main, { childList: true, subtree: true });
    const drawer = document.getElementById('sectionDrawer');
    if (drawer) domObs.observe(drawer, { childList: true, subtree: true });
    applyGlobalI18n();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.TSUEGlobalI18n = { apply: () => applyGlobalI18n() };
})();
