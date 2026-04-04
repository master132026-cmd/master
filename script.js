// Product Filter
var emptyCats = { motherboard: { icon: '🔌', title: 'Motherboard — قريباً' }, monitor: { icon: '🖵', title: 'شاشات — قريباً' } };

function filterProds(cat, btn) {
  document.querySelectorAll('.pftab').forEach(function(b) { b.classList.remove('active'); });
  btn.classList.add('active');

  var grid = document.getElementById('prod-grid');
  var emptyState = document.getElementById('empty-state');
  var waCta = document.getElementById('wa-cta');
  var countTxt = document.getElementById('count-txt');

  // Empty/coming-soon category
  if (emptyCats[cat]) {
    if (grid) grid.style.display = 'none';
    if (emptyState) {
      emptyState.style.display = 'block';
      document.getElementById('es-icon').textContent = emptyCats[cat].icon;
      document.getElementById('es-title').textContent = emptyCats[cat].title;
    }
    if (waCta) waCta.style.display = 'none';
    if (countTxt) countTxt.textContent = 'لا توجد منتجات بعد';
    return;
  }

  // Normal category
  if (grid) grid.style.display = 'grid';
  if (emptyState) emptyState.style.display = 'none';
  if (waCta) waCta.style.display = 'block';

  var visible = 0;
  var total = 0;
  document.querySelectorAll('.prod-item').forEach(function(el) {
    total++;
    if (cat === 'all' || el.dataset.cat === cat) {
      el.style.display = '';
      visible++;
    } else {
      el.style.display = 'none';
    }
  });
  if (countTxt) countTxt.textContent = cat === 'all' ? 'عرض ' + visible + ' منتج' : 'عرض ' + visible + ' من ' + total + ' منتج';
}

// Auto-read ?cat= from URL on products page
(function() {
  var params = new URLSearchParams(window.location.search);
  var cat = params.get('cat');
  if (cat) {
    var btn = document.querySelector('.pftab[data-cat="' + cat + '"]');
    if (btn) filterProds(cat, btn);
  }
})();

// Mobile Nav
function tnav() {
  document.getElementById('mnav').classList.toggle('open');
}

// Scroll Reveal
const rvEls = document.querySelectorAll('.rv');
if ('IntersectionObserver' in window) {
  const obs = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting) {
        e.target.classList.add('vis');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -30px 0px' });
  rvEls.forEach(function(el) { obs.observe(el); });
} else {
  rvEls.forEach(function(el) { el.classList.add('vis'); });
}

// Calculator
var calcMethod = 1; // 1=percent, 2=fixed amount

function switchMethod(m) {
  calcMethod = m;
  document.getElementById('mt1').classList.toggle('active', m === 1);
  document.getElementById('mt2').classList.toggle('active', m === 2);
  document.getElementById('field-pct').style.display = m === 1 ? '' : 'none';
  document.getElementById('field-amt').style.display = m === 2 ? '' : 'none';
  document.getElementById('mcr').classList.remove('show');
  document.getElementById('mce').classList.remove('show');
  calcLivePreview();
}

function mfmt(n) {
  return n.toLocaleString('ar-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function msv(id, v, suffix) {
  suffix = suffix || ' ج';
  document.getElementById(id).innerHTML = mfmt(v) + '<span class="cc">' + suffix + '</span>';
}

function mse(msg) {
  const e = document.getElementById('mce');
  document.getElementById('mcr').classList.remove('show');
  e.textContent = msg;
  e.classList.remove('show');
  void e.offsetWidth;
  e.classList.add('show');
}

// Live preview: show equivalent % when user types fixed amount
function calcLivePreview() {
  if (calcMethod !== 2) return;
  var p = parseFloat(document.getElementById('mcp').value);
  var a = parseFloat(document.getElementById('mcp-amt').value);
  var preview = document.getElementById('pct-preview');
  var pctVal = document.getElementById('pct-val');
  if (!isNaN(p) && p > 0 && !isNaN(a) && a > 0) {
    var pct = (a / p) * 100;
    pctVal.textContent = pct.toFixed(1) + '%';
    preview.style.display = 'block';
  } else {
    preview.style.display = 'none';
  }
}

function mcc() {
  const p = parseFloat(document.getElementById('mcp').value);
  const m = parseInt(document.getElementById('mcm').value);
  document.getElementById('mce').classList.remove('show');

  if (isNaN(p) || p <= 0) return mse('⚠️ أدخل سعر الجهاز أولاً');
  if (isNaN(m) || m < 1 || m > 12) return mse('⚠️ عدد الأشهر بين 1 و 12 فقط');

  var dn, pct;

  if (calcMethod === 1) {
    // Method 1: user enters % directly
    pct = parseFloat(document.getElementById('mcp-pct').value);
    if (isNaN(pct) || pct < 0 || pct >= 100) return mse('⚠️ أدخل نسبة مقدم صحيحة (0 – 99%)');
    dn = p * (pct / 100);
  } else {
    // Method 2: user enters fixed amount → convert to %
    dn = parseFloat(document.getElementById('mcp-amt').value);
    if (isNaN(dn) || dn < 0 || dn >= p) return mse('⚠️ المبلغ يجب أن يكون أقل من سعر الجهاز');
    pct = (dn / p) * 100;
  }

  // Remaining after down payment
  var remaining = p - dn;

  // Apply 35% interest on the remaining spread over months
  var interest = remaining * (0.35 / 12) * m;
  var totalWithInterest = remaining + interest;
  var monthly = totalWithInterest / m;

  // Update results — show only what client needs to see
  msv('mcd', dn);
  msv('mcmo', monthly);
  msv('mctotal', dn + monthly * m);

  const r = document.getElementById('mcr');
  r.classList.remove('show');
  void r.offsetWidth;
  r.classList.add('show');
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') mcc();
});
