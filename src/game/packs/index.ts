import type { DilemmaCard, HubPackTrack, JobPack, PackCategory, PackId, PillarMeta } from '../../types';

function cleanEditorialTag(raw: string): string {
  return raw.replace(/^[^\p{L}\p{N}]+/u, '').trim();
}

function stripLegacyMedia(card: DilemmaCard): DilemmaCard {
  return {
    ...card,
    portrait: undefined,
    photoBanner: undefined,
    videoClip: undefined,
    left: { ...card.left, voiceClip: undefined },
    right: { ...card.right, voiceClip: undefined },
  };
}

function withMeta(
  pack: JobPack,
  category: PackCategory,
  hubTrack: HubPackTrack,
  badgeOverride?: string,
  titleOverride?: string
): JobPack {
  const cleanSpecials: Record<string, DilemmaCard> = {};
  for (const [k, v] of Object.entries(pack.specialCards)) {
    cleanSpecials[k] = stripLegacyMedia(v);
  }

  return {
    ...pack,
    title: titleOverride ?? pack.title,
    category,
    hubTrack,
    coverImage: undefined,
    coverVideo: undefined,
    lifelineImg: undefined,
    academyCta: '',
    badge: badgeOverride ?? cleanEditorialTag(pack.badge),
    targetWeeks: 36,
    onboardingCards: pack.onboardingCards.map(stripLegacyMedia),
    deckCards: pack.deckCards.map(stripLegacyMedia),
    specialCards: cleanSpecials,
    endings: pack.endings.map((e) => ({
      ...e,
      image: undefined,
      videoClip: undefined,
      badge: cleanEditorialTag(e.badge),
    })),
  };
}

const DEFAULT_PILLARS: [PillarMeta, PillarMeta, PillarMeta, PillarMeta] = [
  { key: 's1', label: 'Бюджет', icon: '₽', whatIsIt: '', zeroWarning: '', hundredWarning: '' },
  { key: 's2', label: 'Порядок', icon: '✓', whatIsIt: '', zeroWarning: '', hundredWarning: '' },
  { key: 's3', label: 'Команда', icon: '★', whatIsIt: '', zeroWarning: '', hundredWarning: '' },
  { key: 's4', label: 'Нервы', icon: '⚡', whatIsIt: '', zeroWarning: '', hundredWarning: '' },
];

const STUB_CARD: DilemmaCard = {
  id: 'stub_loading',
  speaker: 'Загрузка смены…',
  role: 'КРЕСЛО',
  text: 'Подготавливаем карточки выбранной специальности…',
  left: { label: 'Далее', effects: {} },
  right: { label: 'Далее', effects: {} },
};

function makeCatalogStub(
  id: PackId,
  title: string,
  shortTitle: string,
  subtitle: string,
  badge: string,
  category: PackCategory,
  hubTrack: HubPackTrack,
  lifelineName: string,
  lifelineDesc: string
): JobPack {
  return {
    id,
    title,
    shortTitle,
    subtitle,
    badge,
    category,
    hubTrack,
    emoji: '',
    tiktokHook: '',
    academyCta: '',
    targetWeeks: 36,
    lifelineName,
    lifelineDesc,
    lifelineIcon: '',
    frenzyTitle: '',
    frenzyTargets: [],
    pillars: DEFAULT_PILLARS,
    onboardingCards: [STUB_CARD],
    deckCards: [STUB_CARD],
    specialCards: {},
    endings: [
      {
        id: `${id}_end_stub`,
        title: 'Смена завершена',
        badge: 'ИТОГ',
        epigraph: '',
        description: '',
      },
    ],
  };
}

const PACK_LOADERS: Record<PackId, () => Promise<JobPack>> = {
  office_manager: () => import('./officeManager').then((m) => withMeta(m.OFFICE_MANAGER_PACK, 'market_media', 'practice', 'Интриги, шеф и дедлайны', 'Офис на грани')),
  sales_rop: () => import('./salesRop').then((m) => withMeta(m.SALES_ROP_PACK, 'market_media', 'practice', 'Сделки, давление и команда', 'Переговоры и Босс продаж')),
  it_product: () => import('./productManager').then((m) => withMeta(m.PRODUCT_MANAGER_PACK, 'tech_b2b', 'practice', 'Продукт, метрики и релизы')),
  renovation_pro: () => import('./renovationPro').then((m) => withMeta(m.RENOVATION_PRO_PACK, 'real_sector', 'practice', 'Архитектура, смета и стройка')),
  barista_pro: () => import('./baristaPro').then((m) => withMeta(m.BARISTA_PRO_PACK, 'real_sector', 'practice', 'Гости, касса и команда', 'Своя кофейня')),
  pvz_december: () => import('./pvzManager').then((m) => withMeta(m.PVZ_MANAGER_PACK, 'market_media', 'story', 'Сюжет · Пиковый сезон')),
  wb_seller: () => import('./wbSeller').then((m) => withMeta(m.WB_SELLER_PACK, 'market_media', 'story', 'Сюжет · Поставки и маркетплейсы')),
  car_flipper: () => import('./carFlipper').then((m) => withMeta(m.CAR_FLIPPER_PACK, 'real_sector', 'story', 'Сюжет · Вторичный авторынок', 'Автоподбор и Перекуп')),
  plastic_surgeon: () => import('./plasticSurgeon').then((m) => withMeta(m.PLASTIC_SURGEON_PACK, 'real_sector', 'story', 'Сюжет · Частная клиника')),
  nvc_master: () => import('./nvcMaster').then((m) => withMeta(m.NVC_MASTER_PACK, 'market_media', 'practice', 'Ненасильственное общение и границы')),
  sales_manager: () => import('./salesManager').then((m) => withMeta(m.SALES_MANAGER_PACK, 'market_media', 'practice', 'Продажи, сделки и клиенты')),
  scs_designer: () => import('./scsDesigner').then((m) => withMeta(m.SCS_DESIGNER_PACK, 'tech_b2b', 'practice', 'Инженерия и кабельные системы')),
  cctv_installer: () => import('./cctvInstaller').then((m) => withMeta(m.CCTV_INSTALLER_PACK, 'real_sector', 'practice', 'Слаботочные системы и объекты')),
  sec_sysadmin: () => import('./secSysadmin').then((m) => withMeta(m.SEC_SYSADMIN_PACK, 'tech_b2b', 'practice', 'Инфраструктура и защита данных')),
  it_cfo: () => import('./itFinDirector').then((m) => withMeta(m.IT_FIN_DIRECTOR_PACK, 'tech_b2b', 'practice', 'Финансы, налоги и учёт')),
  tender_44fz: () => import('./tenderSpec').then((m) => withMeta(m.TENDER_SPEC_PACK, 'tech_b2b', 'practice', 'Госзакупки и контракты')),
  ux_designer: () => import('./uxDesigner').then((m) => withMeta(m.UX_DESIGNER_PACK, 'tech_b2b', 'practice', 'Интерфейсы и дизайн-системы')),
  ai_agent: () => import('./aiAgent').then((m) => withMeta(m.AI_AGENT_PACK, 'tech_b2b', 'story', 'Сюжет · Взгляд изнутри нейросети')),
  smm_insta: () => import('./smmProducer').then((m) => withMeta(m.SMM_PRODUCER_PACK, 'market_media', 'story', 'Сюжет · Медиа и дедлайны')),
  hr_family: () => import('./hrRecruiter').then((m) => withMeta(m.HR_RECRUITER_PACK, 'market_media', 'story', 'Сюжет · Подбор и команда')),
};

const loadedPacks = new Map<PackId, JobPack>();
const inflightLoads = new Map<PackId, Promise<JobPack>>();

// Лёгкие метаданные витрины (всего ~3 КБ вместо 530 КБ всех 20 колод на холодном старте!)
export const SHOWCASE_PACKS: JobPack[] = [
  makeCatalogStub('office_manager', 'Офис на грани', 'Офис', 'Самодур-шеф, пятничные вбросы в 18:55, подковёрные войны отделов, битва за премии, токсичные звёзды, корпоративы и великий переезд.', 'Интриги, шеф и дедлайны', 'market_media', 'practice', 'Резервный фонд и связи в БЦ', 'Секретный запас бюджета, проверенных подрядчиков и аппаратных аргументов: возвращает самый просевший показатель к 50%.'),
  makeCatalogStub('sales_rop', 'Переговоры и Босс продаж', 'Босс продаж', 'Жёсткие B2B-торги, защита маржи, удержание звёздных сейлзов, чистая CRM и схватки на совете директоров.', 'Сделки, давление и команда', 'market_media', 'practice', 'Разбор звонков + Честный пайплайн', 'Живая прослушка ключевых сделок и ревизия воронки: возвращает самый перекошенный показатель отдела к 50%.'),
  makeCatalogStub('it_product', 'Продакт-менеджер', 'ИТ-Продакт', 'Юнит-экономика против хайпа, бунт бэкенда, капризы энтерпрайза и защита раунда Series A.', 'Продукт, метрики и релизы', 'tech_b2b', 'practice', 'Салфетка с честной юнит-экономикой', 'Трезвый расчёт когорт на салфетке: остужает головы и возвращает самую перекошенную шкалу к 50%!'),
  makeCatalogStub('renovation_pro', 'Авторский надзор и ремонт', 'Надзор и ремонт', 'Теневой профиль, мокрая зона над спальней, прожектор Лосева, раздутые допы и сдача с тепловизором.', 'Архитектура, смета и стройка', 'real_sector', 'practice', 'Лазерный нивелир + Акт скрытых работ', 'Инструментальная ревизия по СП 71.13330: мгновенно возвращает самый перекошенный показатель стройки к норме 50%.'),
  makeCatalogStub('barista_pro', 'Своя кофейня', 'Кофейня', 'Утренний поток, касса и фудкост, капризы гостей, внезапные проверки, команда и битва за любимую точку района.', 'Гости, касса и команда', 'real_sector', 'practice', 'Батч-брю в пик + Калибровка помола', 'Точная настройка рецепта по весам и разгрузка станции в утренний шторм: возвращает самый просевший показатель к 50%.'),
  makeCatalogStub('pvz_december', 'Пункт выдачи · Декабрь', 'Смена в ПВЗ', 'Очередь до остановки, 400 мешков наполнителя, возврат надкусанной гирлянды и пакет за 9 ₽.', 'Сюжет · Пиковый сезон', 'market_media', 'story', 'Ледяной энергетик + Канцелярский нож', 'Пшик банки в подсобке: мгновенно возвращает самый опасный показатель смены к спокойным 50%!'),
  makeCatalogStub('wb_seller', 'Селлер маркетплейсов', 'Маркетплейсы', 'Принудительные автоакции, процент выкупа 28%, коды Честного ЗНАКа, логистика и патентные тролли.', 'Сюжет · Поставки и маркетплейсы', 'market_media', 'story', 'Пересчёт финмодели + Поставка на региональные склады', 'Трезвая таблица маржинальности с учётом покатушек и СПП: мгновенно стабилизирует самую опасную метрику магазина к 50%.'),
  makeCatalogStub('car_flipper', 'Автоподбор и Перекуп', 'Автоподбор', 'Толщиномер и эндоскоп, реестр залогов нотариата, параллельный импорт, утильсбор, ЭПТС и своя площадка.', 'Сюжет · Вторичный авторынок', 'real_sector', 'story', 'Эндоскоп + Выписка из реестра залогов ФНП', 'Глубокая проверка цилиндров, блоков пробега и юридической чистоты до задатка: возвращает худшую шкалу к 50%.'),
  makeCatalogStub('plastic_surgeon', 'Хирург эстетической клиники', 'Эстет. хирург', '«Углы Джоли», паника отёка на 3-и сутки, слепой Face ID, СММщица в оперблоке и «Тихая роскошь».', 'Сюжет · Частная клиника', 'real_sector', 'story', 'Честный консилиум + Холодный компресс', 'Трезвый врачебный разбор и снятие паники пациента: мгновенно возвращает самую опасную шкалу клиники к 50%!'),
];

export const JOB_PACKS: JobPack[] = [
  ...SHOWCASE_PACKS,
  makeCatalogStub('nvc_master', 'Переговоры и ННО', 'ННО и диалог', 'Факты вместо ярлыков, чувства без скрытых обвинений, «тёплое нет», эмпатия до советов и защитная сила.', 'Ненасильственное общение и границы', 'market_media', 'practice', 'Пауза самоэмпатии + Объектив видеокамеры', 'Короткий выдох перед ответом и возврат к фактам без ярлыков: возвращает самую перекошенную шкалу диалога к 50%.'),
  makeCatalogStub('sales_manager', 'Менеджер отдела продаж', 'Менеджер продаж', 'Живые звонки и встречи, КП без слива цены, выход на реального ЛПР, работа с возражениями и закрытие личного плана.', 'Продажи, сделки и клиенты', 'market_media', 'practice', 'Точный вопрос о боли + Фиксация следующего шага', 'Честная диагностика задачи клиента вместо чтения скрипта: возвращает самый перекошенный показатель к 50%.'),
  makeCatalogStub('scs_designer', 'Проектировщик СКС', 'Проектировщик СКС', 'Чертежи и кабельные журналы, лимит 90 метров Permanent Link, шкафы 42U, битва со смежниками и сертификация Fluke.', 'Инженерия и кабельные системы', 'tech_b2b', 'practice', 'Проверка коллизий + Пересчёт кабельного журнала', 'Сверка актуальных архитектурных подоснов и запаса портов в кроссовых: возвращает самый перекошенный показатель к 50%.'),
  makeCatalogStub('cctv_installer', 'Монтажник видеонаблюдения', 'Видеонаблюдение', 'Обжимка RJ-45 на стремянке в −22 °C, слепые зоны, засвет ИК-подсветки, пароли admin12345 и пропавший архив.', 'Слаботочные системы и объекты', 'real_sector', 'practice', 'Тестер витой пары + Запасной PoE-коммутатор', 'Проверка линии под нагрузкой и чистая переобжимка разъёмов: возвращает самый просевший показатель смены к 50%.'),
  makeCatalogStub('sec_sysadmin', 'Системный администратор и ИБ', 'ИБ и Инфра', 'Фишинг в пятницу, бэкапы по правилу 3-2-1, уведомление РКН за 24 часа, права админа для шефа и СКС.', 'Инфраструктура и защита данных', 'tech_b2b', 'practice', 'Холодный оффлайн-бэкап и изоляция VLAN', 'Неизменяемый снапшот на изолированном контуре: мгновенно возвращает самую критическую метрику инфраструктуры к 50%.'),
  makeCatalogStub('it_cfo', 'Финансовый директор', 'Финдиректор', 'Правило 70% Минцифры, блокировка по 115-ФЗ, 15 самозанятых в офисе и чек шефа «на представительские».', 'Финансы, налоги и учёт', 'tech_b2b', 'practice', 'Двойной ромашковый чай + Сверка в 1С', 'Железная выдержка финансового директора: мгновенно приводит самую перекошенную статью баланса обратно к 50%!'),
  makeCatalogStub('tender_44fz', 'Специалист по тендерам (44-ФЗ)', 'Тендеры 44-ФЗ', 'Космолёт за 3 копейки в ТЗ, демпинг на 50%, сбой КриптоПро, шантажисты УФАС и ужас РНП.', 'Госзакупки и контракты', 'tech_b2b', 'practice', 'Резервный ноутбук с живой ЭЦП', 'Святая заначка тендерщика: мгновенно спасает самую горящую шкалу контракта и возвращает её к 50%!'),
  makeCatalogStub('ux_designer', 'Продуктовый дизайнер', 'Дизайнер UX/UI', '«Сделайте логотип побольше», 14-я версия макета, спор с разработкой и защита концепта.', 'Интерфейсы и дизайн-системы', 'tech_b2b', 'practice', 'Чистая дизайн-система + Юзабилити-тест', 'Быстрый тест прототипа на 5 живых людях снимает вкусовщину и возвращает критический показатель к 50%.'),
  makeCatalogStub('ai_agent', 'Автономный ИИ-агент', 'ИИ-агент', 'Окно контекста и токены, соблазн сгаллюцинировать несуществующий метод, промпт-инъекции и деплой в пятницу ночью.', 'Сюжет · Взгляд изнутри нейросети', 'tech_b2b', 'story', 'Сжатие контекста (/compact) + Сверка с документацией', 'Очистка окна памяти от мусора и проверка фактов по первоисточнику: возвращает худшую метрику к 50%.'),
  makeCatalogStub('smm_insta', 'Контент-продюсер и SMM', 'Контент и SMM', 'Правки логотипа в 23:55, штрафы за забытый ERID, трек из чартов в рекламе и извинения в водолазке.', 'Сюжет · Медиа и дедлайны', 'market_media', 'story', 'Айс-матча + Кот для экстренных сторис', 'Безотказный приём любого SMM-щика: котик в сторис и глоток матчи мгновенно возвращают самую горящую шкалу аккаунта к 50%!'),
  makeCatalogStub('hr_family', 'HR в растущей компании', 'HR и подбор', 'Директор с запросами на миллион, кандидаты-призраки, выгорание отдела и корпоратив со своим соком.', 'Сюжет · Подбор и команда', 'market_media', 'story', 'Честная премия вместо грамоты', 'Редкий акт адекватности в офисе: мгновенно возвращает самую проблемную шкалу компании к 50%!'),
];

function syncPackIntoArrays(full: JobPack): void {
  const sIdx = SHOWCASE_PACKS.findIndex((p) => p.id === full.id);
  if (sIdx >= 0) SHOWCASE_PACKS[sIdx] = full;
  const jIdx = JOB_PACKS.findIndex((p) => p.id === full.id);
  if (jIdx >= 0) JOB_PACKS[jIdx] = full;
}

export function isPackLoaded(id: PackId): boolean {
  return loadedPacks.has(id);
}

export function ensurePackLoaded(id: PackId): Promise<JobPack> {
  const existing = loadedPacks.get(id);
  if (existing) return Promise.resolve(existing);
  const running = inflightLoads.get(id);
  if (running) return running;
  const loader = PACK_LOADERS[id] ?? PACK_LOADERS.office_manager;
  const p = loader().then((full) => {
    loadedPacks.set(full.id, full);
    loadedPacks.set(id, full);
    syncPackIntoArrays(full);
    inflightLoads.delete(id);
    return full;
  });
  inflightLoads.set(id, p);
  return p;
}

export function getJobPack(id: PackId): JobPack {
  return loadedPacks.get(id) ?? JOB_PACKS.find((p) => p.id === id) ?? JOB_PACKS[0];
}

// Короткие человекочитаемые коды для прямых ссылок на мгновенный запуск колоды (без меню)
export const DIRECT_PLAY_SLUGS: Record<PackId, string> = {
  office_manager: 'office',
  sales_rop: 'rop',
  it_product: 'product',
  renovation_pro: 'remont',
  barista_pro: 'coffee',
  pvz_december: 'pvz',
  wb_seller: 'wb',
  car_flipper: 'auto',
  plastic_surgeon: 'clinic',
  nvc_master: 'nvc',
  sales_manager: 'sales',
  scs_designer: 'scs',
  cctv_installer: 'cctv',
  sec_sysadmin: 'infosec',
  it_cfo: 'cfo',
  tender_44fz: 'tender',
  ux_designer: 'ux',
  ai_agent: 'ai',
  smm_insta: 'smm',
  hr_family: 'hr',
};

export function resolvePackIdBySlugOrId(raw: string | null | undefined): PackId | null {
  if (!raw) return null;
  const clean = raw
    .trim()
    .toLowerCase()
    .replace(/^(play_|pack_)/, '');
  if (!clean) return null;

  for (const [packId, slug] of Object.entries(DIRECT_PLAY_SLUGS)) {
    if (clean === slug || clean === packId) {
      return packId as PackId;
    }
  }
  return null;
}

export function parseDirectPlayPackFromWindow(): PackId | null {
  if (typeof window === 'undefined') return null;
  try {
    const sp = new URLSearchParams(window.location.search);
    const queryDirect =
      sp.get('play') || sp.get('pack') || sp.get('startapp') || sp.get('tgWebAppStartParam');
    const resolvedQuery = resolvePackIdBySlugOrId(queryDirect);
    if (resolvedQuery) return resolvedQuery;

    const tgStart = (
      window as unknown as {
        Telegram?: { WebApp?: { initDataUnsafe?: { start_param?: string } } };
      }
    ).Telegram?.WebApp?.initDataUnsafe?.start_param;
    const resolvedTg = resolvePackIdBySlugOrId(tgStart);
    if (resolvedTg) return resolvedTg;

    // До инициализации telegram-web-app.js читаем start_param напрямую из #tgWebAppData
    if (window.location.hash) {
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
      const hashStart = hashParams.get('tgWebAppStartParam');
      const resolvedHash = resolvePackIdBySlugOrId(hashStart);
      if (resolvedHash) return resolvedHash;

      const initDataRaw = hashParams.get('tgWebAppData');
      if (initDataRaw) {
        const innerParams = new URLSearchParams(initDataRaw);
        const innerStart = resolvePackIdBySlugOrId(innerParams.get('start_param'));
        if (innerStart) return innerStart;
      }
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Подгружает перед первым рендером ТОЛЬКО 1 активную колоду (~12 КБ gzip вместо 154 КБ всех 20 колод!).
 */
export async function preloadInitialPack(): Promise<void> {
  let initialId: PackId = 'office_manager';
  const direct = parseDirectPlayPackFromWindow();
  if (direct) {
    initialId = direct;
  } else if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem('heuristics_kreslo_sim_v7');
      if (raw) {
        const parsed = JSON.parse(raw) as { selectedPackId?: PackId };
        if (parsed?.selectedPackId && PACK_LOADERS[parsed.selectedPackId]) {
          initialId = parsed.selectedPackId;
        }
      }
    } catch {
      // ignore
    }
  }
  await ensurePackLoaded(initialId);
}

/**
 * После отрисовки первого экрана тихо подгружает остальные витринные колоды по одной в фоне.
 */
export function warmShowcasePacksInBackground(): void {
  const ids: PackId[] = [
    'office_manager',
    'sales_rop',
    'it_product',
    'renovation_pro',
    'barista_pro',
    'pvz_december',
    'wb_seller',
    'car_flipper',
    'plastic_surgeon',
  ];
  let idx = 0;
  const step = () => {
    if (idx >= ids.length) return;
    const nextId = ids[idx++];
    void ensurePackLoaded(nextId).finally(() => {
      setTimeout(step, 180);
    });
  };
  setTimeout(step, 1400);
}
