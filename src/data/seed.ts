import type {
  ActivityLog,
  Category,
  Coupon,
  InventoryMovement,
  Order,
  Product,
  Review,
  StaffMember,
  StoreSettings,
} from '../types/darizina';

export const HERO_IMAGE = '/src/assets/images/darizina_hero_salon_1798055519560.jpg';

export const INITIAL_CATEGORIES: Category[] = [
  {
    slug: 'mabkhara',
    name: { fr: 'Mabkhara & Brûleurs', ar: 'مباخر تقليدية' },
    description: {
      fr: 'Encensoirs artisanaux en laiton ciselé et céramique émaillée.',
      ar: 'مباخر نحاسية وخزفية منقوشة يدوياً.',
    },
    image: '/src/assets/images/product_mabkhara_brass_1798055519955.jpg',
  },
  {
    slug: 'bakhoor',
    name: { fr: 'Bakhoor & Oud', ar: 'بخور وعود' },
    description: {
      fr: 'Résines nobles, bois d’agar et mélanges aromatiques pour la maison.',
      ar: 'عود طبيعي وبخور فاخر بلمسة شرقية وجزائرية.',
    },
    image: '/src/assets/images/product_bakhoor_oud_1798055521110.jpg',
  },
  {
    slug: 'ceramics',
    name: { fr: 'Céramique & Vases', ar: 'خزف وفخار' },
    description: {
      fr: 'Pièces tournées à la main inspirées des motifs géométriques algériens.',
      ar: 'قطع خزفية مصنوعة يدوياً مستوحاة من الهندسة الجزائرية.',
    },
    image: '/src/assets/images/product_ceramic_vase_1798055520383.jpg',
  },
  {
    slug: 'lanterns',
    name: { fr: 'Luminaires & Fanous', ar: 'فوانيس وإنارة' },
    description: {
      fr: 'Lanternes ajourées en laiton vieilli diffusant des ombres géométriques.',
      ar: 'فوانيس نحاسية مخرّمة تنشر ظلالاً هندسية دافئة.',
    },
    image: '/src/assets/images/product_brass_lantern_1798055521641.jpg',
  },
  {
    slug: 'gifts',
    name: { fr: 'Coffrets Cadeaux', ar: 'صناديق الهدايا' },
    description: {
      fr: 'Compositions prêtes à offrir pour mariages, Aïd et réceptions.',
      ar: 'تشكيلات فاخرة جاهزة للإهداء في المناسبات والأعياد.',
    },
    image: '/src/assets/images/product_gift_coffret_1798055522400.jpg',
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p-1',
    sku: 'DZ-MBK-001',
    slug: 'mabkhara-casbah-emeraude',
    categorySlug: 'mabkhara',
    name: { fr: 'Mabkhara Casbah Émeraude', ar: 'مبخرة القصبة الزمردية' },
    shortDesc: {
      fr: 'Laiton vieilli ciselé à la main et coupelle en céramique vert émeraude.',
      ar: 'نحاس معتق منقوش يدوياً مع وعاء خزفي بلون أخضر زمردي.',
    },
    description: {
      fr: 'Façonnée par des dinandiers de Constantine, cette mabkhara allie un dôme ajouré à motif floral à un socle en céramique émaillée résistant à la chaleur. Livrée avec sa pince en laiton.',
      ar: 'صُنعت هذه المبخرة على يد حرفيي النحاس في قسنطينة، وتجمع بين قبة مخرّمة بزخرفة هندسية وقاعدة خزفية مقاومة للحرارة مع ملقط نحاسي.',
    },
    origin: { fr: 'Constantine · Fait main', ar: 'قسنطينة · صناعة يدوية' },
    image: '/src/assets/images/product_mabkhara_brass_1798055519955.jpg',
    gallery: [
      '/src/assets/images/product_mabkhara_brass_1798055519955.jpg',
      '/src/assets/images/darizina_hero_salon_1798055519560.jpg',
    ],
    price: 6900,
    salePrice: 5900,
    costPrice: 3100,
    stockQty: 24,
    lowStockThreshold: 6,
    isFeatured: true,
    isBestSeller: true,
    status: 'published',
    variants: [
      { id: 'v-1a', sku: 'DZ-MBK-001-S', label: { fr: 'Format Moyen (16 cm)', ar: 'حجم متوسط (16 سم)' }, size: '16 cm', color: 'Émeraude / Laiton', stockQty: 14 },
      { id: 'v-1b', sku: 'DZ-MBK-001-L', label: { fr: 'Grand Format (22 cm)', ar: 'حجم كبير (22 سم)' }, size: '22 cm', color: 'Émeraude / Laiton', priceOverride: 7900, stockQty: 10 },
    ],
  },
  {
    id: 'p-2',
    sku: 'DZ-BKH-002',
    slug: 'bakhoor-royal-oud-ambre',
    categorySlug: 'bakhoor',
    name: { fr: 'Bakhoor Royal Oud & Ambre', ar: 'بخور ملكي عود وعنبر' },
    shortDesc: {
      fr: 'Copeaux de bois d’agar macérés à l’ambre chaud et fleur d’oranger.',
      ar: 'رقائق العود الفاخر معتقة بالعنبر الدافئ وزهر البرتقال.',
    },
    description: {
      fr: 'Présenté en flacon de verre émeraude hermétique avec couvercle en laiton brossé. Diffusion longue tenue idéale pour parfumer salons, tissus et entrées.',
      ar: 'يأتي في عبوة زجاجية زمردية محكمة الإغلاق بغطاء نحاسي مصقول. ثبات يدوم طويلاً لتعطير الصالونات والأقمشة والمداخل.',
    },
    origin: { fr: 'Alger · Atelier Parfums', ar: 'الجزائر · دار العطور' },
    image: '/src/assets/images/product_bakhoor_oud_1798055521110.jpg',
    gallery: [
      '/src/assets/images/product_bakhoor_oud_1798055521110.jpg',
      '/src/assets/images/product_gift_coffret_1798055522400.jpg',
    ],
    price: 4200,
    costPrice: 1850,
    stockQty: 38,
    lowStockThreshold: 8,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    status: 'published',
    variants: [
      { id: 'v-2a', sku: 'DZ-BKH-002-50', label: { fr: 'Flacon 50 g · Oud & Ambre', ar: 'عبوة 50 غ · عود وعنبر' }, weight: '50 g', fragrance: 'Oud & Ambre', stockQty: 22 },
      { id: 'v-2b', sku: 'DZ-BKH-002-100', label: { fr: 'Flacon 100 g · Oud & Musc', ar: 'عبوة 100 غ · عود ومسك' }, weight: '100 g', fragrance: 'Oud & Musc', priceOverride: 7400, stockQty: 16 },
    ],
  },
  {
    id: 'p-3',
    sku: 'DZ-CER-003',
    slug: 'amphore-tlemcen-emeraude',
    categorySlug: 'ceramics',
    name: { fr: 'Amphore Géométrique Tlemcen', ar: 'مزهرية تلمسان الخزفية' },
    shortDesc: {
      fr: 'Céramique tournée à la main, émail ivoire et losanges vert profond.',
      ar: 'خزف مصنوع يدوياً بطلاء عاجي وزخارف زمردية.',
    },
    description: {
      fr: 'Inspirée de la faïence historique de l’ouest algérien, chaque pièce porte une légère variation de glaçure témoignant du travail au pinceau de nos artisans.',
      ar: 'مستوحاة من الخزف التاريخي في غرب الجزائر، تحمل كل قطعة لمسة طلاء فريدة تشهد على دقة الرسم اليدوي.',
    },
    origin: { fr: 'Tlemcen · Pièce numérotée', ar: 'تلمسان · قطعة مرقمة' },
    image: '/src/assets/images/product_ceramic_vase_1798055520383.jpg',
    gallery: ['/src/assets/images/product_ceramic_vase_1798055520383.jpg'],
    price: 8500,
    salePrice: 7600,
    costPrice: 3900,
    stockQty: 9,
    lowStockThreshold: 5,
    isFeatured: true,
    isNewArrival: true,
    status: 'published',
    variants: [
      { id: 'v-3a', sku: 'DZ-CER-003-28', label: { fr: 'Hauteur 28 cm', ar: 'ارتفاع 28 سم' }, size: '28 cm', stockQty: 6 },
      { id: 'v-3b', sku: 'DZ-CER-003-36', label: { fr: 'Hauteur 36 cm', ar: 'ارتفاع 36 سم' }, size: '36 cm', priceOverride: 9800, stockQty: 3 },
    ],
  },
  {
    id: 'p-4',
    sku: 'DZ-LNT-004',
    slug: 'fanous-laiton-ajoure-alger',
    categorySlug: 'lanterns',
    name: { fr: 'Fanous Laiton Ajouré', ar: 'فانوس نحاسي مخرّم' },
    shortDesc: {
      fr: 'Lanterne de table ciselée projetant des ombres zellige chaleureuses.',
      ar: 'فانوس طاولة منقوش يعكس ظلال الزليج الدافئة.',
    },
    description: {
      fr: 'Conçu pour les soirées familiales et les tables de réception. Compatible bougie pilier ou bougie LED chaleureuse.',
      ar: 'مصمم لأمسيات العائلة وموائد الضيافة، متوافق مع الشموع الكلاسيكية أو شموع LED الدافئة.',
    },
    origin: { fr: 'Alger · Dinanderie', ar: 'الجزائر · صناعة النحاس' },
    image: '/src/assets/images/product_brass_lantern_1798055521641.jpg',
    gallery: ['/src/assets/images/product_brass_lantern_1798055521641.jpg'],
    price: 9200,
    costPrice: 4400,
    stockQty: 4,
    lowStockThreshold: 5,
    isFeatured: true,
    isBestSeller: true,
    status: 'published',
    variants: [
      { id: 'v-4a', sku: 'DZ-LNT-004-BR', label: { fr: 'Laiton Antique', ar: 'نحاس معتق' }, color: 'Laiton Antique', stockQty: 4 },
    ],
  },
  {
    id: 'p-5',
    sku: 'DZ-GFT-005',
    slug: 'coffret-signature-darizina',
    categorySlug: 'gifts',
    name: { fr: 'Coffret Signature DariZina', ar: 'صندوق هدايا داري زينة الفاخر' },
    shortDesc: {
      fr: 'Mini mabkhara, huile parfumée Oud & Ambre et pochon de copeaux en lin.',
      ar: 'مبخرة صغيرة، زيت معطر بالعود والعنبر وكيس كتان برقائق العود.',
    },
    description: {
      fr: 'Présenté dans un écrin rigide vert émeraude à marquage or mat. Le cadeau idéal pour une pendaison de crémaillère, un mariage ou les fêtes.',
      ar: 'يُقدّم في علبة فاخرة بلون أخضر زمردي ونقش ذهبي هادئ. الهدية المثالية للمناسبات السعيدة والأعراس والأعياد.',
    },
    origin: { fr: 'Édition Limitée · Coffret prêt à offrir', ar: 'إصدار محدود · جاهز للإهداء' },
    image: '/src/assets/images/product_gift_coffret_1798055522400.jpg',
    gallery: ['/src/assets/images/product_gift_coffret_1798055522400.jpg'],
    price: 11800,
    salePrice: 10500,
    costPrice: 5200,
    stockQty: 15,
    lowStockThreshold: 4,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: true,
    status: 'published',
    variants: [
      { id: 'v-5a', sku: 'DZ-GFT-005-AM', label: { fr: 'Parfum Oud & Ambre', ar: 'عطر عود وعنبر' }, fragrance: 'Oud & Ambre', stockQty: 9 },
      { id: 'v-5b', sku: 'DZ-GFT-005-FL', label: { fr: 'Parfum Fleur d’Oranger', ar: 'عطر زهر البرتقال' }, fragrance: 'Fleur d’Oranger', stockQty: 6 },
    ],
  },
  {
    id: 'p-6',
    sku: 'DZ-MBK-006',
    slug: 'duo-salon-zellige-mabkhara',
    categorySlug: 'mabkhara',
    name: { fr: 'Duo Salon Mabkhara & Bakhoor', ar: 'ثنائي الصالون: مبخرة وبخور' },
    shortDesc: {
      fr: 'Ensemble harmonisé mabkhara en laiton et bakhoor royal 50 g.',
      ar: 'مجموعة متناسقة تضم مبخرة نحاسية وبخور ملكي 50 غ.',
    },
    description: {
      fr: 'Notre duo le plus commandé pour créer une atmosphère raffinée dès le premier allumage, avec livraison prioritaire dans les 58 wilayas.',
      ar: 'الثنائي الأكثر طلباً لصناعة أجواء راقية في منزلك منذ اللحظة الأولى، مع شحن سريع إلى 58 ولاية.',
    },
    origin: { fr: 'Collection Maison', ar: 'تشكيلة البيت' },
    image: '/src/assets/images/darizina_hero_salon_1798055519560.jpg',
    gallery: [
      '/src/assets/images/darizina_hero_salon_1798055519560.jpg',
      '/src/assets/images/product_mabkhara_brass_1798055519955.jpg',
    ],
    price: 9900,
    salePrice: 8900,
    costPrice: 4600,
    stockQty: 18,
    lowStockThreshold: 5,
    isFeatured: true,
    isBestSeller: true,
    status: 'published',
    variants: [
      { id: 'v-6a', sku: 'DZ-MBK-006-STD', label: { fr: 'Set complet · Émeraude', ar: 'طقم كامل · زمردي' }, stockQty: 18 },
    ],
  },
];

export const INITIAL_COUPONS: Coupon[] = [
  { id: 'c-1', code: 'DARIZINA10', type: 'percent', value: 10, minOrder: 5000, usageLimit: 200, usedCount: 18, expiresAt: '2027-06-30', isActive: true },
  { id: 'c-2', code: 'WELCOME500', type: 'fixed', value: 500, minOrder: 4000, usageLimit: 500, usedCount: 41, expiresAt: '2027-12-31', isActive: true },
  { id: 'c-3', code: 'RAMADAN15', type: 'percent', value: 15, minOrder: 10000, usageLimit: 100, usedCount: 12, expiresAt: '2027-04-15', isActive: true },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'o-1',
    ref: 'DZ-2026-1042',
    customerName: 'Meriem Benali',
    customerPhone: '0550 41 22 89',
    wilayaId: 16,
    commune: 'Hydra',
    address: 'Résidence Les Pins, Bâtiment B, App 12',
    deliveryMethod: 'home',
    status: 'delivered',
    couponCode: 'DARIZINA10',
    subtotal: 10100,
    discount: 1010,
    shippingFee: 0,
    total: 9090,
    costTotal: 4950,
    notes: 'Appeler avant la livraison s’il vous plaît.',
    createdAt: '2026-12-19T14:20:00Z',
    items: [
      { productId: 'p-1', sku: 'DZ-MBK-001-S', nameFr: 'Mabkhara Casbah Émeraude', nameAr: 'مبخرة القصبة الزمردية', variantLabel: 'Format Moyen (16 cm)', unitPrice: 5900, unitCost: 3100, quantity: 1 },
      { productId: 'p-2', sku: 'DZ-BKH-002-50', nameFr: 'Bakhoor Royal Oud & Ambre', nameAr: 'بخور ملكي عود وعنبر', variantLabel: 'Flacon 50 g', unitPrice: 4200, unitCost: 1850, quantity: 1 },
    ],
    history: [
      { status: 'new', at: '2026-12-19T14:20:00Z', note: 'Commande COD créée' },
      { status: 'confirmed', at: '2026-12-19T15:10:00Z', note: 'Confirmée par téléphone' },
      { status: 'shipped', at: '2026-12-20T09:00:00Z', note: 'Remise au livreur Alger' },
      { status: 'delivered', at: '2026-12-20T16:45:00Z', note: 'Encaissée COD' },
    ],
  },
  {
    id: 'o-2',
    ref: 'DZ-2026-1043',
    customerName: 'Karim Boudiaf',
    customerPhone: '0661 88 30 14',
    wilayaId: 31,
    commune: 'Bir El Djir',
    address: 'Boulevard Millenium, N° 44',
    deliveryMethod: 'office',
    status: 'shipped',
    subtotal: 10500,
    discount: 0,
    shippingFee: 400,
    total: 10900,
    costTotal: 5200,
    createdAt: '2026-12-21T10:15:00Z',
    items: [
      { productId: 'p-5', sku: 'DZ-GFT-005-AM', nameFr: 'Coffret Signature DariZina', nameAr: 'صندوق هدايا داري زينة الفاخر', variantLabel: 'Parfum Oud & Ambre', unitPrice: 10500, unitCost: 5200, quantity: 1 },
    ],
    history: [
      { status: 'new', at: '2026-12-21T10:15:00Z', note: 'Commande COD créée' },
      { status: 'preparing', at: '2026-12-21T14:00:00Z', note: 'Emballage cadeau vérifié' },
      { status: 'shipped', at: '2026-12-22T08:30:00Z', note: 'En transit vers bureau Oran' },
    ],
  },
  {
    id: 'o-3',
    ref: 'DZ-2026-1044',
    customerName: 'Lina Khelifi',
    customerPhone: '0770 19 65 42',
    wilayaId: 25,
    commune: 'Ali Mendjeli',
    address: 'Unité de Voisinage 14, Entrée A',
    deliveryMethod: 'home',
    status: 'pending_confirmation',
    subtotal: 7600,
    discount: 0,
    shippingFee: 600,
    total: 8200,
    costTotal: 3900,
    createdAt: '2026-12-22T18:05:00Z',
    items: [
      { productId: 'p-3', sku: 'DZ-CER-003-28', nameFr: 'Amphore Géométrique Tlemcen', nameAr: 'مزهرية تلمسان الخزفية', variantLabel: 'Hauteur 28 cm', unitPrice: 7600, unitCost: 3900, quantity: 1 },
    ],
    history: [
      { status: 'new', at: '2026-12-22T18:05:00Z', note: 'Commande COD créée' },
      { status: 'pending_confirmation', at: '2026-12-22T19:00:00Z', note: 'En attente de rappel client' },
    ],
  },
  {
    id: 'o-4',
    ref: 'DZ-2026-1045',
    customerName: 'Yacine Mansouri',
    customerPhone: '0554 72 11 08',
    wilayaId: 19,
    commune: 'Sétif',
    address: 'Cité El Hidhab, Rue 12',
    deliveryMethod: 'home',
    status: 'new',
    subtotal: 9200,
    discount: 0,
    shippingFee: 650,
    total: 9850,
    costTotal: 4400,
    createdAt: '2026-12-23T09:10:00Z',
    items: [
      { productId: 'p-4', sku: 'DZ-LNT-004-BR', nameFr: 'Fanous Laiton Ajouré', nameAr: 'فانوس نحاسي مخرّم', unitPrice: 9200, unitCost: 4400, quantity: 1 },
    ],
    history: [
      { status: 'new', at: '2026-12-23T09:10:00Z', note: 'Nouvelle commande invitée COD' },
    ],
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'r-1',
    productId: 'p-1',
    authorName: 'Amira Hadj',
    rating: 5,
    comment: 'Finition exceptionnelle, le laiton est lourd et la céramique émeraude est magnifique dans mon salon.',
    verifiedPurchase: true,
    status: 'approved',
    createdAt: '2026-12-18',
  },
  {
    id: 'r-2',
    productId: 'p-2',
    authorName: 'Nassim T.',
    rating: 5,
    comment: 'رائحة العود والعنبر راقية جداً وتبقى لساعات طويلة في البيت.',
    verifiedPurchase: true,
    status: 'approved',
    createdAt: '2026-12-20',
  },
  {
    id: 'r-3',
    productId: 'p-5',
    authorName: 'Sarah M.',
    rating: 4,
    comment: 'Très beau coffret offert pour un mariage, livré en 24h à Alger.',
    verifiedPurchase: true,
    status: 'pending',
    createdAt: '2026-12-22',
  },
];

export const INITIAL_MOVEMENTS: InventoryMovement[] = [
  { id: 'm-1', productId: 'p-1', productName: 'Mabkhara Casbah Émeraude', type: 'order_sale', delta: -1, stockAfter: 24, reason: 'COD DZ-2026-1042', at: '2026-12-19 14:20' },
  { id: 'm-2', productId: 'p-5', productName: 'Coffret Signature DariZina', type: 'order_sale', delta: -1, stockAfter: 15, reason: 'COD DZ-2026-1043', at: '2026-12-21 10:15' },
  { id: 'm-3', productId: 'p-4', productName: 'Fanous Laiton Ajouré', type: 'restock', delta: 6, stockAfter: 4, reason: 'Arrivage atelier Alger', at: '2026-12-21 16:00' },
];

export const INITIAL_STAFF: StaffMember[] = [
  { id: 'st-1', name: 'Nadir Ziani', email: 'admin@darizina.dz', role: 'super_admin', lastLogin: '2026-12-23 11:10', status: 'active' },
  { id: 'st-2', name: 'Rania Cherif', email: 'orders@darizina.dz', role: 'orders_manager', lastLogin: '2026-12-23 09:42', status: 'active' },
  { id: 'st-3', name: 'Mehdi Ouali', email: 'stock@darizina.dz', role: 'inventory_manager', lastLogin: '2026-12-22 17:15', status: 'active' },
];

export const INITIAL_LOGS: ActivityLog[] = [
  { id: 'l-1', actor: 'Nadir Ziani', role: 'super_admin', action: 'Updated Zellige opacity', target: 'Theme Settings (7%)', at: '2026-12-23 10:05' },
  { id: 'l-2', actor: 'Rania Cherif', role: 'orders_manager', action: 'Marked order shipped', target: 'DZ-2026-1043 (Oran)', at: '2026-12-22 08:30' },
  { id: 'l-3', actor: 'Nadir Ziani', role: 'super_admin', action: 'Verified SQL backup', target: 'darizina_db_20261222.sql', at: '2026-12-22 02:00' },
];

export const INITIAL_SETTINGS: StoreSettings = {
  storeName: 'DariZina',
  phone: '+213 550 00 12 34',
  email: 'contact@darizina.dz',
  address: {
    fr: 'Rue Didouche Mourad, Alger Centre, Algérie',
    ar: 'شارع ديدوش مراد، الجزائر الوسطى، الجزائر',
  },
  freeShippingGlobal: 12000,
  heroTitle: {
    fr: 'L’art de la maison algérienne, pensé pour aujourd’hui',
    ar: 'فن الديكور الجزائري الأصيل بلمسة معاصرة هادئة',
  },
  heroSubtitle: {
    fr: 'Mabkhara en laiton ciselé, bakhoor royal, céramiques de Tlemcen et lanternes ajourées livrés dans les 58 wilayas.',
    ar: 'مباخر نحاسية منقوشة يدوياً، بخور فاخر، خزف تلمسان وفوانيس مخرّمة مع التوصيل إلى 58 ولاية.',
  },
  zellige: {
    enabled: true,
    pattern: 'tlemcen_star',
    opacity: 0.08,
    scale: 84,
    heroEnabled: true,
    featuredEnabled: true,
    heritageEnabled: true,
  },
};

export function formatDzd(amount: number, locale: 'fr' | 'ar'): string {
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-DZ' : 'fr-DZ', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return locale === 'ar' ? `${formatted} د.ج` : `${formatted} DA`;
}
