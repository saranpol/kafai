// node --test test/  — hand-worked bills from the official tariff sheets (PEA SEP 2026, MEA type 1)
const test = require('node:test');
const assert = require('node:assert');
const KF = require('../site/tariff.js');

test('100 units rate 1.1', () => {
  const b = KF.bill({ units: 100, type: '1.1' });
  assert.strictEqual(b.rate.code, '1.1');
  assert.strictEqual(b.energy, 290.11); // 15*2.3488 + 10*2.9882 + 75*3
  assert.strictEqual(b.service, 8.19);
  assert.strictEqual(b.ft, 16.23);
  assert.strictEqual(b.vat, 22.02);
  assert.strictEqual(b.total, 336.55);
});

test('300 units rate 1.2', () => {
  const b = KF.bill({ units: 300, type: '1.2' });
  assert.strictEqual(b.energy, 1015.84);
  assert.strictEqual(b.base, 1040.46);
  assert.strictEqual(b.ft, 48.69);
  assert.strictEqual(b.vat, 76.24);
  assert.strictEqual(b.total, 1165.39);
  // next unit is in the 201-400 tier: (4.1584 + 0.1623) * 1.07
  assert.strictEqual(b.nextUnit, 4.62);
});

test('500 units rate 1.2 hits the top tier', () => {
  const b = KF.bill({ units: 500, type: '1.2' });
  assert.strictEqual(b.energy, 1867.51);
  assert.strictEqual(b.total, 2111.41);
  assert.strictEqual(b.nextUnit, KF.r2((4.3583 + 0.1623) * 1.07));
});

test('default rate is 1.2 (meters above 5 A); 100 units at 1.2', () => {
  const b = KF.bill({ units: 100 });
  assert.strictEqual(b.rate.code, '1.2');
  assert.strictEqual(b.total, 364.71); // (300 + 24.62 + 16.23) * 1.07
});

test('type 2 small business 300 units', () => {
  const b = KF.bill({ units: 300, type: '2' });
  assert.strictEqual(b.energy, 1120.53); // 150*3.2484 + 150*4.2218
  assert.strictEqual(b.service, 33.29);
  assert.strictEqual(b.total, 1286.69);
});

test('Ft lists: calculators only offer periods billed on the new tiers', () => {
  assert.deepStrictEqual(KF.T.ftPeriods.map((p) => p.satang), [16.23, 16.23]);
  assert.strictEqual(KF.T.ftHistory.length, 4);
});

test('TOU 200 peak + 300 off-peak', () => {
  const t = KF.billTou({ peak: 200, off: 300 });
  assert.strictEqual(t.energy, 1950.71);
  assert.strictEqual(t.total, 2200.43);
});

test('zero units', () => {
  const b = KF.bill({ units: 0, type: '1.1' });
  assert.strictEqual(b.energy, 0);
  assert.strictEqual(b.total, KF.r2(8.19 * 1.07));
});

test('add-on cost of 144 kWh on top of 250 units', () => {
  const a = KF.addOn(250, 144, '1.2');
  // 250->394 units, all extra units in the 201-400 tier
  assert.strictEqual(a.extraUnits, 144);
  const expected = KF.bill({ units: 394 }).total - KF.bill({ units: 250 }).total;
  assert.strictEqual(a.extra, KF.r2(expected));
  assert.ok(a.extra > 144 * 4.6 && a.extra < 144 * 4.63);
});

test('air watts from SEER', () => {
  assert.strictEqual(KF.airWatts(12000, 20), 600);
  assert.strictEqual(KF.kwh(600, 8, 30), 144);
});

test('TOU break-even share is between 0 and 1 for 500 units', () => {
  const s = KF.touBreakEven(500);
  assert.ok(s > 0.5 && s < 0.7, String(s));
  const n = KF.bill({ units: 500, type: '1.2' }).total;
  const t = KF.billTou({ peak: 500 * (1 - s - 0.01), off: 500 * (s + 0.01) }).total;
  assert.ok(t < n);
});

test('old tiers kept for comparison sum correctly', () => {
  assert.strictEqual(KF.r2(KF.tiered(300, KF.T.old12).total), KF.r2(150 * 3.2484 + 150 * 4.2218));
});

test('power strip load: 10 A / 2300 W and 16 A / 3600 W strips', () => {
  const a = KF.plugLoad(200 + 100 + 1800 + 1200, 2300); // desk + TV + kettle + microwave
  assert.strictEqual(a.watts, 3300);
  assert.strictEqual(a.level, 'over');
  assert.strictEqual(a.spare, -1000);
  assert.strictEqual(Math.round(a.amps * 10) / 10, 14.3); // 3300 / 230
  assert.strictEqual(KF.plugLoad(3300, 3600).level, 'near'); // 91.7 %
  assert.strictEqual(KF.plugLoad(2880, 3600).level, 'ok'); // exactly 80 %
  assert.strictEqual(KF.plugLoad(2300, 2300).level, 'near'); // full rating is not "ok"
  assert.strictEqual(KF.plugLoad(3800, 3600).level, 'over'); // heater 2000 + kettle 1800
  assert.strictEqual(KF.plugLoad(385, 2300).level, 'ok');
  assert.strictEqual(KF.plugLoad(500, 0).level, 'none');
});

test('purifier sizing: AHAM 2/3 rule is 5 air changes, smoke rule 7.5', () => {
  // 120 sq ft x 8 ft room, CADR 80 cfm -> 80*60/960 = 5.0 ach; smoke: 120 cfm -> 7.5 ach
  assert.strictEqual(80 * 60 / (120 * 8), 5);
  assert.strictEqual(120 * 60 / (120 * 8), 7.5);
  const a = KF.purifier(20, 2.5, 5, 230); // 50 m3 room, need 250, a 230 unit gives 4.6 ach
  assert.strictEqual(a.volume, 50);
  assert.strictEqual(a.need, 250);
  assert.strictEqual(a.ach, 4.6);
  assert.strictEqual(a.level, 'close'); // 92 % of target
  assert.strictEqual(KF.purifier(20, 2.5, 7.5, 230).level, 'low'); // need 375
  assert.strictEqual(KF.purifier(20, 2.5, 7.5, 443).level, 'ok');
  assert.strictEqual(KF.purifier(20, 2.5, 5, 250).level, 'ok'); // exactly on target
  assert.strictEqual(KF.purifier(20, 2.5, 5, 0).level, 'none');
  const m = [{ cadr: 230, price: 3637 }, { cadr: 360, price: 6036 }, { cadr: 443, price: 7535 }, { cadr: 500, price: 8535 },
    { cadr: 600, price: 14319 }, { cadr: 810, price: 13923 }, { cadr: 1006.5, price: 16900 }];
  assert.strictEqual(KF.purifierPick(m, 250), 1);
  assert.strictEqual(KF.purifierPick(m, 375), 2);
  assert.strictEqual(KF.purifierPick(m, 230), 0);
  assert.strictEqual(KF.purifierPick(m, 550), 5); // the 600 model costs more than the 810 one
  assert.strictEqual(KF.purifierPick(m, 1200), -1);
});

test('power bank: Wh = mAh x 3.7 / 1000, CAAT tiers at 100 and 160 Wh', () => {
  assert.strictEqual(KF.powerbank(10000).wh, 37);
  assert.strictEqual(KF.powerbank(20000).wh, 74);
  assert.strictEqual(KF.powerbank(20000).level, 'ok');
  assert.strictEqual(KF.powerbank(27000).wh, 99.9);
  assert.strictEqual(KF.powerbank(27000).level, 'ok');
  assert.strictEqual(KF.powerbank(30000).wh, 111);
  assert.strictEqual(KF.powerbank(30000).level, 'ask');
  assert.strictEqual(KF.powerbank(40000).level, 'ask'); // 148 Wh
  assert.strictEqual(KF.powerbank(50000).level, 'ban'); // 185 Wh
  assert.strictEqual(KF.powerbank(26000, 3.85).level, 'ask'); // 100.1 Wh
  assert.strictEqual(KF.powerbank(20000, 3.7, 0, 1, false).level, 'nolabel');
  assert.strictEqual(KF.powerbank(0, 3.7, 99).level, 'ok'); // label Wh wins
  assert.strictEqual(KF.powerbank(20000, 3.7, 160).level, 'ask');
  assert.strictEqual(KF.powerbank(20000, 3.7, 160.5).level, 'ban');
  assert.strictEqual(KF.powerbank(10000, 3.7, 0, 3).tooMany, true);
  assert.strictEqual(KF.powerbank(10000, 3.7, 0, 2).tooMany, false);
  assert.strictEqual(KF.powerbank(10000).maxMah, 27027);
  assert.strictEqual(KF.powerbank(0).level, 'none');
});
