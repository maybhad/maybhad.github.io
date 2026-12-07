/* BHAD Garment — public site renderer. All content comes from data/content.json (edited in admin.html). */
{
const UI = {
  en:{nav:{about:'About',capacity:'Capacity',markets:'Markets',process:'Process',facility:'Facility',machines:'Machinery',products:'Products',certificates:'Compliance',contact:'Contact'},
    contactUs:'Contact us',mission:'Mission',vision:'Vision',annualCapacity:'Annual capacity',workforce:'Workforce',people:'people',lines:'sewing lines',
    machine:'Machine',qty:'Qty',total:'Total',showMore:'Show more',showLess:'Show less',all:'All',openMap:'Open in Google Maps',
    fName:'Your name',fCompany:'Company',fEmail:'Email',fCountry:'Country',fProduct:'Product type',fQty:'Estimated quantity',fMsg:'Message',send:'Send inquiry',
    sending:'Sending…',sent:'Thank you. Your inquiry has been sent and our team will contact you soon.',
    fail:'We could not send the form from this page. Please email us directly at ',required:'Please fill in your name, a valid email and a message.',
    address:'Address',phone:'Phone',email:'Email',hours:'Working hours',founded:'Founded',kicker:'Since {y} · Thanh Hoa, Vietnam',
    validUntil:'Valid until',other:'Other',explore:'Explore',backTop:'Back to top ↑',view:'View',featured:'Featured',visits:'Page views',visitors:'Visitors',today:'Today',failDirect:'Sorry, your inquiry could not be sent right now. Please try again in a moment or email us directly at ',mailOpened:'Your email app has opened with the inquiry. Please press Send there. If nothing opened, email us at ',call:'Call',m2:'m²',noItems:'No items in this category yet.',rights:'All rights reserved.'},
  vi:{nav:{about:'Giới thiệu',capacity:'Năng lực',markets:'Thị trường',process:'Quy trình',facility:'Nhà xưởng',machines:'Máy móc',products:'Sản phẩm',certificates:'Chứng nhận',contact:'Liên hệ'},
    contactUs:'Liên hệ',mission:'Sứ mệnh',vision:'Tầm nhìn',annualCapacity:'Công suất hằng năm',workforce:'Lao động',people:'người',lines:'chuyền may',
    machine:'Thiết bị',qty:'SL',total:'Tổng cộng',showMore:'Xem thêm',showLess:'Thu gọn',all:'Tất cả',openMap:'Mở Google Maps',
    fName:'Họ tên',fCompany:'Công ty',fEmail:'Email',fCountry:'Quốc gia',fProduct:'Loại sản phẩm',fQty:'Số lượng dự kiến',fMsg:'Nội dung',send:'Gửi yêu cầu',
    sending:'Đang gửi…',sent:'Cảm ơn bạn. Yêu cầu đã được gửi, chúng tôi sẽ liên hệ sớm.',
    fail:'Không gửi được biểu mẫu từ trang này. Vui lòng email trực tiếp cho chúng tôi: ',required:'Vui lòng nhập họ tên, email hợp lệ và nội dung.',
    address:'Địa chỉ',phone:'Điện thoại',email:'Email',hours:'Giờ làm việc',founded:'Thành lập',kicker:'Từ năm {y} · Thanh Hóa, Việt Nam',
    validUntil:'Hiệu lực đến',other:'Khác',explore:'Khám phá',backTop:'Lên đầu trang ↑',view:'Xem',featured:'Nổi bật',visits:'Lượt truy cập',visitors:'Khách truy cập',today:'Hôm nay',failDirect:'Xin lỗi, chưa gửi được yêu cầu. Vui lòng thử lại sau ít phút hoặc email trực tiếp cho chúng tôi: ',mailOpened:'Ứng dụng email đã mở với nội dung yêu cầu, vui lòng bấm Gửi. Nếu không thấy, hãy email cho chúng tôi: ',call:'Gọi',m2:'m²',noItems:'Chưa có sản phẩm trong nhóm này.',rights:'Bảo lưu mọi quyền.'}
};
const COUNTER = 'https://abacus.jasoncameron.dev', CNS = 'bhad-garment-maybhad';
let VC = null;
const vnDay = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh'}).format(new Date()).replace(/-/g,'');
async function counter(){
  let ss = null, ls = null; try { ss = sessionStorage; ls = localStorage; } catch(e) {}
  const newSession = !ss?.getItem('bhad_seen'), newVisitor = !ls?.getItem('bhad_visitor');
  const call = async (op, key) => { const r = await fetch(`${COUNTER}/${op}/${CNS}/${key}`); if (r.status === 404) return 0; const j = await r.json(); return +j.value || 0; };
  try {
    const day = 'day-' + vnDay();
    const [views, visitors, today] = await Promise.all([
      call(newSession ? 'hit' : 'get', 'views'), call(newVisitor ? 'hit' : 'get', 'visitors'), call(newSession ? 'hit' : 'get', day)]);
    try { ss?.setItem('bhad_seen', '1'); ls?.setItem('bhad_visitor', '1'); } catch(e) {}
    VC = {views, visitors, today}; showCounter();
  } catch(e) { console.warn('Visit counter unavailable', e); }
}
function showCounter(){
  const el = $('#visits'); if (!el || !VC) return;
  el.innerHTML = `<span>${esc(u('visits'))}: <b>${fmt(VC.views)}</b></span><span>${esc(u('visitors'))}: <b>${fmt(VC.visitors)}</b></span><span>${esc(u('today'))}: <b>${fmt(VC.today)}</b></span>`;
  el.hidden = false;
}
const NAV = ['about','capacity','markets','process','facility','machines','products','certificates','contact'];
const MK_COLORS = ['#1446c4','#8fd0ff','#07142e','#b9c3d6','#5b7fe0','#2f3b57'];
const GPAGE = 10;
const pageSize = () => { const n = getComputedStyle($('#prods')).gridTemplateColumns.split(' ').filter(Boolean).length || 4; return n * (n <= 2 ? 4 : 3); };
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let C = null, lang = 'en', galCat = 'all', galAll = false, prodCat = 'all', prodAll = false, lbList = [], lbIdx = 0;
const t = o => (o && typeof o === 'object') ? (o[lang] || o.en || '') : (o ?? '');
const u = k => UI[lang][k] ?? UI.en[k] ?? k;
const fmt = n => Number(n || 0).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US');
const img = (src, alt, cls='') => `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async"${cls?` class="${cls}"`:''}>`;
const telHref = p => 'tel:' + String(p).replace(/[^\d+]/g,'');
const paras = s => String(s||'').split(/\n\s*\n/).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');

async function load(){
  const demo = store.get('bhad_demo_content');
  if (demo) { try { return JSON.parse(demo); } catch(e){} }
  const r = await fetch('data/content.json?v=' + Date.now(), {cache:'no-store'});
  if (!r.ok) throw new Error('content ' + r.status);
  return r.json();
}

function sections(){
  document.querySelectorAll('[data-sec]').forEach(el => {
    const s = (C.sections || {})[el.dataset.sec] || {};
    el.hidden = s.show === false;
    const h = el.querySelector('[data-title]'), p = el.querySelector('[data-intro]');
    if (h) h.textContent = t(s.title);
    if (p) { p.textContent = t(s.intro); p.hidden = !t(s.intro); }
  });
  $('#nav').innerHTML = NAV.filter(k => (C.sections?.[k]?.show !== false)).map(k => `<a href="#${k}">${esc(u('nav')[k])}</a>`).join('');
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = u(el.dataset.t));
}

function hero(){
  const h = C.hero || {}, co = C.company || {};
  const imgs = (h.images && h.images.length ? h.images : [h.image]).filter(Boolean);
  if ($('#heroSlides').dataset.k !== imgs.join('|')) {
    $('#heroSlides').dataset.k = imgs.join('|');
    $('#heroSlides').innerHTML = imgs.map((src,i) => `<img src="${esc(src)}" alt="" ${i?'loading="lazy"':'fetchpriority="high"'}>`).join('');
    $('#heroDots').innerHTML = imgs.length > 1 ? imgs.map((_,i) => `<button type="button" aria-label="Slide ${i+1}" data-i="${i}"></button>`).join('') : '';
    slide(0);
  }
  $('#heroK').textContent = u('kicker').replace('{y}', (co.founded||'').slice(0,4));
  $('#heroTitle').textContent = t(h.title);
  $('#heroSub').textContent = t(h.subtitle);
  $('#heroCta').textContent = t(h.cta); $('#heroCta2').textContent = t(h.cta2);
  $('#stats').innerHTML = `<div class="label-in">${(C.stats||[]).map(s => `<div class="stat"><b data-count="${esc(s.value)}">${esc(s.value)}</b><span>${esc(t(s.label))}</span></div>`).join('')}</div>`;
  $('#stats').classList.add('rv-count');
  document.title = C.meta?.siteTitle || co.name || 'BHAD';
}

function about(){
  const a = C.about || {};
  $('#aboutBody').innerHTML = paras(t(a.body));
  $('#aboutImg').src = a.image || ''; $('#aboutImg').alt = C.company?.name || '';
  $('#aboutCap').textContent = t(C.company?.address);
  $('#areas').innerHTML = (a.areas||[]).map(x => `<div><dt>${esc(t(x.label))}</dt><dd>${fmt(x.value)} ${u('m2')}</dd></div>`).join('');
  $('#mission').innerHTML = (a.mission||[]).map(m => `<li>${esc(t(m))}</li>`).join('');
  $('#vision').innerHTML = (a.vision||[]).map(m => `<li>${esc(t(m))}</li>`).join('');
}

function leaders(){
  const L = (C.leaders||[]).filter(l => l.show !== false);
  $('#leaders').hidden = $('#leaders').hidden || !L.length;
  $('#leaderList').innerHTML = L.map(l => `<article class="ld rv">${l.photo?img(l.photo,l.name):''}<div><h3>${esc(l.name)}</h3><p>${esc(t(l.role))}</p>
    ${l.phone?`<p><a href="${esc(telHref(l.phone))}">${esc(l.phone)}</a></p>`:''}${l.email?`<p><a href="mailto:${esc(l.email)}">${esc(l.email)}</a></p>`:''}</div></article>`).join('');
}

function bars(el, rows, unit){
  const max = Math.max(1, ...rows.map(r => +r.v || 0));
  el.innerHTML = rows.map(r => `<div class="bar"><span>${esc(r.n)}</span><i><em data-w="${(100*(+r.v||0)/max).toFixed(1)}"></em></i><b>${fmt(r.v)}${unit?` <small>${esc(unit)}</small>`:''}</b></div>`).join('');
}

function capacity(){
  const c = C.capacity || {};
  $('#capHead').textContent = t(c.headline);
  bars($('#capBars'), (c.items||[]).map(i => ({n:t(i.name), v:i.qty})), '');
  $('#laborTotal').textContent = fmt(c.laborTotal);
  bars($('#laborBars'), (c.labor||[]).map(i => ({n:t(i.name), v:i.count})), '');
  $('#capLines').innerHTML = `<b>${esc(c.lines)}</b>${esc(u('lines'))}${t(c.linesNote)?` · ${esc(t(c.linesNote))}`:''}`;
  const unit = t(c.unit);
  if (unit) $('#capBars').insertAdjacentHTML('beforeend', `<p class="cap-note">${esc(unit)}</p>`);
}

function donut(){
  const box = $('#donut'), M = (C.markets||[]).filter(m => +m.pct > 0);
  const total = M.reduce((a,m) => a + (+m.pct), 0) || 1;
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight, R = Math.min(W,H)/2 - 6, r = R*0.62, cx = W/2, cy = H/2;
    let a0 = -Math.PI/2, out = '';
    M.forEach((m,i) => {
      const a1 = a0 + 2*Math.PI*(+m.pct)/total, big = (a1-a0) > Math.PI ? 1 : 0, g = M.length>1 ? 0.012 : 0;
      const p = (rad, ang) => `${(cx + rad*Math.cos(ang)).toFixed(2)},${(cy + rad*Math.sin(ang)).toFixed(2)}`;
      out += `<path d="M${p(R,a0+g)} A${R},${R} 0 ${big} 1 ${p(R,a1-g)} L${p(r,a1-g)} A${r},${r} 0 ${big} 0 ${p(r,a0+g)} Z" fill="${m.color||MK_COLORS[i%MK_COLORS.length]}"><title>${esc(t(m.name))} ${esc(m.pct)}%</title></path>`;
      a0 = a1;
    });
    const top = M[0];
    out += `<circle cx="${cx}" cy="${cy}" r="${r-10}" fill="none" stroke="#c8d2e6" stroke-dasharray="4 5"/>`;
    if (top) out += `<text x="${cx}" y="${cy+4}" text-anchor="middle" font-family="Cormorant Garamond,serif" font-weight="600" font-size="${Math.max(30,r*0.5)}" fill="#07142e">${esc(top.pct)}%</text><text x="${cx}" y="${cy + Math.max(26,r*0.32)}" text-anchor="middle" font-family="Manrope,sans-serif" font-size="13" fill="#566079">${esc(t(top.name))}</text>`;
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Markets">${out}</svg>`;
  };
  if (!box._ro) { box._ro = new ResizeObserver(draw); box._ro.observe(box); }
  draw();
  $('#mkLeg').innerHTML = M.map((m,i) => `<li><i style="background:${esc(m.color||MK_COLORS[i%MK_COLORS.length])}"></i><span>${esc(t(m.name))}</span><b>${esc(m.pct)}%</b></li>`).join('');
  $('#brandIntro').textContent = t(C.brands?.intro);
  $('#brandList').innerHTML = (C.brands?.list||[]).map(b => { const o = typeof b === 'string' ? {name:b} : b; return o.logo ? `<li class="lg" title="${esc(o.name)}"><img src="${esc(o.logo)}" alt="${esc(o.name)}" loading="lazy"></li>` : `<li>${esc(o.name)}</li>`; }).join('');
}

function process(){
  $('#steps').innerHTML = (C.process||[]).map(s => `<li class="step rv">${s.image?img(s.image,t(s.title)):''}<div><h3>${esc(t(s.title))}</h3><p>${esc(t(s.text))}</p></div></li>`).join('');
}

function chips(el, cats, cur, onPick){
  el.innerHTML = [`<button type="button" role="tab" data-c="all" class="${cur==='all'?'on':''}">${esc(u('all'))}</button>`]
    .concat(cats.map(c => `<button type="button" role="tab" data-c="${esc(c.id)}" class="${cur===c.id?'on':''}">${esc(t(c.name))}</button>`)).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (b) onPick(b.dataset.c); };
}

function gallery(){
  const cats = (C.galleryCategories||[]).filter(c => (C.gallery||[]).some(g => g.category === c.id));
  chips($('#galChips'), cats, galCat, c => { galCat = c; galAll = false; gallery(); });
  const G = (C.gallery||[]).filter(g => galCat === 'all' || g.category === galCat);
  const shown = galAll ? G : G.slice(0, GPAGE);
  $('#gal').innerHTML = shown.map((g,i) => `<button type="button" class="gi${(i===0||i===7) && G.length>=6?' w':''}" data-i="${i}">${img(g.image,t(g.caption))}<span>${esc(t(g.caption))}</span></button>`).join('');
  $('#gal').onclick = e => { const b = e.target.closest('.gi'); if (b) openLb(G.map(g => ({src:g.image, cap:t(g.caption)})), +b.dataset.i); };
  const more = $('#galMore'); more.hidden = G.length <= GPAGE;
  more.textContent = u(galAll ? 'showLess' : 'showMore') + (galAll ? '' : ` (${G.length - GPAGE})`);
  more.onclick = () => { galAll = !galAll; gallery(); if (!galAll) $('#facility').scrollIntoView(); };
}

function machines(){
  const m = C.machines || {}, items = m.items || [];
  $('#mBody').innerHTML = items.map(i => `<tr><td>${esc(t(i.name))}</td><td class="num">${fmt(i.qty)}</td></tr>`).join('');
  $('#mTotal').textContent = fmt(items.reduce((a,i) => a + (+i.qty||0), 0));
  $('#mRail').innerHTML = (m.photos||[]).map(p => `<figure>${img(p.image,t(p.caption))}<figcaption>${esc(t(p.caption))}</figcaption></figure>`).join('');
}

function products(){
  const P = (C.products||[]).filter(p => p.show !== false);
  const cats = (C.productCategories||[]).filter(c => P.some(p => p.category === c.id));
  chips($('#prodChips'), cats, prodCat, c => { prodCat = c; prodAll = false; products(); });
  const list = P.filter(p => prodCat === 'all' || p.category === prodCat)
    .sort((a,b) => (prodCat==='all' ? (b.featured?1:0)-(a.featured?1:0) : 0));
  const PAGE = pageSize();
  const shown = prodAll ? list : list.slice(0, PAGE);
  const catName = id => t((C.productCategories||[]).find(c => c.id === id)?.name);
  $('#prods').innerHTML = shown.length ? shown.map((p,i) => `<button type="button" class="pc" data-i="${i}"><figure data-v="${esc(u('view'))}">${img(p.image,t(p.name))}</figure><h3>${esc(t(p.name))}</h3><p>${esc(t(p.desc) || catName(p.category))}</p></button>`).join('') : `<p class="empty">${esc(u('noItems'))}</p>`;
  $('#prods').onclick = e => { const b = e.target.closest('.pc'); if (b) openLb(shown.map(p => ({src:p.image, cap:t(p.name) + (t(p.desc)?' — '+t(p.desc):'')})), +b.dataset.i); };
  const more = $('#prodMore');
  more.hidden = list.length <= PAGE;
  more.textContent = u(prodAll ? 'showLess' : 'showMore') + (prodAll ? '' : ` (${list.length - PAGE})`);
  more.onclick = () => { prodAll = !prodAll; products(); if (!prodAll) $('#products').scrollIntoView(); };
  const sel = $('#fProduct'), prev = sel.value;
  sel.innerHTML = (C.productCategories||[]).map(c => `<option>${esc(t(c.name))}</option>`).join('') + `<option>${esc(u('other'))}</option>`;
  if (prev) sel.value = prev;
}

function certs(){
  const today = new Date(); today.setHours(0,0,0,0);
  const L = (C.certificates||[]).filter(c => c.show !== false);
  $('#certificates').hidden = $('#certificates').hidden || !L.length;
  $('#certs').innerHTML = L.map(c => {
    let vd = '';
    if (c.validUntil) { const [y,m,d] = c.validUntil.split('-').map(Number); const dt = new Date(y,(m||1)-1,d||1);
      if (dt >= today) vd = `<p class="vd">${esc(u('validUntil'))} ${dt.toLocaleDateString(lang==='vi'?'vi-VN':'en-GB',{day:'numeric',month:'short',year:'numeric'})}</p>`; }
    return `<article class="cert rv"><div class="cert-in">${c.image?`<button type="button" class="cert-img" data-src="${esc(c.image)}" data-cap="${esc(c.name)}">${img(c.image,c.name)}</button>`:`<div class="cert-ph" aria-hidden="true"><span>${esc(c.name)}</span></div>`}<h3>${esc(c.name)}</h3><p class="lv">${esc(t(c.level))}</p><p>${esc(t(c.desc))}</p>${vd}</div></article>`;
  }).join('');
  $('#certs').onclick = e => { const b = e.target.closest('.cert-img'); if (b) openLb([{src:b.dataset.src, cap:b.dataset.cap}], 0); };
}

function contact(){
  const co = C.company || {};
  const rows = [[u('address'), esc(t(co.address))],
    [u('phone'), [co.phone, co.hotline && {p:co.hotline, l:t(co.hotlineLabel)}, ...(C.leaders||[]).filter(l=>l.show!==false && l.phone).map(l => l.phone)].filter(Boolean).map(x => { const p = x.p || x; return `<a href="${esc(telHref(p))}">${esc(p)}</a>` + (x.l ? ` <small>· ${esc(x.l)}</small>` : ''); }).join('<br>')],
    [u('email'), co.email ? `<a href="mailto:${esc(co.email)}">${esc(co.email)}</a>` : ''],
    [u('hours'), esc(t(co.hours))],
    ['WhatsApp', co.whatsapp ? `<a href="https://wa.me/${esc(String(co.whatsapp).replace(/\D/g,''))}" target="_blank" rel="noopener">${esc(co.whatsapp)}</a>` : ''],
    ['WeChat', esc(co.wechat||'')]].filter(r => r[1]);
  $('#ctDl').innerHTML = rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${r[1]}</dd></div>`).join('');
  $('#ctMap').href = co.mapUrl || '#'; $('#ctMapImg').src = co.mapImage || '';
  $('#ctMap').hidden = !co.mapImage;
  $('#footName').textContent = (co.name||'') + (co.nameVi ? ' · ' + co.nameVi : '');
  $('#footAddr').textContent = t(co.address);
  $('#footCopy').textContent = `© ${new Date().getFullYear()} ${co.name||co.short||'BHAD'}. ${u('rights')}`;
  $('#form').hidden = C.inquiry?.enabled === false;
}

let slideIdx = 0, slideT;
function slide(i){
  const im = document.querySelectorAll('#heroSlides img'), d = document.querySelectorAll('#heroDots button');
  if (!im.length) return; slideIdx = (i + im.length) % im.length;
  im.forEach((x,k) => x.classList.toggle('on', k === slideIdx));
  d.forEach((x,k) => { x.classList.remove('on'); if (k === slideIdx) { void x.offsetWidth; x.classList.add('on'); } });
  clearTimeout(slideT); if (im.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) slideT = setTimeout(() => slide(slideIdx + 1), 6000);
}

const ICONS = {
  jacket:'<path d="M17 6l-5 3-5-3-4 3 2 6 3-1v9h8v-9l3 1 2-6z"/><path d="M12 9v14M9 14h1M14 14h1M9 18h1M14 18h1"/>',
  process:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h6M18 9v6M15 18H9"/>',
  shield:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  scale:'<path d="M3 21h18M5 21V10l4 3V10l4 3V10l4 3V6h3v15"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  needle:'<path d="M20 4L7 17M18 4h2v2M7 17l-3 3M14 6c-4 0-6 2-8 6"/>',
  quality:'<circle cx="12" cy="9" r="6"/><path d="M9 14l-2 8 5-3 5 3-2-8"/>',
  truck:'<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'
};
function highlights(){
  $('#hlList').innerHTML = (C.highlights||[]).map(h => `<article class="rv"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[h.icon] || ICONS.quality}</svg><h3>${esc(t(h.title))}</h3><p>${esc(t(h.text))}</p></article>`).join('');
  if (!(C.highlights||[]).length) $('#highlights').hidden = true;
}
function quote(){
  const q = C.quote || {};
  $('#quote').hidden = q.show === false || !t(q.text);
  $('#quoteBg').style.backgroundImage = q.image ? `url("${String(q.image).replace(/["\\]/g,'')}")` : '';
  $('#quoteText').textContent = t(q.text); $('#quoteBy').textContent = t(q.author);
}
function profileBtn(){
  const pf = C.profile || {}, on = pf.show !== false && !!pf.file, b = $('#profileBtn'), lbl = t(pf.label) || 'Profile';
  b.hidden = !on; if (!on) return;
  b.href = pf.file; b.setAttribute('download', pf.fileName || 'BHAD-Garment-Profile.pdf'); b.title = lbl + ' (PDF)'; b.setAttribute('aria-label', lbl + ' (PDF)');
  $('#profileLbl').textContent = lbl;
}
function footer(){
  const co = C.company || {}, pf = C.profile || {};
  $('#footNav').innerHTML = NAV.filter(k => C.sections?.[k]?.show !== false).map(k => `<a href="#${k}">${esc(u('nav')[k])}</a>`).join('');
  $('#footCt').innerHTML = [co.phone && `<a href="${esc(telHref(co.phone))}">${esc(co.phone)}</a>`, co.hotline && `<a href="${esc(telHref(co.hotline))}">${esc(co.hotline)}${t(co.hotlineLabel) ? ' · ' + esc(t(co.hotlineLabel)) : ''}</a>`, co.email && `<a href="mailto:${esc(co.email)}">${esc(co.email)}</a>`, t(co.hours) && `<span>${esc(t(co.hours))}</span>`, pf.show !== false && pf.file && `<a href="${esc(pf.file)}" download="${esc(pf.fileName || 'BHAD-Garment-Profile.pdf')}">↓ ${esc(t(pf.label) || 'Profile')} (PDF)</a>`].filter(Boolean).join('');
  const wa = String(co.whatsapp||'').replace(/\D/g,'');
  $('#fab').innerHTML = (wa ? `<a class="wa" href="https://wa.me/${wa}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/></svg></a>` : '')
    + (co.phone ? `<a href="${esc(telHref(co.phone))}" aria-label="Call"><svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg></a>` : '')
    + (co.email ? `<a href="mailto:${esc(co.email)}" aria-label="Email"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></a>` : '')
    + `<a href="#contact" aria-label="${esc(u('contactUs'))}"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/></svg></a>`;
}
function countUp(el){
  const raw = el.dataset.count || '', m = raw.match(/^([^\d]*)([\d.,]+)(.*)$/);
  if (!m || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const numStr = m[2], dec = /[.,]\d{1,2}$/.test(numStr) && !/^\d{1,3}([.,]\d{3})+$/.test(numStr), target = parseFloat(numStr.replace(/,/g, dec ? '.' : '')), sep = numStr.includes(',') && !dec;
  if (!isFinite(target) || /^(19|20)\d\d$/.test(numStr)) return;
  const t0 = performance.now(), dur = 1400;
  const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = target * e;
    el.textContent = m[1] + (dec ? v.toFixed(1) : sep ? Math.round(v).toLocaleString('en-US') : Math.round(v)) + m[3];
    if (k < 1) requestAnimationFrame(step); else el.textContent = raw; };
  requestAnimationFrame(step);
}

function render(){
  document.documentElement.lang = lang;
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  sections(); hero(); about(); highlights(); leaders(); capacity(); donut(); quote(); process(); gallery(); machines(); products(); certs(); contact(); profileBtn(); footer(); showCounter();
  reveal();
}

/* lightbox */
function openLb(list, i){ lbList = list; lbIdx = i; showLb(); const d = $('#lb'); if (!d.open) { try { d.showModal(); } catch(e) { d.setAttribute('open',''); } } }
function showLb(){ const it = lbList[lbIdx]; if (!it) return; $('#lbImg').src = it.src; $('#lbImg').alt = it.cap; $('#lbCap').textContent = it.cap; }
function stepLb(d){ lbIdx = (lbIdx + d + lbList.length) % lbList.length; showLb(); }
function closeLb(){ const d = $('#lb'); if (d.close) d.close(); else d.removeAttribute('open'); }

/* reveal + bars animation */
let io;
function reveal(){
  const els = document.querySelectorAll('.rv:not(.in), .bars, .rv-count');
  if (!('IntersectionObserver' in window)) { els.forEach(fire); return; }
  io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fire(e.target); io.unobserve(e.target); } }), {threshold:.15});
  els.forEach(el => io.observe(el));
}
function fire(el){ if (el.classList.contains('rv-count') && !el.dataset.done) { el.dataset.done = 1; el.querySelectorAll('[data-count]').forEach(countUp); } el.classList.add('in'); el.querySelectorAll?.('em[data-w]').forEach(em => em.style.width = em.dataset.w + '%'); }

/* inquiry form */
async function submit(e){
  e.preventDefault();
  const f = e.target, note = $('#fNote'), data = Object.fromEntries(new FormData(f));
  note.className = 'f-note';
  if (!data.name?.trim() || !/^\S+@\S+\.\S+$/.test(data.email||'') || !data.message?.trim()) { note.textContent = u('required'); note.classList.add('err'); return; }
  const em = C.company?.email || '', ep = C.inquiry?.endpoint || '';
  const text = `${data.message}\n\n${data.name}\n${data.company||''}\n${data.email}\n${data.country||''}\n${data.product||''} ${data.qty||''}`;
  if (ep) {
    note.textContent = u('sending');
    const btn = f.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const r = await fetch(ep, {method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'}, body:JSON.stringify({name:data.name, company:data.company, email:data.email, country:data.country, product:data.product, quantity:data.qty, message:data.message, _subject:'Website inquiry: ' + data.name + (data.company ? ' – ' + data.company : ''), _replyto:data.email, _template:'table', _captcha:'false', _honey:data.website||''})});
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === false || j.success === 'false') throw new Error(j.message || ('HTTP ' + r.status));
      note.textContent = u('sent'); note.classList.add('ok'); f.reset();
    } catch(err) {
      console.error('Inquiry failed:', err);
      note.innerHTML = `${esc(u('failDirect'))}<a href="mailto:${esc(em)}">${esc(em)}</a><br><small>${esc(err.message)}</small>`;
      note.classList.add('err');
    }
    btn.disabled = false;
    return;
  }
  const href = `mailto:${em}?subject=${encodeURIComponent('Inquiry from ' + data.name + (data.company ? ' – ' + data.company : ''))}&body=${encodeURIComponent(text)}`;
  location.href = href;
  note.innerHTML = `${esc(u('mailOpened'))}<a href="${esc(href)}">${esc(em)}</a>`;
  note.classList.add('ok');
}

function bind(){
  document.querySelectorAll('.lang button').forEach(b => b.onclick = () => { lang = b.dataset.lang; store.set('bhad_lang', lang); render(); });
  const top = $('#top'), onScroll = () => top.classList.toggle('solid', scrollY > 40 || $('#nav').classList.contains('open'));
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
  $('#burger').onclick = () => { const o = $('#nav').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', o); onScroll(); };
  $('#nav').addEventListener('click', e => { if (e.target.closest('a')) { $('#nav').classList.remove('open'); onScroll(); } });
  $('#lbX').onclick = closeLb; $('#lbP').onclick = () => stepLb(-1); $('#lbN').onclick = () => stepLb(1);
  $('#lb').addEventListener('click', e => { if (e.target.id === 'lb') closeLb(); });
  addEventListener('keydown', e => { if (!$('#lb').open) return; if (e.key === 'ArrowLeft') stepLb(-1); if (e.key === 'ArrowRight') stepLb(1); });
  const rail = $('#mRail'), go = d => rail.scrollBy({left: d * rail.clientWidth, behavior:'smooth'});
  $('#mPrev').onclick = () => go(-1); $('#mNext').onclick = () => go(1);
  rail.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
  $('#form').addEventListener('submit', submit);
}

load().then(c => {
  C = c; lang = store.get('bhad_lang') || C.meta?.defaultLang || 'en';
  if (!UI[lang]) lang = 'en';
  bind(); render(); counter();
  if (!/github\.io$/.test(location.hostname) && !/\.[a-z]{2,}$/.test(location.hostname) || /claude/.test(location.hostname)) $('#adminLink').hidden = false;
  const fab = $('#fab'); addEventListener('scroll', () => fab.classList.toggle('show', scrollY > innerHeight * .8), {passive:true});
  $('#heroDots').onclick = e => { const b = e.target.closest('button'); if (b) slide(+b.dataset.i); };
  setTimeout(() => $('#intro').classList.add('done'), 500);
  const h = location.hash.slice(1), el = h && document.getElementById(h); if (el) setTimeout(() => el.scrollIntoView(), 60);
}).catch(err => {
  console.error(err); $('#intro').classList.add('done');
  document.querySelector('main').insertAdjacentHTML('afterbegin', '<p style="padding:120px 20px;text-align:center">Could not load data/content.json. Open the site through a web server (see README).</p>');
});
}
