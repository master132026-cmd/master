// Product Filter
var emptyCats = { motherboard: { icon: '🔌', title: 'Motherboard — قريباً' } };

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
function mfmt(n) {
  return n.toLocaleString('ar-EG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function msv(id, v) {
  document.getElementById(id).innerHTML = mfmt(v) + '<span class="cc"> ج</span>';
}

function mse(msg) {
  const e = document.getElementById('mce');
  const r = document.getElementById('mcr');
  if (r) r.style.display = 'none';
  if (e) {
    e.textContent = msg;
    e.style.display = 'block';
  }
  // Also support class-based for index.html
  if (e && e.classList) {
    e.classList.remove('show');
    void e.offsetWidth;
    e.classList.add('show');
  }
}

function mcc() {
  const p = parseFloat(document.getElementById('mcp').value);
  const m = parseInt(document.getElementById('mcm').value);
  const e = document.getElementById('mce');
  if (e) e.style.display = 'none';
  if (e && e.classList) e.classList.remove('show');
  if (isNaN(p) || isNaN(m)) return mse('⚠️ من فضلك أدخل بيانات صحيحة');
  if (p <= 0) return mse('⚠️ السعر يجب أن يكون أكبر من صفر');
  if (m < 1 || m > 12) return mse('⚠️ عدد الأشهر بين 1 و 12 فقط');
  const dn = p * 0.25;
  const rm = p - dn;
  const rt = (0.35 / 12) * m;
  const mo = (rm * (1 + rt)) / m;
  msv('mcd', dn);
  msv('mcmo', mo);
  const r = document.getElementById('mcr');
  if (r) {
    r.style.display = 'block';
    if (r.classList) {
      r.classList.remove('show');
      void r.offsetWidth;
      r.classList.add('show');
    }
  }
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') mcc();
});