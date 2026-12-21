/* ค่าไฟเท่าไร — page logic. Needs tariff.js (window.KF). No tracking, no cookies. */
(function () {
  'use strict';
  var K = window.KF, T = K.T;
  var $ = function (id) { return document.getElementById(id); };
  var num = function (id, d) { var el = $(id); if (!el) return d; var v = parseFloat(String(el.value).replace(/,/g, '')); return isFinite(v) ? v : d; };
  var f2 = function (x) { return Number(x).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var f0 = function (x) { return Math.round(Number(x)).toLocaleString('th-TH'); };
  var f1 = function (x) { return Number(x).toLocaleString('th-TH', { maximumFractionDigits: 1 }); };
  var ftSat = function () { var el = $('ft'); return el ? Number(el.value) : T.ftNow.satang; };
  var typeOf = function () { var el = $('type'); return el ? el.value : '1.2'; };
  var on = function (ids, fn) { ids.forEach(function (id) { var el = $(id); if (el) { el.addEventListener('input', fn); el.addEventListener('change', fn); } }); fn(); };
  var qs = new URLSearchParams(location.search);
  var preset = function (id, key) { var v = qs.get(key); if (v != null && $(id)) $(id).value = v; };
  var share = function (params) {
    try { history.replaceState(null, '', location.pathname + '?' + new URLSearchParams(params).toString()); } catch (e) {}
  };

  function fillFt() {
    var el = $('ft'); if (!el) return;
    el.innerHTML = T.ftPeriods.map(function (p) { return '<option value="' + p.satang + '" data-id="' + p.id + '">' + p.label + ' · Ft ' + p.satang + ' สต.</option>'; }).join('');
    // default to the period of the bill people hold today (Sep–Dec 2569 until the end of Dec 2026)
    if (new Date() < new Date('2027-01-01T00:00:00+07:00')) { var o = el.querySelector('[data-id="2569-3"]'); if (o) o.selected = true; }
  }

  function oldTotal(units, ft, type) { // type 2 did not change in Sep 2569
    var small = type === '1.1', tiers = small ? T.old11 : T.old12, svc = small ? 8.19 : 24.62;
    var e = K.r2(K.tiered(units, tiers).total), base = K.r2(e + svc), ftb = K.r2(units * ft / 100);
    return K.r2(base + ftb + K.r2((base + ftb) * T.vat));
  }

  function rowsTable(b) {
    var h = '<div class="tbl"><table><thead><tr><th>ขั้น (หน่วยที่)</th><th class="n">หน่วย</th><th class="n">บาท/หน่วย</th><th class="n">บาท</th></tr></thead><tbody>';
    b.rows.forEach(function (r) {
      h += '<tr><td>' + r.from + '–' + (r.to == null ? 'ขึ้นไป' : r.to) + '</td><td class="n">' + f0(r.units) + '</td><td class="n">' + r.rate.toFixed(4) + '</td><td class="n">' + f2(r.baht) + '</td></tr>';
    });
    h += '<tr><td>ค่าบริการรายเดือน (' + b.rate.code + ')</td><td></td><td></td><td class="n">' + f2(b.service) + '</td></tr>';
    h += '<tr><td>ค่า Ft (' + f0(b.units) + ' × ' + (b.ftRate * 100).toFixed(2) + ' สต.)</td><td></td><td></td><td class="n">' + f2(b.ft) + '</td></tr>';
    h += '<tr><td>VAT 7%</td><td></td><td></td><td class="n">' + f2(b.vat) + '</td></tr>';
    h += '</tbody><tfoot><tr><td>รวมทั้งสิ้น</td><td></td><td></td><td class="n">' + f2(b.total) + '</td></tr></tfoot></table></div>';
    return h;
  }

  /* ---------- page: bill (home) ---------- */
  function pageBill() {
    preset('units', 'u'); preset('type', 't');
    on(['units', 'type', 'ft', 'mybill'], function () {
      var u = Math.max(0, Math.round(num('units', 0)));
      var ty = typeOf();
      var b = K.bill({ units: u, type: ty, ftSatang: ftSat() });
      var old = oldTotal(u, ftSat(), ty);
      var diff = K.r2(old - b.total);
      var mine = num('mybill', 0);
      var h = '<div class="k">ค่าไฟประมาณ (รวม Ft และ VAT แล้ว)</div>' +
        '<div class="big">' + f2(b.total) + ' <small>บาท</small></div>' +
        '<div class="k">' + b.rate.name + '</div>' +
        '<div class="stats"><div class="stat"><span class="k">เฉลี่ยหน่วยละ</span><b>' + f2(b.perUnit) + ' บาท</b></div>' +
        '<div class="stat"><span class="k">หน่วยถัดไปของคุณ</span><b>' + f2(b.nextUnit) + ' บาท</b></div></div>';
      if (u > 0) h += '<p class="k" style="margin:10px 0 0">ใช้เพิ่มอีก 1 หน่วย ค่าไฟจะขึ้น ' + f2(b.nextUnit) + ' บาท ตัวเลขนี้คือราคาที่ใช้คิดว่าเครื่องใช้ไฟฟ้าเครื่องใหม่จะเพิ่มบิลเท่าไร <a href="/air/">คิดค่าไฟแอร์</a> · <a href="/appliances/">คิดทีละเครื่อง</a></p>';
      if (mine > 0 && u > 0) { var gap = K.r2(mine - b.total); h += '<p class="k" style="margin:10px 0 0"><b style="color:#fff">ตรวจบิล:</b> ' + (Math.abs(gap) < 1 ? 'ยอดในบิลของคุณตรงกับการคำนวณ (ต่าง ' + f2(Math.abs(gap)) + ' บาท จากการปัดเศษ)' : 'บิลของคุณ' + (gap > 0 ? 'สูงกว่า' : 'ต่ำกว่า') + 'ที่คำนวณ ' + f2(Math.abs(gap)) + ' บาท ลองตรวจว่าอัตราในบิลเป็น ' + (ty === '1.2' ? '1.1 หรือประเภท 2' : '1.2') + ' หรือมีค่าไฟค้างจ่าย ส่วนลด หรือรายการอื่นในบิล') + '</p>'; }
      h += '<p class="k" style="margin:10px 0 0">อัตราตาม<a href="https://www.pea.co.th/sites/default/files/users/user34/attachments/Electricity_Tariff_SEP_2026_3.pdf" rel="noopener">ตารางของ กฟภ.</a>และ<a href="https://www.mea.or.th/our-services/service-rates/other/D5xEaEwgU" rel="noopener">ประกาศของ กฟน.</a> ฉบับบิล ก.ย. 2569</p>';
      $('out').innerHTML = h;
      $('rows').innerHTML = u > 0 ? rowsTable(b) : '';
      $('oldnew').style.display = ty === '2' || u === 0 ? 'none' : '';
      $('oldnew').innerHTML = u > 0 ? ('ถ้ายังคิดด้วยอัตราเดิม (ก่อนบิลเดือน ก.ย. 2569) ที่ Ft เท่ากัน บิลนี้จะเป็น <b>' + f2(old) + ' บาท</b> อัตราใหม่จึง' + (diff >= 0 ? 'ถูกลง <b>' + f2(diff) + ' บาท</b>' : 'แพงขึ้น <b>' + f2(-diff) + ' บาท</b>')) : '';
      share({ u: u, t: ty });
    });
  }

  /* ---------- page: air conditioner ---------- */
  function pageAir() {
    preset('btu', 'btu'); preset('seer', 'seer'); preset('hours', 'h'); preset('days', 'd'); preset('base', 'base'); preset('watts', 'w'); preset('type', 't');
    on(['btu', 'seer', 'hours', 'days', 'base', 'ft', 'watts', 'type'], function () {
      var btu = num('btu', 12000), seer = num('seer', 20), ty = typeOf();
      var w = K.airWatts(btu, seer), k = K.kwh(w, num('hours', 8), num('days', 30));
      var base = Math.max(0, Math.round(num('base', 250)));
      var a = K.addOn(base, Math.round(k), ty, ftSat());
      var wmax = num('watts', 0), hi = wmax > 0 ? K.addOn(base, Math.round(K.kwh(wmax, num('hours', 8), num('days', 30))), ty, ftSat()) : null;
      var perHour = num('hours', 8) > 0 && num('days', 30) > 0 ? a.extra / (num('hours', 8) * num('days', 30)) : 0;
      $('out').innerHTML = '<div class="k">แอร์เครื่องนี้ทำให้บิลเพิ่มประมาณ</div><div class="big">' + f0(a.extra) + ' <small>บาท/เดือน</small></div>' +
        '<div class="stats"><div class="stat"><span class="k">ไฟที่ใช้</span><b>' + f0(k) + ' หน่วย</b></div>' +
        '<div class="stat"><span class="k">ชั่วโมงละ</span><b>' + f2(perHour) + ' บาท</b></div>' +
        '<div class="stat"><span class="k">กำลังไฟเฉลี่ย (BTU÷SEER)</span><b>' + f0(w) + ' วัตต์</b></div>' +
        '<div class="stat"><span class="k">บิลทั้งบ้าน</span><b>' + f0(a.before.total) + ' → ' + f0(a.after.total) + '</b></div></div>' +
        (hi ? '<p class="k" style="margin:10px 0 0"><b style="color:#fff">กรณีหนักสุด</b> ถ้าแอร์กินไฟเต็ม ' + f0(wmax) + ' วัตต์ทุกชั่วโมงที่เปิด บิลจะเพิ่ม ' + f0(hi.extra) + ' บาท/เดือน ค่าจริงส่วนใหญ่อยู่ระหว่างสองตัวเลขนี้</p>' : '') +
        '<p class="k" style="margin:10px 0 0">บ้านคุณใช้ ' + f0(base) + ' หน่วยก่อนเปิดแอร์ หน่วยที่แอร์เพิ่มจึงตกในขั้นราคา ' + tierText(base, a.after.units, ty) + '</p>';
      share({ btu: btu, seer: seer, h: num('hours', 8), d: num('days', 30), base: base, w: wmax || '', t: ty });
    });
    // "ประหยัดได้เท่าไร ถ้าเปลี่ยนแอร์" block: 12,000 BTU at full capacity, old EER vs each listed model's SEER
    if ($('savecalc')) on(['oldeer', 'months', 'shours', 'base', 'type', 'ft', 'myseer', 'myprice', 'load'], function () {
      var ty = typeOf(), base = Math.max(0, Math.round(num('base', 250))), h = num('shours', 8), m = num('months', 8), oldE = num('oldeer', 11);
      var lf = Math.min(100, Math.max(1, num('load', 100))) / 100;
      var kOf = function (s) { return s > 0 ? Math.round(K.kwh(12000 * lf / s, h, 30)) : 0; };
      var cost = function (s) { return K.addOn(base, kOf(s), ty, ftSat()).extra; };
      var res = {};
      [].slice.call(document.querySelectorAll('[data-save]')).forEach(function (el) {
        var s = parseFloat(el.getAttribute('data-seer')), p = parseFloat(el.getAttribute('data-price'));
        var y = m * (cost(oldE) - cost(s)), id = el.getAttribute('data-save');
        res[id] = { y: y, p: p };
        el.textContent = f0(Math.max(0, y));
        var pay = document.querySelector('[data-pay="' + id + '"]');
        if (pay) pay.textContent = y > 0 ? f1(p / y) : 'ไม่คืนทุน';
      });
      var ms = num('myseer', 0), mp = num('myprice', 0), mo = $('myout');
      if (mo) {
        if (ms > 0) { var my = m * (cost(oldE) - cost(ms)); mo.innerHTML = 'เครื่องที่คุณเล็งไว้ (SEER ' + f1(ms) + '): ประหยัดราว <b>' + f0(Math.max(0, my)) + '</b> บาท/ปี' + (mp > 0 ? ' · คืนทุนราว <b>' + (my > 0 ? f1(mp / my) + ' ปี' : 'ไม่คืนทุน') + '</b>' : ' (ใส่ราคาเพื่อดูว่าคืนทุนกี่ปี)'); }
        else mo.textContent = '';
      }
      var d = $('savediff');
      if (d && res.eco && res.pro) {
        var dy = res.pro.y - res.eco.y, dp = res.pro.p - res.eco.p;
        d.textContent = 'รุ่น 3 ดาวแพงกว่า ' + f0(dp) + ' บาท แต่ประหยัดเพิ่มอีกราว ' + f0(Math.max(0, dy)) + ' บาท/ปี ส่วนต่างราคาจึงคืนทุนในราว ' + (dy > 0 ? f1(dp / dy) + ' ปี' : '— (ไม่คืนทุน)') + ' ยิ่งเปิดแอร์น้อย รุ่นถูกกว่ายิ่งคุ้มกว่า';
      }
    });
  }
  function tierText(from, to, ty) {
    var tiers = (ty === '1.1' ? T.r11 : ty === '2' ? T.sb : T.r12).tiers, r = [], prev = 0;
    tiers.forEach(function (t) { if (to > prev && from < t[0]) r.push(t[1].toFixed(4)); prev = t[0]; });
    return r.join(' / ') + ' บาท/หน่วย (ก่อน Ft และ VAT)';
  }

  /* ---------- page: appliances ---------- */
  var PRESETS = [
    ['ตู้เย็น 2 ประตู (เฉลี่ยทั้งวัน)', 35, 24, 1], ['พัดลมตั้งพื้น', 50, 8, 1], ['ทีวี LED 43–55 นิ้ว', 100, 5, 1],
    ['หลอด LED', 9, 6, 8], ['หม้อหุงข้าว (ช่วงหุง)', 700, 0.5, 1], ['เครื่องทำน้ำอุ่น', 4500, 0.3, 1],
    ['เครื่องซักผ้า', 400, 1, 1], ['คอมพิวเตอร์ตั้งโต๊ะ + จอ', 200, 6, 1], ['ไมโครเวฟ', 1200, 0.2, 1],
    ['กาต้มน้ำไฟฟ้า', 1800, 0.2, 1], ['เตารีด', 1200, 0.3, 1], ['ปั๊มน้ำ', 300, 1, 1], ['ไดร์เป่าผม', 1500, 0.15, 1]
  ];
  function pageAppl() {
    var list = $('list');
    function addRow(p) {
      var d = document.createElement('div'); d.className = 'appl';
      d.innerHTML = '<label class="nm">เครื่อง<input class="a-n" value="' + (p ? p[0] : '') + '"></label>' +
        '<label>วัตต์<input class="a-w" inputmode="decimal" value="' + (p ? p[1] : '') + '"></label>' +
        '<label>ชม./วัน<input class="a-h" inputmode="decimal" value="' + (p ? p[2] : '') + '"></label>' +
        '<label>จำนวน<input class="a-q" inputmode="numeric" value="' + (p ? p[3] : 1) + '"></label>' +
        '<button class="x" type="button" aria-label="ลบ">×</button>';
      d.querySelector('.x').onclick = function () { d.remove(); calc(); };
      d.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', calc); });
      list.appendChild(d);
    }
    var sel = $('preset');
    sel.innerHTML = '<option value="">+ เพิ่มเครื่องจากรายการ…</option>' + PRESETS.map(function (p, i) { return '<option value="' + i + '">' + p[0] + '</option>'; }).join('') + '<option value="x">+ เครื่องอื่น (กรอกเอง)</option>';
    sel.onchange = function () { if (sel.value === 'x') addRow(null); else if (sel.value !== '') addRow(PRESETS[+sel.value]); sel.value = ''; calc(); };
    [0, 1, 2, 3].forEach(function (i) { addRow(PRESETS[i]); });
    function calc() {
      var rows = [].slice.call(list.querySelectorAll('.appl')).map(function (d) {
        var g = function (c) { var v = parseFloat(d.querySelector(c).value); return isFinite(v) ? v : 0; };
        return { n: d.querySelector('.a-n').value || 'เครื่องใช้ไฟฟ้า', k: K.kwh(g('.a-w') * g('.a-q'), g('.a-h'), num('days', 30)) };
      });
      var other = Math.max(0, num('other', 0));
      var total = Math.round(other + rows.reduce(function (s, r) { return s + r.k; }, 0));
      var b = K.bill({ units: total, type: $('type').value, ftSatang: ftSat() });
      var h = '<div class="k">ทั้งรายการ' + (other ? ' + ไฟส่วนอื่น ' + f0(other) + ' หน่วย' : '') + ' = ' + f0(total) + ' หน่วย/เดือน</div><div class="big">' + f2(b.total) + ' <small>บาท/เดือน</small></div>';
      h += '<div class="tbl"><table><thead><tr><th>เครื่อง</th><th class="n">หน่วย/เดือน</th><th class="n">ถ้าเลิกใช้ ประหยัด</th></tr></thead><tbody>';
      rows.slice().sort(function (a, c) { return c.k - a.k; }).forEach(function (r) {
        var save = K.r2(b.total - K.bill({ units: Math.max(0, total - Math.round(r.k)), type: $('type').value, ftSatang: ftSat() }).total);
        h += '<tr><td>' + esc(r.n) + '</td><td class="n">' + f1(r.k) + '</td><td class="n">' + f2(save) + ' บาท</td></tr>';
      });
      h += '</tbody></table></div>';
      $('out').innerHTML = h;
    }
    on(['other', 'days', 'type', 'ft'], calc);
  }
  /* ---------- page: plug (power strip load) ---------- */
  var PLUGSETS = [
    ['คอมพิวเตอร์ตั้งโต๊ะ + จอ', 200], ['ทีวี LED 43–55 นิ้ว', 100], ['กาต้มน้ำไฟฟ้า', 1800], ['ไมโครเวฟ', 1200],
    ['ฮีตเตอร์ / พัดลมลมร้อน', 2000], ['หม้อทอดไร้น้ำมัน', 1500], ['เตาแม่เหล็กไฟฟ้า', 2000], ['หม้อหุงข้าว (ช่วงหุง)', 700],
    ['เตารีด', 1200], ['ไดร์เป่าผม', 1500], ['ผ้าห่มไฟฟ้า', 100], ['ที่ชาร์จโน้ตบุ๊ก', 65], ['ที่ชาร์จมือถือ', 20], ['พัดลมตั้งพื้น', 50]
  ];
  function pagePlug() {
    var list = $('list');
    function addRow(p) {
      var d = document.createElement('div'); d.className = 'appl plugrow';
      d.innerHTML = '<input class="a-n" aria-label="ชื่อเครื่อง" placeholder="ชื่อเครื่อง" value="' + (p ? p[0] : '') + '">' +
        '<label class="w"><input class="a-w" aria-label="วัตต์" inputmode="decimal" placeholder="วัตต์" value="' + (p ? p[1] : '') + '"> วัตต์</label>' +
        '<label class="ck"><input class="a-on" type="checkbox" checked> เปิดพร้อมกัน</label>' +
        '<button class="x" type="button" aria-label="ลบ">×</button>';
      d.querySelector('.x').onclick = function () { d.remove(); calc(); };
      d.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', calc); i.addEventListener('change', calc); });
      list.appendChild(d);
    }
    var sel = $('preset');
    sel.innerHTML = '<option value="">+ เพิ่มเครื่องจากรายการ…</option>' + PLUGSETS.map(function (p, i) { return '<option value="' + i + '">' + p[0] + ' (ราว ' + f0(p[1]) + ' วัตต์)</option>'; }).join('') + '<option value="x">+ เครื่องอื่น (กรอกเอง)</option>';
    sel.onchange = function () { if (sel.value === 'x') addRow(null); else if (sel.value !== '') addRow(PLUGSETS[+sel.value]); sel.value = ''; calc(); };
    [0, 1, 2, 3].forEach(function (i) { addRow(PLUGSETS[i]); });
    [].slice.call(document.querySelectorAll('#sets button')).forEach(function (b) {
      b.onclick = function () { list.innerHTML = ''; b.getAttribute('data-set').split(',').forEach(function (i) { addRow(PLUGSETS[+i]); }); calc(); $('out').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    });
    function rated() { var v = $('strip').value; return v === 'x' ? Math.max(0, num('stripw', 0)) : Number(v); }
    function calc() {
      $('stripwrap').style.display = $('strip').value === 'x' ? '' : 'none';
      var rows = [].slice.call(list.querySelectorAll('.plugrow')).map(function (d) {
        var g = function (c) { var v = parseFloat(String(d.querySelector(c).value).replace(/,/g, '')); return isFinite(v) && v > 0 ? v : 0; };
        return { n: d.querySelector('.a-n').value || 'เครื่องใช้ไฟฟ้า', w: g('.a-w'), on: d.querySelector('.a-on').checked };
      }).filter(function (r) { return r.on && r.w > 0; });
      var total = rows.reduce(function (s, r) { return s + r.w; }, 0), R = rated();
      var L = K.plugLoad(total, R), L16 = K.plugLoad(total, 3600);
      if (!total) { $('out').innerHTML = '<div class="k">เพิ่มเครื่องที่จะเสียบ แล้วติ๊ก "เปิดพร้อมกัน" เฉพาะเครื่องที่เปิดในเวลาเดียวกันจริง</div>'; return; }
      if (!R) { $('out').innerHTML = '<div class="k">ใส่วัตต์ที่พิมพ์บนรางปลั๊กของคุณ (ดูป้ายใต้ราง เช่น 2300W หรือ 10A)</div>'; return; }
      var big = rows.slice().sort(function (a, c) { return c.w - a.w; })[0];
      var rest = K.plugLoad(total - big.w, R);
      var head = { ok: 'รางนี้รับไหว', near: 'ใกล้เต็มพิกัด', over: 'เกินพิกัดของรางนี้' }[L.level];
      var h = '<div class="k">เปิดพร้อมกัน ' + rows.length + ' รายการ = ' + f1(L.amps) + ' แอมป์ ที่ 230 โวลต์ · รางพิกัด ' + f0(R) + ' วัตต์</div>' +
        '<div class="big">' + f0(total) + ' <small>วัตต์ · ' + f0(L.pct) + '% ของพิกัด</small></div>' +
        '<div class="bar" aria-hidden="true"><i style="width:' + Math.min(100, L.pct) + '%;background:' + { ok: '#34d399', near: '#ffd23f', over: '#f87171' }[L.level] + '"></i></div>' +
        '<p style="margin:10px 0 0"><b>' + head + '</b> ';
      if (L.level === 'ok') h += 'เหลืออีก ' + f0(L.spare) + ' วัตต์ก่อนเต็มพิกัด ไม่ต้องซื้อรางใหม่เพราะเรื่องกำลังไฟ';
      if (L.level === 'near') h += 'ยังไม่เกิน แต่เหลือแค่ ' + f0(L.spare) + ' วัตต์ ผู้ผลิตรางปลั๊กเองเตือนว่าไม่ควรใช้เต็มกำลังที่กำหนด ';
      if (L.level === 'over') h += 'เกินไป ' + f0(-L.spare) + ' วัตต์ อย่าเปิดชุดนี้พร้อมกันบนรางนี้ ';
      if (L.level !== 'ok') {
        if (rows.length > 1) h += 'ถ้าย้าย "' + esc(big.n) + '" (' + f0(big.w) + ' วัตต์) ไปเสียบเต้ารับผนังอีกจุด โหลดบนรางนี้จะลดเหลือ ' + f0(total - big.w) + ' วัตต์ (' + f0(rest.pct) + '%)' + (rest.level === 'ok' ? ' ซึ่งรับไหว ' : ' ซึ่งยังสูงอยู่ ');
        if (total > 3600) h += '</p><p style="margin:8px 0 0">รวม ' + f0(total) + ' วัตต์ เกินรางพิกัดสูงสุดที่ขายสำหรับบ้าน (16 แอมป์ / 3,600 วัตต์) และเกินเต้ารับผนัง 1 จุดด้วย <b>ไม่มีปลั๊กพ่วงรุ่นไหนแก้ได้</b> ต้องแยกเครื่องไปเต้ารับคนละจุด และถ้าเบรกเกอร์ตัดบ่อยให้ช่างไฟดูวงจร';
        else if (R < 3600 && L16.level === 'ok') h += '</p><p style="margin:8px 0 0">ถ้าต้องเปิดพร้อมกันจริง รางพิกัด 16 แอมป์ / 3,600 วัตต์ รับชุดนี้ได้ที่ ' + f0(L16.pct) + '% <a href="#buy">ดูตัวอย่างด้านล่าง</a>';
        else if (R < 3600) h += '</p><p style="margin:8px 0 0">รางพิกัด 16 แอมป์ / 3,600 วัตต์ รับได้แต่ใช้ถึง ' + f0(L16.pct) + '% ใกล้เต็มเหมือนกัน แยกเครื่องที่กินไฟมากสุดออกยังเป็นทางที่ดีกว่า';
      }
      h += '</p><div class="tbl"><table><thead><tr><th>เครื่องที่เปิดพร้อมกัน</th><th class="n">วัตต์</th><th class="n">แอมป์</th></tr></thead><tbody>';
      rows.slice().sort(function (a, c) { return c.w - a.w; }).forEach(function (r) { h += '<tr><td>' + esc(r.n) + '</td><td class="n">' + f0(r.w) + '</td><td class="n">' + f1(r.w / 230) + '</td></tr>'; });
      h += '</tbody></table></div>';
      $('out').innerHTML = h;
    }
    on(['strip', 'stripw'], calc);
  }
  /* ---------- page: purifier (room size -> CADR needed) ---------- */
  function pagePurifier() {
    var M = JSON.parse($('out').getAttribute('data-m') || '[]');
    var short = function (n) { return n.replace(/^(Xiaomi|Mijia) Smart /, ''); };
    var fc = function (x) { return Number(x).toLocaleString('th-TH'); };
    function calc() {
      var area = Math.max(0, num('area', 0)), ceil = Math.max(0, num('ceil', 0)), ach = Number($('lvl').value);
      var mine = Math.max(0, num('mine', 0)), pw = Math.max(0, num('pw', 0));
      if (!area || !ceil) { $('out').innerHTML = '<div class="k">ใส่พื้นที่ห้องและความสูงเพดาน</div>'; return; }
      var P = K.purifier(area, ceil, ach, mine), need = P.need;
      var h = '<div class="k">ห้อง ' + f1(area) + ' ตร.ม. เพดาน ' + f1(ceil) + ' ม. = อากาศ ' + f1(P.volume) + ' ลบ.ม. × ' + f1(ach) + ' รอบต่อชั่วโมง</div>' +
        '<div class="big">' + f0(need) + ' <small>ลบ.ม./ชม. คือ CADR ที่ต้องใช้</small></div>';
      if (mine) {
        h += '<p style="margin:10px 0 0"><b>เครื่อง CADR ' + f0(mine) + ' ในห้องนี้ได้ ' + f1(P.ach) + ' รอบต่อชั่วโมง</b> ';
        if (P.level === 'ok') h += 'ถึงเกณฑ์ ' + f1(ach) + ' รอบแล้ว <b>ไม่ต้องซื้อเครื่องใหญ่กว่านี้</b>' + (ach < 7.5 ? ' (ลองเปลี่ยนเป็น "วันฝุ่นหนัก" เพื่อดูว่ายังพอไหม)' : '');
        if (P.level === 'close') h += 'ต่ำกว่าเกณฑ์ ' + f1(ach) + ' รอบเล็กน้อย (ขาด ' + f0(need - mine) + ') ยังใช้ได้ถ้าปิดห้องสนิทและเปิดแรงสุด แต่ไม่เหลือเผื่อ และไม่พอถ้าจะเปิดโหมดเบา';
        if (P.level === 'low') h += 'ไม่ถึงเกณฑ์ ' + f1(ach) + ' รอบ ขาดอีก ' + f0(need - mine) + ' ลบ.ม./ชม. เครื่องนี้เล็กไปสำหรับห้องนี้';
        if (P.level !== 'ok') { var j = K.purifierPick(M, need - mine); h += ' <b>ถ้ามีเครื่องนี้อยู่แล้ว ไม่ต้องทิ้ง</b> CADR ของสองเครื่องในห้องเดียวกันบวกกันได้ เพิ่มอีกเครื่องที่ CADR ' + f0(need - mine) + ' ขึ้นไปก็ถึงเกณฑ์' + (j >= 0 ? ' เช่น ' + esc(short(M[j].n)) + ' (CADR ' + fc(M[j].cadr) + ' ราคา ' + f0(M[j].price) + ' บาท) รวมเป็น ' + fc(mine + M[j].cadr) : ''); }
        h += '</p>';
      }
      var i = K.purifierPick(M, need);
      if (M.length) {
        h += '<p style="margin:10px 0 0">';
        if (i < 0) h += 'ต้องใช้ CADR ' + f0(need) + ' เกินรุ่นใหญ่สุดในตารางตัวอย่าง (' + fc(M[M.length - 1].cadr) + ') <b>เครื่องเดียวไม่พอ</b> ใช้ 2 เครื่องวางคนละมุม หรือปิดประตูแบ่งห้องแล้วคำนวณเฉพาะส่วนที่ใช้จริง';
        else {
          var m = M[i];
          h += 'ในตารางตัวอย่างด้านล่าง รุ่นราคาต่ำสุดที่ถึงเกณฑ์คือ <b>' + esc(short(m.n)) + '</b> (CADR ' + fc(m.cadr) + ' ได้ ' + f1(m.cadr / P.volume) + ' รอบต่อชั่วโมงในห้องนี้ ราคา ' + f0(m.price) + ' บาท)';
          var below = M.filter(function (x) { return x.cadr < need; }).sort(function (a, c) { return c.cadr - a.cadr; })[0];
          if (below) h += ' รุ่นที่ CADR ต่ำกว่าถัดลงไป ' + esc(short(below.n)) + ' (' + f0(below.price) + ' บาท) ได้ ' + f1(below.cadr / P.volume) + ' รอบ ' + (below.cadr >= need * 0.9 ? 'ขาดเกณฑ์ ' + f1(ach) + ' รอบเล็กน้อย ใช้ได้เฉพาะเมื่อเปิดแรงสุด ไม่เหลือเผื่อ' : 'ไม่ถึงเกณฑ์');
          h += ' <a href="#buy">ดูตารางและหน้าร้าน</a>';
        }
        h += '</p>';
      }
      if (pw) {
        var u = pw * 24 * 30 / 1000, rate = K.bill({ units: 300 }).nextUnit;
        h += '<p class="k" style="margin:10px 0 0">เครื่อง ' + f0(pw) + ' วัตต์ เปิด 24 ชั่วโมง 30 วัน ใช้ไฟ ' + f1(u) + ' หน่วย ราว ' + f0(u * rate) + ' บาทต่อเดือน (คิดหน่วยละ ' + f2(rate) + ' บาท สำหรับบ้านที่ใช้ไฟราว 300 หน่วย) วัตต์บนป้ายคือค่าที่พัดลมแรงสุด ใช้จริงมักต่ำกว่านี้</p>';
      }
      $('out').innerHTML = h;
      var tc = $('tceil'); if (tc) tc.textContent = f1(ceil);
      [].slice.call(document.querySelectorAll('td[data-cadr]')).forEach(function (td) { td.textContent = Math.floor(Number(td.getAttribute('data-cadr')) / (ceil * Number(td.getAttribute('data-ach'))) + 1e-9) + ' ตร.ม.'; });
      share({ a: area, c: ceil, l: ach, m: mine || '' });
    }
    preset('area', 'a'); preset('ceil', 'c'); preset('lvl', 'l'); preset('mine', 'm');
    on(['area', 'ceil', 'lvl', 'mine', 'pw'], calc);
  }
  /* ---------- page: powerbank (mAh -> Wh vs CAAT regulation no. 122) ---------- */
  function pagePowerbank() {
    var fw = function (x) { return Number(x).toLocaleString('th-TH', { maximumFractionDigits: 1 }); };
    function calc() {
      var mah = Math.max(0, num('mah', 0)), volt = Number($('volt').value), whL = Math.max(0, num('wh', 0));
      var cnt = Math.max(1, Math.round(num('cnt', 1))), labv = $('lab').value, lab = labv !== '0', phone = Math.max(0, num('phone', 0));
      var P = K.powerbank(mah, volt, whL, cnt, lab);
      if (P.level === 'none') { $('out').innerHTML = '<div class="k">ใส่ความจุ mAh หรือค่า Wh บนฉลาก</div>'; return; }
      var h = '<div class="k">' + (P.fromLabel ? 'ใช้ค่า Wh บนฉลาก' : f0(mah) + ' mAh × ' + volt + ' V ÷ 1,000') + '</div>' +
        '<div class="big">' + fw(P.wh) + ' <small>Wh ต่อก้อน</small></div><p style="margin:10px 0 0">';
      if (P.level === 'nolabel') h += '<b>ขึ้นเครื่องไม่ได้</b> ข้อ 9 ของข้อกำหนดห้ามนำก้อนที่ไม่ระบุค่า Wh ตรวจสอบไม่ได้ หรืออ่านไม่ชัดขึ้นเครื่อง ทั้งถือขึ้นและโหลด ถึงความจุจริงจะไม่เกินเกณฑ์ก็ตาม ถ้าจะบิน ต้องใช้ก้อนที่ฉลากอ่านออก <a href="#buy">ดูตัวอย่างก้อนที่ไม่เกิน 100 Wh</a>';
      if (P.level === 'ok') h += '<b>ถือขึ้นเครื่องได้ ไม่ต้องขออนุญาต</b> (ไม่เกิน 100 Wh) ' + (P.wh > 95 ? 'แต่ชิดเส้น 100 Wh มาก ดูค่า Wh ที่พิมพ์บนตัวเครื่องอีกครั้ง ถ้าฉลากเขียนเกิน 100 ต้องขออนุญาต ' : '') + (labv === 'm' ? '' : 'ถ้าก้อนนี้คือก้อนที่มีอยู่แล้ว <b>ไม่ต้องซื้อใหม่</b>');
      if (P.level === 'ask') h += '<b>ต้องได้รับอนุญาตจากสายการบินก่อนเดินทาง</b> (เกิน 100 แต่ไม่เกิน 160 Wh) <b>การบินไทย AirAsia และ Thai Vietjet เขียนในเว็บว่าไม่รับก้อนเกิน 100 Wh เลย</b> (อ่าน 21 ธ.ค. 2569) <a href="#ask">ดูตารางสายการบินและวิธีขอ</a> กับสายอื่นให้แจ้งล่วงหน้า หรืออย่างช้าตอนเช็กอิน พร้อมค่า Wh และจำนวนก้อน สายการบินปฏิเสธได้ ถ้าบินกับสามสายนี้ หรือไม่อยากขอทุกเที่ยว ให้พกก้อนที่ไม่เกิน 100 Wh แทน ที่ ' + volt + ' V คือไม่เกินราว ' + f0(P.maxMah) + ' mAh <a href="#buy">ดูตัวอย่าง 20,000 mAh (74 Wh)</a>';
      if (P.level === 'ban') h += '<b>ขึ้นเครื่องไม่ได้</b> (เกิน 160 Wh) ทั้งถือขึ้นและโหลดใต้ท้องเครื่อง ถ้าต้องมีไฟสำรองตอนเดินทาง ต้องใช้ก้อนที่ไม่เกิน 100 Wh <a href="#buy">ดูตัวอย่าง 20,000 mAh (74 Wh)</a>';
      h += '</p>';
      if (P.tooMany) h += '<p style="margin:10px 0 0"><b>' + f0(cnt) + ' ก้อนเกินจำนวน</b> ข้อกำหนดให้คนละไม่เกิน 2 ก้อน เอาขึ้นเครื่องได้แค่ 2 ก้อน ก้อนที่เกินต้องทิ้งไว้ที่บ้าน หรือให้ผู้ร่วมเดินทางถือแทนโดยแต่ละคนไม่เกิน 2 ก้อน</p>';
      if (labv === 'm' && (P.level === 'ok' || P.level === 'ask')) h += '<p style="margin:10px 0 0"><b>ฉลากมีแต่ mAh ยังไม่แน่ว่าผ่าน</b> ข้อ 9 ของข้อกำหนดเขียนว่าค่า Wh ต้องระบุไว้และตรวจสอบได้ และไม่ได้เขียนว่า mAh ใช้แทนได้หรือไม่ ผลข้างบนเป็นค่าที่เราคำนวณให้ เราไม่รู้ว่าจุดตรวจจะรับฉลากแบบนี้หรือไม่ ให้ถามสายการบินก่อนวันบิน</p>';
      if (P.level === 'ok' || P.level === 'ask') h += '<p class="k" style="margin:10px 0 0">ต้องถือขึ้นเครื่อง ห้ามโหลด · ห้ามเก็บในช่องเหนือศีรษะ · ห้ามใช้หรือชาร์จบนเครื่อง · สายการบินอาจเข้มกว่านี้ได้</p>';
      if (phone && mah) h += '<p class="k" style="margin:10px 0 0">ชาร์จมือถือแบต ' + f0(phone) + ' mAh ได้ราว ' + fw(mah * 0.65 / phone) + ' รอบ (ค่าประมาณ: พาวเวอร์แบงก์จ่ายไฟได้จริงราว 60–70% ของ mAh บนกล่อง เพราะต้องแปลงแรงดันจาก 3.7 เป็น 5 โวลต์ และเสียไปในวงจรอีกส่วนหนึ่ง เราใช้ 65% และไม่ได้วัดเอง)</p>';
      $('out').innerHTML = h;
      share({ m: mah, v: volt, w: whL || '', n: cnt, l: labv });
    }
    preset('mah', 'm'); preset('volt', 'v'); preset('wh', 'w'); preset('cnt', 'n'); preset('lab', 'l');
    on(['mah', 'volt', 'wh', 'cnt', 'lab', 'phone'], calc);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- page: TOU ---------- */
  function pageTou() {
    preset('units', 'u'); preset('share', 's');
    on(['units', 'share', 'meter', 'ft', 'type'], function () {
      var u = Math.max(0, Math.round(num('units', 500))), s = Math.min(100, Math.max(0, num('share', 50))) / 100;
      $('shareval').textContent = Math.round(s * 100) + '%';
      var ty = typeOf();
      var n = K.bill({ units: u, type: ty, ftSatang: ftSat() });
      var t = K.billTou({ peak: u * (1 - s), off: u * s, ftSatang: ftSat(), type: ty });
      var d = K.r2(n.total - t.total), be = K.touBreakEven(u, ftSat(), ty), meter = num('meter', 0);
      var h = '<div class="k">' + (d > 0 ? 'TOU ถูกกว่า' : 'อัตราปกติถูกกว่า') + '</div><div class="big">' + f0(Math.abs(d)) + ' <small>บาท/เดือน</small></div>' +
        '<div class="stats"><div class="stat"><span class="k">อัตราปกติ (' + n.rate.code + ')</span><b>' + f2(n.total) + '</b></div>' +
        '<div class="stat"><span class="k">TOU</span><b>' + f2(t.total) + '</b></div>' +
        '<div class="stat"><span class="k">จุดคุ้มทุน: ใช้ช่วง Off Peak อย่างน้อย</span><b>' + (be == null ? 'ไม่มี' : Math.ceil(be * 100) + '%') + '</b></div>' +
        '<div class="stat"><span class="k">ต่อปี</span><b>' + (d > 0 ? 'ประหยัด ' : 'แพงขึ้น ') + f0(Math.abs(d) * 12) + '</b></div></div>';
      if (meter > 0) h += '<p class="k" style="margin:10px 0 0">' + (d > 0 ? 'ค่ามิเตอร์ ' + f0(meter) + ' บาท คืนทุนในราว ' + f1(meter / d) + ' เดือน' : 'ที่สัดส่วนนี้ เปลี่ยนเป็น TOU ไม่มีวันคืนทุน') + '</p>';
      h += '<p class="k" style="margin:10px 0 0">หน่วยละ (รวม Ft+VAT): <span style="color:#fca5a5">Peak ' + f2(t.peakUnit) + '</span> · <span style="color:#5eead4">Off Peak ' + f2(t.offUnit) + '</span> · ปกติ หน่วยถัดไป ' + f2(n.nextUnit) + ' บาท</p>';
      $('out').innerHTML = h;
      share({ u: u, s: Math.round(s * 100) });
    });
  }

  /* ---------- page: EV ---------- */
  function pageEv() {
    preset('km', 'km'); preset('eff', 'eff'); preset('base', 'base');
    on(['km', 'eff', 'loss', 'base', 'fuel', 'kml', 'ft', 'type'], function () {
      var km = num('km', 1500), eff = num('eff', 15), loss = Math.min(50, Math.max(0, num('loss', 10))) / 100;
      var k = Math.round(km * eff / 100 / (1 - loss));
      var base = Math.max(0, Math.round(num('base', 300)));
      var a = K.addOn(base, k, typeOf(), ftSat());
      var off = K.billTou({ peak: 0, off: 1, ftSatang: ftSat() }).offUnit;
      var touCost = K.r2(k * off);
      var fuel = num('fuel', 0), kml = num('kml', 0);
      var h = '<div class="k">ชาร์จที่บ้าน เดือนละ ' + f0(k) + ' หน่วย</div><div class="big">' + f0(a.extra) + ' <small>บาท/เดือน (อัตราปกติ)</small></div>' +
        '<div class="stats"><div class="stat"><span class="k">ต่อกิโลเมตร (ปกติ)</span><b>' + f2(km ? a.extra / km : 0) + ' บาท</b></div>' +
        '<div class="stat"><span class="k">ถ้ามิเตอร์ TOU ชาร์จ Off Peak</span><b>' + f0(touCost) + ' บาท</b></div>';
      if (fuel > 0 && kml > 0) {
        var gas = km / kml * fuel;
        h += '<div class="stat"><span class="k">รถน้ำมันระยะเท่ากัน</span><b>' + f0(gas) + ' บาท</b></div><div class="stat"><span class="k">ส่วนต่างต่อเดือน</span><b>' + f0(gas - a.extra) + ' บาท</b></div>';
      }
      h += '</div><p class="k" style="margin:10px 0 0">ค่า TOU นับเฉพาะไฟชาร์จรถ ไฟส่วนอื่นของบ้านจะคิดแบบ TOU ด้วย ดูผลทั้งบ้านที่ <a href="/tou/?u=' + (base + k) + '">หน้า TOU</a></p>';
      $('out').innerHTML = h;
      share({ km: km, eff: eff, base: base });
    });
  }

  fillFt();
  var page = document.body.getAttribute('data-page');
  ({ bill: pageBill, air: pageAir, appliances: pageAppl, tou: pageTou, ev: pageEv, plug: pagePlug, purifier: pagePurifier, powerbank: pagePowerbank }[page] || function () {})();
})();
