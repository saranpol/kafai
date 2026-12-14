/* ค่าไฟเท่าไร — tariff engine (Thai residential electricity, MEA + PEA).
 * Sources (checked 11 Dec 2026):
 *  - PEA tariff sheet "Electricity_Tariff_SEP_2026" (ประเภทที่ 1 บ้านอยู่อาศัย, 1.1.1 / 1.1.2 / 1.2 TOU)
 *  - MEA "ประเภทที่ 1 บ้านอยู่อาศัย" rate page + MEA/ERC press release 14 Aug 2569 (new tiers from the Sep 2569 bill)
 *  - MEA announcement: Ft Jan–Apr 2570 = 16.23 satang/unit for types 1, 2, 7 (ERC resolution 27 Nov 2569)
 * Same numbers for MEA and PEA (one national tariff). Rates exclude VAT 7%.
 */
(function (root) {
  'use strict';
  var INF = Infinity;
  var T = {
    updated: '2026-12-11',
    effective: 'ใบแจ้งค่าไฟฟ้าเดือนกันยายน 2569 เป็นต้นไป',
    vat: 0.07,
    // [upper unit of tier (inclusive), baht per unit]
    r11: { code: '1.1', name: 'อัตรา 1.1 (กฟภ. 1.1.1) มิเตอร์ 5 แอมป์', service: 8.19,
      tiers: [[15, 2.3488], [25, 2.9882], [200, 3.0], [400, 4.1584], [INF, 4.3583]] },
    r12: { code: '1.2', name: 'อัตรา 1.2 (กฟภ. 1.1.2) บ้านทั่วไป มิเตอร์ใหญ่กว่า 5 แอมป์', service: 24.62,
      tiers: [[200, 3.0], [400, 4.1584], [INF, 4.3583]] },
    sb: { code: '2', name: 'ประเภท 2 กิจการขนาดเล็ก (แรงดันต่ำ)', service: 33.29,
      tiers: [[150, 3.2484], [400, 4.2218], [INF, 4.4217]] },
    tou: { code: 'TOU', name: 'อัตรา TOU (MEA 1.3.2 / PEA 1.2.2)', service: 24.62, peak: 5.7982, off: 2.6369 },
    // tiers before the September 2569 bill, kept only for the "old vs new" table
    old11: [[15, 2.3488], [25, 2.9882], [35, 3.2405], [100, 3.6237], [150, 3.7171], [400, 4.2218], [INF, 4.4217]],
    old12: [[150, 3.2484], [400, 4.2218], [INF, 4.4217]],
    // periods selectable in the calculators (the new tiers apply from the Sep 2569 bill)
    ftPeriods: [
      { id: '2570-1', label: 'ม.ค.–เม.ย. 2570', satang: 16.23 },
      { id: '2569-3', label: 'ก.ย.–ธ.ค. 2569', satang: 16.23 }
    ],
    // residential Ft history (MEA calculator note + MEA notice), newest first
    ftHistory: [
      { label: 'ม.ค.–เม.ย. 2570', satang: 16.23 },
      { label: 'ก.ย.–ธ.ค. 2569', satang: 16.23 },
      { label: 'พ.ค.–ส.ค. 2569', satang: 16.23 },
      { label: 'ม.ค.–เม.ย. 2569', satang: 9.72 }
    ]
  };
  T.ftNow = T.ftPeriods[0];

  function r2(x) { return Math.round((x + 1e-9) * 100) / 100; }

  // energy charge (baht, unrounded) and per-tier breakdown for a tiered table
  function tiered(units, tiers) {
    var rows = [], total = 0, prev = 0;
    for (var i = 0; i < tiers.length && units > prev; i++) {
      var top = tiers[i][0], rate = tiers[i][1];
      var n = Math.min(units, top) - prev;
      if (n > 0) { rows.push({ from: prev + 1, to: top === INF ? null : top, units: n, rate: rate, baht: n * rate }); total += n * rate; }
      prev = top;
    }
    return { total: total, rows: rows };
  }

  function rateOfUnit(u, tiers) { // price (ex Ft, ex VAT) of the u-th unit
    for (var i = 0; i < tiers.length; i++) if (u <= tiers[i][0]) return tiers[i][1];
    return tiers[tiers.length - 1][1];
  }

  // PEA note 1: meters above 5 A are always 1.1.2 (MEA 1.2); 5 A meters are 1.1.1 until they use >150 units
  // for 3 months in a row. Most homes therefore bill at 1.2, which is the default.
  function pickRate(type) {
    if (type === '1.1') return T.r11;
    if (type === '2') return T.sb;
    return T.r12;
  }

  /* Normal (progressive) bill.
   * opts: {units, type: '1.2' (default) | '1.1' | '2', ftSatang}
   */
  function bill(opts) {
    var units = Math.max(0, Math.round(Number(opts.units) || 0));
    var ft = (opts.ftSatang == null ? T.ftNow.satang : Number(opts.ftSatang)) / 100;
    var rate = pickRate(opts.type);
    var e = tiered(units, rate.tiers);
    var energy = r2(e.total);
    var service = rate.service;
    var base = r2(energy + service);
    var ftBaht = r2(units * ft);
    var vat = r2((base + ftBaht) * T.vat);
    var total = r2(base + ftBaht + vat);
    var nextUnit = r2((rateOfUnit(units + 1, rate.tiers) + ft) * (1 + T.vat));
    return { units: units, rate: rate, rows: e.rows, energy: energy, service: service, base: base,
      ft: ftBaht, ftRate: ft, vat: vat, total: total,
      perUnit: units ? r2(total / units) : 0, nextUnit: nextUnit };
  }

  /* TOU bill. opts: {peak, off, ftSatang} (units) */
  function billTou(opts) {
    var p = Math.max(0, Number(opts.peak) || 0), o = Math.max(0, Number(opts.off) || 0);
    var ft = (opts.ftSatang == null ? T.ftNow.satang : Number(opts.ftSatang)) / 100;
    var svc = opts.type === '2' ? T.sb.service : T.tou.service;
    var energy = r2(p * T.tou.peak + o * T.tou.off);
    var base = r2(energy + svc);
    var ftBaht = r2((p + o) * ft);
    var vat = r2((base + ftBaht) * T.vat);
    var total = r2(base + ftBaht + vat);
    return { peak: p, off: o, energy: energy, service: svc, base: base, ft: ftBaht, vat: vat, total: total,
      perUnit: (p + o) ? r2(total / (p + o)) : 0,
      peakUnit: r2((T.tou.peak + ft) * (1 + T.vat)), offUnit: r2((T.tou.off + ft) * (1 + T.vat)) };
  }

  /* Extra cost of adding `extra` kWh to a household that already uses `baseUnits` (normal tariff). */
  function addOn(baseUnits, extra, type, ftSatang) {
    var a = bill({ units: baseUnits, type: type, ftSatang: ftSatang });
    var b = bill({ units: baseUnits + extra, type: type, ftSatang: ftSatang });
    return { before: a, after: b, extra: r2(b.total - a.total), extraUnits: b.units - a.units };
  }

  /* kWh per month of an appliance */
  function kwh(watts, hoursPerDay, daysPerMonth) {
    return (Number(watts) || 0) * (Number(hoursPerDay) || 0) * (Number(daysPerMonth) || 0) / 1000;
  }

  /* Average electrical power (W) of an air conditioner from its label: BTU/h ÷ SEER (BTU/Wh). */
  function airWatts(btu, seer) {
    btu = Number(btu) || 0; seer = Number(seer) || 0;
    return seer > 0 ? btu / seer : 0;
  }

  /* Smallest off-peak share (0..1) at which TOU beats the normal 1.2 bill, for `units` per month. null if never. */
  function touBreakEven(units, ftSatang, type) {
    var normal = bill({ units: units, type: type || '1.2', ftSatang: ftSatang }).total;
    var at = function (s) { return billTou({ peak: units * (1 - s), off: units * s, ftSatang: ftSatang }).total; };
    if (at(1) >= normal) return null;
    var lo = 0, hi = 1;
    if (at(0) < normal) return 0;
    for (var i = 0; i < 50; i++) { var m = (lo + hi) / 2; if (at(m) < normal) hi = m; else lo = m; }
    return hi;
  }

  /* Power-strip load check: total watts switched on together vs the strip's rated watts (label, e.g. 2300 or 3600).
     amps at `volts` (230 V nominal: the labels pair 10 A with 2300 W). level: ok (<=80 %), near (<=100 %), over. */
  function plugLoad(watts, ratedW, volts) {
    watts = Math.max(0, Number(watts) || 0); ratedW = Math.max(0, Number(ratedW) || 0); volts = Number(volts) || 230;
    var pct = ratedW > 0 ? watts / ratedW * 100 : 0;
    return { watts: watts, amps: watts / volts, pct: pct, spare: ratedW - watts,
      level: ratedW <= 0 ? 'none' : pct <= 80 ? 'ok' : pct <= 100 ? 'near' : 'over' };
  }

  /* Air-purifier sizing. CADR in m3/h, area in m2, ceiling height in m, ach = air changes per hour.
     need = room volume x target ach. AHAM's 2/3 rule (CADR cfm >= 2/3 of sq ft at an 8 ft ceiling) is 5 ach;
     its wildfire-smoke advice (CADR cfm = sq ft) is 7.5 ach. level: ok (>= target), close (>= 90 % of it), low. */
  function purifier(area, height, ach, cadr) {
    area = Math.max(0, Number(area) || 0); height = Math.max(0, Number(height) || 0); ach = Math.max(0, Number(ach) || 0);
    cadr = Math.max(0, Number(cadr) || 0);
    var vol = area * height, need = vol * ach, got = vol > 0 ? cadr / vol : 0;
    return { volume: vol, need: need, ach: got,
      level: !cadr || !need ? 'none' : cadr >= need ? 'ok' : cadr >= need * 0.9 ? 'close' : 'low' };
  }
  /* Cheapest model (items {cadr, price}) whose CADR meets `need`; ties go to the higher CADR; -1 when none does. */
  function purifierPick(models, need) {
    var best = -1;
    for (var i = 0; i < models.length; i++) {
      var m = models[i]; if (m.cadr < need) continue;
      if (best < 0 || m.price < models[best].price || (m.price === models[best].price && m.cadr > models[best].cadr)) best = i;
    }
    return best;
  }

  /* Power bank on a plane, CAAT regulation no. 122 (issued 4 Jun 2026). The rule counts watt-hours:
     Wh = mAh x cell volts / 1000 (3.7 V nominal for most lithium cells); a Wh figure printed on the label wins.
     level: nolabel (no readable rating: not allowed on board), ok (<= 100 Wh), ask (> 100 to 160 Wh: airline
     permission before travel), ban (> 160 Wh). tooMany: more than 2 power banks per passenger. */
  function powerbank(mah, volt, whLabel, count, labelled) {
    mah = Math.max(0, Number(mah) || 0); volt = Number(volt) || 3.7; whLabel = Math.max(0, Number(whLabel) || 0);
    count = Math.max(1, Math.round(Number(count) || 1));
    var wh = whLabel || Math.round(mah * volt) / 1000;
    return { wh: wh, fromLabel: !!whLabel, maxMah: Math.floor(100 / volt * 1000), tooMany: count > 2,
      level: !wh ? 'none' : labelled === false ? 'nolabel' : wh <= 100 ? 'ok' : wh <= 160 ? 'ask' : 'ban' };
  }

  var api = { T: T, bill: bill, billTou: billTou, addOn: addOn, kwh: kwh, airWatts: airWatts,
    touBreakEven: touBreakEven, tiered: tiered, r2: r2, plugLoad: plugLoad, purifier: purifier, purifierPick: purifierPick, powerbank: powerbank };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KF = api;
})(this);
