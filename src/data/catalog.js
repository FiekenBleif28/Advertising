export const CATEGORIES = ['Wajah — cleanser', 'Wajah — toner', 'Wajah — serum', 'Wajah — moisturizer', 'Wajah — sunscreen', 'Wajah — masker', 'Wajah — acne care', 'Wajah — anti-aging', 'Tubuh — body lotion', 'Tubuh — body wash', 'Tubuh — body scrub', 'Tubuh — body butter', 'Tubuh — deodorant', 'Rambut — sampo', 'Rambut — conditioner', 'Rambut — hair mask', 'Bibir — lip care', 'Tangan — hand care', 'Kaki — foot care', 'Kuku — nail care', 'Mandi — produk mandi'];
CATEGORIES.push('Wajah — makeup', 'Wajah — makeup mata', 'Tubuh — parfum', 'Rambut — styling', 'Bibir — makeup');
const baseAds = [
  { id: 'ad-1', title: 'Serum Ceramide Barrier', description: 'Serum wajah ringan untuk menjaga kelembapan dan membantu merawat skin barrier.', category: CATEGORIES[2], created_at: new Date().toISOString() },
  { id: 'ad-2', title: 'Sunscreen Daily Calm SPF 50', description: 'Sunscreen wajah untuk perlindungan harian dengan tekstur nyaman.', category: CATEGORIES[4], created_at: new Date().toISOString() },
  { id: 'ad-3', title: 'Body Lotion Oat & Shea', description: 'Lotion tubuh dengan oat dan shea butter untuk kulit terasa lembut.', category: CATEGORIES[8], created_at: new Date().toISOString() },
  { id: 'ad-4', title: 'Sampo Lembut Aloe', description: 'Sampo aloe vera untuk membersihkan rambut dan kulit kepala dengan lembut.', category: CATEGORIES[13], created_at: new Date().toISOString() },
  { id: 'ad-5', title: 'Pembersih Wajah pH Seimbang', description: 'Cleanser wajah lembut yang membersihkan tanpa membuat kulit terasa kering.', category: CATEGORIES[0], created_at: new Date().toISOString() },
  { id: 'ad-6', title: 'Toner Hydrating Rice', description: 'Toner wajah dengan ekstrak beras untuk membantu menjaga hidrasi.', category: CATEGORIES[1], created_at: new Date().toISOString() },
  { id: 'ad-7', title: 'Moisturizer Gel Centella', description: 'Pelembap wajah gel ringan dengan centella untuk rutinitas harian.', category: CATEGORIES[3], created_at: new Date().toISOString() },
  { id: 'ad-8', title: 'Masker Wajah Aloe Soothing', description: 'Masker wajah aloe untuk memberi sensasi segar dan nyaman pada kulit.', category: CATEGORIES[5], created_at: new Date().toISOString() },
  { id: 'ad-9', title: 'Serum Niacinamide untuk Jerawat', description: 'Serum wajah niacinamide untuk membantu merawat tampilan kulit berjerawat.', category: CATEGORIES[6], created_at: new Date().toISOString() },
  { id: 'ad-10', title: 'Body Wash Lembut Calendula', description: 'Sabun mandi calendula untuk membersihkan kulit tubuh dengan lembut.', category: CATEGORIES[9], created_at: new Date().toISOString() },
  { id: 'ad-11', title: 'Body Scrub Kopi', description: 'Scrub tubuh dengan butiran lembut untuk melengkapi rutinitas mandi.', category: CATEGORIES[10], created_at: new Date().toISOString() },
  { id: 'ad-12', title: 'Deodoran Fresh Care', description: 'Deodoran untuk membantu menjaga kesegaran sepanjang aktivitas harian.', category: CATEGORIES[12], created_at: new Date().toISOString() },
  { id: 'ad-13', title: 'Lip Balm Shea Butter', description: 'Lip balm shea butter untuk menjaga kelembapan bibir.', category: CATEGORIES[16], created_at: new Date().toISOString() },
  { id: 'ad-14', title: 'Krim Tangan Lembut', description: 'Krim tangan untuk membantu merawat kulit tangan yang kering.', category: CATEGORIES[17], created_at: new Date().toISOString() },
  { id: 'ad-15', title: 'Hair Mask Argan Repair', description: 'Masker rambut argan untuk membantu merawat rambut kering.', category: CATEGORIES[15], created_at: new Date().toISOString() },
  { id: 'ad-16', title: 'Body Butter Vanilla Oat', description: 'Body butter untuk memberi kelembapan ekstra pada kulit tubuh.', category: CATEGORIES[11], created_at: new Date().toISOString() },
  { id: 'ad-17', title: 'Krim Kaki Peppermint', description: 'Krim kaki peppermint untuk merawat kulit tumit yang terasa kering.', category: CATEGORIES[18], created_at: new Date().toISOString() },
  { id: 'ad-18', title: 'Conditioner Smooth Aloe', description: 'Conditioner aloe untuk membantu melembutkan rambut setelah keramas.', category: CATEGORIES[14], created_at: new Date().toISOString() },
  { id: 'ad-19', title: 'Krim Wajah Retinol Malam', description: 'Krim malam untuk mendukung rutinitas perawatan anti-aging wajah.', category: CATEGORIES[7], created_at: new Date().toISOString() },
  { id: 'ad-20', title: 'Sabun Mandi Susu Kambing', description: 'Sabun mandi untuk membersihkan tubuh dan menjaga kulit terasa nyaman.', category: CATEGORIES[20], created_at: new Date().toISOString() },
  { id: 'ad-21', title: 'Minyak Kutikula Nail Care', description: 'Minyak kuku untuk merawat kutikula dan menjaga kuku tetap terawat.', category: CATEGORIES[19], created_at: new Date().toISOString() },
  { id: 'ad-22', title: 'Body Lotion SPF 30', description: 'Lotion tubuh dengan perlindungan SPF untuk pemakaian di siang hari.', category: CATEGORIES[8], created_at: new Date().toISOString() },
  { id: 'ad-23', title: 'Gel Pembersih Wajah Acne Care', description: 'Pembersih wajah untuk rutinitas perawatan kulit berjerawat.', category: CATEGORIES[6], created_at: new Date().toISOString() },
  { id: 'ad-24', title: 'Sunscreen Wajah Mineral SPF 50', description: 'Sunscreen mineral untuk perlindungan kulit wajah sehari-hari.', category: CATEGORIES[4], created_at: new Date().toISOString() },
  { id: 'ad-25', title: 'Foot Scrub Peppermint', description: 'Scrub kaki untuk membantu merawat kulit telapak dan tumit.', category: CATEGORIES[18], created_at: new Date().toISOString() },
  { id: 'ad-26', title: 'Lip Mask Overnight', description: 'Masker bibir malam untuk membantu menjaga bibir tetap lembap.', category: CATEGORIES[16], created_at: new Date().toISOString() }
];
// Data katalog tambahan agar mock menyediakan lebih dari 50 pilihan iklan.
const extraAds = [
  ['Cleansing Balm Calendula', 'Balm pembersih wajah untuk membantu meluruhkan riasan dan sunscreen.', 0],
  ['Micellar Water Chamomile', 'Pembersih wajah tanpa bilas untuk mengangkat sisa kotoran dengan lembut.', 0],
  ['Toner PHA Gentle Glow', 'Toner wajah dengan eksfoliasi lembut untuk rutinitas malam.', 1],
  ['Essence Ferment Rice', 'Essence wajah untuk membantu menjaga kulit terasa lembap dan segar.', 1],
  ['Serum Hyaluronic Hydration', 'Serum wajah hidrasi untuk membantu merawat kulit yang terasa kering.', 2],
  ['Serum Vitamin C Brightening', 'Serum wajah vitamin C untuk rutinitas perawatan kulit pagi.', 2],
  ['Moisturizer Ceramide Cream', 'Krim pelembap wajah dengan ceramide untuk membantu menjaga skin barrier.', 3],
  ['Moisturizer Peptide Firming', 'Pelembap wajah untuk melengkapi rutinitas anti-aging.', 7],
  ['Sunscreen Aqua UV SPF 50', 'Sunscreen wajah bertekstur ringan untuk perlindungan harian.', 4],
  ['Sunscreen Tinted Daily SPF 35', 'Sunscreen wajah berwarna ringan untuk pemakaian sehari-hari.', 4],
  ['Clay Mask Green Tea', 'Masker wajah clay untuk membantu merawat kulit berminyak.', 5],
  ['Sleeping Mask Cica', 'Masker tidur wajah untuk menjaga kelembapan selama malam hari.', 5],
  ['Spot Gel Acne Care', 'Gel totol wajah untuk rutinitas perawatan kulit berjerawat.', 6],
  ['Serum Salicylic Acne Care', 'Serum wajah untuk membantu merawat pori dan kulit berjerawat.', 6],
  ['Krim Malam Peptide', 'Krim malam wajah untuk membantu menjaga kulit tetap terawat.', 7],
  ['Body Lotion Ceramide', 'Lotion tubuh ceramide untuk membantu menjaga kelembapan kulit.', 8],
  ['Body Lotion Aloe Cooling', 'Lotion tubuh aloe dengan sensasi segar setelah mandi.', 8],
  ['Body Wash Shea Moisture', 'Sabun mandi shea untuk membersihkan tubuh dengan lembut.', 9],
  ['Body Wash Fragrance Free', 'Pembersih tubuh tanpa pewangi untuk rutinitas mandi sederhana.', 9],
  ['Body Scrub Brown Sugar', 'Scrub tubuh gula untuk melengkapi perawatan kulit saat mandi.', 10],
  ['Body Scrub Sea Salt', 'Scrub tubuh dengan garam untuk perawatan mingguan.', 10],
  ['Body Butter Cocoa', 'Body butter kakao untuk memberi kelembapan ekstra pada tubuh.', 11],
  ['Deodoran Mineral Unscented', 'Deodoran mineral tanpa pewangi untuk menjaga kesegaran.', 12],
  ['Sampo Scalp Balance', 'Sampo untuk membersihkan rambut dan merawat kulit kepala.', 13],
  ['Sampo Anti Ketombe Tea Tree', 'Sampo tea tree untuk membantu merawat kulit kepala berketombe.', 13],
  ['Conditioner Shea Smooth', 'Conditioner untuk membantu melembutkan dan merapikan rambut.', 14],
  ['Hair Mask Coconut Repair', 'Masker rambut kelapa untuk perawatan rambut kering.', 15],
  ['Lip Balm Ceramide', 'Lip balm ceramide untuk menjaga kelembapan bibir.', 16],
  ['Hand Cream Oat Comfort', 'Krim tangan oat untuk merawat kulit tangan yang kering.', 17],
  ['Foot Cream Urea Care', 'Krim kaki urea untuk membantu melembutkan kulit tumit.', 18]
].map(([title, description, categoryIndex], index) => ({
  id: `ad-${index + 27}`, title, description, category: CATEGORIES[categoryIndex], created_at: new Date().toISOString()
}));
export const initialAds = [...baseAds, ...extraAds];

