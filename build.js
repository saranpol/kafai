// node build.js  → writes docs/ (GitHub Pages). Static pages; numbers in tables are computed from site/tariff.js.
const fs = require('fs');
const path = require('path');
const K = require('./site/tariff.js');
const T = K.T;

const ORIGIN = 'https://kafai.fa.fan';
const NAME = 'ค่าไฟเท่าไร';
const UPDATED = T.updated; // ISO
const UPDATED_TH = '11 ธ.ค. 2569';
const V = '20261222a';
const OUT = path.join(__dirname, 'docs');

const f2 = (x) => Number(x).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f0 = (x) => Math.round(Number(x)).toLocaleString('th-TH');

const SRC = {
  pea: ['ตารางอัตราค่าไฟฟ้า กฟภ. (ฉบับ ก.ย. 2569)', 'https://www.pea.co.th/sites/default/files/users/user34/attachments/Electricity_Tariff_SEP_2026_3.pdf'],
  peaNews: ['กฟภ.: ปรับอัตราค่าไฟบ้านอยู่อาศัย เริ่มบิล ก.ย. 2569', 'https://www.pea.co.th/news/corporate-news/2412'],
  mea: ['กฟน.: อัตราค่าไฟฟ้าประเภทที่ 1 บ้านอยู่อาศัย', 'https://www.mea.or.th/our-services/service-rates/other/D5xEaEwgU'],
  mea2: ['กฟน.: อัตราค่าไฟฟ้าประเภทที่ 2 กิจการขนาดเล็ก', 'https://www.mea.or.th/our-services/service-rates/other/lhKD8oIlS'],
  mitsu: ['Mitsubishi Heavy Duty Thailand: แอร์ 12000 BTU กินไฟกี่วัตต์', 'https://www.mitsuheavythai.com/th/article-content.php?Id=35'],
  meaNew: ['กฟน.: การปรับปรุงอัตราค่าไฟฟ้าบ้านอยู่อาศัยตามมติ กกพ. (ตารางเดิมเทียบใหม่)', 'https://www.mea.or.th/our-services/service-rates/other/-qHgNeDsBEyRH-uhayAshkwfDX'],
  meaFt: ['กฟน.: ค่า Ft งวด ม.ค.–เม.ย. 2570', 'https://www.mea.or.th/public-relations/corporate-news-activities/announcement/mea-ft-electricity-tariff-jan-apr-2570'],
  erc: ['กกพ.: ข่าวประชาสัมพันธ์ค่า Ft งวด ม.ค.–เม.ย. 2570', 'https://www.erc.or.th/th/news-release/3532'],
  meaCalc: ['เครื่องคำนวณค่าไฟของ กฟน. (ค่า Ft ปี 2569)', 'https://www.mea.or.th/our-services/mea-service/e-service/electric-monthly-calculate'],
  egat: ['กฟผ.: ข้อกำหนดโครงการฉลากประหยัดไฟฟ้าเบอร์ 5 เครื่องปรับอากาศ (ประวัติเกณฑ์ EER/SEER)', 'https://labelno5.egat.co.th/home/wp-content/uploads/2024/04/02_handbook_air_042024.pdf'],
  miEco: ['Xiaomi Thailand: สเปก Mijia Air Conditioner Eco Inverter 12000 BTU (SEER 18.97)', 'https://www.mi.com/th/product/mijia-air-conditioner-eco-inverter-12000-btu/specs/'],
  miPro: ['Xiaomi Thailand: Mijia Air Conditioner Pro Eco ฉลากเบอร์ 5 ระดับ 3 ดาว 12000 BTU (SEER 22.96)', 'https://www.mi.com/th/product/bundle/mijia-air-conditioner-pro-eco-egat-label-no-5-with-3-stars-12000-btu-inverter/'],
  meaPlug: ['กฟน.: ใช้ไฟปลอดภัย ใส่ใจทุกปลั๊ก (ไม่เสียบเครื่องใช้ไฟฟ้าหลายเครื่องพร้อมกันบนปลั๊กพ่วงตัวเดียว)', 'https://www.mea.or.th/electricity/electricity-tariffs/measafetyquoteofeveryday19122025'],
  meaPlugNews: ['ฐานเศรษฐกิจ: MEA แนะวิธีใช้ปลั๊กพ่วงอย่างถูกวิธี (ไม่ต่อพ่วงซ้อนกัน ไม่ใช้เครื่องกินไฟสูงหลายเครื่องพร้อมกัน)', 'https://www.thansettakij.com/social-biz/669184'],
  tisData: ['สมอ.: ใบอนุญาต มอก. 2432-2555 ของราง DATA (ลิงก์จากหน้าร้าน)', 'https://appdb.tisi.go.th/Q/i.php?d=1773336982'],
  aham: ['AHAM Verifide: กฎ 2/3 ของ CADR ต่อพื้นที่ห้อง และคำแนะนำสำหรับควันไฟป่า (อ่าน 14 ธ.ค. 2569)', 'https://ahamverifide.org/ahams-air-filtration-standards/'],
  tisMi: ['สมอ.: ใบอนุญาต มอก. ของเครื่องฟอกอากาศ Xiaomi (ลิงก์จากหน้าร้าน Mi TH Store)', 'https://appdb.tisi.go.th/Q/i.php?d=3787185079'],
  caat122: ['กพท. (CAAT): ข้อกำหนดฉบับที่ 122 ว่าด้วยหลักเกณฑ์ วิธีการ และเงื่อนไขในการพาแบตเตอรี่ลิเทียมไปกับอากาศยาน (หน้ารวมไฟล์ ฉบับไทยและฉบับราชกิจจานุเบกษา)', 'https://www.caat.or.th/laws-regulations/203003/'],
  caat122en: ['กพท. (CAAT): Requirement No. 122 ฉบับแปลภาษาอังกฤษ PDF 6 หน้า (อ่าน 15 ธ.ค. 2569)', 'https://www.caat.or.th/wp-content/uploads/2026/05/RCAAT-no.-122.pdf'],
  pbsPb: ['Thai PBS 4 มิ.ย. 2569: CAAT คุมเข้มพาวเวอร์แบงก์ ออกข้อกำหนดใหม่ (อ่าน 15 ธ.ค. 2569)', 'https://www.thaipbs.or.th/news/content/506678'],
  siamrathPb: ['สยามรัฐ 4 มิ.ย. 2569: ข้อกำหนด กพท. ฉบับที่ 122 เรื่องพาวเวอร์แบงก์ (อ่าน 15 ธ.ค. 2569)', 'https://siamrath.co.th/lifestyle/151853'],
  it24Pb: ['iT24Hrs 4 มิ.ย. 2569: ข้อกำหนดพาวเวอร์แบงก์ขึ้นเครื่อง ปี 2569 (อ่าน 15 ธ.ค. 2569)', 'https://it24hrs.com/2026/powerbank-plane-caat-2026/'],
  tgPb: ['การบินไทย: Dangerous Goods & Prohibited Items หัวข้อ Power banks (หน้า en-th อ่าน 21 ธ.ค. 2569)', 'https://www.thaiairways.com/en-th/content/baggage/dangerous-goods/'],
  aaPb: ['AirAsia: Carriage of Portable Electronic Devices (PED) หน้าช่วยเหลือของกลุ่ม AirAsia ลงวันที่ 20 เม.ย. 2569 (อ่าน 21 ธ.ค. 2569)', 'https://support.airasia.com/s/article/AirAsia-Flights-Carriage-of-Portable-Electronic-Devices-PED?language=en_GB'],
  vzPb: ['Thai Vietjet: การขนส่งสินค้าอันตราย หัวข้อแบตเตอรี่สำรอง (อ่าน 21 ธ.ค. 2569)', 'https://th.vietjetair.com/th/page/dangerous-goods'],
  pgPb: ['Bangkok Airways: ประกาศ Prohibition of Power Bank Use Onboard ลงวันที่ 14 พ.ค. 2569 (อ่าน 21 ธ.ค. 2569)', 'https://www.bangkokair.com/announcement/view/prohibition-of-power-bank-use-onboard'],
  tisEloop: ['สมอ.: ใบอนุญาต มอก. 2879-2560 ของ Eloop (ลิงก์จากหน้าร้าน Orsen & Eloop Thailand)', 'https://appdb.tisi.go.th/Q/i.php?d=3955128927'],
  tisToshino: ['สมอ.: ใบอนุญาต มอก. 2432-2555 ของราง Toshino (ลิงก์จากหน้าร้าน)', 'https://appdb.tisi.go.th/Q/i.php?d=2860128990'],
  ktc: ['KTC: มิเตอร์ TOU คืออะไร (ค่าเปลี่ยนมิเตอร์โดยประมาณ)', 'https://www.ktc.co.th/article/lifestyle/home-decoration/meter-tou'],
};
const srcList = (keys) => '<h2>แหล่งข้อมูล</h2><ul class="src">' + keys.map((k) => `<li><a href="${SRC[k][1]}" rel="noopener">${SRC[k][0]}</a></li>`).join('') + `</ul><p class="src">ตรวจตัวเลขล่าสุด ${UPDATED_TH} · <a href="/about/">วิธีคิดและข้อจำกัด</a></p>`;

const NAV = [
  ['/', 'ค่าไฟทั้งบิล'], ['/air/', 'ค่าไฟแอร์'], ['/appliances/', 'ทีละเครื่อง'], ['/tou/', 'TOU คุ้มไหม'], ['/ev/', 'ชาร์จรถ EV'], ['/plug/', 'ปลั๊กพ่วง'], ['/purifier/', 'เครื่องฟอกอากาศ'], ['/powerbank/', 'พาวเวอร์แบงก์'], ['/rates/', 'หน่วยละกี่บาท'],
];

const typeSelect = (label = 'อัตราในบิล') => `<label for="type">${label} <span class="hint">ดูรหัสอัตราในบิล</span></label><select id="type"><option value="1.2">1.2 (กฟภ. 1.1.2) บ้านทั่วไป มิเตอร์ใหญ่กว่า 5 แอมป์</option><option value="1.1">1.1 (กฟภ. 1.1.1) มิเตอร์ 5 แอมป์ ใช้น้อย</option><option value="2">ประเภท 2 ร้านค้า/กิจการขนาดเล็ก</option></select><p class="hint" style="margin:4px 0 0">บิลเป็นอัตรา TOU (กฟน. 1.3 / กฟภ. 1.2.x) ใช้<a href="/tou/">หน้า TOU</a></p>`;
const ftSelect = '<label for="ft">งวดค่า Ft</label><select id="ft"></select>';
const AD = '<!-- AD SLOT: reserved for Google AdSense; the CEO decides. Do not add ad code without approval. --><div class="ad-slot" aria-hidden="true"></div>';

function faqBlock(faqs) {
  return '<h2>คำถามที่พบบ่อย</h2>' + faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
}
const strip = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

function page({ slug, page, title, desc, h1, body, faqs = [], app = true, appName }) {
  const url = ORIGIN + slug;
  const graph = [
    { '@type': 'WebSite', '@id': ORIGIN + '/#website', url: ORIGIN + '/', name: NAME, inLanguage: 'th' },
    { '@type': 'WebPage', '@id': url + '#page', url, name: title, description: desc, inLanguage: 'th', isPartOf: { '@id': ORIGIN + '/#website' }, dateModified: UPDATED },
  ];
  if (appName) graph.push({ '@type': 'WebApplication', '@id': url + '#app', name: appName, url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', inLanguage: 'th', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'THB' } });
  if (faqs.length) graph.push({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) });
  if (slug !== '/') graph.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [{ '@type': 'ListItem', position: 1, name: NAME, item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: h1, item: url }] });
  const nav = NAV.map(([h, t]) => `<a href="${h}"${h === slug ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!doctype html>
<html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${url}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:locale" content="th_TH"><meta property="og:site_name" content="${NAME}"><meta property="og:image" content="${ORIGIN}/og.png">
<meta name="theme-color" content="#16181d"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/style.css?v=${V}">
<script src="/ga.js?v=${V}"></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
</head><body data-page="${page}">
<header class="top"><div class="wrap"><a class="brand" href="/"><span class="bolt" aria-hidden="true">ϟ</span>${NAME}</a></div></header>
<nav class="tabs" aria-label="เครื่องคำนวณ"><div class="wrap">${nav}</div></nav>
<main class="wrap"><h1>${h1}</h1>
${body}
${faqs.length ? faqBlock(faqs) : ''}
${AD}
</main>
<footer><div class="wrap">ค่าไฟเท่าไร · เครื่องคำนวณค่าไฟฟรี ใช้ได้ทั้ง กฟน. (MEA) และ กฟภ. (PEA) ตัวเลขเป็นค่าประมาณจากตารางอัตราที่ประกาศ บิลจริงอาจต่างกันไม่กี่สตางค์จากการปัดเศษ เว็บนี้ไม่ใช่ของการไฟฟ้า · <a href="/about/">ที่มาของตัวเลข</a> · อัปเดต ${UPDATED_TH}</div></footer>
${app ? `<script src="/tariff.js?v=${V}"></script><script src="/app.js?v=${V}"></script>` : ''}
</body></html>
`;
}

/* ---------- computed tables ---------- */
const quick = [50, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000];
function oldTotal(u, type = '1.2') {
  const small = type === '1.1', e = K.r2(K.tiered(u, small ? T.old11 : T.old12).total), base = K.r2(e + (small ? 8.19 : 24.62)), ft = K.r2(u * T.ftNow.satang / 100);
  return K.r2(base + ft + K.r2((base + ft) * T.vat));
}
const quickTable = '<div class="tbl"><table><thead><tr><th class="n">ใช้ไฟ (หน่วย)</th><th class="n">อัตรา 1.2 (บาท)</th><th class="n">เฉลี่ย/หน่วย</th><th class="n">หน่วยถัดไป</th><th class="n">อัตรา 1.1</th></tr></thead><tbody>' +
  quick.map((u) => { const b = K.bill({ units: u }); return `<tr><td class="n"><a href="/?u=${u}">${f0(u)}</a></td><td class="n">${f2(b.total)}</td><td class="n">${f2(b.perUnit)}</td><td class="n">${f2(b.nextUnit)}</td><td class="n">${u <= 150 ? f2(K.bill({ units: u, type: '1.1' }).total) : '—'}</td></tr>`; }).join('') +
  '</tbody></table></div>';

const tierTable = (tiers, svc) => '<div class="tbl"><table><thead><tr><th>หน่วยที่</th><th class="n">บาท/หน่วย</th></tr></thead><tbody>' +
  (() => { let prev = 0; return tiers.map(([top, r]) => { const s = `<tr><td>${prev + 1}${top === Infinity ? ' ขึ้นไป' : '–' + top}</td><td class="n">${r.toFixed(4)}</td></tr>`; prev = top; return s; }).join(''); })() +
  `<tr><td>ค่าบริการรายเดือน</td><td class="n">${svc.toFixed(2)} บาท</td></tr></tbody></table></div>`;

/* ---------- buyer block: "ประหยัดได้เท่าไร ถ้าเปลี่ยนเป็น…" (Shopee affiliate, Sub_id kafai) ---------- */
// Prices/specs read on the live listing 12 Dec 2026 (Claude Chrome); links made in the affiliate dashboard.
const PRICE_DATE = '12 ธ.ค. 2569';
const BUY = {
  eco: { name: 'Xiaomi Mijia Air Conditioner Eco 12000 BTU (Inverter)', shop: 'XIAOMI OFFICIAL STORE บน Shopee', price: 9199, priceNote: 'ราคาหลังใช้โค้ดส่วนลดร้าน ไม่รวมติดตั้ง', seer: 18.97, label: 'ฉลากเบอร์ 5 ★ (1 ดาว)', proof: 'คะแนนร้าน 4.9 จาก 7.9 พันรีวิว', aff: 'https://s.shopee.co.th/5LEBnGL8H6' },
  pro: { name: 'Xiaomi Mijia Air Conditioner Pro Eco 12000 BTU (Inverter)', shop: 'XIAOMI OFFICIAL STORE บน Shopee', price: 13899, priceNote: 'ราคาเริ่มต้น (หลังใช้โค้ดส่วนลดร้าน)', seer: 22.96, label: 'ฉลากเบอร์ 5 ★★★ (3 ดาว)', proof: 'คะแนนร้าน 4.9 จาก 4.7 พันรีวิว', aff: 'https://s.shopee.co.th/5VXbzZKUw9' },
  led: { name: 'Philips LED Stick 9.5 วัตต์ ขั้ว E27', shop: 'Philips Lighting Official Store บน Shopee', price: 152, priceNote: 'ต่อหลอด', proof: 'ความสว่าง 1,055 ลูเมน อายุ 15,000 ชม. หรี่แสงไม่ได้ · คะแนน 4.9 จาก 1.7 พันรีวิว', aff: 'https://s.shopee.co.th/LpVq5hTYA' },
  strip10: { name: 'DATA HM4496 รางปลั๊ก 4 ช่อง 4 สวิตช์ สาย 3 ม.', shop: 'ร้าน datatrustedpower บน Shopee (ร้านทางการของ DATA)', label: 'พิกัด 10 แอมป์ / 2,300 วัตต์', price: 396, priceNote: 'ราคาหลังกดเก็บโค้ดส่วนลดในหน้าร้าน ราคาป้ายสูงกว่านี้เล็กน้อย', date: '14 ธ.ค. 2569', proof: 'มอก. 2432-2555 มีตัวตัดไฟเกินและม่านนิรภัย ประกัน 24 เดือน (ตามหน้าร้าน) · คะแนน 4.9 จาก 14.4 พันรีวิว ขายแล้ว 4 หมื่น+ ชิ้น', aff: 'https://s.shopee.co.th/1qeMHrqoPR' },
  strip16: { name: 'Toshino JT3-3M รางปลั๊ก 3 ช่อง 3 สวิตช์ สาย 3 ม.', shop: 'ร้าน SPE Banmoh บน Shopee (ร้านทั่วไป ไม่ใช่ร้านทางการของ Toshino)', label: 'พิกัด 16 แอมป์ / 3,600 วัตต์', price: 550, priceNote: 'ราคารุ่น 3 ช่อง สาย 3 ม.', date: '14 ธ.ค. 2569', proof: 'รุ่น 4 ช่อง สาย 3 ม. (JT4-3M) 576 บาท · มอก. 2432-2555 สายไฟ 3×1.5 ตร.มม. มีตัวตัดไฟเกินและม่านนิรภัย (ตามหน้าร้าน) · คะแนน 5.0 จาก 184 รีวิว ขายแล้ว 642 ชิ้น', aff: 'https://s.shopee.co.th/3g60TF2OUn' },
  plug: { name: 'TP-Link Tapo P110M ปลั๊กอัจฉริยะ วัดการใช้ไฟได้', shop: 'ร้าน mcwinner บน Shopee (ประกัน 1 ปี)', price: 399, priceNote: '', proof: 'ดูวัตต์และหน่วยไฟสะสมในแอป Tapo ตั้งเวลาเปิดปิดได้ · คะแนน 5.0 จาก 109 รีวิว', aff: 'https://s.shopee.co.th/W8w2OgqDD' },
};
const OLD_EER = 11; // EGAT label No.5 for fixed-speed AC sold Jan 2549 – 2559 (EER ≥ 11.0)
const affNote = (which) => `<p class="src">ลิงก์สินค้าในกรอบนี้เป็น<b>ลิงก์ affiliate ของ Shopee</b> ถ้าซื้อผ่านลิงก์ เว็บนี้ได้ค่าคอมมิชชันจาก Shopee (ส่วนใหญ่ 2% ของยอด) ราคาที่คุณจ่ายเท่าเดิม ไม่มีร้านค้าจ้างให้ลง เราเลือกจากสเปกที่ตรวจได้ ${which} ราคาและสต็อกอ่านจากหน้าร้านวันที่ ${PRICE_DATE} ราคาเปลี่ยนได้ทุกวัน ให้ดูราคาจริงที่ร้านก่อนซื้อ</p>`;
const affTop = '<p class="hint" style="margin:4px 0 8px">ลิงก์สินค้าด้านล่างเป็นลิงก์ affiliate (เว็บได้ค่าคอมมิชชันจาก Shopee ราคาเท่าเดิม) รายละเอียดอยู่ท้ายกรอบนี้</p>';
const buyBtn = (p) => `<a class="buybtn" href="${p.aff}" rel="sponsored nofollow noopener" target="_blank">ดูราคาล่าสุดที่ร้าน (Shopee)</a>`;
const buyCard = (p, extra) => `<div class="buy"><div class="nm">${p.name}</div><div class="meta">${p.shop}${p.label ? ' · ' + p.label : ''}</div><div class="meta">${p.proof}</div>${extra || ''}<div class="pr">฿${f0(p.price)} <small>${p.priceNote}${p.priceNote ? ' · ' : ''}${p.date || PRICE_DATE}</small></div>${buyBtn(p)}</div>`;
// air: monthly kWh of a 12,000 BTU unit at full capacity, `seer` BTU/Wh
const airK = (seer, h = 8, d = 30) => Math.round(K.kwh(K.airWatts(12000, seer), h, d));
const airSaveYear = (seer, oldEer = OLD_EER, months = 8, h = 8, base = 250) => months * (K.addOn(base, airK(oldEer, h), '1.2').extra - K.addOn(base, airK(seer, h), '1.2').extra);
const MARGINAL = K.bill({ units: 300 }).nextUnit; // baht per extra unit for a house on 300 units
const ledYear = (oldW, newW = 9.5, h = 5) => (oldW - newW) * h * 365 / 1000;

/* ---------- pages ---------- */
const pages = [];

pages.push(page({
  slug: '/', page: 'bill', appName: 'เครื่องคำนวณค่าไฟ อัตราใหม่ 2570',
  title: 'คำนวณค่าไฟ 2570 อัตราใหม่ กฟน. กฟภ. (Ft 16.23) | ค่าไฟเท่าไร',
  desc: 'กรอกหน่วยจากบิล รู้ค่าไฟทันที แยกทุกขั้นบันได ค่าบริการ Ft และ VAT ตามอัตราใหม่ที่ใช้ตั้งแต่บิล ก.ย. 2569 และค่า Ft งวด ม.ค.–เม.ย. 2570 ใช้ได้ทั้งการไฟฟ้านครหลวงและส่วนภูมิภาค',
  h1: 'คำนวณค่าไฟ 2570 (อัตราใหม่)',
  body: `<p class="lead">กรอกจำนวนหน่วยจากบิลหรือมิเตอร์ ระบบจะคิดตามตารางอัตราค่าไฟบ้านอยู่อาศัยชุดใหม่ ใช้ได้ทั้ง กฟน. และ กฟภ. เพราะใช้อัตราเดียวกันทั้งประเทศ</p>
<span class="badge">อัตราใหม่ ตั้งแต่บิล ก.ย. 2569</span><span class="badge">Ft ม.ค.–เม.ย. 2570 = ${T.ftNow.satang} สต./หน่วย</span>
<div class="card"><label for="units">ใช้ไฟกี่หน่วย (kWh) <span class="hint">ดูช่อง "จำนวนหน่วย" ในบิล</span></label><input id="units" type="number" inputmode="numeric" min="0" value="300">
${typeSelect()}
<div class="row"><div>${ftSelect}</div><div><label for="mybill">ยอดในบิลของคุณ <span class="hint">ไม่บังคับ ใช้ตรวจบิล</span></label><input id="mybill" type="number" inputmode="decimal" placeholder="เช่น 1165.39"></div></div></div>
<div class="card result" id="out" aria-live="polite"></div>
<div id="rows"></div>
<p class="callout" id="oldnew"></p>
<h2>ค่าไฟตามจำนวนหน่วย (ตารางสำเร็จ)</h2>
<p>คิดด้วยอัตราใหม่ Ft ${T.ftNow.satang} สตางค์ รวม VAT 7% แล้ว อัตรา 1.2 คือบ้านทั่วไป ส่วนคอลัมน์ 1.1 สำหรับบ้านมิเตอร์ 5 แอมป์ที่ใช้ไม่เกิน 150 หน่วย "หน่วยถัดไป" คือราคาของหน่วยที่ใช้เพิ่ม</p>
${quickTable}
<h2>บิลค่าไฟคิดอย่างไร</h2>
<ol><li><b>ค่าพลังงานไฟฟ้า</b> คิดเป็นขั้นบันได หน่วยแรก ๆ ถูก หน่วยหลัง ๆ แพง ตั้งแต่บิล ก.ย. 2569 หน่วยที่ 1–200 ราคา 3.0000 บาท หน่วยที่ 201–400 ราคา 4.1584 บาท และตั้งแต่หน่วยที่ 401 ราคา 4.3583 บาท (อัตรา 1.1 มีขั้นถูกกว่าใน 25 หน่วยแรก)</li>
<li><b>ค่าบริการรายเดือน</b> 8.19 บาท (อัตรา 1.1) หรือ 24.62 บาท (อัตรา 1.2)</li>
<li><b>ค่า Ft</b> จำนวนหน่วย × ${T.ftNow.satang} สตางค์ (งวด ม.ค.–เม.ย. 2570)</li>
<li><b>VAT 7%</b> ของข้อ 1–3 รวมกัน</li></ol>
<p>ร้านค้าและสำนักงานเล็ก (ประเภท 2 แรงดันต่ำ) คิดหน่วยที่ 1–150 ราคา 3.2484 บาท หน่วยที่ 151–400 ราคา 4.2218 บาท ตั้งแต่หน่วยที่ 401 ราคา 4.4217 บาท ค่าบริการ 33.29 บาท และ Ft เท่าบ้าน</p>
<p>ดูตารางทุกขั้นและอัตราเดิมเทียบใหม่ได้ที่ <a href="/rates/">ค่าไฟหน่วยละกี่บาท</a></p>
${srcList(['pea', 'mea', 'mea2', 'meaNew', 'meaFt', 'erc'])}`,
  faqs: [
    ['ค่าไฟหน่วยละกี่บาทในปี 2570?', `ไม่มีราคาเดียว บ้านที่ใช้ 300 หน่วยจ่ายเฉลี่ยราว ${f2(K.bill({ units: 300 }).perUnit)} บาทต่อหน่วย (รวม Ft และ VAT) แต่หน่วยที่ 201–400 แต่ละหน่วยราคา ${f2(K.bill({ units: 300 }).nextUnit)} บาท และตั้งแต่หน่วยที่ 401 ราคา ${f2(K.bill({ units: 500 }).nextUnit)} บาท ส่วน 3.86 บาทที่เห็นในข่าวเป็นค่าไฟเฉลี่ยของกลุ่มบ้านอยู่อาศัย กิจการขนาดเล็ก และสูบน้ำเกษตร ก่อน VAT ไม่ใช่ราคาต่อหน่วยที่บ้านคุณจ่าย`],
    ['อัตรา 1.1 กับ 1.2 ต่างกันอย่างไร บ้านฉันเป็นแบบไหน?', 'ดูที่บิล ตาม กฟภ. ถ้ามิเตอร์ไม่เกิน 5 แอมป์จะอยู่อัตรา 1.1.1 (กฟน. เรียก 1.1) จนกว่าจะใช้เกิน 150 หน่วยติดกัน 3 เดือน ถ้ามิเตอร์ใหญ่กว่า 5 แอมป์ (เช่น 15(45) แอมป์) จะอยู่ 1.1.2 (กฟน. เรียก 1.2) เสมอ บ้านที่มีแอร์ส่วนใหญ่จึงเป็น 1.2 ซึ่งเป็นค่าเริ่มต้นของเครื่องคำนวณนี้'],
    ['ทำไมผลคำนวณไม่ตรงกับบิลเป๊ะ?', 'การไฟฟ้าปัดเศษแต่ละรายการเป็นสตางค์ และบางเดือนมีส่วนลดหรือรายการพิเศษ ผลจึงอาจต่างกันไม่กี่สตางค์ ถ้าต่างเป็นหลักบาท ให้ตรวจว่าเลือกอัตรา (1.1/1.2/ประเภท 2) และงวด Ft ตรงกับบิลหรือไม่ ใส่ยอดในบิลในช่อง "ยอดในบิลของคุณ" เพื่อให้เครื่องเทียบให้'],
    ['ค่า Ft คืออะไร เปลี่ยนเมื่อไร?', 'ค่า Ft คือค่าไฟฟ้าผันแปรตามต้นทุนเชื้อเพลิง คณะกรรมการกำกับกิจการพลังงาน (กกพ.) ทบทวนทุก 4 เดือน งวด ม.ค.–เม.ย. 2570 บ้านอยู่อาศัยจ่าย 16.23 สตางค์ต่อหน่วย เท่างวดก่อน เราจะอัปเดตเมื่อ กกพ. ประกาศงวด พ.ค.–ส.ค. 2570'],
    ['ใช้กับ กฟน. และ กฟภ. ได้ไหม?', 'ได้ บ้านอยู่อาศัยและกิจการขนาดเล็ก (แรงดันต่ำ) ใช้อัตราเดียวกันทั้งสองการไฟฟ้า ต่างกันแค่ชื่อรหัส (กฟน. 1.1/1.2/1.3 TOU, กฟภ. 1.1.1/1.1.2/1.2 TOU) ธุรกิจขนาดกลางขึ้นไปยังไม่รองรับ'],
    ['ไฟฟรี 50 หน่วยยังมีไหม?', 'มีสำหรับผู้ถือบัตรสวัสดิการแห่งรัฐที่ลงทะเบียนขอสิทธิกับการไฟฟ้า อยู่ในอัตรา 1.1 และใช้ไม่เกิน 50 หน่วยต่อเดือนติดต่อกันอย่างน้อย 3 เดือน เครื่องคำนวณนี้ไม่ได้หักสิทธินี้'],
  ],
}));

/* air */
const airRows = [9000, 12000, 18000, 24000];
const airTable = (seer) => '<div class="tbl"><table><thead><tr><th>BTU</th><th class="n">วัตต์</th><th class="n">4 ชม.</th><th class="n">8 ชม.</th><th class="n">12 ชม.</th></tr></thead><tbody>' +
  airRows.map((btu) => '<tr><td>' + btu.toLocaleString('th-TH') + '</td><td class="n">' + f0(K.airWatts(btu, seer)) + '</td>' + [4, 8, 12].map((h) => { const k = Math.round(K.kwh(K.airWatts(btu, seer), h, 30)); return `<td class="n">${f0(K.addOn(250, k, '1.2').extra)}</td>`; }).join('') + '</tr>').join('') +
  '</tbody></table></div>';
pages.push(page({
  slug: '/air/', page: 'air', appName: 'คำนวณค่าไฟแอร์ต่อเดือน',
  title: 'แอร์ 9000 / 12000 / 18000 BTU กินไฟกี่วัตต์ ค่าไฟเดือนละเท่าไร (อัตรา 2570)',
  desc: 'แอร์ SEER 20 กินไฟเฉลี่ยราว 450 วัตต์ (9000 BTU) 600 (12000) 900 (18000) ดูค่าไฟต่อเดือนที่เพิ่มจริง คิดจาก BTU และค่า SEER บนฉลากเบอร์ 5 ตามขั้นค่าไฟของบ้านคุณจริง ไม่ใช่ราคาเหมาหน่วยละ 4 บาท',
  h1: 'ค่าไฟแอร์ต่อเดือน เปิดแอร์แล้วบิลเพิ่มเท่าไร',
  body: `<p class="lead">หน่วยไฟของแอร์ไปต่อท้ายไฟที่บ้านใช้อยู่แล้ว จึงมักตกในขั้นราคาแพง (4.1584 บาทขึ้นไปก่อน Ft และ VAT) เครื่องนี้คิดส่วนที่บิลเพิ่มขึ้นจริง</p>
<p class="callout"><b>แอร์กินไฟกี่วัตต์?</b> ค่าเฉลี่ยประมาณจาก BTU ÷ SEER (ตัวอย่าง SEER 20): ${airRows.map((b) => `${b.toLocaleString('th-TH')} BTU ≈ ${f0(K.airWatts(b, 20))} วัตต์`).join(' · ')} ตอนคอมเพรสเซอร์ทำงานเต็มที่จะกินมากกว่านี้ · <a href="#air-table">ดูตารางค่าไฟต่อเดือน</a></p>
<h2 id="per-hour">แอร์ 9000–18000 BTU กินไฟกี่บาทต่อชั่วโมง</h2>
<div class="tbl"><table><thead><tr><th>BTU</th><th class="n">วัตต์ (ประมาณ)</th><th class="n">บาท/ชั่วโมง</th><th class="n">บาท/คืน (8 ชม.)</th></tr></thead><tbody>${[9000, 12000, 13000, 18000].map((b) => { const w = K.airWatts(b, 20); const h = w / 1000 * MARGINAL; return `<tr><td>${b.toLocaleString('th-TH')}</td><td class="n">${f0(w)}</td><td class="n">${f2(h)}</td><td class="n">${f2(h * 8)}</td></tr>`; }).join('')}</tbody></table></div>
<p class="src">ค่าประมาณที่ SEER 20 (ตัวอย่าง) คิดหน่วยละ ${f2(MARGINAL)} บาท คือหน่วยที่ 201–400 ของอัตรา 1.2 รวม Ft ${T.ftNow.satang} สต. และ VAT แล้ว บ้านที่ใช้ไฟเกิน 400 หน่วยจะแพงกว่านี้เล็กน้อย ส่วนบ้านที่ใช้ไม่ถึง 200 หน่วยจะถูกกว่า</p>
<div class="card"><div class="row"><div><label for="btu">ขนาดแอร์ (BTU)</label><input id="btu" type="number" inputmode="numeric" value="12000"></div>
<div><label for="hours">เปิดวันละ (ชม.)</label><input id="hours" type="number" inputmode="decimal" value="8"></div></div>
<div class="row"><div><label for="seer">ค่า SEER บนฉลากเบอร์ 5 <span class="hint">ตัวอย่าง 20</span></label><input id="seer" type="number" inputmode="decimal" value="20"></div>
<div><label for="watts">วัตต์บนป้าย/สเปก <span class="hint">ไม่บังคับ ใช้ดูกรณีหนักสุด</span></label><input id="watts" type="number" inputmode="numeric" placeholder="เช่น 1000"></div></div>
<div class="row"><div><label for="days">วัน/เดือน</label><input id="days" type="number" inputmode="numeric" value="30"></div><div><label for="base">บ้านใช้ไฟอื่น (หน่วย)</label><input id="base" type="number" inputmode="numeric" value="250"></div></div>
<div class="row"><div>${typeSelect('อัตราบ้าน')}</div><div>${ftSelect}</div></div></div>
<div class="card result" id="out" aria-live="polite"></div>
<h2>วิธีคิด</h2>
<p>ค่า SEER บนฉลากประหยัดไฟเบอร์ 5 คือประสิทธิภาพเฉลี่ยตลอดฤดู (ความเย็นกี่ BTU ต่อไฟ 1 วัตต์-ชั่วโมง) ค่ากลางของเราคือ <b>BTU ÷ SEER</b> ซึ่งสมมติว่าแอร์ให้ความเย็นเต็มขนาดทุกชั่วโมงที่เปิด ด้วยประสิทธิภาพเฉลี่ยตามฉลาก เช่น 12,000 ÷ 20 = 600 วัตต์ เปิด 8 ชั่วโมง 30 วัน = 144 หน่วย ตัวเลขนี้เป็นค่าประมาณ ไม่ใช่ค่าที่วัดจากเครื่องจริง</p>
<p>จากนั้นเราคิดบิลทั้งบ้าน 2 ครั้ง คือก่อนและหลังเพิ่ม 144 หน่วย ส่วนต่างคือค่าไฟแอร์ บ้านที่ใช้อยู่แล้ว 250 หน่วย หน่วยของแอร์จะอยู่ในขั้น 201–400 ทั้งหมด จ่ายหน่วยละราว ${f2(K.bill({ units: 300 }).nextUnit)} บาท</p>
<p class="callout"><b>ทำไมบางเว็บได้ 3,000–4,500 บาท?</b> เพราะเอา BTU ไปแปลงเป็นวัตต์ตรง ๆ (12,000 BTU ≈ 3,500 วัตต์) ซึ่งเป็น<b>ความเย็น</b>ที่แอร์ทำได้ ไม่ใช่ไฟที่แอร์กิน ส่วน "กำลังไฟฟ้า" ในสเปกวัดตอนคอมเพรสเซอร์ทำงานเต็มที่ในอากาศร้อน บทความของ Mitsubishi Heavy Duty ระบุราว 900–1,100 วัตต์ (อินเวอร์เตอร์) และ 1,000–1,200 วัตต์ (ระบบธรรมดา) สำหรับ 12,000 BTU ใส่ตัวเลขในสเปกเครื่องคุณในช่อง "วัตต์บนป้าย" เพื่อดูกรณีหนักสุด ค่าจริงขึ้นกับความร้อนของห้อง อุณหภูมิที่ตั้ง และความสะอาดของแอร์ วิธีรู้ค่าจริงคือจดมิเตอร์ก่อนและหลังเปิดแอร์ 1 คืน</p>
<h2 id="air-table">ตารางค่าไฟแอร์ต่อเดือน (บ้านใช้ไฟอื่น 250 หน่วย)</h2>
<h3>ค่ากลาง: SEER 20 (ตัวอย่าง)</h3><p class="src">วัตต์ = กำลังไฟเฉลี่ยโดยประมาณ · 4 / 8 / 12 ชม. = ค่าไฟเป็นบาทต่อเดือน เมื่อเปิดวันละเท่านั้นชั่วโมง</p>${airTable(20)}
<h3>กรณีหนักสุด: กินไฟเต็ม 1,100 วัตต์ทุกชั่วโมงที่เปิด (12,000 BTU)</h3>
<div class="tbl"><table><thead><tr><th>12,000 BTU</th><th class="n">4 ชม./วัน</th><th class="n">8 ชม./วัน</th><th class="n">12 ชม./วัน</th></tr></thead><tbody><tr><td>1,100 วัตต์</td>${[4, 8, 12].map((h) => `<td class="n">${f0(K.addOn(250, Math.round(K.kwh(1100, h, 30)), '1.2').extra)}</td>`).join('')}</tr></tbody></table></div>
<p class="src">ค่าไฟ: บาทต่อเดือน 30 วัน บ้านใช้ไฟอื่น 250 หน่วย อัตรา 1.2 Ft ${T.ftNow.satang} สต. รวม VAT ค่า SEER 20 เป็นค่าตัวอย่าง ใช้ค่าบนฉลากเครื่องคุณจะแม่นกว่า</p>
<h2 id="save">ประหยัดได้เท่าไร ถ้าเปลี่ยนแอร์เก่าเป็นอินเวอร์เตอร์</h2>
<p>ถ้ากำลังคิดจะเปลี่ยนแอร์เครื่องเก่า คำถามสำคัญคือเครื่องใหม่จะคืนทุนกี่ปี เราคิดด้วยวิธีเดียวกับเครื่องคำนวณด้านบน (ส่วนที่บิลทั้งบ้านลดลงจริง) เทียบแอร์ 12,000 BTU ระบบธรรมดาฉลากเบอร์ 5 รุ่นที่ขายช่วงปี 2549–2554 (เกณฑ์ กฟผ. ตอนนั้นคือ EER อย่างน้อย 11.0 ส่วนปี 2555–2559 คือ 11.6) กับแอร์อินเวอร์เตอร์ที่คุณเล็งไว้ เราใส่ตัวอย่างไว้ 2 รุ่น เพราะผู้ผลิตเปิดค่า SEER ไว้บนเว็บทางการและขายในร้านทางการบน Shopee ถ้าเล็งยี่ห้ออื่น ใส่ค่า SEER จากฉลากและราคาในช่อง "เครื่องที่คุณเล็งไว้"</p>
<div class="card" id="savecalc"><div class="row3"><div><label for="oldeer">ค่า EER/SEER แอร์เครื่องเดิม <span class="hint">ดูฉลากเก่า</span></label><input id="oldeer" type="number" inputmode="decimal" value="${OLD_EER}"></div><div><label for="months">เปิดแอร์ปีละกี่เดือน</label><input id="months" type="number" inputmode="numeric" value="8"></div><div><label for="shours">วันละกี่ชั่วโมง</label><input id="shours" type="number" inputmode="decimal" value="8"></div></div><div class="row3"><div><label for="myseer">เครื่องที่คุณเล็งไว้: SEER</label><input id="myseer" type="number" inputmode="decimal" placeholder="ดูฉลากเบอร์ 5"></div><div><label for="myprice">ราคา (บาท)</label><input id="myprice" type="number" inputmode="numeric" placeholder="ไม่รวมติดตั้ง"></div><div><label for="load">แอร์ทำงานเฉลี่ยกี่ % ของกำลัง</label><input id="load" type="number" inputmode="numeric" value="100"></div></div><div id="myout" class="k" style="margin-top:8px"></div><p class="hint" style="margin:6px 0 0">คิดจากหน่วยไฟอื่นของบ้าน อัตราค่าไฟ และค่า Ft ที่กรอกไว้ด้านบน ถ้าไม่รู้ค่าเครื่องเดิม แอร์ธรรมดาอายุ 15–20 ปี ใส่ 11 อายุ 10–14 ปี ใส่ 11.6 ช่อง % ใส่ 100 คือกรณีแอร์เดินเต็มกำลังทุกชั่วโมงที่เปิด ห้องที่เย็นแล้วมักเดินน้อยกว่านี้ ลองใส่ 60 เพื่อดูกรณีประหยัดได้น้อย</p></div>
<p class="callout">ตัวเลขด้านล่างเป็นกรณีแอร์เดินเต็มกำลังทุกชั่วโมงที่เปิด (ถ้าไม่แก้ช่อง %) และ<b>ยังไม่รวมค่าติดตั้ง</b>ซึ่งมักอยู่ราวหลักพันบาท ใช้งานจริงมักประหยัดได้น้อยกว่านี้</p>
${affTop}
<div id="saveout">
${buyCard(BUY.eco, `<div class="meta">SEER ${BUY.eco.seer} · ประหยัดราว <b data-save="eco" data-seer="${BUY.eco.seer}" data-price="${BUY.eco.price}">${f0(airSaveYear(BUY.eco.seer))}</b> บาท/ปี · คืนทุนราว <b data-pay="eco">${(BUY.eco.price / airSaveYear(BUY.eco.seer)).toFixed(1)}</b> ปี</div>`)}
${buyCard(BUY.pro, `<div class="meta">SEER ${BUY.pro.seer} · ประหยัดราว <b data-save="pro" data-seer="${BUY.pro.seer}" data-price="${BUY.pro.price}">${f0(airSaveYear(BUY.pro.seer))}</b> บาท/ปี · คืนทุนราว <b data-pay="pro">${(BUY.pro.price / airSaveYear(BUY.pro.seer)).toFixed(1)}</b> ปี</div>`)}
</div>
<p id="savediff" data-label="">รุ่น 3 ดาวแพงกว่า ${f0(BUY.pro.price - BUY.eco.price)} บาท แต่ประหยัดเพิ่มอีกราว ${f0(airSaveYear(BUY.pro.seer) - airSaveYear(BUY.eco.seer))} บาท/ปี ส่วนต่างราคาจึงคืนทุนในราว ${((BUY.pro.price - BUY.eco.price) / (airSaveYear(BUY.pro.seer) - airSaveYear(BUY.eco.seer))).toFixed(1)} ปี ยิ่งเปิดแอร์น้อย รุ่นถูกกว่ายิ่งคุ้มกว่า</p>
<p class="callout"><b>ข้อจำกัดอื่น</b> (1) ช่อง % เป็นค่าเฉลี่ยคร่าว ๆ แอร์ธรรมดาตัดต่อคอมเพรสเซอร์ ส่วนอินเวอร์เตอร์ลดรอบ จึงประหยัดต่างกันตามห้อง (2) EER ของแอร์เก่าวัดที่สภาวะเดียว ส่วน SEER ของแอร์ใหม่เป็นค่าเฉลี่ยตามฤดู เทียบกันได้แค่คร่าว ๆ (3) แอร์เก่าที่ไม่ได้ล้างหรือน้ำยาพร่องกินไฟมากกว่าฉลาก (4) ราคายังไม่รวมค่าติดตั้งและค่ารื้อเครื่องเก่า (5) ถ้าแอร์เดิมเป็นอินเวอร์เตอร์อยู่แล้ว ใส่ค่า SEER ของเครื่องเดิม ส่วนต่างจะน้อยมากและมักไม่คุ้มเปลี่ยน วิธีที่แม่นที่สุดคือจดมิเตอร์ก่อนและหลังเปิดแอร์ 1 คืน (อย่าใช้ปลั๊กอัจฉริยะวัดแอร์ เพราะแอร์ต้องต่อวงจรเฉพาะ)</p>
${affNote('แอร์ทั้งสองรุ่นขายโดยร้านทางการของ Xiaomi บน Shopee')}
${srcList(['pea', 'mea', 'meaFt', 'mitsu', 'egat', 'miEco', 'miPro'])}`,
  faqs: [
    ['แอร์ 12000 BTU กินไฟเดือนละกี่บาท?', `อินเวอร์เตอร์ SEER 20 เปิดวันละ 8 ชั่วโมง ในบ้านที่ใช้ไฟอื่น 250 หน่วย บิลจะเพิ่มราว ${f0(K.addOn(250, 144, '1.2').extra)} บาทต่อเดือนตามค่าเฉลี่ยบนฉลาก ถ้าห้องร้อนจนแอร์กินไฟเต็ม 1,100 วัตต์ทุกชั่วโมง จะเพิ่มราว ${f0(K.addOn(250, 264, '1.2').extra)} บาท ค่าจริงส่วนใหญ่อยู่ระหว่างสองตัวเลขนี้`],
    ['แอร์ 12000 BTU กินไฟกี่วัตต์?', 'ตอนคอมเพรสเซอร์ทำงานเต็มที่ บทความของ Mitsubishi Heavy Duty ระบุราว 900–1,100 วัตต์ (อินเวอร์เตอร์) และ 1,000–1,200 วัตต์ (ระบบธรรมดา) เมื่อห้องเย็นแล้วอินเวอร์เตอร์จะลดรอบและกินไฟน้อยลง ค่ากลางที่เราใช้คือ BTU ÷ SEER บนฉลาก เช่น SEER 20 ได้ราว 600 วัตต์'],
    ['แอร์ 9000 BTU กินไฟกี่วัตต์?', `ค่าเฉลี่ยประมาณจาก BTU ÷ SEER บนฉลาก เช่น SEER 20 คือ 9,000 ÷ 20 = 450 วัตต์ เปิดวันละ 8 ชั่วโมง 30 วัน ในบ้านที่ใช้ไฟอื่น 250 หน่วย บิลเพิ่มราว ${f0(K.addOn(250, 108, '1.2').extra)} บาท ตอนคอมเพรสเซอร์ทำงานเต็มที่จะกินไฟมากกว่าค่าเฉลี่ย ดูวัตต์สูงสุดในสเปกของรุ่นที่ใช้`],
    ['ทำไมไม่คิดหน่วยละ 4 บาทเหมือนเว็บอื่น?', 'เพราะราคาต่อหน่วยขึ้นกับว่าบ้านใช้ไฟรวมเท่าไร หน่วยที่แอร์เพิ่มมักตกในขั้น 201–400 หรือเกิน 400 ซึ่งรวม Ft และ VAT แล้วราว 4.62–4.84 บาท ส่วนบ้านที่ใช้น้อยมากจะถูกกว่านี้'],
    ['เปิดแอร์ชั่วโมงละกี่บาท?', 'แอร์ 12000 BTU SEER 20 ใช้ไฟเฉลี่ยราว 0.6 หน่วยต่อชั่วโมง คิดเป็นราว 2.8 บาทต่อชั่วโมงในขั้นราคา 201–400 หน่วย ถ้ากินเต็ม 1,100 วัตต์จะราว 5.1 บาทต่อชั่วโมง'],
  ],
}));

/* appliances */
pages.push(page({
  slug: '/appliances/', page: 'appliances', appName: 'คำนวณค่าไฟเครื่องใช้ไฟฟ้า',
  title: 'คำนวณค่าไฟเครื่องใช้ไฟฟ้าทีละเครื่อง ตู้เย็น ทีวี เครื่องทำน้ำอุ่น (อัตรา 2570) | ค่าไฟเท่าไร',
  desc: 'ใส่วัตต์และชั่วโมงใช้งานของเครื่องใช้ไฟฟ้าในบ้าน ดูว่าเดือนละกี่หน่วย บิลรวมเท่าไร และถ้าเลิกใช้เครื่องไหนจะประหยัดได้กี่บาท คิดตามขั้นค่าไฟจริง',
  h1: 'ค่าไฟเครื่องใช้ไฟฟ้า ทีละเครื่อง',
  body: `<p class="lead">หาว่าเครื่องไหนกินเงินที่สุด ใส่วัตต์ (ดูป้ายหลังเครื่อง) และชั่วโมงที่เปิดต่อวัน ตัวเลขที่ใส่ไว้เป็นค่าตัวอย่าง แก้ให้ตรงกับบ้านคุณได้</p>
<div class="card"><select id="preset" aria-label="เพิ่มเครื่องใช้ไฟฟ้า"></select><div id="list"></div>
<div class="row3"><div><label for="other">ไฟส่วนอื่น (หน่วย)</label><input id="other" type="number" inputmode="numeric" value="0"></div><div><label for="days">วัน/เดือน</label><input id="days" type="number" inputmode="numeric" value="30"></div><div><label for="type">อัตรา</label><select id="type"><option value="1.2">1.2 บ้านทั่วไป</option><option value="1.1">1.1 มิเตอร์ 5 A</option><option value="2">ประเภท 2</option></select></div></div>
${ftSelect}</div>
<div class="card result" id="out" aria-live="polite"></div>
<h2>อ่านผลอย่างไร</h2>
<p>"ถ้าเลิกใช้ ประหยัด" คือบิลทั้งบ้านลดลงเท่าไรถ้าไม่มีเครื่องนั้น ซึ่งแม่นกว่าการคูณหน่วยกับราคาเฉลี่ย เพราะหน่วยที่ตัดออกเป็นหน่วยแพงที่สุดของเดือน</p>
<p class="callout">ตู้เย็นไม่ได้กินไฟเต็มวัตต์ตลอด 24 ชั่วโมง ให้ใช้ค่า kWh/ปี บนฉลากเบอร์ 5 หาร 8.76 จะได้วัตต์เฉลี่ย (เช่น 300 kWh/ปี ≈ 34 วัตต์) เครื่องที่มีมอเตอร์หรือฮีตเตอร์ตัดต่อ เช่นเครื่องทำน้ำอุ่นและเตารีด ก็กินไฟน้อยกว่าวัตต์บนป้ายเล็กน้อย</p>
<h2>สูตร</h2><p>หน่วยต่อเดือน = วัตต์ × จำนวนเครื่อง × ชั่วโมงต่อวัน × วันต่อเดือน ÷ 1,000</p>
<h2 id="save">เปลี่ยนเครื่องไหนแล้วประหยัดจริง</h2>
<p>ก่อนซื้ออะไรใหม่ ให้รู้ก่อนว่าเครื่องไหนกินไฟจริง แล้วค่อยดูว่าเปลี่ยนแล้วคุ้มไหม</p>
<p>ตัวเลขในส่วนนี้คิดหน่วยละ ${f2(MARGINAL)} บาท ซึ่งเป็นราคาของหน่วยที่ลดลงในบ้านที่ใช้ไฟราว 300 หน่วยต่อเดือน (อัตรา 1.2 รวม Ft และ VAT) บ้านที่ใช้ไม่เกิน 200 หน่วยจะประหยัดได้น้อยกว่านี้ เพราะหน่วยที่ลดลงอยู่ในขั้นราคาถูก</p>
${affTop}
<h3>1. วัดก่อน: ปลั๊กวัดไฟ</h3>
${buyCard(BUY.plug, '<div class="meta">ตัวปลั๊ก<b>ไม่ได้ทำให้ประหยัดเอง</b> ประโยชน์คือบอกวัตต์และหน่วยไฟจริงของเครื่องที่เสียบ แล้วเอาตัวเลขมาใส่เครื่องคำนวณด้านบน เช่นเสียบตู้เย็นเครื่องเก่าไว้ 24 ชั่วโมง ได้กี่หน่วยคูณ 365 คือหน่วยต่อปีของจริง ตัวปลั๊กเองก็ใช้ไฟเล็กน้อยตลอดเวลา ห้ามใช้กับแอร์ เครื่องทำน้ำอุ่น ฮีตเตอร์ หรือสายชาร์จรถไฟฟ้า ดูพิกัดกระแสบนกล่องก่อนเสียบเครื่องที่กินไฟมาก</div>')}
<h3>2. หลอดไฟ LED แทนหลอดเก่า</h3>
<div class="tbl"><table><thead><tr><th>หลอดเดิม → LED 9.5 วัตต์ (เปิดวันละ 5 ชม.)</th><th class="n">หน่วย/ปี ที่ลดลง</th><th class="n">ประหยัด/ปี ต่อหลอด</th><th class="n">คืนทุน</th></tr></thead><tbody>
${[['หลอดไส้ 60 วัตต์', 60], ['หลอดตะเกียบ (คอมแพคฟลูออเรสเซนต์) 18 วัตต์', 18], ['หลอดตะเกียบ 14 วัตต์', 14]].map(([n, w]) => { const k = ledYear(w); const b = k * MARGINAL; return `<tr><td>${n}</td><td class="n">${f0(k)}</td><td class="n">${f0(b)} บาท</td><td class="n">${b > 0 ? (BUY.led.price / b < 1 ? Math.round(BUY.led.price / b * 12) + ' เดือน' : (BUY.led.price / b).toFixed(1) + ' ปี') : '—'}</td></tr>`; }).join('')}
</tbody></table></div>
<p>สรุปตรง ๆ: เปลี่ยนจากหลอดไส้คุ้มทันที แต่ถ้าบ้านใช้หลอดตะเกียบอยู่แล้ว เงินที่ประหยัดต่อหลอดน้อย รอให้หลอดเดิมเสียแล้วค่อยเปลี่ยนก็พอ หลอดนี้ให้แสง 1,055 ลูเมน สว่างกว่าหลอดไส้ 60 วัตต์ เปลี่ยนแล้วจึงไม่มืดลง</p>
${buyCard(BUY.led)}
<h3>3. ตู้เย็นเก่า vs ตู้เย็นฉลากเบอร์ 5 รุ่นใหม่</h3>
<p>ตู้เย็นเปิดตลอด 24 ชั่วโมง จึงเป็นเครื่องที่คุ้มเปลี่ยนถ้าเครื่องเก่ากินไฟมาก ให้วัดตู้เดิมด้วยปลั๊กวัดไฟ 1–2 วัน แล้วเทียบกับค่า kWh/ปี บนฉลากเบอร์ 5 ของรุ่นที่สนใจ (ดูในรูปฉลากบนหน้าร้าน) ส่วนต่างทุก 100 หน่วยต่อปี = ประหยัดราว ${f0(100 * MARGINAL)} บาท/ปี ตู้เย็นราคา 9,000 บาทที่ประหยัดได้ 200 หน่วยต่อปี จึงคืนทุนราว ${(9000 / (200 * MARGINAL)).toFixed(0)} ปี ถ้าตู้เดิมยังดีอยู่ การเปลี่ยนเพื่อประหยัดค่าไฟอย่างเดียวมักไม่คุ้ม เราไม่ใส่ลิงก์ตู้เย็นเพราะยังอ่านค่า kWh/ปี ของรุ่นที่ขายบน Shopee จากหน้าร้านเป็นตัวเลขที่ตรวจได้ไม่ครบ</p>
<p>แอร์คือเครื่องที่ประหยัดได้มากที่สุดในบ้านส่วนใหญ่ ดู<a href="/air/#save">ประหยัดได้เท่าไรถ้าเปลี่ยนแอร์</a></p>
${affNote('หลอดไฟขายโดยร้านทางการของ Philips ส่วนปลั๊กวัดไฟขายโดยร้านทั่วไปที่ให้ประกัน 1 ปี')}
${srcList(['pea', 'mea', 'meaFt'])}`,
  faqs: [
    ['เครื่องทำน้ำอุ่นกินไฟเดือนละเท่าไร?', `เครื่อง 4,500 วัตต์ อาบวันละ 18 นาที (0.3 ชม.) ใช้ราว 40 หน่วยต่อเดือน ในบ้านที่ใช้ไฟ 300 หน่วย บิลจะเพิ่มราว ${f0(K.addOn(300, 40, '1.2').extra)} บาท`],
    ['ตู้เย็นกินไฟเดือนละกี่บาท?', `ตู้เย็นที่ฉลากระบุ 300 kWh/ปี ใช้ราว 25 หน่วยต่อเดือน ถ้าบ้านใช้ไฟ 300 หน่วย ตู้เย็นนี้คิดเป็นราว ${f0(K.addOn(275, 25, '1.2').extra)} บาทต่อเดือน`],
    ['วัตต์ดูได้จากไหน?', 'ดูป้ายพิกัดหลังเครื่องหรือใต้เครื่อง (W หรือ วัตต์) ถ้าบอกเป็นแอมป์ ให้คูณ 220 โวลต์ ถ้าอยากได้ค่าจริงใช้ปลั๊กวัดไฟ'],
  ],
}));

/* TOU */
const touTable = '<div class="tbl"><table><thead><tr><th class="n">ใช้ไฟ/เดือน</th><th class="n">ต้องใช้ช่วง Off Peak อย่างน้อย</th></tr></thead><tbody>' +
  [200, 300, 400, 500, 800, 1000, 1500].map((u) => { const s = K.touBreakEven(u); return `<tr><td class="n">${f0(u)} หน่วย</td><td class="n">${s == null ? '—' : Math.ceil(s * 100) + '%'}</td></tr>`; }).join('') + '</tbody></table></div>';
const offU = K.billTou({ peak: 0, off: 1 }).offUnit, peakU = K.billTou({ peak: 1, off: 0 }).peakUnit;
pages.push(page({
  slug: '/tou/', page: 'tou', appName: 'คำนวณมิเตอร์ TOU คุ้มไหม',
  title: 'มิเตอร์ TOU คุ้มไหม? คำนวณเทียบค่าไฟ TOU กับอัตราปกติ 2570 | ค่าไฟเท่าไร',
  desc: 'ใส่หน่วยไฟต่อเดือนและสัดส่วนที่ใช้ช่วง Off Peak (22.00–09.00 และเสาร์อาทิตย์) ดูทันทีว่า TOU ถูกหรือแพงกว่าอัตราปกติกี่บาท พร้อมจุดคุ้มทุนตามอัตราใหม่ 2570',
  h1: 'มิเตอร์ TOU คุ้มไหม',
  body: `<p class="lead">TOU คิดหน่วยละ <span class="peak">${f2(peakU)} บาท</span> ช่วง Peak และ <span class="off">${f2(offU)} บาท</span> ช่วง Off Peak (รวม Ft และ VAT) ส่วนอัตราปกติ 1.2 จ่ายหน่วยละ ${f2(K.bill({ units: 100 }).nextUnit)}–${f2(K.bill({ units: 500 }).nextUnit)} บาท จะคุ้มหรือไม่ขึ้นกับว่าใช้ไฟตอนไหน</p>
<div class="card"><label for="units">ใช้ไฟทั้งเดือน (หน่วย)</label><input id="units" type="number" inputmode="numeric" value="500">
<label for="share">ใช้ไฟช่วง Off Peak กี่ % <span class="hint" id="shareval"></span></label><input id="share" type="range" min="0" max="100" step="1" value="60">
${typeSelect('ตอนนี้บ้านใช้อัตรา')}
<div class="row"><div><label for="meter">ค่าเปลี่ยนมิเตอร์ (บาท) <span class="hint">ไม่บังคับ</span></label><input id="meter" type="number" inputmode="numeric" placeholder="ถามการไฟฟ้าในพื้นที่"></div><div>${ftSelect}</div></div></div>
<div class="card result" id="out" aria-live="polite"></div>
<h2>ช่วงเวลา Peak / Off Peak</h2>
<ul><li><span class="peak">Peak</span>: 09.00–22.00 น. วันจันทร์–ศุกร์</li><li><span class="off">Off Peak</span>: 22.00–09.00 น. วันจันทร์–ศุกร์ และทั้งวันของวันเสาร์ อาทิตย์ วันแรงงาน และวันหยุดราชการปกติ (ไม่รวมวันพืชมงคลและวันหยุดชดเชย)</li></ul>
<p>สัปดาห์หนึ่งมี 168 ชั่วโมง เป็น Off Peak 103 ชั่วโมง (61%) ถ้าบ้านใช้ไฟสม่ำเสมอทั้งวันจะได้ Off Peak ราว 61% ซึ่งยังไม่คุ้มสำหรับบ้านส่วนใหญ่ บ้านที่คุ้มคือบ้านที่ย้ายโหลดใหญ่ไปกลางคืนหรือวันหยุด เช่นชาร์จรถไฟฟ้าตอนดึก</p>
<h2>จุดคุ้มทุนตามปริมาณการใช้ไฟ</h2>
<p>ต้องใช้ไฟช่วง Off Peak อย่างน้อยกี่ % ของทั้งเดือน TOU จึงถูกกว่าอัตราปกติ 1.2 (ยังไม่รวมค่ามิเตอร์)</p>
${touTable}
<p class="callout">TOU เป็นอัตราเลือก ต้องจ่ายค่ามิเตอร์ตามที่การไฟฟ้ากำหนด และตาม กฟภ. ต้องใช้อย่างน้อย 12 เดือนก่อนขอกลับอัตราปกติ บทความของ KTC ประมาณค่าเปลี่ยนมิเตอร์ไว้ราว 700 บาทบวกค่ามิเตอร์ราว 6,000 บาท ตัวเลขจริงให้ถามการไฟฟ้าในพื้นที่</p>
${srcList(['pea', 'mea', 'meaFt', 'ktc'])}`,
  faqs: [
    ['TOU หน่วยละกี่บาท?', `ช่วง Peak 5.7982 บาท ช่วง Off Peak 2.6369 บาท บวก Ft 16.23 สตางค์และ VAT 7% เป็น ${f2(peakU)} และ ${f2(offU)} บาทต่อหน่วย ค่าบริการ 24.62 บาทต่อเดือน (บ้านแรงดันต่ำกว่า 12 kV ของ กฟน. หรือต่ำกว่า 22 kV ของ กฟภ.)`],
    ['บ้านแบบไหนเปลี่ยน TOU แล้วคุ้ม?', 'บ้านที่ใช้ไฟช่วง Off Peak มากกว่าราว 60–75% ของทั้งเดือน เช่นชาร์จรถไฟฟ้าทุกคืน คนทำงานนอกบ้านช่วงกลางวัน หรือบ้านที่มีโซลาร์เซลล์ผลิตไฟช่วงกลางวัน ใช้เครื่องด้านบนใส่ตัวเลขของบ้านคุณ'],
    ['Off Peak 61% มาจากไหน?', 'สัปดาห์มี 168 ชั่วโมง วันจันทร์–ศุกร์มีช่วง Off Peak วันละ 11 ชั่วโมง (55 ชั่วโมง) บวกเสาร์อาทิตย์ 48 ชั่วโมง รวม 103 ชั่วโมง = 61% ถ้าใช้ไฟเท่ากันทุกชั่วโมงจะได้สัดส่วนนี้'],
  ],
}));

/* EV */
pages.push(page({
  slug: '/ev/', page: 'ev', appName: 'คำนวณค่าไฟชาร์จรถไฟฟ้าที่บ้าน',
  title: 'ชาร์จรถไฟฟ้าที่บ้าน ค่าไฟเดือนละเท่าไร (อัตรา 2570 ปกติ vs TOU) | ค่าไฟเท่าไร',
  desc: 'ใส่ระยะทางต่อเดือนและอัตราสิ้นเปลืองของรถ ดูค่าไฟชาร์จรถ EV ที่บ้าน ต่อเดือนและต่อกิโลเมตร ทั้งอัตราปกติและ TOU ช่วง Off Peak เทียบรถน้ำมันได้ · EV charging cost in Thailand',
  h1: 'ค่าไฟชาร์จรถไฟฟ้าที่บ้าน',
  body: `<p><a href="#en" lang="en">In English: home EV charging cost in Thailand</a></p>
<p class="lead">ไฟที่ชาร์จรถไปต่อท้ายไฟบ้าน ราคาต่อหน่วยจึงขึ้นกับว่าบ้านใช้ไฟอยู่แล้วเท่าไร เครื่องนี้คิดส่วนที่บิลเพิ่มขึ้นจริง และเทียบกับการชาร์จช่วง Off Peak ของมิเตอร์ TOU</p>
<div class="card"><div class="row"><div><label for="km">วิ่งเดือนละ (กม.)</label><input id="km" type="number" inputmode="numeric" value="1500"></div><div><label for="eff">รถใช้ไฟ (kWh/100 กม.) <span class="hint">ดูในแอปรถ</span></label><input id="eff" type="number" inputmode="decimal" value="15"></div></div>
<div class="row"><div><label for="loss">สูญเสียตอนชาร์จ (%)</label><input id="loss" type="number" inputmode="numeric" value="10"></div><div><label for="base">บ้านใช้ไฟอื่น (หน่วย)</label><input id="base" type="number" inputmode="numeric" value="300"></div></div>
${typeSelect('อัตราบ้าน')}
<div class="row"><div><label for="fuel">ราคาน้ำมัน (บาท/ลิตร) <span class="hint">ถ้าจะเทียบ</span></label><input id="fuel" type="number" inputmode="decimal" placeholder="เช่น ราคาวันนี้"></div><div><label for="kml">รถน้ำมันวิ่งได้ (กม./ลิตร)</label><input id="kml" type="number" inputmode="decimal" placeholder="เช่น 14"></div></div>
${ftSelect}</div>
<div class="card result" id="out" aria-live="polite"></div>
<h2>วิธีคิด</h2>
<p>หน่วยไฟจากปลั๊ก = กม. × kWh ต่อ 100 กม. ÷ 100 ÷ (1 − % สูญเสีย) แล้วคิดบิลบ้านก่อนและหลังเพิ่มหน่วยนี้ ส่วนต่างคือค่าชาร์จ ค่า "15 kWh/100 กม." และ "สูญเสีย 10%" เป็นค่าตัวอย่าง ให้ใช้ตัวเลขจากแอปรถและเครื่องชาร์จของคุณ</p>
<p>ถ้าเปลี่ยนเป็นมิเตอร์ TOU แล้วชาร์จช่วง Off Peak จ่ายหน่วยละ ${f2(offU)} บาท แต่ไฟส่วนอื่นของบ้านที่ใช้ช่วงกลางวันวันธรรมดาจะแพงขึ้นเป็น ${f2(peakU)} บาท ต้องคิดทั้งบ้านที่ <a href="/tou/">หน้า TOU คุ้มไหม</a></p>
<h2 id="save">ประหยัดได้เท่าไร ถ้าชาร์จช่วง Off Peak</h2>
<p>ตัวอย่างวิ่ง 1,500 กม./เดือน ใช้ไฟชาร์จราว 250 หน่วย ในบ้านที่ใช้ไฟอื่น 300 หน่วย: อัตราปกติ ไฟชาร์จส่วนนี้ราว ${f0(Math.round(K.addOn(300, 250, '1.2').extra * 12 / 100) * 100)} บาท/ปี ถ้าเป็นมิเตอร์ TOU และชาร์จช่วง Off Peak ทั้งหมด ราว ${f0(Math.round(250 * offU * 12 / 100) * 100)} บาท/ปี ต่างกันราว ${f0(Math.round(K.addOn(300, 250, '1.2').extra * 12 / 100) * 100 - Math.round(250 * offU * 12 / 100) * 100)} บาท/ปี แต่ไฟส่วนอื่นของบ้านที่ใช้ช่วงกลางวันวันธรรมดาจะแพงขึ้น และต้องจ่ายค่าเปลี่ยนมิเตอร์ ต้องคิดรวมทั้งบ้านที่<a href="/tou/">หน้า TOU คุ้มไหม</a></p>
<section lang="en" id="en"><h2>Home EV charging cost in Thailand (2027 tariff)</h2>
<p>Example: 1,500 km a month, a car using 15 kWh per 100 km and 10% charging loss draws about 250 kWh from the wall. In a home that already uses 300 kWh, the bill rises by about <b>${f0(K.addOn(300, 250, '1.2').extra)} THB a month</b> on the normal residential tariff (${f2(K.addOn(300, 250, '1.2').extra / 1500)} THB per km). On a time-of-use (TOU) meter, charging only off-peak (weekdays 22:00–09:00, weekends and most public holidays), those 250 kWh cost about <b>${f0(250 * offU)} THB</b> (${f2(offU)} THB per kWh).</p>
<p>Figures include Ft and 7% VAT and apply to both MEA and PEA. TOU also raises the price of the rest of the home's weekday daytime use to ${f2(peakU)} THB per kWh, and changing the meter has a fee, so compare the whole household before switching. To use your own mileage and car, change the numbers in the calculator at the top of this page.</p></section>
<p class="callout"><b>หน้านี้ไม่มีลิงก์ขายของ</b> เงินที่ประหยัดมาจากมิเตอร์ TOU และการตั้งเวลาชาร์จ ซึ่งรถไฟฟ้าส่วนใหญ่และเครื่องชาร์จติดผนังมีอยู่แล้ว ไม่ต้องซื้ออุปกรณ์เพิ่ม และอย่าเสียบสายชาร์จรถผ่านปลั๊กพ่วงหรือปลั๊กอัจฉริยะ เพราะกินไฟสูงต่อเนื่องหลายชั่วโมง การติดตั้งเครื่องชาร์จควรให้ช่างไฟและการไฟฟ้าตรวจขนาดมิเตอร์และสายก่อน</p>
${srcList(['pea', 'mea', 'meaFt'])}`,
  faqs: [
    ['ชาร์จรถไฟฟ้าที่บ้านเดือนละกี่บาท?', `ถ้าวิ่ง 1,500 กม. รถใช้ไฟ 15 kWh/100 กม. สูญเสีย 10% จะใช้ไฟราว 250 หน่วย ในบ้านที่ใช้ไฟอยู่แล้ว 300 หน่วย บิลจะเพิ่มราว ${f0(K.addOn(300, 250, '1.2').extra)} บาท ถ้ามิเตอร์ TOU และชาร์จช่วง Off Peak ค่าชาร์จส่วนนี้ราว ${f0(250 * offU)} บาท`],
    ['ชาร์จรถ EV ต่อกิโลเมตรกี่บาท?', `ตัวอย่างข้างบนคิดเป็นราว ${f2(K.addOn(300, 250, '1.2').extra / 1500)} บาทต่อกิโลเมตรด้วยอัตราปกติ และราว ${f2(250 * offU / 1500)} บาทต่อกิโลเมตรเมื่อชาร์จ Off Peak ด้วย TOU`],
  ],
}));

/* plug: power strip load (shopee-lab arm C `toolplug`, arm D `xtraplug`; listings read 14 Dec 2026) */
pages.push(page({
  slug: '/plug/', page: 'plug', appName: 'คำนวณปลั๊กพ่วงรับไฟได้กี่วัตต์',
  title: 'ปลั๊กพ่วงรับไฟได้กี่วัตต์ เสียบอะไรพร้อมกันได้บ้าง (2300W / 3600W) | ค่าไฟเท่าไร',
  desc: 'ใส่เครื่องใช้ไฟฟ้าที่จะเสียบปลั๊กพ่วงตัวเดียวกัน ดูทันทีว่ารวมกี่วัตต์ กี่แอมป์ เกินพิกัดราง 2300 วัตต์ (10A) หรือ 3600 วัตต์ (16A) หรือไม่ และควรย้ายเครื่องไหนออก',
  h1: 'ปลั๊กพ่วงรับไฟได้กี่วัตต์ เสียบอะไรพร้อมกันได้บ้าง',
  body: `<p class="lead">จำนวนช่องบนรางไม่ได้บอกว่ารับไฟได้เท่าไร ตัวเลขที่ต้องดูคือ<b>วัตต์ (หรือแอมป์) ที่พิมพ์บนราง</b> ซึ่งเป็นเพดานของทุกช่องรวมกัน รางทั่วไปส่วนใหญ่คือ <b>10 แอมป์ = 2,300 วัตต์รวมทุกช่อง</b> เครื่องมีฮีตเตอร์ 2 เครื่อง (เช่น กาต้มน้ำกับไมโครเวฟ) ก็เกินแล้ว ใส่เครื่องที่จะเสียบ แล้วดูว่าเปิดพร้อมกันได้ไหม</p>
<div class="card"><label for="strip">รางปลั๊กของคุณ (หรือรุ่นที่เล็งไว้) <span class="hint">ดูป้ายใต้รางหรือบนกล่อง</span></label><select id="strip"><option value="2300">10 แอมป์ / 2,300 วัตต์ (รางทั่วไปส่วนใหญ่)</option><option value="3600">16 แอมป์ / 3,600 วัตต์</option><option value="x">ตัวเลขอื่น (กรอกเอง)</option></select>
<div id="stripwrap" style="display:none"><label for="stripw">วัตต์บนป้ายราง <span class="hint">ถ้าป้ายบอกเป็นแอมป์ ให้คูณ 230</span></label><input id="stripw" type="number" inputmode="numeric" placeholder="เช่น 2200"></div>
<label for="preset">เครื่องที่จะเสียบรางนี้ <span class="hint">วัตต์เป็นค่าตัวอย่าง แก้ตามป้ายหลังเครื่องของคุณ ไมโครเวฟให้ใช้เลขกำลังไฟเข้า ซึ่งสูงกว่ากำลังความร้อนที่โฆษณา</span></label><div class="sets" id="sets"><button type="button" class="btn ghost" data-set="2,3,5">ครัว: กาต้มน้ำ + ไมโครเวฟ + หม้อทอด</button><button type="button" class="btn ghost" data-set="0,1,11,12">โต๊ะคอม + ทีวี</button><button type="button" class="btn ghost" data-set="4,9,13,12">ห้องนอนหน้าหนาว: ฮีตเตอร์ + ไดร์</button></div><select id="preset" aria-label="เพิ่มเครื่องใช้ไฟฟ้า"></select><div id="list"></div></div>
<div class="card result" id="out" aria-live="polite"></div>
<p class="callout"><b>ฮีตเตอร์ 2,000 วัตต์เสียบปลั๊กพ่วงได้ไหม</b> เสียบเต้ารับผนังโดยตรงดีที่สุด เพราะฮีตเตอร์เปิดต่อเนื่องหลายชั่วโมง ไม่เหมือนกาต้มน้ำที่เดือดใน 3 นาที เครื่องเดียวก็กิน 87% ของราง 10 แอมป์แล้ว ถ้าจำเป็นต้องใช้ราง ให้ใช้รางพิกัด 16 แอมป์ที่มี มอก. (56%) เสียบฮีตเตอร์เครื่องเดียว อย่าเปิดไดร์หรือกาต้มน้ำร่วมราง และอย่าเปิดฮีตเตอร์บนปลั๊กพ่วงทิ้งไว้ตอนนอน <b>รางที่ไม่มี มอก. 2432-2555 ไม่ควรใช้กับเครื่องมีฮีตเตอร์เลย</b> ควรเปลี่ยน</p>
<h2>อ่านผลอย่างไร</h2>
<ul><li><b>ไม่เกิน 80% ของพิกัด</b>: ใช้ได้ มีระยะเผื่อ เลข 80% เป็นระยะเผื่อที่เราตั้งเอง ไม่ใช่ตัวเลขในมาตรฐาน เหตุผลคือผู้ผลิตรางปลั๊กเขียนคำเตือนไว้เองว่าไม่ควรใช้กระแสเต็มกำลังที่กำหนด</li>
<li><b>80–100%</b>: ใกล้เต็ม ย้ายเครื่องที่กินไฟมากสุดไปเสียบเต้ารับผนังอีกจุด</li>
<li><b>เกิน 100%</b>: อย่าเปิดพร้อมกัน รางที่มีตัวตัดไฟเกินจะตัด ส่วนรางที่ไม่มีจะร้อนสะสมที่สายและหน้าสัมผัส</li></ul>
<p>สูตร: แอมป์ = วัตต์รวม ÷ 230 โวลต์ ป้ายรางจึงจับคู่ 10 แอมป์กับ 2,300 วัตต์ ส่วนราง 16 แอมป์คูณได้ 3,680 วัตต์ แต่ผู้ผลิตพิมพ์ 3,600 วัตต์ เราใช้เลขบนป้าย เครื่องที่มีฮีตเตอร์ (กาต้มน้ำ ไมโครเวฟ หม้อทอด เตารีด ไดร์ ฮีตเตอร์) กินไฟ 1,200–2,000 วัตต์ต่อเครื่อง สองเครื่องพร้อมกันก็เกินราง 2,300 วัตต์แล้ว ส่วนคอม ทีวี ที่ชาร์จ และพัดลม รวมกันทั้งโต๊ะมักไม่ถึง 500 วัตต์</p>
<p class="callout"><b>ปลั๊กพ่วงไม่ได้เพิ่มไฟให้บ้าน</b> ทุกอย่างบนรางยังดึงไฟผ่านเต้ารับผนังจุดเดียว (เต้ารับบ้านทั่วไปพิกัด 16 แอมป์) และผ่านเบรกเกอร์ของวงจรนั้น ซึ่งเต้ารับจุดอื่นในห้อง (เช่น ตู้เย็น หม้อหุงข้าว) มักใช้ร่วมกันอยู่ ตัวเลข 3,600 วัตต์จึงเป็นเพดานสูงสุด ไม่ใช่ค่าที่ควรใช้ถึง ถ้ารวมเกิน 3,600 วัตต์ ไม่มีรางรุ่นไหนช่วยได้ ต้องแยกเต้ารับ บ้านมิเตอร์ 5(15) แอมป์ ทั้งบ้านใช้ได้ราว 15 แอมป์ (ประมาณ 3,450 วัตต์) รวมทุกเครื่องที่เปิดอยู่ คำแนะนำนี้ใช้เหมือนกันทั้งพื้นที่ กฟน. และ กฟภ. <b>เครื่องทำน้ำอุ่น แอร์ และที่ชาร์จรถไฟฟ้า ห้ามใช้กับปลั๊กพ่วงทุกชนิด</b> เพราะต้องต่อวงจรเฉพาะของตัวเอง อย่าเสียบปลั๊กพ่วงต่อจากปลั๊กพ่วงอีกตัว และอย่าวางรางใกล้อ่างล้างจานหรือที่เปียกน้ำ</p>
<p class="callout"><b>คำแนะนำหลักคือทีละเครื่อง</b> กฟน. แนะนำไม่ให้ใช้เครื่องกินไฟสูงหลายเครื่องพร้อมกันบนรางเดียว และให้เลือกรางที่มี มอก. 2432-2555 ทางที่ปลอดภัยที่สุดสำหรับกาต้มน้ำ ไมโครเวฟ หม้อทอด และฮีตเตอร์ คือเสียบเต้ารับผนังโดยตรง หรือใช้บนรางทีละเครื่อง ราง 16 แอมป์ช่วยให้มีระยะเผื่อมากขึ้น ไม่ได้ทำให้การเปิดหลายเครื่องพร้อมกันกลายเป็นเรื่องที่ควรทำประจำ</p>
<h2 id="buy">ถ้าต้องซื้อรางใหม่ เลือกจากพิกัด ไม่ใช่จำนวนช่อง</h2>
<p>ก่อนซื้อ ดูผลด้านบนก่อน: ถ้ารางเดิมมี มอก. 2432-2555 สภาพดี และใช้ไม่เกิน 80% <b>ไม่ต้องซื้อใหม่</b> ถ้าต้องซื้อ ให้ดู 3 อย่างบนหน้าร้าน: (1) พิกัดแอมป์และวัตต์ (2) เลข มอก. 2432-2555 พร้อมเลขใบอนุญาต ซึ่งเป็นมาตรฐานบังคับของปลั๊กพ่วงตั้งแต่ 24 ก.พ. 2561 (3) ขนาดสายไฟ รางพิกัด 16 แอมป์ที่เราดูใช้สาย 3×1.5 ตร.มม. เราใส่ตัวอย่างไว้พิกัดละ 1 รุ่น ที่หน้าร้านระบุครบทั้งพิกัดและใบอนุญาต</p>
${affTop}
${buyCard(BUY.strip10, '<div class="meta">พอสำหรับโต๊ะคอม ทีวี ที่ชาร์จ และพัดลม หรือเครื่องมีฮีตเตอร์ที่เปิดช่วงสั้น<b>ทีละเครื่อง</b> (เช่น กาต้มน้ำ 1,800 วัตต์ = 78% ของพิกัด) ไม่พอสำหรับกาต้มน้ำกับไมโครเวฟพร้อมกัน และไม่เหมาะกับฮีตเตอร์ 2,000 วัตต์ที่เปิดนาน (87%) ถ้าใช้แค่นี้ไม่จำเป็นต้องจ่ายเพิ่มเป็นราง 16 แอมป์</div>')}
${buyCard(BUY.strip16, '<div class="meta">มีระยะเผื่อมากกว่าสำหรับเครื่องมีฮีตเตอร์ เช่น ฮีตเตอร์ 2,000 วัตต์เครื่องเดียว = 56% ของพิกัด (บนราง 10 แอมป์คือ 87%) ถ้าจำเป็นต้องเปิด 2 เครื่องซ้อนกันช่วงสั้น ๆ ไมโครเวฟ 1,200 + หม้อทอด 1,500 = 2,700 วัตต์ (75%) ยังอยู่ในพิกัด แต่ฮีตเตอร์ 2,000 + กาต้มน้ำ 1,800 = 3,800 วัตต์ เกิน และครัวที่มี 3 เครื่อง (กาต้มน้ำ ไมโครเวฟ หม้อทอด รวม 4,500 วัตต์) เปิดพร้อมกันทั้งหมดไม่ได้บนรางไหนเลย เต้ารับผนังต้องเป็นแบบ 3 ขามีสายดิน</div>')}
<p class="callout"><b>สิ่งที่เราไม่ได้ทำ</b> เราไม่ได้ทดสอบรางทั้งสองรุ่นเอง พิกัด ขนาดสาย เลข มอก. และประกัน อ่านจากหน้าร้านวันที่ 14 ธ.ค. 2569 ตรวจเลขใบอนุญาตได้จากลิงก์ สมอ. ในแหล่งข้อมูล วัตต์ของเครื่องใช้ไฟฟ้าในรายการเป็นค่าตัวอย่างทั่วไป ป้ายหลังเครื่องของคุณคือค่าที่ถูก</p>
<p class="src">ลิงก์สินค้าในกรอบนี้เป็น<b>ลิงก์ affiliate ของ Shopee</b> ถ้าซื้อผ่านลิงก์ เว็บนี้ได้ค่าคอมมิชชัน สองรุ่นนี้ร้านให้ค่าคอมสูงกว่าปกติ (DATA ราว 7% และ Toshino ราว 12% ของยอด จากปกติ 2%) ราคาที่คุณจ่ายเท่าเดิม ไม่มีร้านค้าจ้างให้ลง เราเลือกจากรุ่นที่หน้าร้านระบุพิกัดและใบอนุญาต มอก. ให้ตรวจได้ ถ้าอยากซื้อจากร้านทางการของยี่ห้อ ค้นชื่อรุ่นเดียวกันใน Shopee ได้ พิกัดบนป้ายคือสิ่งที่ต้องเทียบ ราคาและสต็อกอ่านจากหน้าร้านวันที่ 14 ธ.ค. 2569 ราคาเปลี่ยนได้ทุกวัน ให้ดูราคาจริงที่ร้านก่อนซื้อ</p>
${srcList(['meaPlug', 'meaPlugNews', 'tisData', 'tisToshino']).replace('ตรวจตัวเลขล่าสุด ' + UPDATED_TH, 'หน้านี้ตรวจล่าสุด 14 ธ.ค. 2569')}`,
  faqs: [
    ['ปลั๊กพ่วง 2300 วัตต์ เสียบอะไรได้บ้าง?', 'รวมทุกช่องได้ไม่เกิน 2,300 วัตต์ (10 แอมป์) คอมพิวเตอร์กับจอ ทีวี ที่ชาร์จ และพัดลม รวมกันมักไม่ถึง 500 วัตต์ จึงเสียบพร้อมกันได้ เครื่องมีฮีตเตอร์ เช่น กาต้มน้ำ 1,800 วัตต์ หรือไมโครเวฟ 1,200 วัตต์ ใช้ได้ทีละเครื่อง สองเครื่องพร้อมกันคือ 3,000 วัตต์ เกินพิกัด'],
    ['ปลั๊กพ่วง 3600 วัตต์ ดีกว่า 2300 วัตต์ไหม?', 'ดีกว่าเฉพาะเมื่อคุณต้องเปิดเครื่องกินไฟสูงพร้อมกันเกิน 2,300 วัตต์ ถ้าเสียบแค่คอม ทีวี และที่ชาร์จ ราง 10 แอมป์ที่มี มอก. ก็พอ และราง 16 แอมป์ก็ยังรับได้ไม่เกินเต้ารับผนัง 1 จุด'],
    ['ไมโครเวฟ กาต้มน้ำ หม้อทอด เสียบปลั๊กพ่วงได้ไหม?', 'ถ้าเลี่ยงได้ให้เสียบเต้ารับผนังโดยตรง ถ้าต้องใช้ปลั๊กพ่วง ให้ใช้ทีละเครื่อง ดูว่าวัตต์ของเครื่องไม่เกิน 80% ของพิกัดราง และถอดปลั๊กหลังใช้'],
    ['เครื่องทำน้ำอุ่นหรือแอร์เสียบปลั๊กพ่วงได้ไหม?', 'ไม่ได้ เครื่องทำน้ำอุ่น 3,500–4,500 วัตต์ และแอร์ต้องต่อวงจรเฉพาะที่มีเบรกเกอร์ของตัวเอง ที่ชาร์จรถไฟฟ้าก็เช่นกัน'],
    ['ป้ายรางบอกเป็นแอมป์ จะรู้วัตต์ได้อย่างไร?', 'คูณ 230 โวลต์ เช่น 10 แอมป์ = 2,300 วัตต์ และ 16 แอมป์ = 3,680 วัตต์ (ผู้ผลิตมักพิมพ์ 3,600 วัตต์) เลือก "ตัวเลขอื่น" ในเครื่องคำนวณเพื่อใส่ค่าของรางคุณ'],
  ],
}));

/* purifier: room size -> CADR needed (shopee-lab arm C `toolpurifier`; listing read 14 Dec 2026) */
const PURI_AFF = 'https://s.shopee.co.th/3LTATJrUFJ';
const PURI = [ // one Mi TH Store listing; CADR and room range are the listing's own figures; price after the shop code
  { n: 'Xiaomi Smart Air Purifier 4 Compact', cadr: 230, price: 3637, lo: 16, hi: 27 },
  { n: 'Xiaomi Smart Air Purifier 4 Lite', cadr: 360, price: 6036, lo: 25, hi: 43 },
  { n: 'Mijia Smart Air Purifier 6', cadr: 443, price: 7535, lo: 29, hi: 50 },
  { n: 'Xiaomi Smart Air Purifier 4 Pro', cadr: 500, price: 8535, lo: 35, hi: 60 },
  { n: 'Xiaomi Smart Air Purifier Elite', cadr: 600, price: 14319, lo: 42, hi: 75 },
  { n: 'Mijia Smart Air Purifier 6 Plus', cadr: 810, price: 13923, lo: 53, hi: 91 },
  { n: 'Mijia Smart Air Purifier Max', cadr: 1006.5, price: 16900, lo: 63, hi: 108 },
];
const puriRoom = (cadr, ach, h = 2.5) => Math.floor(cadr / (h * ach));
pages.push(page({
  slug: '/purifier/', page: 'purifier', appName: 'คำนวณ CADR เครื่องฟอกอากาศตามขนาดห้อง',
  title: 'เครื่องฟอกอากาศกี่ CADR พอสำหรับห้องฉัน คำนวณจากขนาดห้อง | ค่าไฟเท่าไร',
  desc: 'ใส่ขนาดห้องและความสูงเพดาน ดูทันทีว่าต้องใช้เครื่องฟอกอากาศ CADR เท่าไร ทั้งวันปกติและวันฝุ่น PM2.5 หนัก เช็กเครื่องที่มีอยู่ว่าพอไหม และเลข "16–27 ตร.ม." ที่ร้านเขียนแปลว่าอะไร',
  h1: 'เครื่องฟอกอากาศกี่ CADR พอสำหรับห้องฉัน',
  body: `<p class="lead">ร้านมักเขียนว่าเครื่องรุ่นหนึ่ง "ใช้ได้ 16–27 ตร.ม." ช่วงกว้างขนาดนี้บอกอะไรไม่ได้ ตัวเลขที่เทียบกันได้จริงคือ <b>CADR</b> (อากาศสะอาดที่เครื่องส่งออกมา หน่วยลูกบาศก์เมตรต่อชั่วโมง) ใส่ขนาดห้องของคุณ แล้วดูว่าต้องใช้ CADR เท่าไร เครื่องที่มีอยู่หรือที่เล็งไว้พอไหม</p>
<div class="card"><div class="row"><div><label for="area">พื้นที่ห้อง (ตร.ม.) <span class="hint">กว้าง × ยาว เช่น 4 × 5 = 20</span></label><input id="area" type="number" inputmode="decimal" value="20" min="1"></div>
<div><label for="ceil">เพดานสูง (เมตร) <span class="hint">บ้านและคอนโดทั่วไป 2.4–2.7</span></label><input id="ceil" type="number" inputmode="decimal" value="2.5" step="0.1" min="2"></div></div>
<label for="lvl">ใช้ตอนไหน</label><select id="lvl"><option value="5">วันทั่วไป ฝุ่นปานกลาง (อากาศหมุนผ่านเครื่อง 5 รอบต่อชั่วโมง)</option><option value="7.5">วันฝุ่น PM2.5 หนัก มีควันเผา หรือมีคนแพ้ฝุ่น (7.5 รอบต่อชั่วโมง)</option></select>
<label for="mine">CADR ของเครื่องที่มีอยู่หรือที่เล็งไว้ <span class="hint">ไม่มีเว้นว่างได้ ดูในสเปกหน้าร้าน หน่วย m³/h หรือ ลบ.ม./ชม.</span></label><input id="mine" type="number" inputmode="decimal" placeholder="เช่น 230">
<label for="pw">กำลังไฟของเครื่อง (วัตต์) <span class="hint">ไม่บังคับ ใส่เพื่อดูค่าไฟถ้าเปิดทั้งวัน ดูป้ายใต้เครื่อง</span></label><input id="pw" type="number" inputmode="decimal" placeholder="เช่น 30"></div>
<div class="card result" id="out" aria-live="polite" data-m='${JSON.stringify(PURI)}'></div>
<h2 id="sizes">ห้อง 12–30 ตร.ม. ต้องใช้ CADR เท่าไร</h2>
<p><b>คิดเร็วที่เพดาน 2.5 ม.: วันทั่วไป พื้นที่ห้อง × 12.5 วันฝุ่นหนัก พื้นที่ห้อง × 18.75</b> หน่วย ลบ.ม./ชม. (ปัดขึ้น)</p>
<div class="tbl"><table><thead><tr><th>ห้อง</th><th class="n">วันทั่วไป</th><th class="n">ฝุ่นหนัก</th><th>รุ่นถูกสุดในตัวอย่างที่ถึง (ฝุ่นหนัก)</th></tr></thead><tbody>
${[12, 16, 20, 25, 30].map((a) => { const hv = Math.ceil(a * 2.5 * 7.5); const m = PURI.filter((x) => x.cadr >= hv).sort((x, y) => x.price - y.price)[0]; return `<tr><td style="white-space:nowrap">${a} ตร.ม.</td><td class="n">${Math.ceil(a * 2.5 * 5)}</td><td class="n">${hv}</td><td>${m.n.replace(/^(Xiaomi|Mijia) Smart /, '')} (${m.cadr})</td></tr>`; }).join('')}
</tbody></table></div>
<p class="src">คอลัมน์รุ่นเลือกจากเครื่อง Xiaomi / Mijia 7 รุ่นในหน้าร้านเดียว ตามราคาที่อ่านเมื่อ 14 ธ.ค. 2569 ยี่ห้ออื่นใช้ตัวเลข CADR เดียวกันเทียบได้ ค่า CADR เป็นตัวเลขที่ร้านระบุ ที่พัดลมแรงสุด <a href="#buy">ดูหน้าร้าน</a></p>
<h2>คิดอย่างไร</h2>
<p>สูตร: <b>CADR ที่ต้องใช้ = พื้นที่ห้อง × ความสูงเพดาน × จำนวนรอบต่อชั่วโมง</b> ห้อง 20 ตร.ม. เพดาน 2.5 ม. มีอากาศ 50 ลบ.ม. ถ้าต้องการ 5 รอบต่อชั่วโมง ต้องใช้ CADR 250 ลบ.ม./ชม. ถ้าต้องการ 7.5 รอบ ต้องใช้ 375</p>
<ul><li><b>5 รอบต่อชั่วโมง</b> มาจากกฎ 2/3 ของ AHAM (สมาคมผู้ผลิตเครื่องใช้ไฟฟ้าในบ้านของสหรัฐ ผู้ดูแลฉลาก CADR): CADR หน่วยลูกบาศก์ฟุตต่อนาที ควรไม่น้อยกว่า 2/3 ของพื้นที่ห้องหน่วยตารางฟุต ที่เพดานสูง 8 ฟุต คิดกลับเป็นรอบได้ 5 รอบต่อชั่วโมงพอดี</li>
<li><b>7.5 รอบต่อชั่วโมง</b> มาจากคำแนะนำของ AHAM สำหรับควันไฟป่า: CADR เท่ากับพื้นที่ห้องเป็นตารางฟุต AHAM ไม่ได้พูดถึงฝุ่น PM2.5 ในไทยโดยตรง เรานำมาใช้กับวันฝุ่นควันหนักเพราะเป็นควันจากการเผาเหมือนกัน ข้อนี้เป็นการตีความของเรา</li>
<li><b>เพดานสูงขึ้น ต้องใช้ CADR มากขึ้นตามสัดส่วน</b> ห้องเพดาน 3 ม. ต้องใช้มากกว่าห้องเพดาน 2.5 ม. อีก 20%</li></ul>
<p class="callout"><b>CADR คือค่าที่ความเร็วพัดลมสูงสุด</b> ซึ่งเป็นระดับที่เสียงดังที่สุด โหมดกลางคืนหรือโหมดเงียบส่งอากาศสะอาดได้น้อยกว่านี้มาก ถ้าตั้งใจเปิดโหมดเบาตอนนอนเป็นหลัก ให้เลือกรุ่นที่ CADR เกินค่าที่คำนวณได้ หน้าร้านที่เราอ่านไม่ได้บอก CADR ของแต่ละระดับพัดลม เราจึงไม่มีตัวเลขให้ และเครื่องฟอกทำงานได้ผลเมื่อปิดประตูหน้าต่าง ถ้าเปิดห้องโล่งถึงกัน ให้นับพื้นที่รวมทั้งหมด</p>
<h2>เลขช่วง "16–27 ตร.ม." ที่ร้านเขียน แปลว่าอะไร</h2>
<p>เราเอาตัวเลขในหน้าร้าน Mi TH Store บน Shopee (เครื่องฟอกอากาศ Xiaomi 7 รุ่นในหน้าเดียว) มาคิดกลับ: เลขตัวหน้าของช่วงตรงกับราว 6–6.7 รอบต่อชั่วโมง เลขตัวหลังราว 3.3–3.9 รอบ (เพดาน 2.4 ม.) เลขตัวหลังจึงต่ำกว่าเกณฑ์ 5 รอบ ถ้าห้องคุณใกล้เลขตัวหลัง เครื่องรุ่นนั้นเล็กไป ตารางนี้คิดขนาดห้องใหญ่สุดของแต่ละรุ่นใหม่ด้วยเกณฑ์เดียวกันทุกแถว <b>ที่เพดาน <span id="tceil">2.5</span> ม.</b> (ปัดเศษลง ตารางเปลี่ยนตามความสูงเพดานที่คุณใส่ด้านบน)</p>
<div class="tbl"><table><thead><tr><th>รุ่น</th><th class="n">CADR</th><th class="n">ร้านเขียน (ตร.ม.)</th><th class="n">วันทั่วไป ห้องไม่เกิน</th><th class="n">วันฝุ่นหนัก ห้องไม่เกิน</th><th class="n">ราคา (บาท)</th><th class="n">บาทต่อ 1 CADR</th></tr></thead><tbody>
${PURI.map((m) => `<tr><td>${m.n.replace(/^(Xiaomi|Mijia) Smart /, '')}</td><td class="n">${m.cadr.toLocaleString('th-TH')}</td><td class="n">${m.lo}–${m.hi}</td><td class="n" data-cadr="${m.cadr}" data-ach="5">${puriRoom(m.cadr, 5)} ตร.ม.</td><td class="n" data-cadr="${m.cadr}" data-ach="7.5">${puriRoom(m.cadr, 7.5)} ตร.ม.</td><td class="n">${f0(m.price)}</td><td class="n">${(m.price / m.cadr).toFixed(1)}</td></tr>`).join('')}
</tbody></table></div>
<p>สองเรื่องที่เห็นจากตาราง: (1) รุ่น 4 Compact ที่ร้านเขียนว่าใช้ได้ถึง 27 ตร.ม. ถ้าคิดที่ 5 รอบต่อชั่วโมง เพดาน 2.5 ม. จะเหมาะกับห้องไม่เกิน ${puriRoom(230, 5)} ตร.ม. และวันฝุ่นหนักไม่เกิน ${puriRoom(230, 7.5)} ตร.ม. (2) รุ่น Elite ราคา 14,319 บาท แพงกว่า 6 Plus (13,923 บาท) 396 บาท แต่ CADR น้อยกว่า (600 กับ 810) ถ้าดูจากแรงฟอกอย่างเดียว Elite ไม่คุ้ม หน้าร้านระบุว่า Elite มีไฟยูวีกับพลาสมา ส่วน 6 Plus มีโมดูล UVC เราไม่ได้ตรวจว่าฟังก์ชันเสริมเหล่านี้ได้ผลแค่ไหน</p>
<h2 id="buy">หน้าร้านของเครื่องในตาราง</h2>
<p>ก่อนซื้อ ดูผลด้านบนก่อน: <b>ถ้าเครื่องที่มีอยู่ให้ได้ถึงเกณฑ์แล้ว ไม่ต้องซื้อใหม่</b> เปลี่ยนไส้กรองตามรอบก็พอ ถ้าต้องซื้อ เทียบ CADR กับค่าที่คำนวณได้ ยี่ห้อไหนก็ใช้สูตรเดียวกัน เราใช้หน้าร้านนี้เป็นตัวอย่างเพราะระบุ CADR ครบทุกรุ่น ถ้าเครื่องจะตั้งในห้องนอนและเปิดโหมดเบาตอนกลางคืน หน้านี้ยังตัดสินให้ไม่ได้ เพราะไม่มีตัวเลข CADR ของโหมดเบา ให้ถามร้านหรือดูคู่มือของรุ่นนั้นก่อน</p>
${affTop}
<div class="buy"><div class="nm">เครื่องฟอกอากาศ Xiaomi / Mijia 7 รุ่น (เลือกรุ่นในหน้าร้าน)</div><div class="meta">ร้าน Mi TH Store บน Shopee · ร้านระบุว่าเป็นของแท้ ประกันศูนย์ไทย 1 ปี</div><div class="meta">คะแนน 5.0 จาก 1.6 พันรีวิว ขายแล้ว 4 พัน+ ชิ้น · มอก. 60335 เล่ม 2(65)-2564 ตามหน้าร้าน (เป็นมาตรฐานความปลอดภัยทางไฟฟ้า ไม่ได้รับรองผลการกรองฝุ่น)</div><div class="meta">ชุดพ่วงไส้กรองสำรองแพงกว่าตัวเปล่า 1,448 บาท (4 Lite) และ 1,598 บาท (Air Purifier 6) ไส้กรองเป็นค่าใช้จ่ายที่ต้องจ่ายซ้ำ ดูรอบเปลี่ยนในคู่มือของรุ่นที่เลือก</div><div class="pr">฿3,637–16,900 <small>ราคาหลังกดเก็บโค้ดส่วนลดในหน้าร้าน (ถ้าไม่กดเก็บโค้ด ราคาจะสูงกว่านี้เล็กน้อย) ตามรุ่นในตาราง ต้องเลือกรุ่นเองในหน้าร้าน · เช็กเมื่อ 14 ธ.ค. 2569</small></div><a class="buybtn" href="${PURI_AFF}" rel="sponsored nofollow noopener" target="_blank">ดูราคาล่าสุดที่ร้าน (Shopee)</a></div>
<p class="callout"><b>สิ่งที่เราไม่ได้ทำ</b> เราไม่ได้ทดสอบเครื่องเอง CADR ทุกค่าเป็นตัวเลขที่ร้านระบุ เราไม่มีข้อมูลเสียง ค่าไฟ และราคาไส้กรองแยกชิ้นของแต่ละรุ่น จึงไม่ได้ใส่ไว้ ตารางนี้มียี่ห้อเดียว ยี่ห้ออื่นที่ CADR เท่ากันก็ฟอกห้องขนาดเดียวกันได้ ให้เทียบราคาต่อ CADR ด้วยวิธีเดียวกัน</p>
<p class="src">ลิงก์สินค้าในกรอบนี้เป็น<b>ลิงก์ affiliate ของ Shopee</b> ถ้าซื้อผ่านลิงก์ เว็บนี้ได้ค่าคอมมิชชันจาก Shopee ราว 2% ของยอด (สูงสุด 225 บาทต่อคำสั่งซื้อ) ราคาที่คุณจ่ายเท่าเดิม ไม่มีร้านค้าหรือแบรนด์จ้างให้ลง ราคาและสต็อกอ่านจากหน้าร้านวันที่ 14 ธ.ค. 2569 ราคาเปลี่ยนได้ทุกวัน ให้ดูราคาจริงที่ร้านก่อนซื้อ</p>
${srcList(['aham', 'tisMi']).replace('ตรวจตัวเลขล่าสุด ' + UPDATED_TH, 'หน้านี้ตรวจล่าสุด 14 ธ.ค. 2569')}`,
  faqs: [
    ['ห้อง 20 ตร.ม. ต้องใช้เครื่องฟอกอากาศ CADR เท่าไร?', 'เพดาน 2.5 ม. วันทั่วไปต้องใช้ราว 250 ลบ.ม./ชม. (5 รอบต่อชั่วโมง) วันฝุ่น PM2.5 หนักราว 375 ลบ.ม./ชม. (7.5 รอบต่อชั่วโมง) เพดานสูงกว่านี้ต้องเพิ่มตามสัดส่วน'],
    ['CADR คืออะไร?', 'Clean Air Delivery Rate คือปริมาณอากาศสะอาดที่เครื่องส่งออกมาต่อชั่วโมง วัดที่ความเร็วพัดลมสูงสุด หน่วยที่ร้านในไทยใช้คือ ลบ.ม./ชม. (m³/h) ยิ่งมากยิ่งฟอกห้องใหญ่ได้'],
    ['ร้านเขียนว่าใช้ได้ 16–27 ตร.ม. เชื่อเลขไหน?', 'จากหน้าร้านที่เราคิดกลับ เลขตัวหน้าตรงกับราว 6–6.7 รอบต่อชั่วโมง เลขตัวหลังราว 3.3–3.9 รอบ ถ้าต้องการให้ถึงเกณฑ์ 5 รอบ ให้ยึดเลขตัวหน้า หรือคำนวณจาก CADR เองด้วยเครื่องคำนวณด้านบน'],
    ['ซื้อเครื่องใหญ่เกินห้องเสียหายไหม?', 'ไม่เสียหาย เครื่องใหญ่เปิดระดับเบาแล้วยังได้อากาศสะอาดพอ และเสียงเบากว่าเครื่องเล็กที่ต้องเปิดแรงสุด ข้อเสียคือราคาเครื่องและไส้กรองสูงกว่า'],
    ['ห้องใหญ่เกินเครื่องเดียว ทำอย่างไร?', 'ใช้ 2 เครื่องวางคนละมุม CADR บวกกันได้ หรือปิดประตูแบ่งให้เหลือเฉพาะห้องที่ใช้จริง เช่น ห้องนอน แล้วคำนวณจากห้องนั้น'],
  ],
}));

/* powerbank: mAh -> Wh against CAAT regulation no. 122 (shopee-lab arm C `toolpbank`, 7% seller XTRA; listing read 15 Dec 2026) */
const PB_AFF = 'https://s.shopee.co.th/30qKfnbWBF';
/* fast-charge option added 15 Dec 2026 (shopee-lab `toolpbankpd`, 2%, no XTRA; listing 389528981/42064272351 read 15 Dec ~04:15) */
const PB_AFF_PD = 'https://s.shopee.co.th/4Vf8ewfehW';
const PB_SIZES = [5000, 10000, 20000, 26800, 30000, 40000, 50000];
const pbRow = (m) => { const r = K.powerbank(m); return `<tr><td class="n">${f0(m)}</td><td class="n">${r.wh.toLocaleString('th-TH', { maximumFractionDigits: 1 })}</td><td>${{ ok: 'ถือขึ้นเครื่องได้', ask: 'ต้องขออนุญาตสายการบินก่อนเดินทาง <a href="#ask">(บางสายไม่รับ)</a>', ban: 'ขึ้นเครื่องไม่ได้' }[r.level]}</td></tr>`; };
pages.push(page({
  slug: '/powerbank/', page: 'powerbank', appName: 'เช็กพาวเวอร์แบงก์ขึ้นเครื่อง คิด mAh เป็น Wh',
  title: 'พาวเวอร์แบงก์ขึ้นเครื่องได้ไหม คิด mAh เป็น Wh ตามข้อกำหนด กพท. | ค่าไฟเท่าไร',
  desc: 'ใส่ความจุ mAh ของพาวเวอร์แบงก์ ดูทันทีว่าเป็นกี่ Wh ถือขึ้นเครื่องได้เลย ต้องขออนุญาตสายการบินก่อน หรือขึ้นไม่ได้ ตามข้อกำหนด กพท. ฉบับที่ 122 (100 Wh / 160 Wh ไม่เกิน 2 ก้อน) พร้อมตารางว่าสายการบินไหนไม่รับก้อนเกิน 100 Wh',
  h1: 'พาวเวอร์แบงก์ขึ้นเครื่องได้ไหม',
  body: `<p class="lead">ข้อกำหนดของ กพท. นับเป็น <b>Wh (วัตต์-ชั่วโมง)</b> ไม่ใช่ mAh ที่พิมพ์ตัวโตบนกล่อง ใส่ตัวเลขของก้อนที่มีอยู่หรือก้อนที่กำลังจะซื้อ แล้วดูว่าถือขึ้นเครื่องได้เลย ต้องขออนุญาตสายการบินก่อน หรือขึ้นไม่ได้</p>
<div class="card"><div class="row"><div><label for="mah">ความจุ (mAh) <span class="hint">ตัวเลขบนตัวเครื่องหรือหน้าร้าน</span></label><input id="mah" type="number" inputmode="numeric" value="20000" min="0"></div>
<div><label for="volt">แรงดันเซลล์ (โวลต์) <span class="hint">ถ้าฉลากไม่บอก ใช้ 3.7</span></label><select id="volt"><option value="3.7">3.7 V (พาวเวอร์แบงก์ส่วนใหญ่)</option><option value="3.6">3.6 V</option><option value="3.85">3.85 V</option></select></div></div></div>
<div class="card result" id="out" aria-live="polite"></div>
<div class="card"><div class="row"><div><label for="wh">ค่า Wh บนฉลาก <span class="hint">ถ้ามี ใส่ตรงนี้ เราจะใช้ค่านี้แทนการคำนวณ</span></label><input id="wh" type="number" inputmode="decimal" placeholder="เช่น 74"></div>
<div><label for="cnt">จะพกไปกี่ก้อน (ต่อคน)</label><input id="cnt" type="number" inputmode="numeric" value="1" min="1"></div></div>
<label for="lab">ฉลากบนตัวเครื่องเขียนอะไรไว้</label><select id="lab"><option value="1">พิมพ์ค่า Wh ไว้ อ่านออกชัด</option><option value="m">มีแต่ mAh ไม่มีค่า Wh</option><option value="0">ไม่มีฉลาก หรือลอกจนอ่านไม่ออก</option></select>
<label for="phone">แบตมือถือของคุณ (mAh) <span class="hint">ไม่บังคับ ใส่เพื่อดูว่าชาร์จได้ราวกี่รอบ</span></label><input id="phone" type="number" inputmode="numeric" placeholder="เช่น 5000"></div>
<h2>คิดอย่างไร</h2>
<p>สูตร: <b>Wh = mAh × แรงดันเซลล์ (โวลต์) ÷ 1,000</b> เซลล์ลิเทียมในพาวเวอร์แบงก์ส่วนใหญ่มีแรงดันระบุ 3.7 โวลต์ ก้อน 20,000 mAh จึงเป็น 20,000 × 3.7 ÷ 1,000 = 74 Wh ถ้าฉลากบนตัวเครื่องพิมพ์ค่า Wh ไว้ ให้ใช้ค่าบนฉลาก เพราะเจ้าหน้าที่ดูจากฉลาก</p>
<p>อย่าใช้เลข 5 โวลต์ของช่อง USB มาคูณ ค่า mAh บนกล่องเป็นความจุของเซลล์ที่ 3.7 โวลต์ ถ้าคูณด้วย 5 จะได้ Wh สูงเกินจริง</p>
<div class="tbl"><table><thead><tr><th class="n">ความจุ (mAh)</th><th class="n">Wh ที่ 3.7 V</th><th>ตามข้อกำหนด กพท. ฉบับที่ 122</th></tr></thead><tbody>
${PB_SIZES.map(pbRow).join('')}
</tbody></table></div>
<p>ที่ 3.7 โวลต์ ขนาดใหญ่สุดที่ยังไม่เกิน 100 Wh คือราว 27,000 mAh (99.9 Wh) ขนาดที่มีขายและใกล้เส้นที่สุดคือ 26,800 mAh (99.2 Wh) ซึ่งชิดเส้นมาก ถ้าฉลากของก้อนนั้นพิมพ์ Wh เกิน 100 ก็ต้องขออนุญาต ขนาด 20,000 mAh (74 Wh) อยู่ห่างจากเส้น 100 Wh มากกว่า จึงไม่ต้องลุ้น</p>
<h2>ข้อกำหนดที่ต้องรู้ก่อนไปสนามบิน</h2>
<p>จากข้อกำหนดของสำนักงานการบินพลเรือนแห่งประเทศไทย (กพท.) ฉบับที่ 122 เรื่องการพาแบตเตอรี่ลิเทียมไปกับอากาศยาน ลงนามเมื่อ 22 พ.ค. 2569 (กพท. แถลงข่าวเมื่อ 4 มิ.ย. 2569) เราอ่านจากฉบับแปลภาษาอังกฤษที่ กพท. เผยแพร่เอง เลขข้อในวงเล็บคือข้อในข้อกำหนด:</p>
<ul><li><b>ใช้กับทุกเที่ยวบินที่ออกจากสนามบินในไทย</b> ทั้งในประเทศและระหว่างประเทศ (ข้อ 5)</li>
<li><b>ถือขึ้นเครื่องเท่านั้น</b> ห้ามใส่กระเป๋าที่โหลดใต้ท้องเครื่อง (ข้อ 7(7)(b))</li>
<li><b>ไม่เกิน 100 Wh</b> ถือขึ้นเครื่องได้ · <b>เกิน 100 แต่ไม่เกิน 160 Wh</b> ต้องได้รับอนุญาตจากสายการบินก่อน (ข้อ 7(7)(a)) ข้อกำหนดไม่ได้เปิดช่องให้พาวเวอร์แบงก์ที่เกิน 160 Wh</li>
<li><b>คนละไม่เกิน 2 ก้อน</b> (ข้อ 7(7)(e))</li>
<li><b>ค่า Wh ต้องระบุไว้ ตรวจสอบได้ และชัดเจน</b> ก้อนที่ไม่ระบุค่า Wh ตรวจสอบไม่ได้ ไม่ชัด หรือระบุผิด ห้ามนำขึ้นเครื่อง ทั้งถือขึ้นและโหลด (ข้อ 9) ข้อกำหนดไม่ได้เขียนว่าฉลากที่มีแต่ mAh ใช้แทนได้หรือไม่ ก้อนที่พิมพ์ค่า Wh ไว้บนตัวเครื่องจึงเป็นแบบที่ไม่ต้องลุ้น</li>
<li><b>ห้ามใช้บนเครื่อง</b> ทั้งชาร์จมือถือจากพาวเวอร์แบงก์ และชาร์จพาวเวอร์แบงก์จากปลั๊กของเครื่องบิน (ข้อ 7(7)(c) และ (d))</li>
<li><b>ห้ามเก็บในช่องเก็บของเหนือศีรษะ</b> ให้ไว้ที่กระเป๋าหน้าที่นั่ง ใต้ที่นั่งด้านหน้า หรือพกติดตัว (ข้อ 7(9)) และกันขั้วลัดวงจร เช่น เก็บในกล่องเดิมหรือใส่ซองแยกทีละก้อน (ข้อ 7(7)(f))</li></ul>
<h3 id="ask">ก้อน 100–160 Wh: สายการบินไหนรับ และขออย่างไร</h3>
<p>ข้อกำหนด กพท. เปิดช่องให้ขออนุญาตได้ แต่สายการบินตั้งกฎเข้มกว่าได้ เราเปิดหน้ากฎของสายการบินเองเมื่อ 21 ธ.ค. 2569 <b>สามสายเขียนว่าไม่รับพาวเวอร์แบงก์ที่เกิน 100 Wh เลย</b> คือไม่มีช่องให้ขอ:</p>
<div class="tbl"><table><thead><tr><th>สายการบิน</th><th>ก้อนเกิน 100 Wh</th><th>ที่หน้าเว็บของสายการบินเขียนไว้</th></tr></thead><tbody>
<tr><td>การบินไทย</td><td><b>ไม่รับ</b></td><td>ไม่เกิน 100 Wh คนละไม่เกิน 2 ก้อน ก้อนที่เกิน 100 Wh ห้ามนำขึ้นเครื่อง (หน้าไม่ได้ลงวันที่)</td></tr>
<tr><td>AirAsia</td><td><b>ไม่รับ</b></td><td>ไม่เกิน 100 Wh คนละ 2 ก้อน เกิน 100 Wh ห้าม ช่วง 100–160 Wh ใช้กับแบตเตอรี่สำรองของอุปกรณ์เท่านั้น ไม่รวมพาวเวอร์แบงก์ (หน้าช่วยเหลือของทั้งกลุ่ม AirAsia ลงวันที่ 20 เม.ย. 2569 ไม่ได้แยกชื่อ Thai AirAsia)</td></tr>
<tr><td>Thai Vietjet</td><td><b>ไม่รับ</b></td><td>"แบตเตอรี่ที่มีความจุเกิน 100Wh ไม่อนุญาตให้นำขึ้นเครื่องบิน" (หัวข้อเดียวกันในหน้านั้นมีบรรทัดที่พูดถึงเที่ยวบินจากเกาหลี เราอ่านไม่ออกว่าข้อนี้ใช้เฉพาะเส้นทางนั้นหรือทุกเที่ยว)</td></tr>
<tr><td>Bangkok Airways</td><td>ไม่ได้เขียนถึง</td><td>ประกาศลงวันที่ 14 พ.ค. 2569 เขียนเฉพาะ "ไม่เกิน 100 Wh คนละไม่เกิน 2 ก้อน" ไม่มีบรรทัดเรื่องก้อนที่เกิน 100 Wh ให้โทรถามก่อนบิน (หน้าประกาศให้เบอร์ 1771)</td></tr>
<tr><td>Nok Air · Thai Lion Air</td><td>เรายังไม่ได้อ่าน</td><td>หน้า Dangerous goods ของ Nok Air ที่เราเปิดได้ไม่มีตัวเลข Wh ส่วนเว็บ Thai Lion Air เราเปิดอ่านไม่ได้ ให้ถามสายการบินเอง</td></tr>
</tbody></table></div>
<p><b>ถ้ามีก้อน 30,000 mAh (ราว 111 Wh) แล้วบินกับสามสายแรก</b> ตามที่เว็บของสายการบินเขียน ก้อนนั้นขึ้นเครื่องไม่ได้ และโหลดใต้ท้องเครื่องก็ไม่ได้ ต้องทิ้งไว้ที่บ้าน แล้วพกก้อนที่ไม่เกิน 100 Wh แทน <a href="#buy">ดูตัวอย่าง 20,000 mAh (74 Wh)</a></p>
<p>กับสายการบินอื่น ข้อ 10 ของข้อกำหนดให้แจ้งสายการบินล่วงหน้าก่อนเดินทาง หรืออย่างช้าที่สุดตอนเช็กอิน ตามขั้นตอนของสายการบินนั้น พร้อมข้อมูลอย่างน้อย: ค่า Wh ของก้อน จำนวนก้อน และบอกว่าเป็นพาวเวอร์แบงก์ สายการบินมีสิทธิ์ปฏิเสธได้ ถ้าไม่อยากเสี่ยงโดนปฏิเสธที่เคาน์เตอร์ ให้ติดต่อศูนย์บริการของสายการบินก่อนวันบิน และขอคำตอบเป็นข้อความเก็บไว้</p>
<p class="src">ตารางนี้คือสิ่งที่หน้าเว็บของแต่ละสายเขียนไว้ในวันที่เราอ่าน เราไม่ได้โทรถามสายการบิน และกฎเปลี่ยนได้ เปิดลิงก์ของสายการบินท้ายหน้าอีกครั้งก่อนบิน</p>
<p class="callout"><b>สิ่งที่หน้านี้บอกไม่ได้</b> สายการบินตั้งกฎเข้มกว่านี้ได้ (ข้อกำหนดเขียนให้อำนาจไว้ และบางสายเข้มกว่าแล้ว ดูตารางด้านบน) และขากลับจากต่างประเทศต้องดูกฎของประเทศนั้นด้วย ฉบับแปลที่เราอ่านระบุว่าใช้เพื่อความเข้าใจเท่านั้น ฉบับภาษาไทยในราชกิจจานุเบกษาคือฉบับที่มีผลทางกฎหมาย ลิงก์ทั้งสองฉบับอยู่ท้ายหน้า ถ้าก้อนของคุณอยู่ช่วง 100–160 Wh ดู<a href="#ask">ตารางสายการบินด้านบน</a>ก่อน ถ้าฉลากไม่มีค่า Wh ให้ถามสายการบินก่อนวันเดินทาง</p>
<h2 id="buy">ถ้าต้องซื้อก้อนใหม่ก่อนบิน</h2>
<p><b>ถ้าก้อนที่มีอยู่ไม่เกิน 100 Wh และฉลากพิมพ์ค่า Wh ไว้อ่านออกชัด ไม่ต้องซื้อใหม่</b> ถ้าฉลากมีแต่ mAh ให้ถามสายการบินก่อน (ข้อกำหนดไม่ได้เขียนว่าใช้แทนได้หรือไม่) คนที่ควรหาก้อนใหม่คือคนที่ก้อนเดิมเกิน 100 Wh แล้วบินกับสายที่ไม่รับก้อนเกิน 100 Wh (<a href="#ask">ดูตาราง</a>) หรือไม่อยากขออนุญาตทุกเที่ยว และคนที่ฉลากลอกจนอ่านไม่ออก ยี่ห้อไหนก็ใช้สูตรเดียวกัน เราใช้หน้าร้านนี้เป็นตัวอย่างเพราะเป็นร้านทางการของแบรนด์ มีเลข มอก. และมีทั้งขนาด 10,000 กับ 20,000 mAh ในหน้าเดียว</p>
${affTop}
<div class="buy"><div class="nm">Eloop E34 20,000 mAh และ E33 10,000 mAh (เลือกรุ่นในหน้าร้าน)</div><div class="meta">ร้าน Orsen &amp; Eloop Thailand บน Shopee (ผู้ติดตาม 1.7 ล้าน) · คะแนน 4.8 จาก 3.5 หมื่นรีวิว ขายแล้ว 9 หมื่น+ ชิ้น · มอก. 2879-2560 ตามหน้าร้าน · ประกัน 12 เดือนตามหน้าร้าน</div>
<div class="meta"><b>E34 20,000 mAh</b> 319 บาท · คิดที่ 3.7 V = 74 Wh · หนัก 395 กรัม · ร้านระบุว่าชาร์จเข้าจนเต็มใช้ 15–20 ชั่วโมง (หัวชาร์จ 5V 2A) · เมื่อ 15 ธ.ค. สีดำหมด เหลือสีขาว</div>
<div class="meta"><b>E33 10,000 mAh</b> 274 บาท · คิดที่ 3.7 V = 37 Wh · หนักราว 222 กรัม · ร้านระบุว่าชาร์จเข้าจนเต็มราว 5 ชั่วโมง (หัวชาร์จ 5V 2A)</div>
<div class="meta">สองรุ่นต่างกัน 45 บาท รุ่นใหญ่ได้ความจุ 2 เท่า แต่หนักกว่า 173 กรัม และตามตัวเลขของร้านชาร์จเข้านานกว่า 3–4 เท่า</div>
<div class="meta">ถ้ามีมือถือแบต 5,000 mAh สองเครื่อง: รุ่น 20,000 ชาร์จได้ราว 1.3 รอบต่อเครื่อง รุ่น 10,000 ได้ราว 0.65 รอบต่อเครื่อง (ค่าประมาณที่ 65% ของความจุ เราไม่ได้วัดเอง)</div>
<div class="pr">฿274–319 <small>ราคาหลังกดเก็บโค้ดส่วนลดของร้านในหน้าสินค้า · ต้องเลือกรุ่นเองในหน้าร้าน · เช็กเมื่อ 15 ธ.ค. 2569</small></div><a class="buybtn" href="${PB_AFF}" rel="sponsored nofollow noopener" target="_blank">ดูราคาล่าสุดที่ร้าน (Shopee)</a></div>
<h3 id="fast">ถ้าต้องการชาร์จเร็ว (แพงกว่าราว 4.4 เท่า)</h3>
<p>สองรุ่นข้างบนจ่ายไฟได้ 12 วัตต์ ถ้ามือถือของคุณรองรับชาร์จเร็ว และไม่อยากรอ ตัวอย่างขนาด 20,000 mAh เท่ากันที่จ่ายไฟแรงกว่า คือรุ่นนี้จากร้านทางการของ Xiaomi ถ้าแค่ต้องการก้อนสำรองไว้ชาร์จตอนรอเครื่อง รุ่น 319 บาทข้างบนพอแล้ว</p>
<div class="buy"><div class="nm">Xiaomi 33W Power Bank 20,000 mAh (มีสายในตัว)</div><div class="meta">ร้าน XIAOMI OFFICIAL STORE บน Shopee (ผู้ติดตาม 1.4 ล้าน) · คะแนน 5.0 จาก 819 รีวิว ขายแล้ว 2 พัน+ ชิ้น · มอก. 2879-2560 ตามหน้าร้าน · ประกัน 6 เดือนตามหน้าร้าน</div>
<div class="meta">จ่ายไฟสูงสุด 33 วัตต์และมีสายในตัว ตามชื่อสินค้าของร้าน · 2 ช่อง (USB-C และ USB-A) ตามสเปกหน้าร้าน · คิดที่ 3.7 V = 74 Wh (เราคิดเอง) · มี 2 สี</div>
<div class="meta"><b>สิ่งที่หน้าร้านไม่ได้เขียนเป็นตัวหนังสือ</b> น้ำหนัก เวลาชาร์จเข้า ค่า Wh บนฉลาก และมาตรฐานชาร์จเร็วที่รองรับ (รายละเอียดสินค้าของร้านเป็นรูปภาพ เราอ่านเฉพาะข้อความ) มือถือแต่ละยี่ห้อรับไฟเร็วไม่เท่ากัน ให้ถามร้านว่ารุ่นมือถือของคุณจะได้กี่วัตต์</div>
<div class="pr">฿1,399 <small>ราคาที่เห็นในหน้าร้าน (ราคาเต็ม 1,499) · เช็กเมื่อ 15 ธ.ค. 2569</small></div><a class="buybtn" href="${PB_AFF_PD}" rel="sponsored nofollow noopener" target="_blank">ดูราคาล่าสุดที่ร้าน Xiaomi (Shopee)</a></div>
<h3>ข้อจำกัดที่ควรรู้ก่อนสั่ง</h3>
<ul><li><b>ยังไม่รู้ว่าบนตัวเครื่องพิมพ์ค่า Wh หรือไม่ (ทั้งสามรุ่น)</b> ข้อความในหน้าร้านทั้งสองบอกเฉพาะ mAh ไม่มีค่า Wh เลข 74 และ 37 Wh เราคิดเองจากสูตรข้างบน และเราไม่ได้เห็นตัวเครื่องจริง ถ้าซื้อเพื่อขึ้นเครื่อง ให้แชตถามร้านก่อนสั่งว่าฉลากบนตัวเครื่องพิมพ์ค่า Wh ไว้ไหม ถ้าร้านตอบว่าไม่มี ให้หารุ่นอื่นที่พิมพ์ไว้</li>
<li><b>Eloop สองรุ่นชาร์จไม่เร็ว</b> จ่ายไฟรวมสูงสุด 5V 2.4A (12 วัตต์) ตามสเปกหน้าร้าน ไม่ใช่ชาร์จเร็วแบบ PD และช่อง Type-C เป็นช่องชาร์จไฟเข้าเท่านั้น จ่ายไฟออกทางช่อง USB-A</li>
<li><b>Eloop รุ่น 20,000 ชาร์จเข้านาน</b> ร้านเขียน 15–20 ชั่วโมง ถ้าคิดจากไฟเข้า 5V 2A (10 วัตต์) ก้อน 74 Wh ควรใช้ราว 8–10 ชั่วโมง เราไม่รู้ว่าทำไมร้านเขียนนานกว่านั้น ให้ชาร์จทิ้งไว้ข้ามคืนตั้งแต่สองวันก่อนบิน</li>
<li><b>รีวิวดาวน้อย</b> ของ Eloop ที่เราอ่านเมื่อ 12 ธ.ค. มีคนเล่าว่าเครื่องหยุดจ่ายไฟหลังใช้ราวหนึ่งเดือน และการเคลมต้องจ่ายค่าส่งเอง ส่วนรุ่น Xiaomi มีรีวิว 1–2 ดาวรวม 3 รายการจาก 819 เรายังไม่ได้อ่านเนื้อหา</li>
<li><b>ประกันของ Xiaomi สั้นกว่า</b> Xiaomi ประกัน 6 เดือน ส่วน Eloop ประกัน 12 เดือน ตามที่แต่ละร้านเขียน</li>
<li>เราไม่ได้ทดสอบสินค้าเอง และไม่รู้ว่าของจะส่งถึงก่อนวันบินของคุณหรือไม่ ให้ดูวันจัดส่งในหน้าร้าน</li></ul>
<p class="src">ลิงก์สินค้าทั้งสองกรอบเป็น<b>ลิงก์ affiliate ของ Shopee</b> ถ้าซื้อผ่านลิงก์ เว็บนี้ได้ค่าคอมมิชชัน: รุ่น Eloop ราว 9% ของยอด (จาก Shopee 2% และจากร้าน 7%) หรือราว 25–29 บาทต่อชิ้น รุ่น Xiaomi 2% หรือราว 28 บาทต่อชิ้น เราได้เงินใกล้เคียงกันไม่ว่าคุณเลือกรุ่นไหน ราคาที่คุณจ่ายเท่าเดิม ไม่มีร้านค้าหรือแบรนด์จ้างให้ลง ราคาและสต็อกอ่านจากหน้าร้านวันที่ 15 ธ.ค. 2569 ราคาเปลี่ยนได้ทุกวัน ให้ดูราคาจริงที่ร้านก่อนซื้อ</p>
${srcList(['caat122', 'caat122en', 'tgPb', 'aaPb', 'vzPb', 'pgPb', 'pbsPb', 'siamrathPb', 'tisEloop']).replace('ตรวจตัวเลขล่าสุด ' + UPDATED_TH, 'กฎของสายการบินอ่านเมื่อ 21 ธ.ค. 2569 · ข้อกำหนด กพท. และราคาสินค้าอ่านเมื่อ 15 ธ.ค. 2569')}`,
  faqs: [
    ['พาวเวอร์แบงก์ 20,000 mAh ขึ้นเครื่องได้ไหม?', 'ได้ ถ้าเซลล์เป็น 3.7 โวลต์ 20,000 mAh เท่ากับ 74 Wh ไม่เกินเกณฑ์ 100 Wh ของข้อกำหนด กพท. ฉบับที่ 122 ต้องถือขึ้นเครื่อง ห้ามโหลด คนละไม่เกิน 2 ก้อน และค่า Wh ของก้อนต้องระบุไว้ ตรวจสอบได้ และอ่านออกชัด'],
    ['พาวเวอร์แบงก์ 30,000 mAh ขึ้นเครื่องได้ไหม?', '30,000 mAh ที่ 3.7 โวลต์เท่ากับ 111 Wh อยู่ช่วงเกิน 100 แต่ไม่เกิน 160 Wh ตามข้อกำหนด กพท. ต้องได้รับอนุญาตจากสายการบินก่อน แต่การบินไทย AirAsia และ Thai Vietjet เขียนในเว็บของตัวเองว่าไม่รับพาวเวอร์แบงก์ที่เกิน 100 Wh (อ่านเมื่อ 21 ธ.ค. 2569) กับสายอื่นให้แจ้งล่วงหน้าหรืออย่างช้าตอนเช็กอิน พร้อมค่า Wh และจำนวนก้อน สายการบินปฏิเสธได้'],
    ['คิด mAh เป็น Wh อย่างไร?', 'Wh = mAh × แรงดันเซลล์ (โวลต์) ÷ 1,000 พาวเวอร์แบงก์ส่วนใหญ่ใช้ 3.7 โวลต์ เช่น 10,000 mAh = 37 Wh ถ้าฉลากพิมพ์ค่า Wh ไว้ให้ใช้ค่าบนฉลาก'],
    ['พกพาวเวอร์แบงก์ขึ้นเครื่องได้กี่ก้อน?', 'ข้อกำหนด กพท. ฉบับที่ 122 ให้ผู้โดยสารหนึ่งคนพกได้ไม่เกิน 2 ก้อน'],
    ['ใช้พาวเวอร์แบงก์ชาร์จมือถือบนเครื่องบินได้ไหม?', 'ไม่ได้ ข้อกำหนดห้ามใช้พาวเวอร์แบงก์ชาร์จอุปกรณ์ระหว่างเที่ยวบิน และห้ามชาร์จพาวเวอร์แบงก์จากปลั๊กของเครื่องบิน'],
  ],
}));

/* rates */
const levels = [50, 100, 150, 200, 300, 400, 500, 800, 1000];
const levelTable = '<div class="tbl"><table><thead><tr><th class="n">ใช้ไฟ (หน่วย)</th><th class="n">บิลรวม</th><th class="n">เฉลี่ย/หน่วย</th><th class="n">หน่วยถัดไป</th><th class="n">อัตราเดิม</th></tr></thead><tbody>' +
  levels.map((u) => { const b = K.bill({ units: u }); return `<tr><td class="n">${f0(u)}</td><td class="n">${f2(b.total)}</td><td class="n">${f2(b.perUnit)}</td><td class="n">${f2(b.nextUnit)}</td><td class="n">${f2(oldTotal(u))}</td></tr>`; }).join('') + '</tbody></table></div>';
pages.push(page({
  slug: '/rates/', page: 'rates', app: false,
  title: 'ค่าไฟหน่วยละกี่บาท 2570 ตารางอัตราค่าไฟบ้านใหม่ + ค่า Ft ล่าสุด | ค่าไฟเท่าไร',
  desc: 'ตารางอัตราค่าไฟบ้านอยู่อาศัยชุดใหม่ (ตั้งแต่บิล ก.ย. 2569) เทียบอัตราเดิม ค่า Ft ม.ค.–เม.ย. 2570 = 16.23 สตางค์ อัตรา TOU และราคาต่อหน่วยจริงที่ระดับการใช้ไฟต่าง ๆ',
  h1: 'ค่าไฟหน่วยละกี่บาท (2570)',
  body: `<p class="lead">คำตอบสั้น: บ้านทั่วไปที่ใช้ 300 หน่วยต่อเดือน จ่ายเฉลี่ยหน่วยละ <b>${f2(K.bill({ units: 300 }).perUnit)} บาท</b> (รวมทุกอย่าง) ถ้าคิดทีละหน่วย บ้านที่ใช้ 200–400 หน่วย จ่ายหน่วยที่เพิ่มขึ้นหน่วยละ <b>${f2(K.bill({ units: 300 }).nextUnit)} บาท</b> เกิน 400 หน่วยจ่าย <b>${f2(K.bill({ units: 500 }).nextUnit)} บาท</b> (รวม Ft และ VAT) ส่วนหน่วยที่ 1–200 ของอัตรา 1.2 ราคา <b>${f2(K.bill({ units: 100 }).nextUnit)} บาท</b> (ฐาน 3.00 บาท) และ "3.86 บาท" ในข่าวคือค่าไฟเฉลี่ยของกลุ่มบ้านอยู่อาศัย กิจการขนาดเล็ก และสูบน้ำเกษตร ก่อน VAT</p>
<span class="badge">ใช้ตั้งแต่บิล ก.ย. 2569</span><span class="badge">กกพ. มีมติ 5 ส.ค. 2569</span>
<h2>ราคาต่อหน่วยที่บ้านจ่ายจริง</h2>
<p>อัตรา 1.2 (บ้านทั่วไป) Ft ${T.ftNow.satang} สต. รวม VAT 7% · "อัตราเดิม" คือบิลเดียวกันถ้ายังใช้ตารางก่อน ก.ย. 2569</p>
${levelTable}
<h2>อัตรา 1.2 (กฟภ. 1.1.2): บ้านทั่วไป มิเตอร์ใหญ่กว่า 5 แอมป์</h2>
<p>รวมถึงบ้านมิเตอร์ 5 แอมป์ที่ใช้เกิน 150 หน่วยติดกัน 3 เดือน (เกณฑ์ของ กฟภ.)</p>
${tierTable(T.r12.tiers, T.r12.service)}
<h2>อัตรา 1.1 (กฟภ. 1.1.1): มิเตอร์ 5 แอมป์ ใช้ไม่เกิน 150 หน่วย/เดือน</h2>
${tierTable(T.r11.tiers, T.r11.service)}
<h2>อัตราเดิม (ก่อนบิล ก.ย. 2569) เพื่อเทียบ</h2>
<div class="row"><div><h3>เดิม 1.1</h3>${tierTable(T.old11, 8.19)}</div><div><h3>เดิม 1.2</h3>${tierTable(T.old12, 24.62)}</div></div>
<h2>อัตรา TOU บ้านอยู่อาศัย</h2>
<div class="tbl"><table><thead><tr><th></th><th class="n">บาท/หน่วย</th><th class="n">รวม Ft+VAT</th></tr></thead><tbody>
<tr><td class="peak">Peak (09.00–22.00 จ.–ศ. ยกเว้นวันหยุดราชการ)</td><td class="n">5.7982</td><td class="n">${f2(peakU)}</td></tr>
<tr><td class="off">Off Peak</td><td class="n">2.6369</td><td class="n">${f2(offU)}</td></tr>
<tr><td>ค่าบริการรายเดือน</td><td class="n">24.62 บาท</td><td></td></tr></tbody></table></div>
<p>Off Peak = 22.00–09.00 น. วันจันทร์–ศุกร์ และทั้งวันของวันเสาร์ อาทิตย์ วันแรงงาน และวันหยุดราชการปกติ (ไม่รวมวันพืชมงคลและวันหยุดชดเชย) ใช้กับ กฟน. 1.3.2 (แรงดันต่ำกว่า 12 kV) และ กฟภ. 1.2.2 (ต่ำกว่า 22 kV) · <a href="/tou/">TOU คุ้มไหม</a></p>
<h2>ประเภท 2 กิจการขนาดเล็ก (ร้านค้า สำนักงาน แรงดันต่ำ)</h2>
<p>สำหรับผู้ใช้ไฟที่ความต้องการไฟสูงสุดต่ำกว่า 30 กิโลวัตต์ อัตรานี้ไม่ได้เปลี่ยนในรอบ ก.ย. 2569 และจ่าย Ft 16.23 สตางค์เท่าบ้านอยู่อาศัย</p>
${tierTable(T.sb.tiers, T.sb.service)}
<h2>ค่า Ft บ้านอยู่อาศัย</h2>
<div class="tbl"><table><thead><tr><th>งวด</th><th class="n">สตางค์/หน่วย</th></tr></thead><tbody>${T.ftHistory.map((p) => `<tr><td>${p.label}</td><td class="n">${p.satang.toFixed(2)}</td></tr>`).join('')}</tbody></table></div>
<p class="src">งวด ม.ค.–เม.ย. 2570 กกพ. แยกค่า Ft เป็น 2 อัตรา: บ้านอยู่อาศัย กิจการขนาดเล็ก และสูบน้ำเพื่อการเกษตร (ประเภท 1, 2, 7) 16.23 สตางค์ ผู้ใช้ไฟประเภทอื่น 103.34 สตางค์</p>
${srcList(['pea', 'peaNews', 'mea', 'mea2', 'meaNew', 'meaFt', 'erc', 'meaCalc'])}`,
  faqs: [
    ['ค่าไฟขึ้นหรือลงในปี 2570?', `สำหรับบ้านอยู่อาศัย งวด ม.ค.–เม.ย. 2570 ค่า Ft เท่าเดิมที่ 16.23 สตางค์ และตารางอัตราใหม่ที่เริ่มบิล ก.ย. 2569 ทำให้บิลส่วนใหญ่ลดลง เช่น 300 หน่วย จาก ${f2(oldTotal(300))} เหลือ ${f2(K.bill({ units: 300 }).total)} บาท ส่วนธุรกิจขนาดกลางขึ้นไปจ่าย Ft สูงขึ้นเป็น 103.34 สตางค์`],
    ['3.86 บาทต่อหน่วยคืออะไร?', 'เป็นค่าไฟเฉลี่ยของกลุ่มบ้านอยู่อาศัย กิจการขนาดเล็ก และสูบน้ำเพื่อการเกษตร (ประเภท 1, 2, 7) ที่ กกพ. ใช้สื่อสาร ยังไม่รวม VAT ส่วนผู้ใช้ไฟประเภทอื่นเฉลี่ย 4.73 บาท ไม่ใช่ราคาที่บ้านแต่ละหลังจ่ายต่อหน่วย บ้านที่ใช้น้อยจ่ายเฉลี่ยต่ำกว่านี้ บ้านที่ใช้มากจ่ายสูงกว่า'],
  ],
}));

/* about */
pages.push(page({
  slug: '/about/', page: 'about', app: false,
  title: 'ที่มาของตัวเลขและวิธีคิด | ค่าไฟเท่าไร',
  desc: 'ค่าไฟเท่าไรคำนวณจากตารางอัตราค่าไฟฟ้าที่ กฟน. กฟภ. และ กกพ. ประกาศ อธิบายสูตร การปัดเศษ ข้อจำกัด และรอบการอัปเดตค่า Ft',
  h1: 'ที่มาของตัวเลขและวิธีคิด',
  body: `<p>ค่าไฟเท่าไรเป็นเว็บเครื่องคำนวณฟรี ไม่ใช่ของการไฟฟ้า ทุกตัวเลขมาจากเอกสารที่หน่วยงานประกาศ (ลิงก์ด้านล่าง) และคำนวณในเบราว์เซอร์ของคุณ ไม่มีการเก็บตัวเลขที่กรอก</p><p>เว็บใช้ Google Analytics (มีคุกกี้) นับจำนวนผู้เข้าชมและการกดลิงก์สินค้า โดยส่งเฉพาะที่อยู่หน้า ไม่ส่งตัวเลขที่คุณกรอก</p>
<h2>สูตร</h2>
<ol><li>ค่าพลังงานไฟฟ้า: คิดตามขั้นบันไดของอัตรา 1.1 หรือ 1.2 (หรือ Peak/Off Peak ของ TOU)</li><li>ค่าบริการรายเดือนตามอัตรา</li><li>ค่า Ft = หน่วย × ค่า Ft ของงวด</li><li>VAT 7% ของ (1+2+3)</li></ol>
<p>เราปัดแต่ละรายการเป็นสตางค์ บิลจริงอาจต่างไม่กี่สตางค์ ส่วนเครื่องคิดค่าแอร์ เครื่องใช้ไฟฟ้า และรถไฟฟ้า ใช้วิธีคิดบิลทั้งบ้านก่อนและหลังเพิ่มหน่วย แล้วรายงานส่วนต่าง</p>
<h2>สิ่งที่ยังไม่รวม</h2>
<ul><li>สิทธิไฟฟรี 50 หน่วยของผู้ถือบัตรสวัสดิการแห่งรัฐ</li><li>ผู้ใช้ไฟประเภทธุรกิจขนาดกลางขึ้นไป (ประเภท 3 ขึ้นไป) และประเภท 2 ที่ต่อแรงดัน 12 kV ขึ้นไป</li><li>บ้านมิเตอร์ 5 แอมป์ที่ถูกย้ายอัตราหลังใช้เกิน 150 หน่วย 3 เดือนติด (เลือกอัตราตามบิลเอง)</li><li>ส่วนลดหรือมาตรการพิเศษเฉพาะเดือน</li><li>กรณีมิเตอร์อยู่ด้านแรงต่ำของหม้อแปลงของผู้ใช้เอง (TOU บวกหน่วยเพิ่ม 2%)</li></ul>
<h2>การอัปเดต</h2>
<p>กกพ. ทบทวนค่า Ft ทุก 4 เดือน เมื่อมีประกาศงวดใหม่หรืออัตราใหม่ เราจะแก้ตัวเลขและวันที่ด้านล่างของทุกหน้า ถ้าพบตัวเลขผิด แจ้งได้ที่ <a href="https://github.com/saranpol/kafai/issues" rel="noopener">GitHub ของเว็บนี้</a></p>
<h2>รายได้ของเว็บ</h2>
<p>หน้าแอร์และหน้าเครื่องใช้ไฟฟ้ามีกรอบ "ประหยัดได้เท่าไร" และหน้าปลั๊กพ่วงมีตัวอย่างราง 2 รุ่น หน้าเครื่องฟอกอากาศและหน้าพาวเวอร์แบงก์มีตัวอย่างหน้าร้านหน้าละ 1 ร้าน ที่ลิงก์ไปสินค้าบน Shopee ด้วยลิงก์ affiliate ถ้าซื้อผ่านลิงก์ เว็บได้ค่าคอมมิชชัน (ส่วนใหญ่ 2% ของยอด บางรุ่นร้านให้เพิ่ม ซึ่งเราเขียนอัตราไว้ในหน้านั้น) ราคาที่คุณจ่ายเท่าเดิม ไม่มีร้านค้าจ้างให้ลง ตัวเลขประหยัดคิดด้วยสูตรเดียวกับเครื่องคำนวณ และเราเขียนกรณีที่ไม่คุ้มเปลี่ยนไว้ด้วย เครื่องคำนวณทุกหน้าใช้ได้ฟรีโดยไม่ต้องซื้ออะไร</p>
<h2>ใครทำ</h2>
<p>ทีมเล็กของ fa.fan ใช้ AI ช่วยเขียนโค้ดและข้อความ ตัวเลขทุกตัวตรวจกับเอกสารต้นทางและมีชุดทดสอบอัตโนมัติ โค้ดเปิดดูได้บน GitHub</p>
${srcList(['pea', 'peaNews', 'mea', 'meaNew', 'meaFt', 'erc', 'meaCalc', 'ktc'])}`,
}));

/* ---------- write ---------- */
const slugs = ['/', '/air/', '/appliances/', '/tou/', '/ev/', '/plug/', '/purifier/', '/powerbank/', '/rates/', '/about/'];
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
pages.forEach((html, i) => {
  const dir = path.join(OUT, slugs[i]);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
});
for (const f of ['style.css', 'app.js', 'ga.js', 'tariff.js', 'favicon.svg', 'og.png', '875332fe41dffd8b45ba36827d71adb0.txt', 'BingSiteAuth.xml']) {
  const p = path.join(__dirname, 'site', f);
  if (fs.existsSync(p)) fs.copyFileSync(p, path.join(OUT, f));
}
fs.writeFileSync(path.join(OUT, 'CNAME'), 'kafai.fa.fan\n');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + slugs.map((s) => `<url><loc>${ORIGIN}${s}</loc><lastmod>${UPDATED}</lastmod></url>`).join('') + '</urlset>\n');
fs.writeFileSync(path.join(OUT, '404.html'), page({ slug: '/404', page: 'none', app: false, title: 'ไม่พบหน้านี้ | ค่าไฟเท่าไร', desc: 'ไม่พบหน้านี้', h1: 'ไม่พบหน้านี้', body: '<p><a href="/">กลับไปคำนวณค่าไฟ</a></p>' }).replace('<link rel="canonical" href="https://kafai.fa.fan/404">', '<meta name="robots" content="noindex">'));
// keep Search Console verification files (google*.html) in site/
for (const f of fs.readdirSync(path.join(__dirname, 'site'))) if (/^google.*\.html$/.test(f)) fs.copyFileSync(path.join(__dirname, 'site', f), path.join(OUT, f));
console.log('built', slugs.length, 'pages →', OUT);
