export type Locale = 'en' | 'ru' | 'uz'

export const ALL_LOCALES: readonly Locale[] = ['en', 'ru', 'uz']

export type CategoryKey = 'all' | 'tops' | 'bottoms' | 'sleepwear'

export type SubCategoryKey =
  | 't-shirts'
  | 'polo-shirts'
  | 'sweatshirts'
  | 'hoodies'
  | 'joggers'
  | 'pyjamas'

export type FabricKey =
  | 'combed-jersey'
  | 'lacoste-pique'
  | 'french-terry'
  | 'brushed-fleece'
  | 'interlock'
  | 'rib-knit'
  | 'loopback'
  | 'ring-spun'

export interface CatalogProduct {
  id: string
  code: string
  categoryKey: Exclude<CategoryKey, 'all'>
  subCategory: SubCategoryKey
  fabricKey: FabricKey
  gsm: string
  priceFrom: string
  colorsCount: number
  colorSwatches: string[]
  moq: number
  sizes: string
  leadTime: string
  isNew: boolean
  isPopular: boolean
  isPrivateLabel: boolean
}

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: 'mt-101',
    code: 'MT-101',
    categoryKey: 'tops',
    subCategory: 't-shirts',
    fabricKey: 'combed-jersey',
    gsm: '180 GSM',
    priceFrom: '$3.40',
    colorsCount: 14,
    colorSwatches: ['#0B1220', '#F5F7FA', '#2F6BFF', '#3B4252', '#7C8598'],
    moq: 300,
    sizes: 'XS – XXL',
    leadTime: '10–14 days',
    isNew: true,
    isPopular: true,
    isPrivateLabel: true,
  },
  {
    id: 'mt-102',
    code: 'MT-102',
    categoryKey: 'tops',
    subCategory: 'polo-shirts',
    fabricKey: 'lacoste-pique',
    gsm: '220 GSM',
    priceFrom: '$5.20',
    colorsCount: 12,
    colorSwatches: ['#0B1220', '#F5F7FA', '#1F4FD8', '#1C3D32', '#64748B'],
    moq: 250,
    sizes: 'S – XXL',
    leadTime: '12–16 days',
    isNew: true,
    isPopular: true,
    isPrivateLabel: true,
  },
  {
    id: 'mt-103',
    code: 'MT-103',
    categoryKey: 'tops',
    subCategory: 'sweatshirts',
    fabricKey: 'loopback',
    gsm: '320 GSM',
    priceFrom: '$7.80',
    colorsCount: 10,
    colorSwatches: ['#0B1220', '#334155', '#E2E8F0', '#2F6BFF'],
    moq: 200,
    sizes: 'S – XXL',
    leadTime: '14–18 days',
    isNew: true,
    isPopular: false,
    isPrivateLabel: true,
  },
  {
    id: 'mt-104',
    code: 'MT-104',
    categoryKey: 'tops',
    subCategory: 'hoodies',
    fabricKey: 'french-terry',
    gsm: '380 GSM',
    priceFrom: '$9.50',
    colorsCount: 11,
    colorSwatches: ['#0B1220', '#1E293B', '#475569', '#2F6BFF', '#CBD5E1'],
    moq: 200,
    sizes: 'S – XXL',
    leadTime: '14–21 days',
    isNew: true,
    isPopular: true,
    isPrivateLabel: true,
  },
  {
    id: 'mt-201',
    code: 'MT-201',
    categoryKey: 'bottoms',
    subCategory: 'joggers',
    fabricKey: 'brushed-fleece',
    gsm: '340 GSM',
    priceFrom: '$8.20',
    colorsCount: 8,
    colorSwatches: ['#0B1220', '#1E293B', '#64748B', '#CBD5E1'],
    moq: 250,
    sizes: 'S – XXL',
    leadTime: '14–18 days',
    isNew: true,
    isPopular: true,
    isPrivateLabel: true,
  },
  {
    id: 'mt-301',
    code: 'MT-301',
    categoryKey: 'sleepwear',
    subCategory: 'pyjamas',
    fabricKey: 'ring-spun',
    gsm: '165 GSM',
    priceFrom: '$7.40',
    colorsCount: 9,
    colorSwatches: ['#1E293B', '#CBD5E1', '#93C5FD', '#F5F7FA'],
    moq: 300,
    sizes: 'XS – XL',
    leadTime: '14–20 days',
    isNew: true,
    isPopular: false,
    isPrivateLabel: true,
  },
  {
    id: 'mt-105',
    code: 'MT-105',
    categoryKey: 'tops',
    subCategory: 't-shirts',
    fabricKey: 'interlock',
    gsm: '210 GSM',
    priceFrom: '$4.10',
    colorsCount: 16,
    colorSwatches: ['#0B1220', '#F5F7FA', '#2F6BFF', '#475569'],
    moq: 300,
    sizes: 'XS – XXL',
    leadTime: '10–14 days',
    isNew: true,
    isPopular: false,
    isPrivateLabel: true,
  },
  {
    id: 'mt-106',
    code: 'MT-106',
    categoryKey: 'tops',
    subCategory: 'hoodies',
    fabricKey: 'brushed-fleece',
    gsm: '420 GSM',
    priceFrom: '$10.90',
    colorsCount: 8,
    colorSwatches: ['#0B1220', '#1E293B', '#94A3B8', '#2F6BFF'],
    moq: 200,
    sizes: 'S – XXL',
    leadTime: '16–21 days',
    isNew: true,
    isPopular: false,
    isPrivateLabel: true,
  },
  {
    id: 'mt-107',
    code: 'MT-107',
    categoryKey: 'tops',
    subCategory: 't-shirts',
    fabricKey: 'rib-knit',
    gsm: '230 GSM',
    priceFrom: '$4.60',
    colorsCount: 10,
    colorSwatches: ['#0B1220', '#F5F7FA', '#334155'],
    moq: 300,
    sizes: 'XS – XL',
    leadTime: '12–16 days',
    isNew: false,
    isPopular: false,
    isPrivateLabel: true,
  },
  {
    id: 'mt-108',
    code: 'MT-108',
    categoryKey: 'tops',
    subCategory: 'polo-shirts',
    fabricKey: 'combed-jersey',
    gsm: '200 GSM',
    priceFrom: '$5.60',
    colorsCount: 9,
    colorSwatches: ['#0B1220', '#1F4FD8', '#E2E8F0'],
    moq: 250,
    sizes: 'S – XXL',
    leadTime: '12–16 days',
    isNew: false,
    isPopular: false,
    isPrivateLabel: true,
  },
  {
    id: 'mt-202',
    code: 'MT-202',
    categoryKey: 'bottoms',
    subCategory: 'joggers',
    fabricKey: 'french-terry',
    gsm: '320 GSM',
    priceFrom: '$7.90',
    colorsCount: 7,
    colorSwatches: ['#0B1220', '#334155', '#CBD5E1'],
    moq: 250,
    sizes: 'S – XXL',
    leadTime: '14–18 days',
    isNew: false,
    isPopular: false,
    isPrivateLabel: true,
  },
  {
    id: 'mt-302',
    code: 'MT-302',
    categoryKey: 'sleepwear',
    subCategory: 'pyjamas',
    fabricKey: 'interlock',
    gsm: '190 GSM',
    priceFrom: '$8.10',
    colorsCount: 6,
    colorSwatches: ['#1E293B', '#93C5FD', '#F5F7FA'],
    moq: 300,
    sizes: 'XS – XL',
    leadTime: '14–20 days',
    isNew: false,
    isPopular: false,
    isPrivateLabel: true,
  },
]

export const FABRIC_KEYS: FabricKey[] = [
  'combed-jersey',
  'lacoste-pique',
  'french-terry',
  'brushed-fleece',
  'interlock',
  'rib-knit',
  'loopback',
  'ring-spun',
]

export const SUBCATEGORY_KEYS: SubCategoryKey[] = [
  't-shirts',
  'polo-shirts',
  'sweatshirts',
  'hoodies',
  'joggers',
  'pyjamas',
]

export const CONTACT_INFO = {
  address: '[ADDRESS], Tashkent, Uzbekistan',
  email: 'order@mays.uz',
  phone: '(+998) 909143326',
  phoneHref: 'tel:+998909143326',
}

export interface CatalogCopy {
  common: {
    pageTitle: string
    loading: string
    homeAriaLabel: string
    languageAriaLabel: string
    featuredAriaLabel: string
    prevSlide: string
    nextSlide: string
    catalog: string
    searchPlaceholder: string
    searchLabel: string
    clearSearch: string
    savedProducts: string
    quoteList: string
    switchToLight: string
    switchToDark: string
    all: string
    allProducts: string
    showLess: string
    newTag: string
    popularTag: string
    privateLabelTag: string
    productCountSingular: string
    productsCountSuffix: string
    colorsSuffix: string
    moqPrefix: string
    pcsSuffix: string
    daysSuffix: string
    fromPrefix: string
    photoPlaceholder: string
    saveItem: string
    savedItem: string
    unsaveItem: string
    addToQuote: string
    addedToQuote: string
    removeFromQuote: string
    close: string
    requestQuote: string
    resetFilters: string
    noResults: string
  }
  categories: Record<CategoryKey, string>
  subCategories: Record<SubCategoryKey, string>
  fabrics: Record<FabricKey, string>
  heroSlides: Array<{
    badge: string
    headline: string
    subtitle: string
    primaryCta: string
    secondaryCta: string
    photoLabel: string
  }>
  trustItems: Array<{
    title: string
    subtitle: string
  }>
  sections: {
    categoriesTitle: string
    newArrivalsTitle: string
    filteredResultsTitle: string
    fabricsTitle: string
    popularTitle: string
  }
  promo: {
    badge: string
    title: string
    subtitle: string
    cta: string
    photoLabel: string
  }
  dialogs: {
    productSpecsTitle: string
    fabricLabel: string
    weightLabel: string
    sizesLabel: string
    colorsLabel: string
    moqLabel: string
    leadTimeLabel: string
    savedTitle: string
    savedEmpty: string
    quoteTitle: string
    quoteSubtitle: string
    quoteEmptyTitle: string
    quoteEmpty: string
    browseCatalogBtn: string
    selectedItemsTitle: string
    contactSectionTitle: string
    clearAllLabel: string
    totalModelsLabel: string
    totalPiecesLabel: string
    estimatedTotalLabel: string
    quantityLabel: string
    minMoqHint: string
    removeLabel: string
    companyLabel: string
    companyPlaceholder: string
    emailLabel: string
    emailPlaceholder: string
    phoneLabel: string
    phonePlaceholder: string
    optionsLabel: string
    brandingOptions: string[]
    notesLabel: string
    notesPlaceholder: string
    noPaymentNote: string
    submitQuote: string
    quoteSuccessTitle: string
    quoteSuccessText: string
    referenceLabel: string
    copySummaryLabel: string
    copiedLabel: string
    openEmailLabel: string
  }
  footer: {
    newsletterTitle: string
    newsletterSubtitle: string
    tagline: string
    companyHeading: string
    catalogHeading: string
    serviceHeading: string
    companyLinks: string[]
    serviceLinks: string[]
    copyright: string
    privacy: string
    terms: string
  }
}

export const CATALOG_COPY: Record<Locale, CatalogCopy> = {
  en: {
    common: {
      pageTitle: 'Catalog — Logo Tekstil',
      loading: 'Loading',
      homeAriaLabel: 'Logo Tekstil, home',
      languageAriaLabel: 'Language',
      featuredAriaLabel: 'Featured highlights',
      prevSlide: 'Previous slide',
      nextSlide: 'Next slide',
      catalog: 'Catalog',
      searchPlaceholder: 'Search name or code…',
      searchLabel: 'Search products',
      clearSearch: 'Clear search',
      savedProducts: 'Saved products',
      quoteList: 'Quote list',
      switchToLight: 'Light theme',
      switchToDark: 'Dark theme',
      all: 'All',
      allProducts: 'All products',
      showLess: 'Show new arrivals',
      newTag: 'New',
      popularTag: 'Popular',
      privateLabelTag: 'Private label',
      productCountSingular: 'product',
      productsCountSuffix: 'products',
      colorsSuffix: 'colors',
      moqPrefix: 'MOQ',
      pcsSuffix: 'pcs',
      daysSuffix: 'days',
      fromPrefix: 'from',
      photoPlaceholder: 'Sample photo',
      saveItem: 'Save',
      savedItem: 'Saved',
      unsaveItem: 'Remove from saved',
      addToQuote: 'Add to quote list',
      addedToQuote: 'In quote list',
      removeFromQuote: 'Remove from quote list',
      close: 'Close',
      requestQuote: 'Request a quote',
      resetFilters: 'Reset filters',
      noResults: 'No matching catalog items found. Try another search or clear filters.',
    },
    categories: {
      all: 'All',
      tops: 'Tops',
      bottoms: 'Joggers',
      sleepwear: 'Pyjamas',
    },
    subCategories: {
      't-shirts': 'T-shirts',
      'polo-shirts': 'Polo shirts',
      sweatshirts: 'Sweatshirts',
      hoodies: 'Hoodies',
      joggers: 'Joggers',
      pyjamas: 'Pyjamas',
    },
    fabrics: {
      'combed-jersey': 'Combed Jersey',
      'lacoste-pique': 'Lacoste Pique',
      'french-terry': 'French Terry',
      'brushed-fleece': 'Brushed Fleece',
      interlock: 'Interlock',
      'rib-knit': 'Rib Knit',
      loopback: 'Loopback',
      'ring-spun': 'Ring-Spun',
    },
    heroSlides: [
      {
        badge: 'Wholesale knitwear · Tashkent',
        headline: 'Knitwear for your brand, made in Tashkent.',
        subtitle:
          'Browse the catalog, choose fabrics and options, and request a quote for your order.',
        primaryCta: 'Browse catalog',
        secondaryCta: 'Request a quote',
        photoLabel: 'Factory production line',
      },
      {
        badge: 'Private label & OEM · Custom trims',
        headline: 'Your labels, patterns, and packaging at factory scale.',
        subtitle:
          'Full-cycle production from 4-point inspected cotton knitwear to AQL export packaging.',
        primaryCta: 'Browse catalog',
        secondaryCta: 'Request a quote',
        photoLabel: 'Knitwear sewing workshop',
      },
      {
        badge: 'New seasonal arrivals · MOQ from 200 pcs',
        headline: 'Heavyweight fleece, French terry, and combed jersey lines.',
        subtitle:
          'Select ready-to-customize silhouettes and add them directly to your wholesale quote list.',
        primaryCta: 'Browse catalog',
        secondaryCta: 'Request a quote',
        photoLabel: 'Finishing and quality inspection',
      },
    ],
    trustItems: [
      {
        title: 'Private label & OEM',
        subtitle: 'Your brand and your specifications',
      },
      {
        title: 'Export',
        subtitle: 'Packed and shipped to your warehouse from Tashkent',
      },
      {
        title: 'Quality control',
        subtitle: '4-point fabric & AQL final inspection at every stage',
      },
    ],
    sections: {
      categoriesTitle: 'Categories',
      newArrivalsTitle: 'New arrivals',
      filteredResultsTitle: 'Catalog items',
      fabricsTitle: 'Fabrics',
      popularTitle: 'Popular',
    },
    promo: {
      badge: 'Private label',
      title: 'Your brand, our factory',
      subtitle:
        'Woven labels, hang tags, embroidery, screen print, and custom packaging made to your brand.',
      cta: 'Request a quote',
      photoLabel: 'Private label production',
    },
    dialogs: {
      productSpecsTitle: 'Specifications',
      fabricLabel: 'Fabric',
      weightLabel: 'Weight',
      sizesLabel: 'Sizes',
      colorsLabel: 'Colors',
      moqLabel: 'Minimum order',
      leadTimeLabel: 'Sample lead time',
      savedTitle: 'Saved products',
      savedEmpty: 'You have not saved any products yet. Tap the heart icon on any item.',
      quoteTitle: 'Quote list',
      quoteSubtitle: 'Factory-direct wholesale quote · Reply within 24 hours',
      quoteEmptyTitle: 'No models selected yet',
      quoteEmpty: 'Add products with + to calculate an estimate, or send a general inquiry in the form.',
      browseCatalogBtn: 'Browse catalog',
      selectedItemsTitle: 'Selected models',
      contactSectionTitle: 'Contact & specifications',
      clearAllLabel: 'Clear all',
      totalModelsLabel: 'Models',
      totalPiecesLabel: 'Total qty',
      estimatedTotalLabel: 'Est. total from',
      quantityLabel: 'Qty (pcs)',
      minMoqHint: 'Min',
      removeLabel: 'Remove',
      companyLabel: 'Company / Brand',
      companyPlaceholder: 'Your brand name',
      emailLabel: 'Work email',
      emailPlaceholder: 'name@company.com',
      phoneLabel: 'Phone / WhatsApp',
      phonePlaceholder: '+998 90 123 45 67',
      optionsLabel: 'Branding options',
      brandingOptions: [
        'Woven label',
        'Screen print',
        'Embroidery',
        'Hang tag',
        'Custom packaging',
      ],
      notesLabel: 'Specifications & notes',
      notesPlaceholder: 'Colors, size ratio, print placement, target delivery date',
      noPaymentNote: 'Estimate only · No payment required',
      submitQuote: 'Send quote request',
      quoteSuccessTitle: 'Quote request prepared',
      quoteSuccessText: 'Thank you! Our export sales team will reply to',
      referenceLabel: 'Ref',
      copySummaryLabel: 'Copy summary',
      copiedLabel: 'Copied',
      openEmailLabel: 'Open in email app',
    },
    footer: {
      newsletterTitle: 'Be the first to see new collections',
      newsletterSubtitle: 'New products and updates from our factory.',
      tagline: 'Garment Manufacturer & Exporter',
      companyHeading: 'COMPANY',
      catalogHeading: 'CATALOG',
      serviceHeading: 'SERVICE',
      companyLinks: [
        'Home',
        'About Us',
        'Manufacturing',
        'Quality & Certifications',
        'Contact Us',
      ],
      serviceLinks: [
        'Private label',
        'OEM production',
        'Samples',
        'Request a quote',
      ],
      copyright: '© 2026 Logo Tekstil. All rights reserved.',
      privacy: 'Privacy policy',
      terms: 'Terms',
    },
  },
  ru: {
    common: {
      pageTitle: 'Каталог — Logo Tekstil',
      loading: 'Загрузка',
      homeAriaLabel: 'Logo Tekstil, главная',
      languageAriaLabel: 'Язык',
      featuredAriaLabel: 'Избранные разделы',
      prevSlide: 'Предыдущий слайд',
      nextSlide: 'Следующий слайд',
      catalog: 'Каталог',
      searchPlaceholder: 'Поиск модели или кода…',
      searchLabel: 'Поиск товаров',
      clearSearch: 'Очистить поиск',
      savedProducts: 'Избранное',
      quoteList: 'Список расчёта',
      switchToLight: 'Светлая тема',
      switchToDark: 'Тёмная тема',
      all: 'Все',
      allProducts: 'Все товары',
      showLess: 'Показать новинки',
      newTag: 'Новинки',
      popularTag: 'Популярное',
      privateLabelTag: 'Private label',
      productCountSingular: 'модель',
      productsCountSuffix: 'моделей',
      colorsSuffix: 'цветов',
      moqPrefix: 'MOQ',
      pcsSuffix: 'шт.',
      daysSuffix: 'дней',
      fromPrefix: 'от',
      photoPlaceholder: 'Фото образца',
      saveItem: 'Сохранить',
      savedItem: 'Сохранено',
      unsaveItem: 'Убрать из избранного',
      addToQuote: 'Добавить в расчёт',
      addedToQuote: 'В списке расчёта',
      removeFromQuote: 'Убрать из расчёта',
      close: 'Закрыть',
      requestQuote: 'Запросить расчёт',
      resetFilters: 'Сбросить фильтры',
      noResults: 'Ничего не найдено. Попробуйте другой запрос или сбросьте фильтры.',
    },
    categories: {
      all: 'Все',
      tops: 'Верх',
      bottoms: 'Джоггеры',
      sleepwear: 'Пижамы',
    },
    subCategories: {
      't-shirts': 'Футболки',
      'polo-shirts': 'Поло',
      sweatshirts: 'Свитшоты',
      hoodies: 'Худи',
      joggers: 'Джоггеры',
      pyjamas: 'Пижамы',
    },
    fabrics: {
      'combed-jersey': 'Кулирка пенье',
      'lacoste-pique': 'Пике лакост',
      'french-terry': 'Футер петля',
      'brushed-fleece': 'Футер с начёсом',
      interlock: 'Интерлок',
      'rib-knit': 'Кашкорсе / Рибана',
      loopback: 'Двухнитка',
      'ring-spun': 'Ring-Spun',
    },
    heroSlides: [
      {
        badge: 'Оптовый трикотаж · Ташкент',
        headline: 'Трикотаж для вашего бренда, сделано в Ташкенте.',
        subtitle:
          'Изучайте каталог, выбирайте ткани и параметры, и отправляйте запрос на расчёт партии.',
        primaryCta: 'Открыть каталог',
        secondaryCta: 'Запросить расчёт',
        photoLabel: 'Производственная линия',
      },
      {
        badge: 'Private label & OEM · Своя фурнитура',
        headline: 'Ваши бирки, лекала и упаковка в фабричных объёмах.',
        subtitle:
          'Полный цикл от 4-балльной инспекции полотна до финального AQL-контроля и отгрузки.',
        primaryCta: 'Открыть каталог',
        secondaryCta: 'Запросить расчёт',
        photoLabel: 'Швейный цех',
      },
      {
        badge: 'Новые модели · MOQ от 200 шт.',
        headline: 'Плотный футер, пике и гребенная кулирка под заказ.',
        subtitle:
          'Добавляйте базовые модели в список расчёта для быстрого оптового предложения.',
        primaryCta: 'Открыть каталог',
        secondaryCta: 'Запросить расчёт',
        photoLabel: 'Контроль качества и отделка',
      },
    ],
    trustItems: [
      {
        title: 'Private label и OEM',
        subtitle: 'Ваш бренд и ваши технические требования',
      },
      {
        title: 'Экспорт',
        subtitle: 'Упаковка и доставка до вашего склада из Ташкента',
      },
      {
        title: 'Контроль качества',
        subtitle: 'Проверка полотна и финальный AQL-аудит на каждом этапе',
      },
    ],
    sections: {
      categoriesTitle: 'Категории',
      newArrivalsTitle: 'Новинки',
      filteredResultsTitle: 'Товары каталога',
      fabricsTitle: 'Ткани',
      popularTitle: 'Популярное',
    },
    promo: {
      badge: 'Private label',
      title: 'Ваш бренд, наша фабрика',
      subtitle:
        'Жаккардовые бирки, навесные ярлыки, вышивка, шелкография и упаковка под ваш бренд.',
      cta: 'Запросить расчёт',
      photoLabel: 'Производство под брендом',
    },
    dialogs: {
      productSpecsTitle: 'Характеристики',
      fabricLabel: 'Ткань',
      weightLabel: 'Плотность',
      sizesLabel: 'Размеры',
      colorsLabel: 'Цвета',
      moqLabel: 'Мин. заказ',
      leadTimeLabel: 'Срок образца',
      savedTitle: 'Сохранённые товары',
      savedEmpty: 'В избранном пока пусто. Нажмите на сердечко на любой карточке.',
      quoteTitle: 'Список для расчёта',
      quoteSubtitle: 'Оптовый расчёт напрямую с фабрики · Ответ в течение 24 часов',
      quoteEmptyTitle: 'Модели пока не выбраны',
      quoteEmpty: 'Добавьте модели кнопкой + для расчёта суммы или отправьте общий запрос в форме.',
      browseCatalogBtn: 'Перейти в каталог',
      selectedItemsTitle: 'Выбранные модели',
      contactSectionTitle: 'Контакты и детали',
      clearAllLabel: 'Очистить всё',
      totalModelsLabel: 'Моделей',
      totalPiecesLabel: 'Общий тираж',
      estimatedTotalLabel: 'Оценка от',
      quantityLabel: 'Тираж (шт.)',
      minMoqHint: 'Мин.',
      removeLabel: 'Удалить',
      companyLabel: 'Компания / Бренд',
      companyPlaceholder: 'Название бренда',
      emailLabel: 'Рабочий email',
      emailPlaceholder: 'name@company.com',
      phoneLabel: 'Телефон / WhatsApp',
      phonePlaceholder: '+998 90 123 45 67',
      optionsLabel: 'Опции брендирования',
      brandingOptions: [
        'Жаккардовая бирка',
        'Шелкография',
        'Вышивка',
        'Навесной ярлык',
        'Своя упаковка',
      ],
      notesLabel: 'Пожелания и детали',
      notesPlaceholder: 'Цвета, размерный ряд, нанесение, желаемые сроки',
      noPaymentNote: 'Предварительный расчёт · Без оплаты',
      submitQuote: 'Отправить запрос',
      quoteSuccessTitle: 'Запрос подготовлен',
      quoteSuccessText: 'Спасибо! Экспортный отдел свяжется с вами по адресу',
      referenceLabel: 'Номер',
      copySummaryLabel: 'Скопировать заявку',
      copiedLabel: 'Скопировано',
      openEmailLabel: 'Открыть в почте',
    },
    footer: {
      newsletterTitle: 'Узнавайте первыми о новых коллекциях',
      newsletterSubtitle: 'Новые модели и новости с нашей фабрики.',
      tagline: 'Производитель и экспортёр одежды',
      companyHeading: 'КОМПАНИЯ',
      catalogHeading: 'КАТАЛОГ',
      serviceHeading: 'СЕРВИС',
      companyLinks: [
        'Главная',
        'О нас',
        'Производство',
        'Качество и сертификаты',
        'Контакты',
      ],
      serviceLinks: [
        'Private label',
        'OEM-производство',
        'Образцы',
        'Запросить расчёт',
      ],
      copyright: '© 2026 Logo Tekstil. Все права защищены.',
      privacy: 'Конфиденциальность',
      terms: 'Условия',
    },
  },
  uz: {
    common: {
      pageTitle: 'Katalog — Logo Tekstil',
      loading: 'Yuklanmoqda',
      homeAriaLabel: 'Logo Tekstil, bosh sahifa',
      languageAriaLabel: 'Til',
      featuredAriaLabel: 'Asosiy bo‘limlar',
      prevSlide: 'Oldingi slayd',
      nextSlide: 'Keyingi slayd',
      catalog: 'Katalog',
      searchPlaceholder: 'Model yoki kod qidirish…',
      searchLabel: 'Mahsulotlarni qidirish',
      clearSearch: 'Qidiruvni tozalash',
      savedProducts: 'Saqlanganlar',
      quoteList: 'So‘rov ro‘yxati',
      switchToLight: 'Yorug‘ rejim',
      switchToDark: 'Tungi rejim',
      all: 'Barchasi',
      allProducts: 'Barcha mahsulotlar',
      showLess: 'Yangilarini ko‘rsatish',
      newTag: 'Yangi',
      popularTag: 'Ommabop',
      privateLabelTag: 'Private label',
      productCountSingular: 'ta model',
      productsCountSuffix: 'ta model',
      colorsSuffix: 'ta rang',
      moqPrefix: 'MOQ',
      pcsSuffix: 'dona',
      daysSuffix: 'kun',
      fromPrefix: 'dan',
      photoPlaceholder: 'Namuna surati',
      saveItem: 'Saqlash',
      savedItem: 'Saqlandi',
      unsaveItem: 'Saqlanganlardan o‘chirish',
      addToQuote: 'So‘rovga qo‘shish',
      addedToQuote: 'Ro‘yxatga qo‘shildi',
      removeFromQuote: 'So‘rovdan o‘chirish',
      close: 'Yopish',
      requestQuote: 'Narx so‘rash',
      resetFilters: 'Filtrlarni tozalash',
      noResults: 'Mos mahsulot topilmadi. Boshqa so‘z kiriting yoki filtrlarni tozalang.',
    },
    categories: {
      all: 'Barchasi',
      tops: 'Yuqori kiyim',
      bottoms: 'Joggerlar',
      sleepwear: 'Pijamalar',
    },
    subCategories: {
      't-shirts': 'Futbolkalar',
      'polo-shirts': 'Polo ko‘ylaklar',
      sweatshirts: 'Svitshotlar',
      hoodies: 'Xudilar',
      joggers: 'Joggerlar',
      pyjamas: 'Pijamalar',
    },
    fabrics: {
      'combed-jersey': 'Taralgan kulir',
      'lacoste-pique': 'Lakost pike',
      'french-terry': 'Futer (French Terry)',
      'brushed-fleece': 'Tukli futer',
      interlock: 'Interlok',
      'rib-knit': 'Ribana / Kashkorse',
      loopback: 'Ikki ipli futer',
      'ring-spun': 'Ring-Spun',
    },
    heroSlides: [
      {
        badge: 'Ulgurji trikotaj · Toshkent',
        headline: 'Brendingiz uchun trikotaj, Toshkentda tikilgan.',
        subtitle:
          'Katalogni ko‘ring, mato va parametrlarni tanlang hamda buyurtma uchun narx so‘rovi yuboring.',
        primaryCta: 'Katalogni ko‘rish',
        secondaryCta: 'Narx so‘rash',
        photoLabel: 'Fabrika ishlab chiqarish liniyasi',
      },
      {
        badge: 'Private label va OEM · Maxsus furnitura',
        headline: 'Sizning yorliq, andoza va qadoqlash — fabrika quvvatida.',
        subtitle:
          '4-balli mato tekshiruvidan tortib yakuniy AQL eksport nazoratigacha to‘liq sikl.',
        primaryCta: 'Katalogni ko‘rish',
        secondaryCta: 'Narx so‘rash',
        photoLabel: 'Tikuv sexi',
      },
      {
        badge: 'Yangi mavsum modellari · MOQ 200 donadan',
        headline: 'Qalin futer, pike va taralgan paxta kolleksiyalari.',
        subtitle:
          'Tayyor modellarni tanlab to‘g‘ridan-to‘g‘ri ulgurji so‘rov ro‘yxatingizga qo‘shing.',
        primaryCta: 'Katalogni ko‘rish',
        secondaryCta: 'Narx so‘rash',
        photoLabel: 'Pardozlash va sifat nazorati',
      },
    ],
    trustItems: [
      {
        title: 'Private label va OEM',
        subtitle: 'Sizning brendingiz va texnik topshirig‘ingiz',
      },
      {
        title: 'Eksport',
        subtitle: 'Toshkentdan omboringizgacha qadoqlab jo‘natish',
      },
      {
        title: 'Sifat nazorati',
        subtitle: 'Har bir bosqichda mato va AQL partiya nazorati',
      },
    ],
    sections: {
      categoriesTitle: 'Kategoriyalar',
      newArrivalsTitle: 'Yangi kelganlar',
      filteredResultsTitle: 'Katalog mahsulotlari',
      fabricsTitle: 'Matolar',
      popularTitle: 'Ommabop',
    },
    promo: {
      badge: 'Private label',
      title: 'Sizning brendingiz, bizning fabrika',
      subtitle:
        'To‘qilgan yorliqlar, birkalar, kashta, trafaret bosma va brendingizga mos qadoqlash.',
      cta: 'Narx so‘rash',
      photoLabel: 'Brend ostida ishlab chiqarish',
    },
    dialogs: {
      productSpecsTitle: 'Texnik xususiyatlar',
      fabricLabel: 'Mato',
      weightLabel: 'Zichlik',
      sizesLabel: 'O‘lchamlar',
      colorsLabel: 'Ranglar',
      moqLabel: 'Minimal buyurtma',
      leadTimeLabel: 'Namuna muddati',
      savedTitle: 'Saqlangan mahsulotlar',
      savedEmpty: 'Hozircha saqlangan mahsulot yo‘q. Istalgan kartadagi yurakchani bosing.',
      quoteTitle: 'Narx so‘rovi ro‘yxati',
      quoteSubtitle: 'Fabrikadan ulgurji narx hisobi · 24 soat ichida javob',
      quoteEmptyTitle: 'Hozircha model tanlanmagan',
      quoteEmpty: 'Summani hisoblash uchun + tugmasi bilan model qo‘shing yoki formada umumiy so‘rov yuboring.',
      browseCatalogBtn: 'Katalogni ko‘rish',
      selectedItemsTitle: 'Tanlangan modellar',
      contactSectionTitle: 'Aloqa va talablar',
      clearAllLabel: 'Hammasini tozalash',
      totalModelsLabel: 'Modellar',
      totalPiecesLabel: 'Jami soni',
      estimatedTotalLabel: 'Taxminiy summa',
      quantityLabel: 'Soni (dona)',
      minMoqHint: 'Min.',
      removeLabel: 'O‘chirish',
      companyLabel: 'Kompaniya / Brend',
      companyPlaceholder: 'Brendingiz nomi',
      emailLabel: 'Ishchi email',
      emailPlaceholder: 'name@company.com',
      phoneLabel: 'Telefon / WhatsApp',
      phonePlaceholder: '+998 90 123 45 67',
      optionsLabel: 'Brending variantlari',
      brandingOptions: [
        'To‘qilgan yorliq',
        'Trafaret bosma',
        'Kashta',
        'Maxsus birka',
        'Maxsus qadoqlash',
      ],
      notesLabel: 'Qo‘shimcha talablar',
      notesPlaceholder: 'Ranglar, o‘lchamlar nisbati, bosma joyi, muddatlar',
      noPaymentNote: 'Faqat narx hisobi · To‘lov talab etilmaydi',
      submitQuote: 'So‘rov yuborish',
      quoteSuccessTitle: 'Narx so‘rovi tayyorlandi',
      quoteSuccessText: 'Rahmat! Eksport bo‘limimiz ushbu manzilga javob yuboradi:',
      referenceLabel: 'Raqam',
      copySummaryLabel: 'Matnni nusxalash',
      copiedLabel: 'Nusxalandi',
      openEmailLabel: 'Email orqali yuborish',
    },
    footer: {
      newsletterTitle: 'Yangi kolleksiyalardan birinchilardan bo‘lib xabardor bo‘ling',
      newsletterSubtitle: 'Fabrikamizdagi yangi modellar va yangiliklar.',
      tagline: 'Kiyim-kechak ishlab chiqaruvchi va eksportyor',
      companyHeading: 'KOMPANIYA',
      catalogHeading: 'KATALOG',
      serviceHeading: 'XIZMATLAR',
      companyLinks: [
        'Bosh sahifa',
        'Biz haqimizda',
        'Ishlab chiqarish',
        'Sifat va sertifikatlar',
        'Aloqa',
      ],
      serviceLinks: [
        'Private label',
        'OEM ishlab chiqarish',
        'Namunalar',
        'Narx so‘rash',
      ],
      copyright: '© 2026 Logo Tekstil. Barcha huquqlar himoyalangan.',
      privacy: 'Maxfiylik siyosati',
      terms: 'Shartlar',
    },
  },
}

export function formatPriceFrom(
  locale: Locale,
  copy: CatalogCopy,
  priceFrom: string,
): string {
  return locale === 'uz'
    ? `${priceFrom} ${copy.common.fromPrefix}`
    : `${copy.common.fromPrefix} ${priceFrom}`
}

export function formatProductCount(count: number, copy: CatalogCopy): string {
  const unit =
    count === 1 ? copy.common.productCountSingular : copy.common.productsCountSuffix
  return `${count} ${unit}`
}

export function formatLeadTime(leadTime: string, copy: CatalogCopy): string {
  return leadTime.replace(/\bdays\b/i, copy.common.daysSuffix)
}
