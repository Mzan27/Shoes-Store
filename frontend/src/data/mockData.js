// Static & Seed Mock Data for StepUp Shoes Store
// Used both as offline/empty fallback and by frontend/seed-firestore.mjs to populate Cloud Firestore

export const DEFAULT_CATEGORIES = [
  {
    id: 'sneakers',
    name: 'Sneakers',
    khmerName: 'ស្បែកជើងកីឡា',
    icon: 'footprints',
    description: 'កីឡា ដើរកម្សាន្ត និងម៉ូដទាន់សម័យ'
  },
  {
    id: 'formal',
    name: 'Formal',
    khmerName: 'ស្បែកជើងធ្វើការ',
    icon: 'briefcase',
    description: 'ស្បែកជើងការិយាល័យ ភាពថ្លៃថ្នូរ និងភាពទាក់ទាញ'
  },
  {
    id: 'casual',
    name: 'Casual',
    khmerName: 'ស្បែកជើងស៊ក',
    icon: 'compass',
    description: 'ប្រើប្រាស់ប្រចាំថ្ងៃ ងាយស្រួលពាក់ និងស្រួលជើង'
  },
  {
    id: 'sandals',
    name: 'Sandals',
    khmerName: 'ស្បែកជើងផ្ទាត់',
    icon: 'sun',
    description: 'ផាសុកភាព ម៉ូដទាន់សម័យ និងធន់នឹងទឹក'
  },
  {
    id: 'sale',
    name: 'Sale & Promotion',
    khmerName: 'ទំនិញប្រូម៉ូសិន',
    icon: 'flame',
    description: 'ការបញ្ចុះតម្លៃពិសេស'
  }
];

export const DEFAULT_BRANDS = [
  { id: 'nike', name: 'Nike', logo: 'Nike' },
  { id: 'adidas', name: 'Adidas', logo: 'Adidas' },
  { id: 'puma', name: 'Puma', logo: 'Puma' },
  { id: 'new-balance', name: 'New Balance', logo: 'NB' },
  { id: 'stepup', name: 'StepUp Signature', logo: 'StepUp' },
  { id: 'converse', name: 'Converse', logo: 'Converse' }
];

export const MOCK_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Nike Air VaporMax Flyknit Pulse',
    khmerName: 'ស្បែកជើងរត់ Nike Air VaporMax',
    brand: 'Nike',
    category: 'sneakers',
    price: 135,
    originalPrice: 160,
    discountPercent: 15,
    rating: 4.9,
    reviewCount: 38,
    stock: 24,
    isFeatured: true,
    isNewArrival: true,
    badge: 'Bestseller',
    sizes: [39, 40, 41, 42, 43, 44],
    colors: ['Black & Cyan', 'Triple White', 'Phantom Grey'],
    material: 'Breathable Flyknit Mesh & Air Sole',
    gender: 'Unisex',
    description: 'ស្បែកជើងកីឡា Nike Air VaporMax ផ្តល់នូវកម្រិតផាសុកភាពខ្ពស់ និងបច្ចេកវិទ្យាខ្យល់ Cushion សម្រាលសម្ពាធជើងពេលរត់ ឬដើរផ្លូវឆ្ងាយ។',
    images: [
      'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-01T08:00:00.000Z'
  },
  {
    id: 'prod-2',
    name: 'Adidas UltraBoost Light Performance',
    khmerName: 'ស្បែកជើងហាត់ប្រាណ Adidas UltraBoost',
    brand: 'Adidas',
    category: 'sneakers',
    price: 125,
    originalPrice: 150,
    discountPercent: 16,
    rating: 4.8,
    reviewCount: 42,
    stock: 18,
    isFeatured: true,
    isNewArrival: false,
    badge: 'Popular',
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ['Core Black', 'Solar Red', 'Cloud White'],
    material: 'Primeknit Textile with Continental Rubber Sole',
    gender: 'Men',
    description: 'Adidas UltraBoost Light ជាមួយបច្ចេកវិទ្យា Boost Energy Return ស្រាលជាងមុន ៣០% ស័ក្តិសមសម្រាប់ការរត់ និងហាត់ប្រាណប្រចាំថ្ងៃ។',
    images: [
      'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1562183241-b937e95585b6?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-02T08:00:00.000Z'
  },
  {
    id: 'prod-3',
    name: 'Executive Classic Oxford Leather',
    khmerName: 'ស្បែកជើងធ្វើការស្បែកសុទ្ធ Oxford Classic',
    brand: 'StepUp Signature',
    category: 'formal',
    price: 85,
    originalPrice: 110,
    discountPercent: 22,
    rating: 5.0,
    reviewCount: 19,
    stock: 12,
    isFeatured: true,
    isNewArrival: true,
    badge: 'Premium Leather',
    sizes: [39, 40, 41, 42, 43],
    colors: ['Deep Espresso Brown', 'Obsidian Black', 'Cognac Tan'],
    material: '100% Genuine Italian Calf Leather',
    gender: 'Men',
    description: 'ស្បែកជើងស្បែកសុទ្ធម៉ូដ Oxford ស័ក្តិសមឥតខ្ចោះសម្រាប់បុគ្គលិកការិយាល័យ អ្នកដឹកនាំ និងពិធីមង្គលផ្សេងៗ។',
    images: [
      'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-03T08:00:00.000Z'
  },
  {
    id: 'prod-4',
    name: 'Derby Brogue Officer Shoes',
    khmerName: 'ស្បែកជើងការិយាល័យ Derby Brogue',
    brand: 'StepUp Signature',
    category: 'formal',
    price: 75,
    originalPrice: 90,
    discountPercent: 16,
    rating: 4.7,
    reviewCount: 15,
    stock: 16,
    isFeatured: false,
    isNewArrival: false,
    badge: 'Formal',
    sizes: [40, 41, 42, 43, 44],
    colors: ['Rich Brown', 'Polished Black'],
    material: 'Hand-burnished Full Grain Leather',
    gender: 'Men',
    description: 'ម៉ូដ Derby Brogue ជាមួយក្បាច់ឆ្លាក់ក្បាលស្បែកជើងបែបអភិជន ធន់ និងស្រួលជើងពេលពាក់ពេញមួយថ្ងៃ។',
    images: [
      'https://images.unsplash.com/photo-1449505278894-297fdb3edbc1?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-04T08:00:00.000Z'
  },
  {
    id: 'prod-5',
    name: 'Urban Slip-On Breathable Loafer',
    khmerName: 'ស្បែកជើងស៊កប្រចាំថ្ងៃ Urban Loafer',
    brand: 'Puma',
    category: 'casual',
    price: 48,
    originalPrice: 65,
    discountPercent: 26,
    rating: 4.6,
    reviewCount: 29,
    stock: 35,
    isFeatured: true,
    isNewArrival: true,
    badge: 'Daily Choice',
    sizes: [38, 39, 40, 41, 42, 43, 44],
    colors: ['Charcoal Grey', 'Navy Blue', 'Beige Sand'],
    material: 'Lightweight Suede & Memory Foam Insole',
    gender: 'Unisex',
    description: 'ស្បែកជើងស៊កងាយស្រួលពាក់ និងដោះ មិនពិបាកចងខ្សែ ស្រាល និងមានខ្យល់ចេញចូលល្អ។',
    images: [
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-05T08:00:00.000Z'
  },
  {
    id: 'prod-6',
    name: 'Converse Chuck 70 Retro High',
    khmerName: 'ស្បែកជើងសំពត់ Canvas Retro Chuck 70',
    brand: 'Converse',
    category: 'casual',
    price: 55,
    originalPrice: 65,
    discountPercent: 15,
    rating: 4.8,
    reviewCount: 54,
    stock: 40,
    isFeatured: false,
    isNewArrival: true,
    badge: 'New',
    sizes: [38, 39, 40, 41, 42, 43],
    colors: ['Classic Black/White', 'Vintage Parchment', 'Burgundy Red'],
    material: 'Heavy-duty Organic Canvas & Vulcanized Rubber',
    gender: 'Unisex',
    description: 'ម៉ូដពេញនិយមគ្រប់ជំនាន់របស់ Converse Chuck 70 សាច់ក្រណាត់ក្រាស់ ធន់ និងងាយស្រួលផ្គូផ្គងសម្លៀកបំពាក់។',
    images: [
      'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-06T08:00:00.000Z'
  },
  {
    id: 'prod-7',
    name: 'StepUp CloudWalk Dual Strap Sandals',
    khmerName: 'ស្បែកជើងផ្ទាត់ CloudWalk ផាសុកភាព',
    brand: 'StepUp Signature',
    category: 'sandals',
    price: 29,
    originalPrice: 38,
    discountPercent: 23,
    rating: 4.9,
    reviewCount: 31,
    stock: 50,
    isFeatured: true,
    isNewArrival: true,
    badge: 'Best Comfort',
    sizes: [38, 39, 40, 41, 42, 43, 44],
    colors: ['Midnight Black', 'Olive Army', 'Sand Khaki'],
    material: 'Ergonomic EVA Waterproof Cushion',
    gender: 'Unisex',
    description: 'ស្បែកជើងផ្ទាត់បច្ចេកវិទ្យា EVA ទន់ស្រាលដូចដើរលើពពក មិនជ្រាបទឹក មិនរអិល ស័ក្តិសមគ្រប់រដូវកាល។',
    images: [
      'https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1562273138-f46be4ebdf33?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-07T08:00:00.000Z'
  },
  {
    id: 'prod-8',
    name: 'New Balance 574 Heritage Runner',
    khmerName: 'ស្បែកជើង New Balance 574 បុរាណកាល',
    brand: 'New Balance',
    category: 'sneakers',
    price: 95,
    originalPrice: 120,
    discountPercent: 20,
    rating: 4.9,
    reviewCount: 67,
    stock: 11,
    isFeatured: true,
    isNewArrival: false,
    badge: 'Hot Sale',
    sizes: [39, 40, 41, 42, 43, 44],
    colors: ['Classic Grey', 'Navy Blue', 'Forest Green'],
    material: 'Suede and Mesh Upper with ENCAP Midsole',
    gender: 'Unisex',
    description: 'ម៉ូដដ៏ល្បីល្បាញបំផុតរបស់ New Balance 574 ដែលផ្តល់នូវរូបរាងទាន់សម័យ និងបាតជើង ENCAP ទប់លំនឹងបានយ៉ាងល្អ។',
    images: [
      'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-08T08:00:00.000Z'
  },
  {
    id: 'prod-9',
    name: "Nike Air Force 1 '07 Classic",
    khmerName: "ស្បែកជើងកីឡា Nike Air Force 1 '07",
    brand: 'Nike',
    category: 'sneakers',
    price: 115,
    originalPrice: 135,
    discountPercent: 15,
    rating: 4.9,
    reviewCount: 34,
    stock: 24,
    isFeatured: true,
    isNewArrival: true,
    badge: 'New',
    sizes: [38, 39, 40, 41, 42, 43, 44],
    colors: ['Triple White', 'Panda Black/White', 'University Red'],
    material: 'Full-Grain Leather Upper with Nike Air Cushioning',
    gender: 'Unisex',
    description: "Nike Air Force 1 '07 ម៉ូដក្លាស៊ីកដ៏ពេញនិយម ផលិតពីស្បែកគុណភាពខ្ពស់ ទន់ស្រួលជើង ស័ក្តិសមសម្រាប់គ្រប់ស្ទីលសម្លៀកបំពាក់ប្រចាំថ្ងៃ។",
    images: [
      'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-14T04:25:00.000Z'
  },
  {
    id: 'prod-10',
    name: 'Nike Zoom Pegasus Pro Runner',
    khmerName: 'ស្បែកជើងរត់ម៉ារ៉ាតុង Nike Zoom Pegasus',
    brand: 'Nike',
    category: 'sneakers',
    price: 142,
    originalPrice: 165,
    discountPercent: 14,
    rating: 4.9,
    reviewCount: 45,
    stock: 9,
    isFeatured: true,
    isNewArrival: true,
    badge: 'New',
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ['Volt Orange', 'Obsidian Black', 'Pure Platinum'],
    material: 'Engineered Mesh & Dual Zoom Air Units',
    gender: 'Unisex',
    description: 'Nike Zoom Pegasus ផលិតឡើងសម្រាប់អ្នកចូលចិត្តរត់ល្បឿនលឿន មានទម្ងន់ស្រាល និងស្វិតធន់ជាប់ល្អលើគ្រប់ផ្ទៃផ្លូវ។',
    images: [
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-10T08:00:00.000Z'
  },
  {
    id: 'prod-11',
    name: 'Classic Italian Penny Loafers',
    khmerName: 'ស្បែកជើងស៊កស្បែកអ៊ីតាលី Penny Loafers',
    brand: 'StepUp Signature',
    category: 'formal',
    price: 68,
    originalPrice: 82,
    discountPercent: 17,
    rating: 4.8,
    reviewCount: 21,
    stock: 19,
    isFeatured: false,
    isNewArrival: true,
    badge: 'New',
    sizes: [39, 40, 41, 42, 43, 44],
    colors: ['Chestnut Brown', 'Jet Black'],
    material: 'Soft Supple Calfskin & Anti-slip Rubber Outsole',
    gender: 'Men',
    description: 'ស្បែកជើង Penny Loafers រចនាបែបអ៊ីតាលី ពាក់បានទាំងទៅធ្វើការ និងចូលរួមកម្មវិធីសង្គមផ្សេងៗដោយភាពជឿជាក់។',
    images: [
      'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1449505278894-297fdb3edbc1?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-11T08:00:00.000Z'
  },
  {
    id: 'prod-12',
    name: 'StepUp Breeze Summer Comfort Sandals',
    khmerName: 'ស្បែកជើងផ្ទាត់ដើរលេង StepUp Breeze',
    brand: 'StepUp Signature',
    category: 'sandals',
    price: 24,
    originalPrice: 32,
    discountPercent: 25,
    rating: 4.7,
    reviewCount: 18,
    stock: 42,
    isFeatured: false,
    isNewArrival: true,
    badge: 'New',
    sizes: [38, 39, 40, 41, 42, 43, 44],
    colors: ['Warm Sand', 'Charcoal Black', 'Navy'],
    material: 'Soft Waterproof TPU & Contoured Footbed',
    gender: 'Unisex',
    description: 'ស្បែកជើងផ្ទាត់សាមញ្ញ ទាន់សម័យ ងាយស្រួលលាងសម្អាត និងផ្តល់ភាពស្រួលជើងពេលដើរលេង ឬប្រើប្រាស់ប្រចាំថ្ងៃ។',
    images: [
      'https://images.unsplash.com/photo-1562273138-f46be4ebdf33?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=1000&q=85'
    ],
    createdAt: '2026-12-12T07:00:00.000Z'
  }
];

export const MOCK_COUPONS = [
  {
    code: 'STEPUP10',
    type: 'percentage',
    discount: 10,
    minSpend: 30,
    description: 'បញ្ចុះតម្លៃ 10% លើការទិញចាប់ពី $30 ឡើងទៅ',
    active: true
  },
  {
    code: 'WELCOME20',
    type: 'fixed',
    discount: 20,
    minSpend: 80,
    description: 'បញ្ចុះតម្លៃ $20 លើការទិញចាប់ពី $80 ឡើងទៅ',
    active: true
  },
  {
    code: 'FREESHIP',
    type: 'shipping',
    discount: 100,
    minSpend: 25,
    description: 'ដឹកជញ្ជូនឥតគិតថ្លៃទូទាំងប្រទេសកម្ពុជា',
    active: true
  }
];

export const MOCK_REVIEWS = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    customerName: 'Sophea Pich',
    rating: 5,
    comment: 'ស្បែកជើងស្អាតខ្លាំង ពាក់ស្រួល និងទម្ងន់ស្រាល! ការដឹកជញ្ជូនលឿនណាស់!',
    status: 'Approved',
    date: '2026-12-05',
    createdAt: '2026-12-05T09:15:00.000Z'
  },
  {
    id: 'rev-2',
    productId: 'prod-3',
    customerName: 'Chan Dara',
    rating: 5,
    comment: 'ស្បែកសុទ្ធពិតប្រាកដ មានភាពប្រណិត ស័ក្តិសមជាមួយឈុតអាវធំ!',
    status: 'Approved',
    date: '2026-12-06',
    createdAt: '2026-12-06T11:30:00.000Z'
  },
  {
    id: 'rev-3',
    productId: 'prod-2',
    customerName: 'Vicheka Sok',
    rating: 5,
    comment: 'UltraBoost ពាក់រត់ពេលព្រឹកស្រួលជើងខ្លាំងណាស់ មិនឈឺកែងជើងទេ។',
    status: 'Approved',
    date: '2026-12-08',
    createdAt: '2026-12-08T07:45:00.000Z'
  },
  {
    id: 'rev-4',
    productId: 'prod-7',
    customerName: 'Rithy Meas',
    rating: 5,
    comment: 'ស្បែកជើងផ្ទាត់ទន់ស្រួលជើង តម្លៃសមរម្យ ទិញ ២ គូហើយ!',
    status: 'Approved',
    date: '2026-12-09',
    createdAt: '2026-12-09T14:20:00.000Z'
  },
  {
    id: 'rev-5',
    productId: 'prod-8',
    customerName: 'Bora Kem',
    rating: 4,
    comment: 'New Balance 574 ពណ៌ប្រផេះស្អាតដូចរូប ទំហំ EU 42 ត្រូវជើងល្មម។',
    status: 'Approved',
    date: '2026-12-10',
    createdAt: '2026-12-10T16:10:00.000Z'
  }
];

export const MOCK_ORDERS = [
  {
    id: 'STEP-2026-8901',
    orderNumber: 'STEP-2026-8901',
    customerName: 'Sokha Meng',
    customerPhone: '012 889 900',
    customerEmail: 'sokha.meng@gmail.com',
    province: 'Phnom Penh',
    district: 'ខណ្ឌទួលគោក',
    streetAddress: 'ផ្ទះលេខ #12 ផ្លូវ 289',
    deliveryNotes: 'សូមទាក់ទងមុនពេលដឹកដល់ ១៥ នាទី',
    shippingAddress: {
      province: 'Phnom Penh',
      district: 'ខណ្ឌទួលគោក',
      streetAddress: 'ផ្ទះលេខ #12 ផ្លូវ 289',
      deliveryNotes: 'សូមទាក់ទងមុនពេលដឹកដល់ ១៥ នាទី'
    },
    items: [
      {
        productId: 'prod-1',
        name: 'Nike Air VaporMax Flyknit Pulse',
        khmerName: 'ស្បែកជើងរត់ Nike Air VaporMax',
        brand: 'Nike',
        price: 135,
        quantity: 1,
        size: 42,
        color: 'Black & Cyan',
        image: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=400&q=80'
      }
    ],
    subtotal: 135,
    discountAmount: 13.5,
    couponCode: 'STEPUP10',
    shippingFee: 0,
    totalAmount: 121.5,
    paymentMethod: 'khqr',
    paymentStatus: 'paid',
    status: 'processing',
    orderStatus: 'processing',
    trackingNumber: 'DELIV-PP-8901',
    createdAt: '2026-12-11T09:30:00.000Z',
    updatedAt: '2026-12-11T11:00:00.000Z',
    statusTimeline: [
      {
        status: 'pending',
        label: 'ការបញ្ជាទិញទទួលបានជោគជ័យ (Order Placed)',
        date: '12/11/2026',
        time: '09:30 AM',
        completed: true
      },
      {
        status: 'processing',
        label: 'កំពុងរៀបចំ និងត្រួតពិនិត្យគុណភាពទំនិញ',
        date: '12/11/2026',
        time: '11:00 AM',
        completed: true
      }
    ]
  },
  {
    id: 'STEP-2026-8902',
    orderNumber: 'STEP-2026-8902',
    customerName: 'Dara Piseth',
    customerPhone: '096 778 899',
    customerEmail: 'dara.piseth@gmail.com',
    province: 'Siem Reap',
    district: 'ក្រុងសៀមរាប',
    streetAddress: 'ផ្លូវជាតិលេខ ៦ សង្កាត់ស្លក្រាម',
    deliveryNotes: 'ផ្ញើតាម Virak Buntham',
    shippingAddress: {
      province: 'Siem Reap',
      district: 'ក្រុងសៀមរាប',
      streetAddress: 'ផ្លូវជាតិលេខ ៦ សង្កាត់ស្លក្រាម',
      deliveryNotes: 'ផ្ញើតាម Virak Buntham'
    },
    items: [
      {
        productId: 'prod-3',
        name: 'Executive Classic Oxford Leather',
        khmerName: 'ស្បែកជើងធ្វើការស្បែកសុទ្ធ Oxford Classic',
        brand: 'StepUp Signature',
        price: 85,
        quantity: 1,
        size: 41,
        color: 'Deep Espresso Brown',
        image: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=400&q=80'
      },
      {
        productId: 'prod-7',
        name: 'StepUp CloudWalk Dual Strap Sandals',
        khmerName: 'ស្បែកជើងផ្ទាត់ CloudWalk ផាសុកភាព',
        brand: 'StepUp Signature',
        price: 29,
        quantity: 1,
        size: 41,
        color: 'Midnight Black',
        image: 'https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=400&q=80'
      }
    ],
    subtotal: 114,
    discountAmount: 20,
    couponCode: 'WELCOME20',
    shippingFee: 0,
    totalAmount: 94,
    paymentMethod: 'khqr',
    paymentStatus: 'paid',
    status: 'delivered',
    orderStatus: 'delivered',
    trackingNumber: 'DELIV-SR-8902',
    createdAt: '2026-12-09T14:15:00.000Z',
    updatedAt: '2026-12-10T16:40:00.000Z',
    statusTimeline: [
      {
        status: 'pending',
        label: 'ការបញ្ជាទិញទទួលបានជោគជ័យ (Order Placed)',
        date: '12/09/2026',
        time: '02:15 PM',
        completed: true
      },
      {
        status: 'shipped',
        label: 'បានបញ្ជូនទំនិញទៅក្រុមហ៊ុនដឹកជញ្ជូន',
        date: '12/09/2026',
        time: '05:00 PM',
        completed: true
      },
      {
        status: 'delivered',
        label: 'អតិថិជនបានទទួលទំនិញជោគជ័យ',
        date: '12/10/2026',
        time: '04:40 PM',
        completed: true
      }
    ]
  },
  {
    id: 'STEP-2026-8903',
    orderNumber: 'STEP-2026-8903',
    customerName: 'Nita Chanthou',
    customerPhone: '077 554 433',
    customerEmail: 'nita.c@gmail.com',
    province: 'Phnom Penh',
    district: 'ខណ្ឌបឹងកេងកង',
    streetAddress: 'ផ្ទះលេខ #45 ផ្លូវ 310',
    deliveryNotes: 'ទូទាត់ពេលទទួលទំនិញ',
    shippingAddress: {
      province: 'Phnom Penh',
      district: 'ខណ្ឌបឹងកេងកង',
      streetAddress: 'ផ្ទះលេខ #45 ផ្លូវ 310',
      deliveryNotes: 'ទូទាត់ពេលទទួលទំនិញ'
    },
    items: [
      {
        productId: 'prod-8',
        name: 'New Balance 574 Heritage Runner',
        khmerName: 'ស្បែកជើងកីឡា New Balance 574 Classic',
        brand: 'New Balance',
        price: 95,
        quantity: 1,
        size: 39,
        color: 'Classic Grey',
        image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=400&q=80'
      }
    ],
    subtotal: 95,
    discountAmount: 0,
    couponCode: null,
    shippingFee: 0,
    totalAmount: 95,
    paymentMethod: 'cod',
    paymentStatus: 'unpaid',
    status: 'pending',
    orderStatus: 'pending',
    trackingNumber: 'DELIV-PP-8903',
    createdAt: '2026-12-12T06:20:00.000Z',
    updatedAt: '2026-12-12T06:20:00.000Z',
    statusTimeline: [
      {
        status: 'pending',
        label: 'ការបញ្ជាទិញទទួលបានជោគជ័យ (Order Placed)',
        date: '12/12/2026',
        time: '06:20 AM',
        completed: true
      }
    ]
  }
];

