// Provincial capitals from GeoNames (TH, PPLA/PPLC), with normalized names.
// https://download.geonames.org/export/dump/TH.zip — CC BY 4.0 https://creativecommons.org/licenses/by/4.0/
// Thai name, English name, latitude, longitude
const thaiCapitals = [
  ["อำนาจเจริญ", "Amnat Charoen", 15.85851, 104.62883],
  ["อ่างทอง", "Ang Thong", 14.58839, 100.45283],
  ["กรุงเทพมหานคร", "Bangkok", 13.75398, 100.50144],
  ["บึงกาฬ", "Bueng Kan", 18.36303, 103.65194],
  ["บุรีรัมย์", "Buri Ram", 14.99433, 103.10392],
  ["ฉะเชิงเทรา", "Chachoengsao", 13.6882, 101.07156],
  ["ชัยนาท", "Chai Nat", 15.18636, 100.12353],
  ["ชัยภูมิ", "Chaiyaphum", 15.81047, 102.02881],
  ["จันทบุรี", "Chanthaburi", 12.60961, 102.10447],
  ["เชียงใหม่", "Chiang Mai", 18.79038, 98.98468],
  ["เชียงราย", "Chiang Rai", 19.90858, 99.8325],
  ["ชลบุรี", "Chon Buri", 13.3622, 100.98345],
  ["ชุมพร", "Chumphon", 10.4957, 99.17971],
  ["กาฬสินธุ์", "Kalasin", 16.43281, 103.50658],
  ["กำแพงเพชร", "Kamphaeng Phet", 16.48344, 99.52153],
  ["กาญจนบุรี", "Kanchanaburi", 14.00412, 99.54832],
  ["ขอนแก่น", "Khon Kaen", 16.44671, 102.833],
  ["กระบี่", "Krabi", 8.07257, 98.91052],
  ["ลำปาง", "Lampang", 18.29232, 99.49277],
  ["ลำพูน", "Lamphun", 18.58054, 99.00745],
  ["เลย", "Loei", 17.49052, 101.72749],
  ["ลพบุรี", "Lop Buri", 14.79808, 100.65397],
  ["แม่ฮ่องสอน", "Mae Hong Son", 19.30029, 97.96852],
  ["มหาสารคาม", "Maha Sarakham", 16.18483, 103.30067],
  ["มุกดาหาร", "Mukdahan", 16.54531, 104.72351],
  ["นครนายก", "Nakhon Nayok", 14.20463, 101.21295],
  ["นครปฐม", "Nakhon Pathom", 13.8196, 100.04427],
  ["นครพนม", "Nakhon Phanom", 17.41081, 104.77856],
  ["นครราชสีมา", "Nakhon Ratchasima", 14.97066, 102.10196],
  ["นครสวรรค์", "Nakhon Sawan", 15.70472, 100.13717],
  ["นครศรีธรรมราช", "Nakhon Si Thammarat", 8.43333, 99.96667],
  ["น่าน", "Nan", 18.78378, 100.77899],
  ["นราธิวาส", "Narathiwat", 6.42639, 101.82308],
  ["หนองบัวลำภู", "Nong Bua Lamphu", 17.20406, 102.44068],
  ["หนองคาย", "Nong Khai", 17.87847, 102.742],
  ["นนทบุรี", "Nonthaburi", 13.86075, 100.51477],
  ["ปทุมธานี", "Pathum Thani", 14.01346, 100.53049],
  ["ปัตตานี", "Pattani", 6.86814, 101.25009],
  ["พังงา", "Phang Nga", 8.45091, 98.52985],
  ["พัทลุง", "Phatthalung", 7.61786, 100.07792],
  ["พะเยา", "Phayao", 19.19203, 99.87883],
  ["เพชรบูรณ์", "Phetchabun", 16.41904, 101.16056],
  ["เพชรบุรี", "Phetchaburi", 13.11189, 99.94467],
  ["พิจิตร", "Phichit", 16.44184, 100.34879],
  ["พิษณุโลก", "Phitsanulok", 16.82481, 100.25858],
  ["พระนครศรีอยุธยา", "Phra Nakhon Si Ayutthaya", 14.35167, 100.57739],
  ["แพร่", "Phrae", 18.14589, 100.14103],
  ["ภูเก็ต", "Phuket", 7.89059, 98.3981],
  ["ปราจีนบุรี", "Prachin Buri", 14.04992, 101.36864],
  ["ประจวบคีรีขันธ์", "Prachuap Khiri Khan", 11.82098, 99.7841],
  ["ระนอง", "Ranong", 9.96583, 98.63476],
  ["ราชบุรี", "Ratchaburi", 13.53671, 99.81712],
  ["ระยอง", "Rayong", 12.68095, 101.25798],
  ["ร้อยเอ็ด", "Roi Et", 16.0567, 103.65309],
  ["สระแก้ว", "Sa Kaeo", 13.81411, 102.07222],
  ["สกลนคร", "Sakon Nakhon", 17.16116, 104.14725],
  ["สมุทรปราการ", "Samut Prakan", 13.5976, 100.5972],
  ["สมุทรสาคร", "Samut Sakhon", 13.54753, 100.27362],
  ["สมุทรสงคราม", "Samut Songkhram", 13.41456, 100.00264],
  ["สระบุรี", "Saraburi", 14.53333, 100.91667],
  ["สตูล", "Satun", 6.62314, 100.06676],
  ["ศรีสะเกษ", "Si Sa Ket", 15.11481, 104.32938],
  ["สิงห์บุรี", "Sing Buri", 14.88786, 100.40464],
  ["สงขลา", "Songkhla", 7.19882, 100.5951],
  ["สุโขทัย", "Sukhothai", 17.00778, 99.823],
  ["สุพรรณบุรี", "Suphan Buri", 14.47418, 100.12218],
  ["สุราษฎร์ธานี", "Surat Thani", 9.14011, 99.33311],
  ["สุรินทร์", "Surin", 14.88181, 103.49364],
  ["ตาก", "Tak", 16.86968, 99.12898],
  ["ตรัง", "Trang", 7.55633, 99.61141],
  ["ตราด", "Trat", 12.24364, 102.51514],
  ["อุบลราชธานี", "Ubon Ratchathani", 15.23844, 104.84866],
  ["อุดรธานี", "Udon Thani", 17.41567, 102.78589],
  ["อุทัยธานี", "Uthai Thani", 15.37939, 100.0245],
  ["อุตรดิตถ์", "Uttaradit", 17.62557, 100.09421],
  ["ยะลา", "Yala", 6.53995, 101.28128],
  ["ยโสธร", "Yasothon", 15.79408, 104.1451]
];

const capitalAliases = {
  'กรุงเทพมหานคร': ['กรุงเทพ', 'กรุงเทพฯ', 'กทม', 'กทม.'],
  'นครราชสีมา': ['โคราช', 'korat'],
  'พระนครศรีอยุธยา': ['อยุธยา', 'ayutthaya']
};

function cityKey(query) {
  return query.normalize('NFC').toLowerCase()
    .replace(/[\s\u200B-\u200D\uFEFF]/g, '')
    .replace(/^(?:จังหวัด|จ\.|เทศบาลนคร|เทศบาลเมือง|(?:อำเภอ|อ\.)?เมือง|mueang)/, '');
}

const capitalIndex = thaiCapitals.map(([name, english, latitude, longitude]) => ({
  place: { name, latitude, longitude, detail: english },
  keys: [name, cityKey(english), ...(capitalAliases[name] ?? [])]
}));

function findThaiCapital(query) {
  const key = cityKey(query);
  return capitalIndex.find(city => city.keys.includes(key))?.place ?? null;
}

function suggestThaiCapitals(query) {
  const key = cityKey(query);
  if (!key) return [];
  const matches = capitalIndex.filter(city => city.keys.some(value => value.startsWith(key)));
  matches.sort((a, b) => Number(b.keys.includes(key)) - Number(a.keys.includes(key))
    || a.place.name.localeCompare(b.place.name, 'th'));
  return matches.map(city => city.place);
}
