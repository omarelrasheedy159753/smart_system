// District names checked against the Presidency's New Capital project page,
// NUCA's New Capital directory, and the Ministry of Housing's city overview.
// https://www.presidency.eg/ar/المشاريع-القومية/تدشين-المرحلة-الأولى-من-العاصمة-الإدارية-الجديدة/
// https://newcapital.nuca.gov.eg/ar/ViewCity.aspx?ID=1
// https://mhuc.gov.eg/العاصمة_الإدارية_الجديدة/EventsDetails
const districts = [
  ['R1', 'Residential District 1', 'الحي السكني الأول'],
  ['R2', 'Residential District 2', 'الحي السكني الثاني'],
  ['R3', 'Capital Residence', 'الحي السكني الثالث كابيتال ريزيدنس المقصد'],
  ['R4', 'Residential District 4', 'الحي السكني الرابع'],
  ['R5', 'New Garden City', 'الحي السكني الخامس جاردن سيتي الجديدة'],
  ['R6', 'Residential District 6', 'الحي السكني السادس'],
  ['R7', 'Residential District 7', 'الحي السكني السابع'],
  ['R8', 'Residential District 8', 'الحي السكني الثامن'],
];

export const CAPITAL_PLACES = [
  ...districts.map(([id, name, arabic]) => ({ id, label: `${id} — ${name}`, arabic, group: 'Residential districts', aliases: [] })),
  { id: 'government', label: 'Government District', arabic: 'الحي الحكومي حي الوزارات', group: 'Districts & landmarks', aliases: ['ministries', 'government quarter'] },
  { id: 'cbd', label: 'Central Business District (CBD)', arabic: 'حي المال والأعمال البرج الأيقوني', group: 'Districts & landmarks', aliases: ['financial district', 'iconic tower', 'business'] },
  { id: 'diplomatic', label: 'Diplomatic District', arabic: 'الحي الدبلوماسي حي السفارات', group: 'Districts & landmarks', aliases: ['embassies', 'embassy district'] },
  { id: 'green-river', label: 'Green River / Central Park', arabic: 'النهر الأخضر الحديقة المركزية', group: 'Districts & landmarks', aliases: ['gardens', 'park'] },
  { id: 'sports-city', label: 'Sports City', arabic: 'المدينة الرياضية', group: 'Districts & landmarks', aliases: ['sports complex'] },
  { id: 'airport', label: 'Capital International Airport', arabic: 'مطار العاصمة الدولي', group: 'Districts & landmarks', aliases: ['airport'] },
];

function normalize(value) {
  return value.toLowerCase().normalize('NFKD')
    .replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[^\p{L}\p{N}]/gu, '');
}

export function searchCapitalPlaces(query) {
  const clean = normalize(query.trim());
  return clean ? CAPITAL_PLACES.filter((place) => [place.id, place.label, place.arabic, ...place.aliases]
    .some((value) => normalize(value).includes(clean))) : CAPITAL_PLACES;
}
