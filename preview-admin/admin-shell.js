(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const panel = $('panel-view');
if (!panel) return;
const g = window.gsap; if (g && window.Flip) g.registerPlugin(window.Flip);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => matchMedia('(max-width:860px)').matches;
const ICON = {
 home:'<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
 list:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/>',
 faq:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 115 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>',
 link:'<path d="M10 14a4 4 0 005.6 0l3-3a4 4 0 00-5.6-5.6l-1 1M14 10a4 4 0 00-5.6 0l-3 3a4 4 0 005.6 5.6l1-1"/>',
 pulse:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
 out:'<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
 site:'<path d="M14 3h7v7M10 14L21 3M19 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h5"/>',
 fold:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>'
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const PAGES = [
 ['overview','نظرة عامة','home',null,'STUDIO'],
 ['playlists','قوائم الفيديو','list',['niches-admin'],null],
 ['faq','الأسئلة الشائعة','faq',['faq-admin'],null],
 ['links','لينكات التواصل','link',['links-card'],'SITE'],
 ['activity','النشاط والإحصائيات','pulse',['ai-activity','owner-stats'],null]
];
/* ---- build shell around the existing panel (all original ids and handlers stay) ---- */
const oldTop = panel.querySelector('.topbar');
const linksCard = [...panel.querySelectorAll(':scope > .card')].find(c => c.querySelector('#links-save'));
if (linksCard) linksCard.id = 'links-card';
const stash = document.createElement('div'); stash.hidden = true;
[...panel.children].forEach(c => stash.appendChild(c)); // old content parked, cards are picked from it below
const side = document.createElement('aside'); side.className = 'sidebar';
side.innerHTML = `<div class="sb-head"><div class="sb-logo">ح</div><div class="sb-brand"><b>حمزة</b><small>لوحة التحكم</small></div><button class="sb-toggle" id="sb-toggle" aria-label="طي القائمة">${svg('fold')}</button></div><nav class="sb-nav" id="sb-nav"><span class="sb-pill" id="sb-pill"></span></nav><div class="sb-foot"></div>`;
const nav = side.querySelector('#sb-nav');
PAGES.forEach(([id,label,ic,,group]) => {
  if (group) { const l = document.createElement('div'); l.className = 'sb-label'; l.textContent = group; nav.appendChild(l); }
  const b = document.createElement('button'); b.className = 'sb-item'; b.dataset.page = id; b.innerHTML = svg(ic) + `<span class="t">${label}</span>`; nav.appendChild(b);
});
const foot = side.querySelector('.sb-foot');
const siteBtn = document.createElement('a'); siteBtn.className = 'sb-item'; siteBtn.href = '../'; siteBtn.target = '_blank'; siteBtn.rel = 'noopener'; siteBtn.innerHTML = svg('site') + '<span class="t">فتح الموقع</span>';
const outBtn = document.createElement('button'); outBtn.className = 'sb-item'; outBtn.innerHTML = svg('out') + '<span class="t">خروج</span>'; outBtn.onclick = () => $('logout-btn').click();
foot.append(siteBtn, outBtn);
const main = document.createElement('div'); main.className = 'main';
const hdr = document.createElement('header'); hdr.className = 'hdr'; hdr.innerHTML = '<div class="crumbs">حمزة › <b id="crumb">نظرة عامة</b></div><div class="sp"></div><span class="live">متصل</span>';
const pages = document.createElement('div'); pages.className = 'pages';
main.append(hdr, pages);
const pageEl = {};
PAGES.forEach(([id,label]) => { const p = document.createElement('section'); p.className = 'page'; p.id = 'pg-' + id; pageEl[id] = p; pages.appendChild(p); });
panel.append(side, main, stash);
if (oldTop) stash.appendChild(oldTop); // keeps #logout-btn alive for the handler
/* overview page */
const ov = pageEl.overview;
ov.innerHTML = `<h1 id="greet">أهلا يا حمزة</h1><p class="sub">ده ملخص الموقع دلوقتي. كل التعديلات بتظهر على الموقع بعد الحفظ.</p>
<div class="hero"><div class="card big"><span class="live">الموقع</span><h2>قوائم الفيديو والأعمال</h2><p>اتحكم في اللي بيظهر للزوار من الجنب.</p><div class="stats4"><div><b id="o-lists">–</b><span>قوائم</span></div><div><b id="o-works">–</b><span>أعمال</span></div><div><b id="o-faq">–</b><span>أسئلة</span></div></div></div>
<div class="card"><small style="color:var(--muted)">الأمثلة في كل قائمة</small><div class="bars" id="o-bars"></div><small id="o-bars-note" style="color:var(--muted)"></small></div></div>
<div class="tiles"><div class="tile" data-go="playlists"><small>قوائم الفيديو</small><b>إدارة</b></div><div class="tile" data-go="faq"><small>الأسئلة الشائعة</small><b>تعديل</b></div><div class="tile" data-go="links"><small>لينكات التواصل</small><b>واتساب وسوشيال</b></div><div class="tile" data-go="activity"><small>النشاط</small><b>سجل وأرقام</b></div></div>`;
ov.querySelectorAll('[data-go]').forEach(t => t.onclick = () => go(t.dataset.go));
/* move injected cards into their pages (cards are added by several scripts at different times) */
const ROUTE = {}; PAGES.forEach(([id,,,ids]) => (ids||[]).forEach(c => ROUTE[c] = id));
function assign() {
  [panel, stash].forEach(host => [...host.children].forEach(c => { const pg = ROUTE[c.id]; if (pg) pageEl[pg].appendChild(c); }));
  const t = { playlists:['قوائم الفيديو','القوائم اللي بتظهر في قسم الشغل.'], faq:['الأسئلة الشائعة','الأسئلة اللي بتظهر في الموقع.'], links:['لينكات التواصل','واتساب وفيسبوك وإنستجرام.'], activity:['النشاط والإحصائيات','سجل المساعد وأرقام الزيارات.'] };
  Object.entries(t).forEach(([k,v]) => { const p = pageEl[k]; if (!p.querySelector(':scope > h1')) { const h = document.createElement('h1'); h.textContent = v[0]; const s = document.createElement('p'); s.className = 'sub'; s.textContent = v[1]; p.prepend(h, s); } });
}
new MutationObserver(assign).observe(panel, { childList: true }); assign();
// the cards carry their own h2 titles, so hide the duplicate page heading when a card already leads with one
/* ---- navigation: sliding pill + staggered 3D page transition ---- */
const pill = $('sb-pill'); let cur = null, busy = false;
function movePill(btn, instant) {
  if (mobile() || !btn) return;
  const y = btn.offsetTop, h = btn.offsetHeight;
  if (g && !instant && !reduce) g.to(pill, { y, height: h, duration: .55, ease: 'power3.inOut' }); else { pill.style.transform = `translateY(${y}px)`; pill.style.height = h + 'px'; }
}
function items(el) { return [...el.children].filter(c => c.nodeType === 1); }
function go(id, first) {
  if (id === cur || busy) return;
  const btn = nav.querySelector(`[data-page="${id}"]`);
  nav.querySelectorAll('.sb-item').forEach(b => b.classList.toggle('on', b === btn));
  $('crumb').textContent = btn.querySelector('.t').textContent;
  movePill(btn, first);
  const next = pageEl[id], prev = cur && pageEl[cur];
  let shown = false;
  const show = () => {
    if (shown) return; shown = true;
    if (prev) prev.classList.remove('on'); next.classList.add('on'); cur = id; busy = false;
    if (g && !reduce) g.fromTo(items(next), { opacity: 0, y: 30, scale: .96, rotationX: 9, filter: 'blur(8px)', transformOrigin: '50% 0%' }, { opacity: 1, y: 0, scale: 1, rotationX: 0, filter: 'blur(0px)', duration: .65, ease: 'power3.out', stagger: .07, clearProps: 'transform,filter,opacity' });
    scrollTo({ top: 0 });
  };
  if (prev && g && !reduce) { busy = true; setTimeout(() => { if (!shown) { g.killTweensOf(items(prev)); g.set(items(prev), { clearProps: 'all' }); show(); } }, 900); g.to(items(prev), { opacity: 0, y: -16, scale: .97, rotationX: -5, filter: 'blur(6px)', duration: .26, ease: 'power2.in', stagger: .03, onComplete: () => { g.set(items(prev), { clearProps: 'all' }); show(); } }); }
  else { if (prev) prev.classList.remove('on'); next.classList.add('on'); cur = id; }
}
nav.addEventListener('click', e => { const b = e.target.closest('.sb-item'); if (b) go(b.dataset.page); });
/* ---- folding sidebar: clip-path edge folds, labels glide (GSAP + Flip) ---- */
const W = 244, R = 76, D = .62, E = 'power3.inOut';
let on = localStorage.getItem('vex-sb') !== '0';
const vis = { v: on ? W : R };
const paint = () => { document.documentElement.style.setProperty('--vis', vis.v + 'px'); };
function applyCollapse(instant) {
  document.body.classList.toggle('collapsed', !on);
  if (mobile()) { document.documentElement.style.setProperty('--vis', '0px'); return; }
  const items = [...side.querySelectorAll('.sb-item,.sb-logo,.sb-toggle')];
  if (g && window.Flip && !instant && !reduce) {
    const st = window.Flip.getState(items);
    g.to(vis, { v: on ? W : R, duration: D, ease: E, onUpdate: paint });
    window.Flip.from(st, { duration: D, ease: E, absolute: false });
    setTimeout(() => movePill(nav.querySelector('.sb-item.on')), D * 1000 + 30);
  } else { vis.v = on ? W : R; paint(); movePill(nav.querySelector('.sb-item.on'), true); }
}
$('sb-toggle').onclick = () => { on = !on; localStorage.setItem('vex-sb', on ? '1' : '0'); applyCollapse(); };
addEventListener('resize', () => { applyCollapse(true); });
/* ---- overview data (read only) ---- */
let ovLoaded = false;
async function loadOverview() {
  const h = new Date(new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour: 'numeric', hour12: false }).format(new Date()) * 1);
  const hr = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour: 'numeric', hourCycle: 'h23' }).format(new Date()));
  $('greet').textContent = (hr < 12 ? 'صباح الخير' : hr < 18 ? 'نهارك سعيد' : 'مساء الخير') + ' يا حمزة';
  try {
    const sb = window.supabase.createClient("https://aoabbtazodqpkkriitfj.supabase.co", "sb_publishable_PKo1mx_pBxg16R8y2_6y6Q_aGRWWDU4");
    const [w, n, f] = await Promise.all([
      sb.from('works').select('id', { count: 'exact', head: true }),
      sb.from('site_links').select('url').eq('key', 'niches_config_v1'),
      sb.from('site_links').select('url').eq('key', 'faq_v1')]);
    const lists = n.data && n.data.length ? JSON.parse(n.data[0].url) : [];
    const faq = f.data && f.data.length ? JSON.parse(f.data[0].url) : [];
    const cnt = (el, v) => { const o = { x: 0 }; if (g && !reduce) g.to(o, { x: v, duration: 1, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.x) }); else el.textContent = v; };
    cnt($('o-lists'), lists.length); cnt($('o-works'), w.count || 0); cnt($('o-faq'), faq.length);
    const bars = $('o-bars'); bars.innerHTML = ''; const mx = Math.max(1, ...lists.map(l => (l.examples || []).length));
    lists.forEach(l => { const i = document.createElement('i'); i.style.height = Math.max(6, ((l.examples || []).length / mx) * 100) + '%'; i.title = l.title; bars.appendChild(i); });
    $('o-bars-note').textContent = lists.length + ' قوائم';
    if (g && !reduce) g.from(bars.children, { scaleY: 0, duration: .8, ease: 'power3.out', stagger: .04 });
  } catch (e) { $('o-bars-note').textContent = ''; }
}
function onShow() {
  if (panel.classList.contains('hidden')) { ovLoaded = false; return; }
  if (ovLoaded) return; ovLoaded = true;
  applyCollapse(true); cur = null; pages.querySelectorAll('.page').forEach(p => p.classList.remove('on')); go('overview', true);
  requestAnimationFrame(() => movePill(nav.querySelector('.sb-item.on'), true));
  if (g && !reduce && !mobile()) g.from(side, { x: 60, opacity: 0, duration: .7, ease: 'power3.out' });
  loadOverview();
}
new MutationObserver(onShow).observe(panel, { attributes: true, attributeFilter: ['class'] }); onShow();
/* ---- 3D: card tilt + floating glass shapes behind the panel ---- */
if (g && !reduce && matchMedia('(hover:hover)').matches) {
  document.addEventListener('pointermove', e => {
    const t = e.target.closest && e.target.closest('.tile,.hero .card'); if (!t) return;
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    g.to(t, { rotationY: x * 7, rotationX: -y * 7, transformPerspective: 900, duration: .4, ease: 'power2.out', overwrite: 'auto' });
  });
  document.addEventListener('pointerout', e => { const t = e.target.closest && e.target.closest('.tile,.hero .card'); if (t) g.to(t, { rotationX: 0, rotationY: 0, duration: .6, ease: 'power3.out' }); });
}
(async () => {
  if (reduce || mobile()) return;
  try {
    const T = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
    const cv = document.createElement('canvas'); cv.id = 'bg3d'; document.body.prepend(cv);
    const r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, .1, 100); cam.position.z = 9;
    sc.add(new T.AmbientLight(0x6b4fd8, 1.2)); const dl = new T.DirectionalLight(0xb99aff, 2.4); dl.position.set(4, 5, 6); sc.add(dl);
    const mat = new T.MeshPhysicalMaterial({ color: 0x8b3dff, metalness: .2, roughness: .15, transmission: .5, thickness: 1.2, transparent: true, opacity: .5 });
    const wire = new T.MeshBasicMaterial({ color: 0xb99aff, wireframe: true, transparent: true, opacity: .25 });
    const shapes = [[new T.IcosahedronGeometry(1.5, 0), -5.2, 2.2], [new T.TorusKnotGeometry(.9, .28, 120, 16), 5.6, -2.4], [new T.OctahedronGeometry(.8), 3.4, 3.4]].map(([geo, x, y]) => { const m = new T.Mesh(geo, mat), w = new T.Mesh(geo, wire); m.add(w); m.position.set(x, y, -2); sc.add(m); return m; });
    const rs = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; rs(); addEventListener('resize', rs);
    let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
    const clock = new T.Clock(); let run = true; document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) loop(); });
    function loop() { if (!run) return; const t = clock.getElapsedTime(); shapes.forEach((s, i) => { s.rotation.x = t * .15 * (i + 1); s.rotation.y = t * .2; s.position.y += Math.sin(t + i) * .002; }); cam.position.x += (mx * 1.4 - cam.position.x) * .04; cam.position.y += (-my * 1 - cam.position.y) * .04; cam.lookAt(0, 0, 0); r.render(sc, cam); requestAnimationFrame(loop); }
    loop();
  } catch (e) { /* background is decoration only */ }
})();
})();
