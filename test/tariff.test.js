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
