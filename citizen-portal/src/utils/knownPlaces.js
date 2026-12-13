// Bilingual (Arabic & English) directory of major universities, buildings,
// landmarks, and districts in the New Administrative Capital & East Cairo area.

export const KNOWN_PLACES = [
  // --- Universities ---
  {
    id: 'tkh',
    nameEn: 'The Knowledge Hub Universities (TKH)',
    nameAr: 'مؤسسة جامعات المعرفة الدولية',
    areaEn: 'R7 Diplomatic Area, New Administrative Capital',
    areaAr: 'الحي السكني السابع (R7)، العاصمة الإدارية الجديدة',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 30.0155,
    lng: 31.7355,
    aliases: [
      'tkh', 'knowledge hub', 'the knowledge hub', 'coventry', 'coventry university',
      'nova', 'nova university', 'جامعات المعرفه', 'جامعه المعرفه', 'كوفنتري', 'نوفا',
    ],
  },
  {
    id: 'giu',
    nameEn: 'German International University (GIU)',
    nameAr: 'الجامعة الألمانية الدولية للعلوم التطبيقية',
    areaEn: 'New Administrative Capital',
    areaAr: 'محور محمد بن زايد الجنوبي، العاصمة الإدارية الجديدة',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 30.0044,
    lng: 31.7007,
    aliases: ['giu', 'german international university', 'الجامعه الالمانيه الدوليه', 'جي اي يو'],
  },
  {
    id: 'eue',
    nameEn: 'European Universities in Egypt (EUE)',
    nameAr: 'الجامعات الأوروبية في مصر',
    areaEn: 'New Administrative Capital',
    areaAr: 'العاصمة الإدارية الجديدة',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 30.0413,
    lng: 31.7086,
    aliases: [
      'eue', 'european universities', 'university of london', 'uclan',
      'الجامعات الاوروبيه', 'الجامعه الاوروبيه',
    ],
  },
  {
    id: 'gaf-uh',
    nameEn: 'University of Hertfordshire in Egypt (GAF)',
    nameAr: 'جامعة هيرتفوردشاير في مصر',
    areaEn: 'R5 New Garden City, New Administrative Capital',
    areaAr: 'الحي السكني الخامس (R5)، العاصمة الإدارية الجديدة',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 30.0469,
    lng: 31.7330,
    aliases: ['gaf', 'hertfordshire', 'uh', 'جاف', 'هيرتفوردشاير', 'جامعه هيرتفوردشاير'],
  },
  {
    id: 'bue',
    nameEn: 'The British University in Egypt (BUE)',
    nameAr: 'الجامعة البريطانية في مصر',
    areaEn: 'El Shorouk City, Cairo',
    areaAr: 'طريق الحرية، مدينة الشروق، القاهرة',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 30.1187,
    lng: 31.6106,
    aliases: ['bue', 'british university', 'الجامعه البريطانيه', 'الشروق'],
  },
  {
    id: 'shorouk-academy',
    nameEn: 'El Shorouk Academy',
    nameAr: 'أكاديمية الشروق',
    areaEn: 'El Shorouk City, Cairo',
    areaAr: 'مدينة الشروق، القاهرة',
    category: 'university',
    categoryAr: 'جامعة / أكاديمية',
    lat: 30.1195,
    lng: 31.6069,
    aliases: ['shorouk academy', 'اكاديميه الشروق', 'معهد الشروق'],
  },
  {
    id: 'eru',
    nameEn: 'Egyptian Russian University (ERU)',
    nameAr: 'الجامعة المصرية الروسية',
    areaEn: 'Badr City, Cairo',
    areaAr: 'مدينة بدر، القاهرة',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 30.1432,
    lng: 31.7187,
    aliases: ['eru', 'egyptian russian university', 'الجامعه الروسيه', 'الجامعه المصريه الروسيه', 'بدر'],
  },
  {
    id: 'buc',
    nameEn: 'Badr University in Cairo (BUC)',
    nameAr: 'جامعة بدر بالقاهرة',
    areaEn: 'Badr City, Cairo',
    areaAr: 'مدينة بدر، القاهرة',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 30.1389,
    lng: 31.7418,
    aliases: ['buc', 'badr university', 'جامعه بدر'],
  },
  {
    id: 'auc',
    nameEn: 'The American University in Cairo (AUC)',
    nameAr: 'الجامعة الأمريكية بالقاهرة',
    areaEn: 'New Cairo, Cairo',
    areaAr: 'التجمع الخامس، القاهرة الجديدة',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 30.0192,
    lng: 31.5037,
    aliases: ['auc', 'a u c', 'american university', 'الجامعه الامريكيه', 'التجمع'],
  },
  {
    id: 'fue',
    nameEn: 'Future University in Egypt (FUE)',
    nameAr: 'جامعة المستقبل في مصر',
    areaEn: '90th Street, New Cairo',
    areaAr: 'شارع التسعين، القاهرة الجديدة',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 30.0271,
    lng: 31.4917,
    aliases: ['fue', 'future university', 'جامعه المستقبل'],
  },
  {
    id: 'guc',
    nameEn: 'German University in Cairo (GUC)',
    nameAr: 'الجامعة الألمانية بالقاهرة',
    areaEn: 'New Cairo, Cairo',
    areaAr: 'القاهرة الجديدة',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 29.9878,
    lng: 31.4420,
    aliases: ['guc', 'german university', 'الجامعه الالمانيه بالقاهره'],
  },
  {
    id: 'miu',
    nameEn: 'Misr International University (MIU)',
    nameAr: 'جامعة مصر الدولية',
    areaEn: 'Cairo-Ismailia Desert Road, El Obour / El Shorouk',
    areaAr: 'طريق مصر الإسماعيلية الصحراوي',
    category: 'university',
    categoryAr: 'جامعة',
    lat: 30.1688,
    lng: 31.4930,
    aliases: ['miu', 'misr international university', 'جامعه مصر الدوليه'],
  },

  // --- Landmarks, Government & Buildings ---
  {
    id: 'iconic-tower',
    nameEn: 'Iconic Tower',
    nameAr: 'البرج الأيقوني',
    areaEn: 'Central Business District (CBD), New Administrative Capital',
    areaAr: 'حي المال والأعمال، العاصمة الإدارية الجديدة',
    category: 'building',
    categoryAr: 'مبنى / معلم',
    lat: 30.0127,
    lng: 31.6938,
    aliases: ['iconic tower', 'البرج الايقوني', 'برج ايقوني', 'cbd'],
  },
  {
    id: 'cbd',
    nameEn: 'Central Business District (CBD)',
    nameAr: 'حي المال والأعمال',
    areaEn: 'New Administrative Capital',
    areaAr: 'العاصمة الإدارية الجديدة',
    category: 'district',
    categoryAr: 'حي',
    lat: 30.0173,
    lng: 31.6892,
    aliases: ['cbd', 'business district', 'financial district', 'حي المال والاعمال'],
  },
  {
    id: 'ministries-district',
    nameEn: 'Government & Ministries District',
    nameAr: 'الحي الحكومي والوزارات',
    areaEn: 'New Administrative Capital',
    areaAr: 'العاصمة الإدارية الجديدة',
    category: 'government',
    categoryAr: 'حي حكومي',
    lat: 30.0080,
    lng: 31.7448,
    aliases: ['ministries', 'government district', 'الحي الحكومي', 'حي الوزارات', 'الوزارات'],
  },
  {
    id: 'arts-culture-city',
    nameEn: 'City of Arts and Culture',
    nameAr: 'مدينة الفنون والثقافة',
    areaEn: 'New Administrative Capital',
    areaAr: 'العاصمة الإدارية الجديدة',
    category: 'landmark',
    categoryAr: 'معلم ثقافي',
    lat: 30.0081,
    lng: 31.7256,
    aliases: ['arts and culture', 'opera', 'مدينه الفنون والثقافه', 'دار الاوبرا'],
  },
  {
    id: 'al-masa',
    nameEn: 'Al Masa Hotel Capital',
    nameAr: 'فندق الماسة كابيتال',
    areaEn: 'New Administrative Capital',
    areaAr: 'العاصمة الإدارية الجديدة',
    category: 'building',
    categoryAr: 'فندق / مبنى',
    lat: 30.0185,
    lng: 31.7220,
    aliases: ['al masa', 'almasa', 'hotel', 'فندق الماسه', 'الماسه'],
  },
  {
    id: 'fattah-aleem',
    nameEn: 'Al-Fattah Al-Aleem Mosque',
    nameAr: 'مسجد الفتاح العليم',
    areaEn: 'Middle Ring Road, New Administrative Capital',
    areaAr: 'الطريق الدائري الأوسطي، العاصمة الإدارية الجديدة',
    category: 'landmark',
    categoryAr: 'مسجد / معلم',
    lat: 30.0214,
    lng: 31.6030,
    aliases: ['fattah aleem', 'mosque', 'مسجد الفتاح العليم', 'الفتاح العليم'],
  },
  {
    id: 'cfc',
    nameEn: 'Cairo Festival City (CFC)',
    nameAr: 'كايرو فيستيفال سيتي',
    areaEn: 'New Cairo, Cairo',
    areaAr: 'القاهرة الجديدة، القاهرة',
    category: 'mall',
    categoryAr: 'مول / مجمع تجاري',
    lat: 30.0325,
    lng: 31.4130,
    aliases: ['cfc', 'cairo festival city', 'mall', 'كايرو فيستيفال', 'فيستيفال'],
  },
  {
    id: 'madinaty',
    nameEn: 'Madinaty',
    nameAr: 'مدينتي',
    areaEn: 'New Cairo, Cairo',
    areaAr: 'القاهرة الجديدة',
    category: 'district',
    categoryAr: 'مدينة / منطقة',
    lat: 30.0950,
    lng: 31.6400,
    aliases: ['madinaty', 'مدينتي'],
  },
  {
    id: 'shorouk',
    nameEn: 'El Shorouk City',
    nameAr: 'مدينة الشروق',
    areaEn: 'East Cairo',
    areaAr: 'شرق القاهرة',
    category: 'district',
    categoryAr: 'مدينة / منطقة',
    lat: 30.1489,
    lng: 31.6296,
    aliases: ['shorouk', 'el shorouk', 'الشروق', 'مدينه الشروق'],
  },
];

// Normalize English and Arabic characters so searches work without exact hamza/taa marbuta/diacritics
export function normalizeSearchText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Arabic diacritics
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchKnownPlaces(rawQuery) {
  const q = normalizeSearchText(rawQuery);
  if (q.length < 2) return [];

  const tokens = q.split(' ').filter(Boolean);
  const scored = [];

  for (const place of KNOWN_PLACES) {
    const haystack = normalizeSearchText(
      [
        place.nameEn,
        place.nameAr,
        place.areaEn,
        place.areaAr,
        place.category,
        place.categoryAr,
        ...(place.aliases || []),
      ].join(' | ')
    );

    const exactOrContains = haystack.includes(q);
    const allTokensMatch = tokens.every((t) => haystack.includes(t));
    if (!exactOrContains && !allTokensMatch) continue;

    // Rank direct name matches ahead of area/category-only matches
    const nameMatch = normalizeSearchText(`${place.nameEn} ${place.nameAr}`).includes(q);
    const score = (nameMatch ? 3 : 0) + (exactOrContains ? 2 : 1);

    const hasArabic = /[\u0600-\u06FF]/.test(rawQuery);
    scored.push({
      score,
      place: {
        id: `dir-${place.id}`,
        name: hasArabic ? place.nameAr : place.nameEn,
        secondaryName: hasArabic ? place.nameEn : place.nameAr,
        displayName: hasArabic
          ? `${place.nameEn} • ${place.areaAr}`
          : `${place.nameAr} • ${place.areaEn}`,
        lat: place.lat,
        lng: place.lng,
        type: hasArabic ? place.categoryAr : place.category,
        source: 'directory',
      },
    });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((entry) => entry.place);
}
