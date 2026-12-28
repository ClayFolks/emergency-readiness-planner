// Made by Farbod Yekta.
(function () {
  'use strict';

  var Engine = window.ERPEngine;
  var STORAGE_KEY = 'erp_state_v1';
  var THEME_KEY = 'erp_theme_v1';

  var DOC_ITEMS = [
    'Government Photo IDs & Passports (waterproof copy)',
    'Homeowners / Renters & Auto Insurance Policies',
    'Mortgage Deed / Lease & Vehicle Titles',
    'Prescription Medication List & Allergies Card',
    'Emergency Cash ($200–$500 in small bills)',
    'Encrypted USB Backup (tax, bank, medical PDFs)'
  ];

  function addDaysIso(offset) {
    var d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  }

  function defaultState() {
    return {
      profile: {
        adults: 2,
        children: 1,
        infants: 0,
        seniors: 0,
        pets: 1,
        days: 3,
        hazardId: 'hurricane',
        hasMedicalNeeds: false,
        hasSpecialDiet: false,
        appliances: Engine.DEFAULT_APPLIANCES.map(function (a) { return Object.assign({}, a); })
      },
      inventory: [
        { id: 's1', name: '5-Gallon Food-Grade Water Jugs', category: 'Water', quantity: 4, unit: 'jugs', location: 'Garage Shelf A', expiresOn: addDaysIso(22), notes: 'Treat & rotate every 6 months' },
        { id: 's2', name: 'Freeze-Dried Entree Buckets', category: 'Food', quantity: 2, unit: 'buckets', location: 'Basement Rack 1', expiresOn: addDaysIso(640), notes: '25-year shelf life' },
        { id: 's3', name: 'Canned Black Beans & Chili (24-pk)', category: 'Food', quantity: 2, unit: 'cases', location: 'Pantry Bottom', expiresOn: addDaysIso(58), notes: 'FIFO rotate into meals' },
        { id: 's4', name: 'AA / AAA Lithium Battery Pack', category: 'Batteries', quantity: 24, unit: 'cells', location: 'Hallway Utility Bin', expiresOn: addDaysIso(310), notes: 'For headlamps & NOAA radio' },
        { id: 's5', name: 'ABC Dry-Chemical Fire Extinguisher (5 lb)', category: 'Fire Extinguisher', quantity: 2, unit: 'units', location: 'Kitchen & Garage', expiresOn: addDaysIso(190), notes: 'Check pressure gauge monthly' },
        { id: 's6', name: 'Prescription Backup & Antihistamines', category: 'Medication', quantity: 1, unit: 'pouch', location: 'Master Closet Safe', expiresOn: addDaysIso(-9), notes: 'Expired — refill immediately' },
        { id: 's7', name: 'Electrolyte & Oral Rehydration Packets', category: 'Medication', quantity: 30, unit: 'packets', location: 'IFAK Medical Box', expiresOn: addDaysIso(18), notes: 'Keep dry' },
        { id: 's8', name: 'Dry Pet Kibble (Sealed Mylar Bag)', category: 'Food', quantity: 15, unit: 'lbs', location: 'Laundry Shelf', expiresOn: addDaysIso(75), notes: 'Rotate every 90 days' },
        { id: 's9', name: 'Water Purification Chlorine Dioxide Tabs', category: 'Water', quantity: 100, unit: 'tablets', location: 'Go-Bag Bin', expiresOn: addDaysIso(420), notes: '1 tab per liter' },
        { id: 's10', name: 'N95 / P100 Particulate Respirators', category: 'Other', quantity: 10, unit: 'masks', location: 'Hallway Utility Bin', expiresOn: addDaysIso(510), notes: 'Wildfire smoke & dust' }
      ],
      goBags: [
        {
          id: 'bag-1',
          personName: 'Adult 1 (Primary)',
          bodyWeightLbs: 175,
          items: [
            { id: 'gb1', name: 'Water (3L Hydration Bladder)', category: 'Water', weightLbs: 6.6, packed: true },
            { id: 'gb2', name: 'Water Filter Squeeze Kit', category: 'Water', weightLbs: 0.3, packed: true },
            { id: 'gb3', name: '72-Hour High-Calorie Rations', category: 'Water', weightLbs: 2.0, packed: true },
            { id: 'gb4', name: 'Emergency Bivy & Thermal Tarp', category: 'Shelter', weightLbs: 1.4, packed: true },
            { id: 'gb5', name: 'IFAK Trauma & First-Aid Kit', category: 'Medical', weightLbs: 1.8, packed: true },
            { id: 'gb6', name: 'Waterproof Document Pouch + Cash', category: 'Docs', weightLbs: 0.6, packed: false },
            { id: 'gb7', name: 'NOAA Hand-Crank Radio + Power Bank', category: 'Comms', weightLbs: 2.0, packed: true },
            { id: 'gb8', name: 'Headlamp, Multi-Tool & Work Gloves', category: 'Tools', weightLbs: 1.9, packed: true }
          ]
        },
        {
          id: 'bag-2',
          personName: 'Child 1 (Youth Pack)',
          bodyWeightLbs: 68,
          items: [
            { id: 'gb9', name: 'Water Bottles (1.5L)', category: 'Water', weightLbs: 3.3, packed: true },
            { id: 'gb10', name: 'Compact Rain Shell & Warm Layer', category: 'Shelter', weightLbs: 2.1, packed: true },
            { id: 'gb11', name: 'Emergency Contact Card & Whistle', category: 'Docs', weightLbs: 0.2, packed: true },
            { id: 'gb12', name: 'LED Headlamp & Glow Sticks', category: 'Tools', weightLbs: 0.5, packed: false }
          ]
        }
      ],
      activeBagId: 'bag-1',
      shutoffs: {
        gas: 'Exterior west wall beside driveway meter — non-sparking aluminum wrench hanging on meter pipe.',
        water: 'Basement utility room north wall, red quarter-turn ball valve 4 ft off floor; street curb key in garage.',
        electric: '200A main breaker panel inside garage left wall; critical circuits labeled #3 (Fridge), #7 (Furnace), #11 (Office).',
        gen: 'Inverter generator stored in detached shed; 2x 5-gal stabilized fuel cans rotated every 6 months; 20 ft outdoor cord.',
        evacPrimary: 'North on Main St to Highway 7 West toward Regional Shelter (12 mi).',
        evacSecondary: 'South on Oak Ave to County Route 28 East toward Valley High School.',
        rally: 'Local: Neighborhood Library parking lot. Regional: Aunt Elena residence (90 mi west).',
        iceContact: 'Elena R. · (555) 014-8820 · Out-of-area check-in relay',
        docsChecked: [true, true, false, true, false, true]
      }
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed);
    } catch (_) {
      return defaultState();
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  var state = loadState();
  var invFilter = 'all';
  var invSearch = '';

  var pro = window.ClayFolksPro.init({
    app: 'emergency-readiness-planner',
    buyUrl: 'https://payhip.com/b/yAgK3',
    buyKofiUrl: 'https://ko-fi.com/s/ddecdd9c8a',
    buyAllUrl: 'https://payhip.com/b/DQT94',
    mount: '#pro-slot',
    freeLabel: 'Free Tier · 3d Planner',
    onChange: function () {
      renderAll();
    }
  });

  function isPro() { return pro.isUnlocked(); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
  }
  applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
  document.getElementById('theme-toggle').addEventListener('click', function () {
    var cur = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  var tabBtns = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'));
  function switchTab(tabId) {
    tabBtns.forEach(function (b) {
      var active = b.getAttribute('data-tab') === tabId;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('.panel').forEach(function (p) {
      p.classList.toggle('active', p.id === 'panel-' + tabId);
    });
  }
  tabBtns.forEach(function (b) {
    b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
  });

  document.querySelectorAll('[data-unlock-trigger]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      pro.openModal(btn.getAttribute('data-unlock-trigger'));
    });
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key >= '1' && e.key <= '5') {
      var idx = Number(e.key) - 1;
      if (tabBtns[idx]) switchTab(tabBtns[idx].getAttribute('data-tab'));
    } else if (e.key.toLowerCase() === 't') {
      document.getElementById('theme-toggle').click();
    } else if (e.key.toLowerCase() === 'p') {
      e.preventDefault();
      if (pro.requirePro('Print Emergency Binder')) window.print();
    }
  });

  function renderChrome() {
    var unlocked = isPro();
    document.querySelectorAll('[data-pro-badge]').forEach(function (el) {
      el.textContent = unlocked ? 'PRO ✓' : 'PRO';
      el.classList.toggle('unlocked', unlocked);
    });
    ['inv-pro-banner', 'bag-pro-banner', 'shut-pro-banner', 'exp-pro-banner'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', unlocked);
    });
    var score = Engine.computeReadinessScore(state);
    var scoreEl = document.getElementById('readiness-score');
    var dotEl = document.getElementById('score-dot');
    if (scoreEl) scoreEl.textContent = score + '%';
    if (dotEl) dotEl.style.background = score >= 75 ? 'var(--green)' : score >= 45 ? 'var(--accent)' : 'var(--red)';

    var pm = document.getElementById('print-meta');
    if (pm) pm.textContent = 'Generated ' + new Date().toLocaleDateString() + ' · Composite Readiness Score: ' + score + '% · ClayFolks Offline Planner';
  }

  function renderSupplies() {
    var p = state.profile;
    if (!isPro() && p.days > 3) p.days = 3;

    document.getElementById('inp-adults').value = p.adults;
    document.getElementById('inp-children').value = p.children;
    document.getElementById('inp-infants').value = p.infants;
    document.getElementById('inp-seniors').value = p.seniors;
    document.getElementById('inp-pets').value = p.pets;
    document.getElementById('chk-medical').checked = !!p.hasMedicalNeeds;
    document.getElementById('chk-diet').checked = !!p.hasSpecialDiet;

    document.querySelectorAll('#duration-pills .pill-btn').forEach(function (btn) {
      var d = Number(btn.getAttribute('data-days'));
      btn.classList.toggle('active', p.days === d);
      if (d > 3) btn.textContent = d + ' Days' + (isPro() ? '' : ' 🔒');
    });

    var hp = document.getElementById('hazard-pills');
    hp.innerHTML = Engine.HAZARDS.map(function (h) {
      return '<button type="button" class="pill-btn' + (h.id === p.hazardId ? ' active' : '') + '" data-hazard="' + h.id + '">' + esc(h.name.split(' /')[0]) + '</button>';
    }).join('');
    hp.querySelectorAll('[data-hazard]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.profile.hazardId = btn.getAttribute('data-hazard');
        saveState();
        renderSupplies();
      });
    });

    var activeHaz = Engine.HAZARDS.find(function (h) { return h.id === p.hazardId; }) || Engine.HAZARDS[0];
    document.getElementById('hazard-notes').innerHTML =
      '<strong>' + esc(activeHaz.name) + '</strong> · Water multiplier: <span class="mono">' + activeHaz.waterMultiplier + 'x</span> · Power Risk: ' + esc(activeHaz.powerRisk) + '<br/>' + esc(activeHaz.notes);

    var res = Engine.calculateSupplies(p);

    document.getElementById('kpi-water').textContent = res.water.totalGallons + ' gal';
    document.getElementById('kpi-water-sub').textContent = res.water.totalLiters + ' L (' + res.water.drinkingGallons + ' drink / ' + res.water.sanitationGallons + ' san)';
    document.getElementById('kpi-cal').textContent = res.calories.totalCalories.toLocaleString() + ' kcal';
    document.getElementById('kpi-cal-sub').textContent = res.calories.dailyCalories.toLocaleString() + ' kcal/day · ~' + res.calories.shelfStableMeals + ' meals';
    document.getElementById('kpi-power').textContent = res.power.dailyWh.toLocaleString() + ' Wh/d';
    document.getElementById('kpi-power-sub').textContent = 'Rec. Battery: ' + res.power.recommendedBatteryWh.toLocaleString() + ' Wh · Solar: ' + res.power.solarWattsRecommended + ' W';
    document.getElementById('kpi-med').textContent = res.medical.medicationBufferDays + ' days';
    document.getElementById('kpi-med-sub').textContent = res.medical.firstAidKitTier;

    var pt = document.getElementById('power-tbody');
    pt.innerHTML = p.appliances.map(function (a, idx) {
      var wh = a.enabled ? Math.round(a.watts * a.hoursPerDay) : 0;
      return '<tr>' +
        '<td><input type="checkbox" data-app-toggle="' + idx + '"' + (a.enabled ? ' checked' : '') + ' /></td>' +
        '<td>' + esc(a.name) + (a.critical ? ' <span class="status-badge st-due30">Critical</span>' : '') + '</td>' +
        '<td><input type="number" min="1" max="5000" value="' + a.watts + '" data-app-w="' + idx + '" style="width:68px;padding:4px 6px;border-radius:6px;border:1px solid var(--border);background:var(--surface-2);color:var(--text);" /></td>' +
        '<td><input type="number" min="0" max="24" step="0.5" value="' + a.hoursPerDay + '" data-app-h="' + idx + '" style="width:58px;padding:4px 6px;border-radius:6px;border:1px solid var(--border);background:var(--surface-2);color:var(--text);" /></td>' +
        '<td class="mono">' + wh.toLocaleString() + '</td>' +
      '</tr>';
    }).join('');

    pt.querySelectorAll('[data-app-toggle]').forEach(function (el) {
      el.addEventListener('change', function () {
        state.profile.appliances[Number(el.getAttribute('data-app-toggle'))].enabled = el.checked;
        saveState(); renderSupplies();
      });
    });
    pt.querySelectorAll('[data-app-w]').forEach(function (el) {
      el.addEventListener('input', function () {
        state.profile.appliances[Number(el.getAttribute('data-app-w'))].watts = Math.max(0, Number(el.value) || 0);
        saveState(); renderSupplies();
      });
    });
    pt.querySelectorAll('[data-app-h]').forEach(function (el) {
      el.addEventListener('input', function () {
        state.profile.appliances[Number(el.getAttribute('data-app-h'))].hoursPerDay = Math.max(0, Math.min(24, Number(el.value) || 0));
        saveState(); renderSupplies();
      });
    });

    document.getElementById('power-summary').textContent =
      'Critical-only load: ' + res.power.criticalDailyWh.toLocaleString() + ' Wh/day · Total ' + p.days + '-day energy: ' + res.power.totalWh.toLocaleString() + ' Wh.';

    document.getElementById('supply-breakdown').innerHTML =
      '<div class="kpi"><div class="kpi-label">5-Gal Water Jugs</div><div class="kpi-value">' + res.water.fiveGallonJugs + '</div><div class="kpi-sub">Or ' + res.water.cases24Pack16oz + ' cases (24x 16oz)</div></div>' +
      '<div class="kpi"><div class="kpi-label">Purification Tabs</div><div class="kpi-value">' + res.medical.waterPurificationTablets + '</div><div class="kpi-sub">Chlorine dioxide / 1L backup</div></div>' +
      '<div class="kpi"><div class="kpi-label">3600-kcal Ration Bars</div><div class="kpi-value">' + res.calories.emergencyBars3600 + '</div><div class="kpi-sub">No-cook evacuation equivalent</div></div>' +
      '<div class="kpi"><div class="kpi-label">Household Headcount</div><div class="kpi-value">' + res.totalPeople + ' + ' + res.totalPets + '</div><div class="kpi-sub">People + Pets (' + p.days + '-day plan)</div></div>';
  }

  ['inp-adults', 'inp-children', 'inp-infants', 'inp-seniors', 'inp-pets'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', function (e) {
      var key = id.replace('inp-', '');
      state.profile[key] = Math.max(0, parseInt(e.target.value, 10) || 0);
      saveState(); renderSupplies(); renderChrome();
    });
  });
  document.getElementById('chk-medical').addEventListener('change', function (e) {
    state.profile.hasMedicalNeeds = e.target.checked; saveState(); renderSupplies();
  });
  document.getElementById('chk-diet').addEventListener('change', function (e) {
    state.profile.hasSpecialDiet = e.target.checked; saveState(); renderSupplies();
  });
  document.querySelectorAll('#duration-pills .pill-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var d = Number(btn.getAttribute('data-days'));
      if (d > 3 && !pro.requirePro(d + '-Day Extended Outage Planning')) return;
      state.profile.days = d;
      saveState(); renderSupplies();
    });
  });

  function renderInventory() {
    var analysis = Engine.analyzeExpiration(state.inventory);
    document.getElementById('inv-expired').textContent = analysis.counts.expired;
    document.getElementById('inv-due30').textContent = analysis.counts.due30;
    document.getElementById('inv-due90').textContent = analysis.counts.due90;
    document.getElementById('inv-good').textContent = analysis.counts.good;

    var filtered = analysis.items.filter(function (it) {
      if (invFilter !== 'all' && it.status !== invFilter) return false;
      if (invSearch && (it.name + ' ' + it.category + ' ' + it.location).toLowerCase().indexOf(invSearch) === -1) return false;
      return true;
    });

    var labels = { expired: ['Expired', 'st-expired'], due30: ['Due ≤30d', 'st-due30'], due90: ['Due ≤90d', 'st-due90'], good: ['Good', 'st-good'] };
    var tb = document.getElementById('inv-tbody');
    tb.innerHTML = filtered.length ? filtered.map(function (it) {
      var lb = labels[it.status];
      var dayTxt = it.daysRemaining < 0 ? Math.abs(it.daysRemaining) + 'd overdue' : it.daysRemaining + 'd left';
      return '<tr>' +
        '<td><strong>' + esc(it.name) + '</strong>' + (it.notes ? '<div style="font-size:11.5px;color:var(--muted);">' + esc(it.notes) + '</div>' : '') + '</td>' +
        '<td>' + esc(it.category) + '</td>' +
        '<td class="mono">' + esc(it.quantity) + ' ' + esc(it.unit) + '</td>' +
        '<td>' + esc(it.location) + '</td>' +
        '<td class="mono">' + esc(it.expiresOn) + '<div style="font-size:11px;color:var(--muted);">' + dayTxt + '</div></td>' +
        '<td><span class="status-badge ' + lb[1] + '">' + lb[0] + '</span></td>' +
        '<td class="no-print" style="white-space:nowrap;">' +
          '<button type="button" class="btn btn-sm" data-rot="' + esc(it.id) + '">+6m</button> ' +
          '<button type="button" class="btn btn-sm btn-danger" data-del-inv="' + esc(it.id) + '">×</button>' +
        '</td>' +
      '</tr>';
    }).join('') : '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:18px;">No supplies match the current filter.</td></tr>';

    tb.querySelectorAll('[data-rot]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!pro.requirePro('FIFO Rotation & Restock')) return;
        var id = btn.getAttribute('data-rot');
        var item = state.inventory.find(function (x) { return x.id === id; });
        if (item) {
          var d = new Date();
          d.setMonth(d.getMonth() + 6);
          item.expiresOn = d.toISOString().slice(0, 10);
          saveState(); renderInventory(); renderChrome();
        }
      });
    });
    tb.querySelectorAll('[data-del-inv]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!pro.requirePro('Edit Supply Inventory')) return;
        var id = btn.getAttribute('data-del-inv');
        state.inventory = state.inventory.filter(function (x) { return x.id !== id; });
        saveState(); renderInventory(); renderChrome();
      });
    });
  }

  document.getElementById('inv-exp').value = addDaysIso(180);
  document.getElementById('inv-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!pro.requirePro('Unlimited Expiration Inventory')) return;
    state.inventory.push({
      id: 'inv-' + Date.now(),
      name: document.getElementById('inv-name').value.trim(),
      category: document.getElementById('inv-cat').value,
      quantity: Number(document.getElementById('inv-qty').value) || 1,
      unit: document.getElementById('inv-unit').value.trim() || 'units',
      location: document.getElementById('inv-loc').value.trim() || 'Storage',
      expiresOn: document.getElementById('inv-exp').value,
      notes: ''
    });
    document.getElementById('inv-name').value = '';
    saveState(); renderInventory(); renderChrome();
  });
  document.querySelectorAll('#inv-filters .pill-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      invFilter = btn.getAttribute('data-filter');
      document.querySelectorAll('#inv-filters .pill-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
      renderInventory();
    });
  });
  document.getElementById('inv-search').addEventListener('input', function (e) {
    invSearch = e.target.value.trim().toLowerCase();
    renderInventory();
  });

  function getActiveBag() {
    var b = state.goBags.find(function (x) { return x.id === state.activeBagId; });
    if (!b) { b = state.goBags[0]; state.activeBagId = b.id; }
    return b;
  }

  function renderGoBags() {
    var selRow = document.getElementById('bag-selector-row');
    selRow.innerHTML = state.goBags.map(function (b) {
      return '<button type="button" class="pill-btn' + (b.id === state.activeBagId ? ' active' : '') + '" data-bag-id="' + esc(b.id) + '">' + esc(b.personName) + '</button>';
    }).join('') + '<button type="button" class="btn btn-sm" id="btn-add-bag">+ Person</button>';

    selRow.querySelectorAll('[data-bag-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.activeBagId = btn.getAttribute('data-bag-id');
        saveState(); renderGoBags();
      });
    });
    document.getElementById('btn-add-bag').addEventListener('click', function () {
      if (!pro.requirePro('Multi-Person Go-Bag Profiles')) return;
      var id = 'bag-' + Date.now();
      state.goBags.push({ id: id, personName: 'Member ' + (state.goBags.length + 1), bodyWeightLbs: 150, items: [] });
      state.activeBagId = id;
      saveState(); renderGoBags(); renderChrome();
    });

    var bag = getActiveBag();
    var ev = Engine.evaluateGoBag(bag);

    document.getElementById('bag-name').value = bag.personName;
    document.getElementById('bag-bw').value = bag.bodyWeightLbs;
    document.getElementById('bag-weight-label').textContent = 'Total Pack: ' + ev.totalLbs + ' lbs (' + ev.totalKg + ' kg) · Max 15%: ' + ev.maxRecommendedLbs + ' lbs';
    document.getElementById('bag-pct-label').textContent = ev.bodyWeightPct + '% body weight';

    var fill = document.getElementById('bag-meter-fill');
    fill.style.width = Math.min(100, (ev.bodyWeightPct / 20) * 100) + '%';
    fill.style.background = ev.status === 'overload' ? 'var(--red)' : ev.status === 'caution' ? 'var(--accent)' : 'var(--green)';

    document.getElementById('bag-alert-box').innerHTML = ev.status === 'overload'
      ? '<div class="warn-box">Overload Warning (&gt;15% body weight): Shed ' + Math.round((ev.totalLbs - ev.maxRecommendedLbs) * 10) / 10 + ' lbs or redistribute heavy water/shelter gear.</div>'
      : '<div class="ok-box">Within Safe Mobility Limit (' + ev.bodyWeightPct + '% of ' + ev.bodyWeightLbs + ' lbs body weight).</div>';

    var cats = ['Water', 'Shelter', 'Medical', 'Docs', 'Comms', 'Tools'];
    document.getElementById('bag-cat-bars').innerHTML = cats.map(function (c) {
      var w = ev.byCategory[c] || 0;
      var pct = ev.totalLbs > 0 ? Math.round((w / ev.totalLbs) * 100) : 0;
      return '<div class="cat-row"><span>' + c + '</span><div class="cat-bar-bg"><div class="cat-bar-fg" style="width:' + pct + '%;"></div></div><span class="mono" style="text-align:right;">' + w + ' lb</span></div>';
    }).join('');

    document.getElementById('bag-packed-count').textContent = ev.packedCount + ' / ' + ev.totalItems + ' packed';
    var tb = document.getElementById('bag-tbody');
    tb.innerHTML = bag.items.map(function (it) {
      return '<tr>' +
        '<td><input type="checkbox" data-bag-chk="' + esc(it.id) + '"' + (it.packed ? ' checked' : '') + ' /></td>' +
        '<td>' + esc(it.name) + '</td>' +
        '<td>' + esc(it.category) + '</td>' +
        '<td class="mono">' + it.weightLbs + ' lbs</td>' +
        '<td class="no-print"><button type="button" class="btn btn-sm btn-danger" data-bag-del="' + esc(it.id) + '">×</button></td>' +
      '</tr>';
    }).join('');

    tb.querySelectorAll('[data-bag-chk]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        if (!pro.requirePro('Go-Bag Packing Checklist')) { chk.checked = !chk.checked; return; }
        var item = bag.items.find(function (x) { return x.id === chk.getAttribute('data-bag-chk'); });
        if (item) item.packed = chk.checked;
        saveState(); renderGoBags(); renderChrome();
      });
    });
    tb.querySelectorAll('[data-bag-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!pro.requirePro('Customize Go-Bag Loadout')) return;
        bag.items = bag.items.filter(function (x) { return x.id !== btn.getAttribute('data-bag-del'); });
        saveState(); renderGoBags(); renderChrome();
      });
    });

    var pre = document.getElementById('bag-presets');
    pre.innerHTML = Engine.GOBAG_PRESETS.map(function (pr, i) {
      return '<button type="button" class="pill-btn" data-pre="' + i + '">+ ' + esc(pr.name.split(' (')[0]) + ' (' + pr.weightLbs + 'lb)</button>';
    }).join('');
    pre.querySelectorAll('[data-pre]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!pro.requirePro('Add Go-Bag Presets')) return;
        var pr = Engine.GOBAG_PRESETS[Number(btn.getAttribute('data-pre'))];
        bag.items.push({ id: 'gbi-' + Date.now(), name: pr.name, category: pr.category, weightLbs: pr.weightLbs, packed: false });
        saveState(); renderGoBags(); renderChrome();
      });
    });
  }

  document.getElementById('bag-name').addEventListener('input', function (e) {
    if (!pro.requirePro('Edit Go-Bag Profile')) { renderGoBags(); return; }
    getActiveBag().personName = e.target.value; saveState();
  });
  document.getElementById('bag-bw').addEventListener('input', function (e) {
    if (!pro.requirePro('Edit Go-Bag Body Weight')) { renderGoBags(); return; }
    getActiveBag().bodyWeightLbs = Math.max(25, Number(e.target.value) || 150); saveState(); renderGoBags(); renderChrome();
  });
  document.getElementById('bag-item-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!pro.requirePro('Add Custom Go-Bag Gear')) return;
    getActiveBag().items.push({
      id: 'gbi-' + Date.now(),
      name: document.getElementById('bi-name').value.trim(),
      category: document.getElementById('bi-cat').value,
      weightLbs: Math.max(0.1, Number(document.getElementById('bi-lbs').value) || 1),
      packed: false
    });
    document.getElementById('bi-name').value = '';
    saveState(); renderGoBags(); renderChrome();
  });

  function renderShutoffs() {
    var s = state.shutoffs;
    var fields = [['sh-gas', 'gas'], ['sh-water', 'water'], ['sh-elec', 'electric'], ['sh-gen', 'gen'], ['sh-evac1', 'evacPrimary'], ['sh-evac2', 'evacSecondary'], ['sh-rally', 'rally'], ['sh-ice', 'iceContact']];
    fields.forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (el) el.value = s[pair[1]] || '';
    });

    var dc = document.getElementById('docs-checklist');
    dc.innerHTML = DOC_ITEMS.map(function (label, idx) {
      var checked = s.docsChecked && s.docsChecked[idx];
      return '<label class="check-item"><input type="checkbox" data-doc-idx="' + idx + '"' + (checked ? ' checked' : '') + ' /> ' + esc(label) + '</label>';
    }).join('');
    dc.querySelectorAll('[data-doc-idx]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        if (!pro.requirePro('Critical Documents Checklist')) { chk.checked = !chk.checked; return; }
        state.shutoffs.docsChecked[Number(chk.getAttribute('data-doc-idx'))] = chk.checked;
        saveState();
      });
    });
  }

  [['sh-gas', 'gas'], ['sh-water', 'water'], ['sh-elec', 'electric'], ['sh-gen', 'gen'], ['sh-evac1', 'evacPrimary'], ['sh-evac2', 'evacSecondary'], ['sh-rally', 'rally'], ['sh-ice', 'iceContact']].forEach(function (pair) {
    document.getElementById(pair[0]).addEventListener('change', function (e) {
      if (!pro.requirePro('Save Utility Shutoffs & Evacuation Plan')) { renderShutoffs(); return; }
      state.shutoffs[pair[1]] = e.target.value;
      saveState(); renderChrome();
    });
  });

  function triggerDownload(filename, content, mime) {
    var blob = new Blob([content], { type: mime });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    document.getElementById('export-status').textContent = 'Exported ' + filename + ' locally.';
  }

  document.getElementById('btn-print-binder').addEventListener('click', function () {
    if (!pro.requirePro('Printable Emergency Binder')) return;
    window.print();
  });
  document.getElementById('btn-export-csv').addEventListener('click', function () {
    if (!pro.requirePro('CSV Inventory Export')) return;
    triggerDownload('emergency-inventory-fifo.csv', Engine.inventoryToCsv(state.inventory), 'text/csv;charset=utf-8');
  });
  document.getElementById('btn-export-ics').addEventListener('click', function () {
    if (!pro.requirePro('iCal Rotation Calendar Export')) return;
    triggerDownload('emergency-rotation-reminders.ics', Engine.inventoryToIcal(state.inventory), 'text/calendar;charset=utf-8');
  });
  document.getElementById('btn-export-json').addEventListener('click', function () {
    if (!pro.requirePro('JSON Household Plan Backup')) return;
    triggerDownload('emergency-readiness-backup.json', JSON.stringify(state, null, 2), 'application/json');
  });
  document.getElementById('inp-import-json').addEventListener('change', function (e) {
    if (!pro.requirePro('Restore JSON Backup')) { e.target.value = ''; return; }
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var imported = JSON.parse(String(reader.result));
        if (!imported.profile || !Array.isArray(imported.inventory)) throw new Error('Invalid backup structure');
        state = Object.assign(defaultState(), imported);
        saveState(); renderAll();
        document.getElementById('export-status').textContent = 'Backup restored successfully.';
      } catch (err) {
        document.getElementById('export-status').textContent = 'Restore failed: ' + err.message;
      }
    };
    reader.readAsText(file);
  });

  function renderAll() {
    renderChrome();
    renderSupplies();
    renderInventory();
    renderGoBags();
    renderShutoffs();
  }

  renderAll();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  }
})();
