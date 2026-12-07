/* BHAD — admin panel. Saves data/content.json and images straight to the GitHub repository (GitHub Pages hosting), or runs in demo mode (browser storage). */
{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){localStorage.setItem(k,v)},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const clone = o => JSON.parse(JSON.stringify(o));
const DEMO_KEY = 'bhad_demo_content';
const L = (en='', vi='') => ({en, vi});

let MODE = 'demo', C = null, ORIG = '', cur = 'dashboard', dirty = false;

/* ---------- path helpers ---------- */
const getP = (o, p) => !p ? o : p.split('.').reduce((a,k) => a == null ? a : a[k], o);
function setP(o, p, v){ const ks = p.split('.'); let a = o; ks.slice(0,-1).forEach(k => { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; a = a[k]; }); a[ks.at(-1)] = v; }

/* ---------- schema ---------- */
const catOpts = key => () => (C[key]||[]).map(c => [c.id, (c.name?.vi || c.name?.en || c.id)]);
const SECTIONS = [
  {id:'dashboard', title:'Tổng quan', icon:'◎', custom: dashboard},
  {grp:'Nội dung trang'},
  {id:'company', title:'Thông tin công ty', icon:'▣', cards:[
    {title:'Công ty', fields:[
      {k:'company.name', t:'text', l:'Tên công ty (tiếng Anh)'}, {k:'company.nameVi', t:'text', l:'Tên công ty (tiếng Việt)'},
      {k:'company.short', t:'text', l:'Tên ngắn'}, {k:'company.founded', t:'date', l:'Ngày thành lập'},
      {k:'company.address', t:'i18n', l:'Địa chỉ', full:true},
      {k:'company.phone', t:'text', l:'Điện thoại công ty'}, {k:'company.hotline', t:'text', l:'Hotline di động'}, {k:'company.hotlineLabel', t:'i18n', l:'Ghi chú hotline'}, {k:'company.email', t:'text', l:'Email'},
      {k:'company.hours', t:'i18n', l:'Giờ làm việc', full:true},
      {k:'company.whatsapp', t:'text', l:'WhatsApp (để trống nếu không dùng)'}, {k:'company.wechat', t:'text', l:'WeChat ID'},
      {k:'company.mapUrl', t:'text', l:'Link Google Maps', full:true}, {k:'company.mapImage', t:'image', l:'Ảnh bản đồ', full:true}]},
    {title:'Hồ sơ năng lực (PDF)', hint:'File PDF khách tải về khi bấm nút cạnh nút Liên hệ trên đầu trang (và ở chân trang). Khi có bản mới: bấm "Tải PDF lên" chọn file mới, rồi bấm "Lưu thay đổi". Nên giữ file dưới 40 MB.', fields:[
      {k:'profile.show', t:'bool', l:'Hiện nút tải hồ sơ'}, {k:'profile.updated', t:'date', l:'Ngày cập nhật'},
      {k:'profile.label', t:'i18n', l:'Chữ trên nút', full:true},
      {k:'profile.file', t:'file', l:'File PDF hiện tại', full:true}, {k:'profile.fileName', t:'text', l:'Tên file khi khách tải về', full:true}]},
    {title:'SEO & ngôn ngữ', hint:'Tiêu đề hiển thị trên tab trình duyệt và Google.', fields:[
      {k:'meta.siteTitle', t:'text', l:'Tiêu đề website', full:true}, {k:'meta.description', t:'textarea', l:'Mô tả ngắn', full:true},
      {k:'meta.defaultLang', t:'select', l:'Ngôn ngữ mặc định', opts:()=>[['en','English'],['vi','Tiếng Việt']]}]}]},
  {id:'hero', title:'Banner & số liệu nổi bật', icon:'★', cards:[
    {title:'Banner đầu trang', fields:[
      {k:'hero.title', t:'i18n-area', l:'Tiêu đề lớn', full:true}, {k:'hero.subtitle', t:'i18n-area', l:'Mô tả', full:true},
      {k:'hero.cta', t:'i18n', l:'Nút chính'}, {k:'hero.cta2', t:'i18n', l:'Nút phụ'}]},
    {title:'Ảnh nền banner (tự chuyển ảnh)', hint:'Nên dùng ảnh ngang, rộng ít nhất 1600px. Ảnh đầu tiên hiện trước.', fields:[{k:'hero.images', t:'list', img:'.', title:i => String(i).startsWith('data:') ? '(ảnh mới)' : String(i).split('/').pop(), add:() => '', item:[{k:'', t:'image', l:'Ảnh', full:true}]}]},
    {title:'Thẻ số liệu (dưới banner)', hint:'Nên giữ 6 ô để bố cục cân đối.', fields:[
      {k:'stats', t:'list', title:i => `${i.value} · ${i.label?.vi||''}`, add:() => ({value:'', label:L()}), item:[
        {k:'value', t:'text', l:'Con số (vd 25,000 m²)'}, {k:'label', t:'i18n', l:'Nhãn'}]}]}]},
  {id:'about', title:'Giới thiệu', icon:'✎', cards:[
    {title:'Giới thiệu công ty', fields:[{k:'about.body', t:'i18n-area', l:'Nội dung (xuống dòng 2 lần để tách đoạn)', full:true, rows:8}, {k:'about.image', t:'image', l:'Ảnh', full:true}]},
    {title:'Diện tích (m²)', fields:[{k:'about.areas', t:'list', title:i => `${i.label?.vi||''}: ${i.value} m²`, add:() => ({label:L(), value:0}), item:[{k:'label', t:'i18n', l:'Tên'}, {k:'value', t:'number', l:'Diện tích m²'}]}]},
    {title:'Sứ mệnh', fields:[{k:'about.mission', t:'list', title:i => i.vi || i.en, add:() => L(), item:[{k:'', t:'i18n-area', l:'Nội dung', full:true}]}]},
    {title:'Tầm nhìn', fields:[{k:'about.vision', t:'list', title:i => i.vi || i.en, add:() => L(), item:[{k:'', t:'i18n-area', l:'Nội dung', full:true}]}]}]},
  {id:'highlights', title:'Điểm mạnh & trích dẫn', icon:'◆', cards:[
    {title:'Điểm mạnh (Vì sao chọn BHAD)', hint:'Nên giữ 4 ô.', fields:[{k:'highlights', t:'list', title:i => i.title?.vi || i.title?.en, add:() => ({icon:'quality', title:L(), text:L()}), item:[
      {k:'icon', t:'select', l:'Biểu tượng', opts:() => [['jacket','Áo khoác'],['process','Quy trình'],['shield','Khiên / tuân thủ'],['scale','Nhà xưởng / quy mô'],['globe','Toàn cầu'],['needle','Kim may'],['quality','Huy chương / chất lượng'],['truck','Vận chuyển']]},
      {k:'title', t:'i18n', l:'Tiêu đề', full:true}, {k:'text', t:'i18n-area', l:'Mô tả', full:true}]}]},
    {title:'Dải trích dẫn (ảnh nền toàn màn hình)', fields:[{k:'quote.show', t:'bool', l:'Hiển thị'}, {k:'quote.text', t:'i18n-area', l:'Câu trích dẫn', full:true}, {k:'quote.author', t:'i18n', l:'Dòng ghi nguồn', full:true}, {k:'quote.image', t:'image', l:'Ảnh nền', full:true}]}]},
  {id:'leaders', title:'Ban lãnh đạo', icon:'☺', cards:[
    {title:'Ban lãnh đạo', fields:[{k:'leaders', t:'list', img:'photo', title:i => `${i.name} · ${i.role?.vi||''}`, add:() => ({name:'Họ tên', role:L(), phone:'', email:'', photo:'', show:true}), item:[
      {k:'name', t:'text', l:'Họ tên'}, {k:'role', t:'i18n', l:'Chức vụ'}, {k:'phone', t:'text', l:'Điện thoại'}, {k:'email', t:'text', l:'Email'},
      {k:'photo', t:'image', l:'Ảnh chân dung (vuông)', full:true}, {k:'show', t:'bool', l:'Hiển thị trên website'}]}]}]},
  {id:'capacity', title:'Năng lực & lao động', icon:'▤', cards:[
    {title:'Công suất', fields:[
      {k:'capacity.headline', t:'i18n', l:'Dòng công suất tổng', full:true}, {k:'capacity.unit', t:'i18n', l:'Đơn vị ghi chú dưới biểu đồ (vd: sp / năm)', full:true},
      {k:'capacity.items', t:'list', title:i => `${i.name?.vi||''}: ${Number(i.qty||0).toLocaleString('vi-VN')}`, add:() => ({name:L(), qty:0}), item:[{k:'name', t:'i18n', l:'Loại sản phẩm'}, {k:'qty', t:'number', l:'Số lượng'}]}]},
    {title:'Chuyền may', fields:[{k:'capacity.lines', t:'number', l:'Số chuyền'}, {k:'capacity.linesNote', t:'i18n', l:'Ghi chú', full:true}]},
    {title:'Lao động', fields:[
      {k:'capacity.laborTotal', t:'number', l:'Tổng lao động', sum:'capacity.labor.count'},
      {k:'capacity.labor', t:'list', title:i => `${i.name?.vi||''}: ${i.count}`, add:() => ({name:L(), count:0}), item:[{k:'name', t:'i18n', l:'Bộ phận'}, {k:'count', t:'number', l:'Số người'}]}]}]},
  {id:'markets', title:'Thị trường & thương hiệu', icon:'◔', cards:[
    {title:'Tỷ trọng thị trường (%)', check:'markets', fields:[{k:'markets', t:'list', title:i => `${i.name?.vi||''}: ${i.pct}%`, add:() => ({name:L(), pct:0}), item:[{k:'name', t:'i18n', l:'Thị trường'}, {k:'pct', t:'number', l:'%'}, {k:'color', t:'color', l:'Màu (tuỳ chọn)'}]}]},
    {title:'Thương hiệu', fields:[{k:'brands.intro', t:'i18n', l:'Câu giới thiệu', full:true}, {k:'brands.list', t:'list', l:'Thương hiệu (logo nên là ảnh nền trắng)', img:'logo', title:i => typeof i === 'string' ? i : i.name, add:() => ({name:'', logo:''}), item:[{k:'name', t:'text', l:'Tên thương hiệu', full:true}, {k:'logo', t:'image', l:'Logo (để trống thì hiện chữ)', full:true}]}]}]},
  {id:'process', title:'Quy trình sản xuất', icon:'➜', cards:[
    {title:'Các bước', fields:[{k:'process', t:'list', img:'image', title:i => i.title?.vi || i.title?.en, add:() => ({title:L(), text:L(), image:''}), item:[{k:'title', t:'i18n', l:'Tên bước', full:true}, {k:'text', t:'i18n-area', l:'Mô tả', full:true}, {k:'image', t:'image', l:'Ảnh', full:true}]}]}]},
  {id:'gallery', title:'Hình ảnh nhà xưởng', icon:'▦', cards:[
    {title:'Ảnh', fields:[{k:'gallery', t:'list', img:'image', filter:{cat:'category', opts:catOpts('galleryCategories')}, title:i => i.caption?.vi || i.caption?.en || '(chưa có chú thích)', sub:i => (C.galleryCategories||[]).find(c=>c.id===i.category)?.name?.vi, add:() => ({image:'', category:(C.galleryCategories||[])[0]?.id||'', caption:L()}), item:[
      {k:'image', t:'image', l:'Ảnh', full:true}, {k:'category', t:'select', l:'Nhóm', opts:catOpts('galleryCategories')}, {k:'caption', t:'i18n', l:'Chú thích', full:true}]}]},
    {title:'Nhóm ảnh', fields:[{k:'galleryCategories', t:'list', title:i => `${i.name?.vi||''} (${i.id})`, add:() => ({id:'nhom-moi', name:L('New group','Nhóm mới')}), item:[{k:'id', t:'text', l:'Mã nhóm (không dấu, không cách)'}, {k:'name', t:'i18n', l:'Tên nhóm'}]}]}]},
  {id:'machines', title:'Máy móc thiết bị', icon:'⚙', cards:[
    {title:'Danh sách máy', fields:[{k:'machines.items', t:'list', title:i => `${i.name?.vi||''}: ${i.qty}`, add:() => ({name:L(), qty:1}), item:[{k:'name', t:'i18n', l:'Tên máy', full:true}, {k:'qty', t:'number', l:'Số lượng'}]}]},
    {title:'Ảnh máy móc', fields:[{k:'machines.photos', t:'list', img:'image', title:i => i.caption?.vi || '', add:() => ({image:'', caption:L()}), item:[{k:'image', t:'image', l:'Ảnh', full:true}, {k:'caption', t:'i18n', l:'Chú thích', full:true}]}]}]},
  {id:'products', title:'Sản phẩm', icon:'◈', cards:[
    {title:'Sản phẩm', hint:'Bấm vào một sản phẩm để sửa. Sản phẩm "Nổi bật" được xếp lên đầu.', fields:[{k:'products', t:'list', img:'image', addTop:true, filter:{cat:'category', opts:catOpts('productCategories')}, title:i => i.name?.vi || i.name?.en || '(chưa đặt tên)',
      sub:i => [(C.productCategories||[]).find(c=>c.id===i.category)?.name?.vi, i.featured?'★ Nổi bật':''].filter(Boolean).join(' · '),
      off:i => i.show === false,
      add:() => ({id:'p'+Date.now().toString(36), name:L('New product','Sản phẩm mới'), category:(C.productCategories||[])[0]?.id||'', image:'', desc:L(), featured:false, show:true}), item:[
      {k:'image', t:'image', l:'Ảnh sản phẩm (nền trắng, ảnh vuông đẹp nhất)', full:true}, {k:'name', t:'i18n', l:'Tên sản phẩm', full:true},
      {k:'category', t:'select', l:'Nhóm', opts:catOpts('productCategories')}, {k:'featured', t:'bool', l:'Nổi bật'},
      {k:'desc', t:'i18n-area', l:'Mô tả ngắn (chất liệu, MOQ...) – tuỳ chọn', full:true}, {k:'show', t:'bool', l:'Hiển thị trên website'}]}]},
    {title:'Nhóm sản phẩm', fields:[{k:'productCategories', t:'list', title:i => `${i.name?.vi||''} (${i.id})`, add:() => ({id:'nhom-moi', name:L('New category','Nhóm mới')}), item:[{k:'id', t:'text', l:'Mã nhóm (không dấu, không cách)'}, {k:'name', t:'i18n', l:'Tên nhóm'}]}]}]},
  {id:'certificates', title:'Chứng nhận', icon:'✔', cards:[
    {title:'Chứng nhận', hint:'Ngày hết hạn chỉ hiện trên website khi còn hiệu lực. Chứng nhận hết hạn được đánh dấu đỏ ở đây.', fields:[{k:'certificates', t:'list', img:'image', title:i => i.name, sub:i => certBadgeText(i), off:i => i.show === false,
      add:() => ({name:'', level:L(), desc:L(), validUntil:'', image:'', show:true}), item:[
      {k:'name', t:'text', l:'Tên chứng nhận'}, {k:'validUntil', t:'date', l:'Hiệu lực đến (để trống nếu không có)'}, {k:'level', t:'i18n', l:'Cấp độ / loại', full:true},
      {k:'desc', t:'i18n-area', l:'Mô tả', full:true}, {k:'image', t:'image', l:'Ảnh giấy chứng nhận (tuỳ chọn)', full:true}, {k:'show', t:'bool', l:'Hiển thị trên website'}]}]}]},
  {id:'sections', title:'Tiêu đề & ẩn/hiện mục', icon:'☰', custom: sectionsEditor},
  {grp:'Hệ thống'},
  {id:'form', title:'Biểu mẫu liên hệ', icon:'✉', custom: formSettings},
  {id:'settings', title:'Cài đặt & sao lưu', icon:'⚑', custom: settings},
];
const SEC_NAMES = {about:'Giới thiệu', highlights:'Điểm mạnh', leaders:'Ban lãnh đạo', capacity:'Năng lực & lao động', markets:'Thị trường & thương hiệu', process:'Quy trình', facility:'Hình ảnh nhà xưởng', machines:'Máy móc', products:'Sản phẩm', certificates:'Chứng nhận', contact:'Liên hệ'};

/* ---------- utils ---------- */
function toast(msg, err){ const t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (err?' err':''); clearTimeout(t._h); t._h = setTimeout(() => t.className = 'toast', 3200); }
function markDirty(){ dirty = true; $('#save').disabled = false; $('#undo').disabled = false; }
function certState(c){ if (!c.validUntil) return 'none'; const [y,m,d] = c.validUntil.split('-').map(Number); const dt = new Date(y,m-1,d), now = new Date(); now.setHours(0,0,0,0);
  if (dt < now) return 'expired'; if ((dt - now) / 864e5 < 60) return 'soon'; return 'valid'; }
function certBadgeText(c){ return ({expired:'⚠ Đã hết hạn '+c.validUntil, soon:'Sắp hết hạn '+c.validUntil, valid:'Còn hiệu lực đến '+c.validUntil, none:''})[certState(c)]; }
/* ---------- GitHub backend ---------- */
const GH_KEY = 'bhad_gh';
let GH = null, SHA = null;
const PREVIEW = {};                       // uploaded-but-not-yet-deployed images: path -> dataURL
const prev = v => PREVIEW[v] || v || '';
const b64enc = str => { const bytes = new TextEncoder().encode(str); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); };
const b64dec = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g,'')), c => c.charCodeAt(0)));
async function gh(path, opt = {}){
  const r = await fetch(`https://api.github.com/repos/${GH.owner}/${GH.repo}${path}`, {...opt, headers:{'Accept':'application/vnd.github+json','Authorization':'Bearer ' + GH.token,'X-GitHub-Api-Version':'2022-11-28', ...(opt.body?{'Content-Type':'application/json'}:{})}});
  if (r.status === 204) return {};
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.message || ('HTTP ' + r.status)); e.code = r.status; throw e; }
  return j;
}
async function ghGetFile(path, ref){ const j = await gh(`/contents/${path}?ref=${encodeURIComponent(ref || GH.branch)}&t=${Date.now()}`); return j; }
async function ghPutFile(path, b64, message, sha){ return gh(`/contents/${path}`, {method:'PUT', body: JSON.stringify({message, content: b64, branch: GH.branch, ...(sha?{sha}:{})})}); }
const ERR = {'Bad credentials':'Token không đúng hoặc đã hết hạn', 'Not Found':'Không tìm thấy kho (repository) hoặc token không có quyền truy cập', file_too_large:'Ảnh quá lớn (tối đa 15 MB)'};
const errMsg = e => ERR[e.message] || e.message;

function readFileAsDataUrl(file){ return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file); }); }
function resizeToDataUrl(file, max=1800){
  return new Promise((res, rej) => {
    const im = new Image(), url = URL.createObjectURL(file);
    im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas');
      c.width = Math.round(im.width*k); c.height = Math.round(im.height*k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0,0,c.width,c.height);
      g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .85)); };
    im.onerror = () => rej(new Error('Không đọc được ảnh')); im.src = url;
  });
}
async function uploadPdf(file){
  if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') throw new Error('Chỉ nhận file PDF');
  if (file.size > 40 * 1024 * 1024) throw new Error('File PDF quá lớn (tối đa 40 MB). Hãy nén file trước khi tải lên.');
  if (MODE !== 'github') { const u = URL.createObjectURL(file); PREVIEW[u] = u; return u; }
  const dataUrl = await readFileAsDataUrl(file);
  const d = new Date(), stamp = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  const path = `assets/files/BHAD-Profile-${stamp}-${Math.random().toString(36).slice(2,6)}.pdf`;
  await ghPutFile(path, dataUrl.split(',')[1], 'Tải hồ sơ PDF: ' + path);
  return path;
}
async function uploadImage(file){
  if (file.size > 15 * 1024 * 1024) throw new Error('file_too_large');
  const keepPng = file.type === 'image/png' && file.size < 1.5e6;     // logos / transparent images stay PNG
  const dataUrl = keepPng ? await readFileAsDataUrl(file) : await resizeToDataUrl(file, MODE === 'demo' ? 1400 : 1800);
  if (MODE !== 'github') return dataUrl;
  const base = (file.name.replace(/\.[^.]+$/, '').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'anh').slice(0, 40);
  const d = new Date(), ym = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
  const path = `uploads/${ym}/${base}-${Math.random().toString(36).slice(2,7)}.${keepPng ? 'png' : 'jpg'}`;
  await ghPutFile(path, dataUrl.split(',')[1], 'Tải ảnh: ' + path);
  PREVIEW[path] = dataUrl;
  return path;
}

/* ---------- field rendering ---------- */
function fieldHTML(f, val, id){
  const lab = f.l ? `<span>${esc(f.l)}</span>` : '';
  const cls = 'f' + (f.full || ['i18n-area','lines','image'].includes(f.t) && f.full !== false ? ' full' : '');
  switch (f.t) {
    case 'text': case 'date': return `<label class="${cls}">${lab}<input type="${f.t}" data-id="${id}" value="${esc(val)}"></label>`;
    case 'number': return `<label class="${cls}">${lab}<input type="number" step="any" data-id="${id}" data-num="1" value="${esc(val)}">${f.sum?`<button type="button" class="b b-sm" data-sum="${id}">Tính bằng tổng các bộ phận</button>`:''}</label>`;
    case 'color': return `<label class="${cls}">${lab}<div class="row" style="display:flex;gap:8px"><input type="color" data-id="${id}" value="${esc(val||'#1446c4')}"><button type="button" class="b b-sm" data-clear="${id}">Mặc định</button></div></label>`;
    case 'textarea': return `<label class="${cls}">${lab}<textarea data-id="${id}" rows="${f.rows||3}">${esc(val)}</textarea></label>`;
    case 'lines': return `<label class="${cls}">${lab}<textarea data-id="${id}" data-lines="1" rows="${f.rows||8}">${esc((val||[]).join('\n'))}</textarea></label>`;
    case 'bool': return `<label class="f chk"><input type="checkbox" data-id="${id}" ${val?'checked':''}> ${esc(f.l)}</label>`;
    case 'select': { const o = f.opts(); return `<label class="${cls}">${lab}<select data-id="${id}">${o.map(([v,n]) => `<option value="${esc(v)}" ${v===val?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`; }
    case 'i18n': case 'i18n-area': { const v = val || {}; const tag = f.t === 'i18n' ? (lg => `<input data-id="${id}" data-lg="${lg}" value="${esc(v[lg])}" placeholder="${lg==='en'?'English':'Tiếng Việt'}">`) : (lg => `<textarea data-id="${id}" data-lg="${lg}" rows="${f.rows||3}" placeholder="${lg==='en'?'English':'Tiếng Việt'}">${esc(v[lg])}</textarea>`);
      return `<div class="${cls}">${lab}<div class="i18n"><div>${tag('en')}<em>EN</em></div><div>${tag('vi')}<em>VI</em></div></div></div>`; }
    case 'image': return `<div class="${cls}">${lab}<div class="img-f"><div class="pv" data-pv="${id}" style="background-image:url('${esc(prev(val))}')"></div><div><div class="row"><input data-id="${id}" value="${esc(String(val||'').startsWith('data:')?'(ảnh đã tải lên)':val)}" ${String(val||'').startsWith('data:')?'readonly':''} placeholder="Đường dẫn ảnh"><label class="b">Tải ảnh lên<input type="file" accept="image/*" data-up="${id}" hidden></label></div></div></div></div>`;
    case 'file': { const v = String(val||''), shown = v.startsWith('blob:') ? '(file mới, chỉ xem thử ở chế độ demo)' : v;
      return `<div class="${cls}">${lab}<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input data-id="${id}" value="${esc(shown)}" ${v.startsWith('blob:')?'readonly':''} placeholder="Đường dẫn file PDF" style="flex:1;min-width:220px">${v?`<a class="b" data-fl="${id}" href="${esc(v)}" target="_blank" rel="noopener">Xem file ↗</a>`:''}<label class="b b-pri">Tải PDF lên<input type="file" accept="application/pdf,.pdf" data-upf="${id}" hidden></label></div></div>`; }
    case 'list': return listHTML(f, val || [], id);
  }
  return '';
}

/* registry of bound fields: id -> {path, f} where path is array of keys */
let REG = {}, seq = 0;
function reg(path, f){ const id = 'x' + (++seq); REG[id] = {path, f}; return id; }
const getA = path => path.reduce((a,k) => a == null ? a : (k === '' ? a : a[k]), C);
function setA(path, v){ const ks = path.filter(k => k !== ''); let a = C; ks.slice(0,-1).forEach(k => a = a[k]); a[ks.at(-1)] = v; }
const splitK = k => k === '' ? [] : k.split('.');

function listHTML(f, arr, id){
  const st = f._state || (f._state = {q:'', cat:''});
  const tools = (f.filter || arr.length > 8) ? `<div class="list-tools"><input type="search" placeholder="Tìm…" data-lq="${id}" value="${esc(st.q)}">${f.filter?`<select data-lc="${id}"><option value="">Tất cả nhóm</option>${f.filter.opts().map(([v,n]) => `<option value="${esc(v)}" ${st.cat===v?'selected':''}>${esc(n)}</option>`).join('')}</select>`:''}<span class="badge">${arr.length} mục</span></div>` : '';
  const addBtn = `<button type="button" class="b b-pri b-sm" data-add="${id}">+ Thêm</button>`;
  const items = arr.map((it, i) => {
    const title = String(f.title?.(it) ?? ('#' + (i+1)));
    if (st.q && !JSON.stringify(it).toLowerCase().includes(st.q.toLowerCase())) return '';
    if (st.cat && f.filter && it[f.filter.cat] !== st.cat) return '';
    const sub = f.sub?.(it) || '';
    const red = f.k === 'certificates' && certState(it) === 'expired';
    return `<details class="it${f.off?.(it)?' off':''}" data-list="${id}" data-i="${i}"><summary>${f.img?`<span class="th" style="background-image:url('${esc(prev(f.img==='.'?it:it[f.img]))}')"></span>`:''}<span class="tt">${esc(title)}${sub?`<small${red?' class="warn"':''}>${esc(sub)}</small>`:''}</span>
      <span class="acts"><button type="button" class="b" data-mv="-1" title="Lên">↑</button><button type="button" class="b" data-mv="1" title="Xuống">↓</button><button type="button" class="b" data-dup title="Nhân bản">⧉</button><button type="button" class="b b-danger" data-del title="Xoá">✕</button></span></summary><div class="body"></div></details>`;
  }).join('');
  let check = '';
  if (f.k === 'markets') { const s = arr.reduce((a,m) => a + (+m.pct||0), 0); check = s === 100 ? `<span class="ok-t">Tổng = 100%</span>` : `<span class="warn">Tổng hiện là ${s}%, nên bằng 100%</span>`; }
  return `<div class="f full">${f.l?`<span>${esc(f.l)}</span>`:''}${f.addTop?`<div class="list-foot" style="margin:0 0 10px">${addBtn}</div>`:''}${tools}<div class="list">${items || '<p class="hint">Chưa có mục nào.</p>'}</div><div class="list-foot">${f.addTop?'':addBtn}${check}</div></div>`;
}

function renderFields(fields, basePath){
  return `<div class="grid">${fields.map(f => { const path = basePath.concat(splitK(f.k)); const id = reg(path, f); return fieldHTML(f, getA(path), id); }).join('')}</div>`;
}

function renderSection(){
  REG = {}; seq = 0;
  const s = SECTIONS.find(x => x.id === cur);
  $('#secTitle').textContent = s.title;
  document.querySelectorAll('#menu button[data-s]').forEach(b => b.classList.toggle('on', b.dataset.s === cur));
  const box = $('#content');
  if (s.custom) { s.custom(box); return; }
  box.innerHTML = s.cards.map(c => `<div class="card"><h2>${esc(c.title)}</h2>${c.hint?`<p class="hint">${esc(c.hint)}</p>`:'<p class="hint"></p>'}${renderFields(c.fields, [])}</div>`).join('');
}

/* open list item -> render its body lazily */
document.addEventListener('toggle', e => {
  const d = e.target; if (!d.matches?.('details.it') || !d.open) return;
  const L = REG[d.dataset.list]; const body = d.querySelector('.body');
  if (!body.dataset.done) { body.innerHTML = renderFields(L.f.item, L.path.concat([+d.dataset.i])); body.dataset.done = 1; }
}, true);

/* ---------- events (delegated) ---------- */
function onInput(e){
  const el = e.target, id = el.dataset.id; if (!id || !REG[id]) return;
  const {path, f} = REG[id];
  let v;
  if (el.type === 'checkbox') v = el.checked;
  else if (el.dataset.num) v = el.value === '' ? 0 : Number(el.value);
  else if (el.dataset.lines) v = el.value.split('\n').map(s => s.trim()).filter(Boolean);
  else if (el.dataset.lg) { const o = clone(getA(path) || {en:'',vi:''}); o[el.dataset.lg] = el.value; v = o; }
  else v = el.value;
  if (path.length === 0) return;
  setA(path, v); markDirty();
  if (f.t === 'image') { const pv = document.querySelector(`[data-pv="${id}"]`); if (pv) pv.style.backgroundImage = `url('${prev(v)}')`; }
  // live-update the summary line of the parent list item
  const det = el.closest('details.it');
  if (det) { const L = REG[det.dataset.list], it = getA(L.path)[+det.dataset.i];
    const tt = det.querySelector(':scope > summary .tt'); const sub = L.f.sub?.(it) || '';
    tt.innerHTML = esc(String(L.f.title?.(it) ?? '')) + (sub ? `<small>${esc(sub)}</small>` : '');
    if (L.f.img) det.querySelector(':scope > summary .th').style.backgroundImage = `url('${prev(L.f.img==='.'?it:it[L.f.img])}')`;
    det.classList.toggle('off', !!L.f.off?.(it)); }
}
document.addEventListener('input', onInput);
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.up) {
    const file = el.files[0]; if (!file) return; const id = el.dataset.up, {path} = REG[id];
    try { toast('Đang tải ảnh…'); const p = await uploadImage(file); setA(path, p); markDirty();
      const inp = document.querySelector(`input[data-id="${id}"]`); inp.value = p.startsWith('data:') ? '(ảnh đã tải lên)' : p; inp.readOnly = p.startsWith('data:');
      document.querySelector(`[data-pv="${id}"]`).style.backgroundImage = `url('${prev(p)}')`;
      const det = el.closest('details.it'); if (det) { const L = REG[det.dataset.list]; if (L.f.img) det.querySelector(':scope > summary .th').style.backgroundImage = `url('${prev(p)}')`; }
      toast(MODE === 'github' ? 'Đã tải ảnh lên GitHub. Nhớ bấm "Lưu thay đổi".' : 'Đã thêm ảnh. Nhớ bấm "Lưu thay đổi".'); }
    catch(err) { toast('Lỗi tải ảnh: ' + errMsg(err), true); }
    el.value = ''; return;
  }
  if (el.dataset.upf) {
    const file = el.files[0]; if (!file) return; const id = el.dataset.upf, {path} = REG[id];
    try { toast(`Đang tải PDF lên (${(file.size/1048576).toFixed(1)} MB)…`); const p = await uploadPdf(file); setA(path, p);
      const base = path.slice(0, -1); try { setA([...base, 'updated'], new Date().toISOString().slice(0,10)); } catch(_) {}
      markDirty(); renderSection();
      toast(MODE === 'github' ? 'Đã tải PDF lên GitHub. Bấm "Lưu thay đổi" để nút tải dùng file mới.' : 'Chế độ demo: file chỉ xem thử, không lưu được. Kết nối GitHub để thay file thật.'); }
    catch(err) { toast('Lỗi tải PDF: ' + errMsg(err), true); }
    el.value = ''; return;
  }
  if (el.dataset.lc) { REG[el.dataset.lc].f._state.cat = el.value; renderSection(); }
  if (el.matches('select[data-id]')) onInput(e);
});
document.addEventListener('keyup', e => { const el = e.target; if (el.dataset?.lq) { clearTimeout(el._t); el._t = setTimeout(() => { REG[el.dataset.lq].f._state.q = el.value; renderSection(); const n = document.querySelector('[data-lq]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); } });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.add) { const L = REG[b.dataset.add]; const arr = getA(L.path) || []; const item = L.f.add();
    if (L.f.addTop) arr.unshift(item); else arr.push(item); setA(L.path, arr); markDirty(); renderSection();
    const idx = L.f.addTop ? 0 : arr.length - 1; L.f._state.q = ''; L.f._state.cat = '';
    const det = [...document.querySelectorAll('details.it')].find(d => REG[d.dataset.list]?.f === L.f && +d.dataset.i === idx); if (det) { det.open = true; det.scrollIntoView({block:'center'}); }
    return; }
  if (b.dataset.sum) { const {path, f} = REG[b.dataset.sum]; const [lp, key] = [f.sum.split('.').slice(0,-1).join('.'), f.sum.split('.').at(-1)];
    const total = (getP(C, lp) || []).reduce((a,x) => a + (+x[key]||0), 0); setA(path, total); markDirty(); renderSection(); toast('Tổng = ' + total); return; }
  if (b.dataset.clear) { const {path} = REG[b.dataset.clear]; const ks = path.slice(); const last = ks.pop(); delete getA(ks)[last]; markDirty(); renderSection(); return; }
  const det = b.closest('details.it'); if (!det || !b.closest('.acts')) return;
  e.preventDefault();
  const L = REG[det.dataset.list], arr = getA(L.path), i = +det.dataset.i;
  if (b.dataset.mv) { const j = i + Number(b.dataset.mv); if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; }
  else if (b.hasAttribute('data-dup')) { const c = clone(arr[i]); if (c.id) c.id = 'p' + Date.now().toString(36); arr.splice(i+1, 0, c); }
  else if (b.hasAttribute('data-del')) { const name = String(L.f.title?.(arr[i]) || 'mục này'); if (det.dataset.confirm !== '1') { det.dataset.confirm = '1'; b.textContent = 'Xoá?'; b.style.width = 'auto'; b.style.padding = '0 8px'; setTimeout(() => { if (b.isConnected) { det.dataset.confirm = ''; b.textContent = '✕'; b.style = ''; } }, 3000); return; }
    arr.splice(i, 1); toast('Đã xoá: ' + name); }
  markDirty(); renderSection();
});

/* ---------- custom sections ---------- */
function dashboard(box){
  const P = C.products || [], certs = C.certificates || [];
  const alerts = [];
  if (MODE === 'demo') alerts.push(['', 'Đang chạy ở chế độ demo: thay đổi chỉ lưu trong trình duyệt này. Kết nối GitHub để lưu thật lên website.']);
  if (MODE === 'github') alerts.push(['green', `Đã kết nối GitHub: ${GH.owner}/${GH.repo} (nhánh ${GH.branch}). Sau khi lưu, website cập nhật sau khoảng 1–2 phút.`]);
  if (!C.inquiry?.endpoint) alerts.push(['', 'Biểu mẫu liên hệ đang mở ứng dụng email của khách. Có thể cài dịch vụ nhận form trong mục "Biểu mẫu liên hệ" để nhận yêu cầu thẳng vào email.']);
  certs.forEach(c => { const s = certState(c); if (s === 'expired' && c.show !== false) alerts.push(['red', `Chứng nhận ${c.name} đã hết hạn (${c.validUntil}) nhưng vẫn đang hiển thị. Cập nhật chứng nhận mới hoặc tắt hiển thị.`]); if (s === 'soon') alerts.push(['', `Chứng nhận ${c.name} sắp hết hạn (${c.validUntil}).`]); });
  const mk = (C.markets||[]).reduce((a,m) => a + (+m.pct||0), 0); if (mk !== 100) alerts.push(['', `Tổng tỷ trọng thị trường đang là ${mk}%.`]);
  const lab = (C.capacity?.labor||[]).reduce((a,x) => a + (+x.count||0), 0); if (lab !== +C.capacity?.laborTotal) alerts.push(['', `Tổng lao động (${C.capacity?.laborTotal}) khác tổng các bộ phận (${lab}).`]);
  if (!alerts.length) alerts.push(['green', 'Không có cảnh báo nào.']);
  const k = (n, l) => `<div class="kpi"><b>${n}</b><span>${l}</span></div>`;
  box.innerHTML = `<div class="kpis">${k(P.filter(p=>p.show!==false).length + '/' + P.length, 'Sản phẩm đang hiển thị')}${k((C.gallery||[]).length, 'Ảnh nhà xưởng')}${k((C.machines?.items||[]).reduce((a,i)=>a+(+i.qty||0),0), 'Tổng số máy')}${k(certs.filter(c=>c.show!==false).length, 'Chứng nhận hiển thị')}</div>
  <div class="card"><h2>Lượt truy cập website</h2><p class="hint">Đếm từ khi gắn bộ đếm (05/12/2026). Mỗi lần mở trang trong một phiên trình duyệt tính 1 lượt.</p><div class="kpis" id="visitKpis" style="margin:0"><div class="kpi"><span>Đang tải…</span></div></div></div>
  <div class="card"><h2>Cần chú ý</h2><p class="hint"></p><ul class="alerts">${alerts.map(([c,t]) => `<li class="${c}">${esc(t)}</li>`).join('')}</ul></div>
  <div class="card"><h2>Hướng dẫn nhanh</h2><p class="hint">Chọn mục ở menu bên trái, sửa nội dung, rồi bấm <b>Lưu thay đổi</b>. Mỗi chữ có 2 ô: EN (tiếng Anh, khách nước ngoài xem mặc định) và VI (tiếng Việt). Mở "Xem website" ở tab mới để kiểm tra; tải lại tab đó sau khi lưu.</p></div>`;
  loadVisits();
}

async function loadVisits(){
  const el = document.getElementById('visitKpis'); if (!el) return;
  const day = 'day-' + new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh'}).format(new Date()).replace(/-/g,'');
  const get = async k => { try { const r = await fetch(`https://abacus.jasoncameron.dev/get/bhad-garment-maybhad/${k}`); if (!r.ok) return 0; return +(await r.json()).value || 0; } catch(e) { return null; } };
  const [v, u, d] = await Promise.all([get('views'), get('visitors'), get(day)]);
  if (v === null) { el.innerHTML = '<p class="hint">Không tải được số liệu (có thể do mạng). Thử lại sau.</p>'; return; }
  const k = (n, l) => `<div class="kpi"><b>${Number(n).toLocaleString('vi-VN')}</b><span>${l}</span></div>`;
  el.innerHTML = k(v, 'Tổng lượt truy cập') + k(u, 'Khách truy cập (không trùng)') + k(d, 'Lượt truy cập hôm nay');
}

function sectionsEditor(box){
  if (!C.sections) C.sections = {};
  Object.keys(SEC_NAMES).forEach(k => { if (!C.sections[k]) C.sections[k] = {show:true, title:L(), intro:L()}; });
  box.innerHTML = `<div class="card"><h2>Các mục trên trang chủ</h2><p class="hint">Bỏ chọn "Hiển thị" để ẩn cả mục khỏi website (và khỏi menu).</p>${Object.keys(SEC_NAMES).map(k =>
    `<div class="card" style="margin:0 0 10px"><h2>${esc(SEC_NAMES[k])}</h2><p class="hint"></p>${renderFields([{k:'show', t:'bool', l:'Hiển thị'}, {k:'title', t:'i18n', l:'Tiêu đề mục', full:true}, {k:'intro', t:'i18n-area', l:'Câu dẫn', full:true, rows:2}], ['sections', k])}</div>`).join('')}</div>`;
}

function formSettings(box){
  if (!C.inquiry) C.inquiry = {enabled:true, endpoint:'', notifyEmail:''};
  box.innerHTML = `<div class="card"><h2>Biểu mẫu "Gửi yêu cầu"</h2><p class="hint">GitHub Pages không có máy chủ nên không tự gửi email được. Có 2 cách:</p>
    <ul class="alerts" style="margin-bottom:16px"><li class="green"><b>Cách đơn giản (mặc định):</b> để trống ô bên dưới. Khi khách bấm gửi, máy khách mở email soạn sẵn gửi tới địa chỉ email công ty.</li>
    <li class="green"><b>Cách chuyên nghiệp:</b> dán link <code>https://formsubmit.co/ajax/EMAIL-CÔNG-TY</code> (dịch vụ FormSubmit miễn phí, lần đầu cần bấm nút kích hoạt trong email FormSubmit gửi tới) hoặc link Formspree dạng <code>https://formspree.io/f/xxxxxxx</code> vào ô bên dưới. Yêu cầu của khách sẽ tự gửi vào email công ty, khách không cần mở ứng dụng email.</li></ul>
    ${renderFields([{k:'inquiry.enabled', t:'bool', l:'Hiển thị biểu mẫu trên website'}, {k:'inquiry.endpoint', t:'text', l:'Link nhận form (FormSubmit hoặc Formspree) – để trống nếu dùng cách đơn giản', full:true}], [])}</div>`;
}

function settings(box){
  box.innerHTML = `
  ${MODE === 'github' ? `<div class="card"><h2>Kết nối GitHub</h2><p class="hint">Kho: <b>${esc(GH.owner)}/${esc(GH.repo)}</b>, nhánh <b>${esc(GH.branch)}</b>. Token chỉ lưu trong trình duyệt này.</p><div class="list-foot"><a class="b" href="https://github.com/${esc(GH.owner)}/${esc(GH.repo)}" target="_blank" rel="noopener">Mở kho trên GitHub ↗</a><a class="b" href="https://github.com/${esc(GH.owner)}/${esc(GH.repo)}/actions" target="_blank" rel="noopener">Xem tiến trình cập nhật ↗</a><button class="b b-danger" type="button" id="disc">Ngắt kết nối trên máy này</button></div></div>
  <div class="card"><h2>Lịch sử thay đổi</h2><p class="hint">Mỗi lần lưu là một phiên bản trên GitHub. Bấm "Mở lại" để nạp phiên bản cũ, kiểm tra, rồi bấm "Lưu thay đổi" nếu muốn quay về bản đó.</p><div id="bk">Đang tải…</div></div>` : ''}
  <div class="card"><h2>Xuất / nhập dữ liệu</h2><p class="hint">Tải file nội dung về máy để lưu trữ, hoặc nhập lại từ file đã xuất.</p>
    <div class="list-foot"><button class="b" type="button" id="exp">Tải file content.json</button><button class="b" type="button" id="cpy">Sao chép JSON</button><label class="b">Nhập từ file…<input type="file" accept=".json,application/json" id="imp" hidden></label></div></div>
  ${MODE === 'demo' ? `<div class="card"><h2>Chế độ demo</h2><p class="hint">Xoá các thay đổi đã lưu trong trình duyệt và quay về nội dung gốc.</p><div class="list-foot"><button class="b b-danger" type="button" id="reset">Khôi phục nội dung gốc</button><button class="b b-pri" type="button" id="toGh">Kết nối GitHub</button></div></div>` : ''}`;
  const json = () => JSON.stringify(C, null, 1);
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json()], {type:'application/json'})); a.download = 'content.json'; document.body.appendChild(a); a.click(); a.remove(); };
  $('#cpy').onclick = async () => { try { await navigator.clipboard.writeText(json()); toast('Đã sao chép'); } catch(e) { toast('Trình duyệt chặn sao chép', true); } };
  $('#imp').onchange = async e => { try { const c = JSON.parse(await e.target.files[0].text()); if (!c.company) throw new Error('File không đúng định dạng'); C = c; markDirty(); toast('Đã nhập. Bấm "Lưu thay đổi" để áp dụng.'); } catch(err) { toast(err.message, true); } };
  if ($('#reset')) $('#reset').onclick = async () => { if ($('#reset').textContent !== 'Bấm lần nữa để xác nhận') { $('#reset').textContent = 'Bấm lần nữa để xác nhận'; return; } store.del(DEMO_KEY); await loadContent(); toast('Đã khôi phục nội dung gốc'); go('dashboard'); };
  if ($('#toGh')) $('#toGh').onclick = () => showLogin();
  if (MODE === 'github') {
    $('#disc').onclick = () => { if ($('#disc').textContent !== 'Xác nhận ngắt kết nối') { $('#disc').textContent = 'Xác nhận ngắt kết nối'; return; } store.del(GH_KEY); dirty = false; location.reload(); };
    gh(`/commits?path=data/content.json&sha=${encodeURIComponent(GH.branch)}&per_page=30`).then(list => {
      $('#bk').innerHTML = list.length ? `<table class="t"><tbody>${list.map(c => `<tr><td>${esc(new Date(c.commit.author.date).toLocaleString('vi-VN'))}</td><td>${esc(c.commit.message.split('\n')[0])}</td><td><button class="b b-sm" type="button" data-rs="${esc(c.sha)}">Mở lại</button></td></tr>`).join('')}</tbody></table>` : '<p class="hint">Chưa có lịch sử.</p>';
      $('#bk').querySelectorAll('[data-rs]').forEach(b => b.onclick = async () => { try { const f = await ghGetFile('data/content.json', b.dataset.rs); C = JSON.parse(b64dec(f.content)); markDirty(); toast('Đã mở phiên bản cũ. Bấm "Lưu thay đổi" để áp dụng, hoặc "Hoàn tác" để bỏ.'); go('dashboard'); } catch(err) { toast(errMsg(err), true); } });
    }).catch(err => $('#bk').textContent = errMsg(err));
  }
}

/* ---------- load / save ---------- */
async function loadContent(){
  let c = null;
  if (MODE === 'github') { const f = await ghGetFile('data/content.json'); SHA = f.sha; c = JSON.parse(b64dec(f.content)); }
  else { const s = store.get(DEMO_KEY); if (s) try { c = JSON.parse(s); } catch(e){} }
  if (!c) { const r = await fetch('data/content.json?v=' + Date.now(), {cache:'no-store'}); c = await r.json(); }
  C = c; ORIG = JSON.stringify(c); dirty = false; $('#save').disabled = true; $('#undo').disabled = true;
}
async function save(){
  const btn = $('#save'); btn.disabled = true; btn.textContent = 'Đang lưu…';
  try {
    if (MODE === 'github') {
      const body = b64enc(JSON.stringify(C, null, 1) + '\n'), msg = 'Cập nhật nội dung website ' + new Date().toLocaleString('vi-VN');
      try { SHA = (await ghPutFile('data/content.json', body, msg, SHA)).content.sha; }
      catch(err) { if (err.code !== 409 && err.code !== 422) throw err; SHA = (await ghGetFile('data/content.json')).sha; SHA = (await ghPutFile('data/content.json', body, msg, SHA)).content.sha; }
    } else { try { store.set(DEMO_KEY, JSON.stringify(C)); } catch(e) { throw new Error('Bộ nhớ trình duyệt đầy hoặc bị chặn (ảnh tải lên quá nhiều). Chế độ demo có giới hạn khoảng 5 MB.'); } }
    ORIG = JSON.stringify(C); dirty = false; $('#undo').disabled = true;
    toast(MODE === 'github' ? 'Đã lưu lên GitHub. Website sẽ cập nhật sau khoảng 1–2 phút.' : 'Đã lưu (demo, trong trình duyệt này).');
    if (cur === 'dashboard') renderSection();
  } catch(err) { btn.disabled = false; toast('Không lưu được: ' + errMsg(err), true); }
  btn.textContent = 'Lưu thay đổi';
}

function go(id){ cur = id; renderSection(); $('#side').classList.remove('open'); scrollTo(0,0); try { history.replaceState(null, '', '#' + id); } catch(e){} }

function buildMenu(){
  $('#menu').innerHTML = SECTIONS.map(s => s.grp ? `<div class="grp">${esc(s.grp)}</div>` : `<button type="button" data-s="${s.id}"><span>${s.icon}</span>${esc(s.title)}</button>`).join('');
  $('#menu').onclick = e => { const b = e.target.closest('button[data-s]'); if (b) go(b.dataset.s); };
}

function guessRepo(){
  const h = location.hostname, seg = location.pathname.split('/').filter(Boolean);
  if (h.endsWith('.github.io')) { const owner = h.replace('.github.io',''); const repo = seg.length > 1 || (seg[0] && !seg[0].includes('.')) ? seg[0] : h; return {owner, repo}; }
  return {owner:'maybhad', repo:'maybhad.github.io'};
}
function showLogin(){
  const g = {...guessRepo(), ...(JSON.parse(store.get(GH_KEY) || 'null') || {})};
  $('#ghOwner').value = g.owner || ''; $('#ghRepo').value = g.repo || ''; $('#ghBranch').value = g.branch || 'main'; $('#ghToken').value = '';
  $('#app').hidden = true; $('#login').hidden = false; (g.owner ? $('#ghToken') : $('#ghOwner')).focus();
}
async function startApp(){
  $('#login').hidden = true; $('#app').hidden = false;
  $('#mode').textContent = MODE === 'github' ? `GitHub: ${GH.owner}/${GH.repo}` : 'Chế độ demo';
  $('#mode').className = 'mode' + (MODE === 'demo' ? ' demo' : '');
  $('#logout').hidden = MODE !== 'github';
  $('#demoNote').hidden = MODE !== 'demo';
  $('#demoNote').innerHTML = 'Chế độ demo: thay đổi chỉ lưu tạm trong trình duyệt này (trang website mở trên cùng trình duyệt sẽ hiển thị theo). <button class="b b-sm" type="button" id="noteGh">Kết nối GitHub để lưu thật</button>';
  $('#noteGh').onclick = showLogin;
  await loadContent();
  buildMenu();
  const h = location.hash.slice(1); cur = SECTIONS.some(s => s.id === h) ? h : 'dashboard';
  renderSection();
}

$('#save').onclick = save;
$('#undo').onclick = () => { C = JSON.parse(ORIG); dirty = false; $('#save').disabled = true; $('#undo').disabled = true; renderSection(); toast('Đã hoàn tác các thay đổi chưa lưu'); };
$('#menuT').onclick = () => $('#side').classList.toggle('open');
$('#logout').onclick = () => { if (dirty) { toast('Bạn còn thay đổi chưa lưu', true); return; } const c = JSON.parse(store.get(GH_KEY) || '{}'); delete c.token; store.set(GH_KEY, JSON.stringify(c)); location.reload(); };
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (dirty) save(); } });
addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
$('#loginForm').onsubmit = async e => {
  e.preventDefault(); const msg = $('#loginMsg'); msg.textContent = 'Đang kiểm tra…';
  GH = {owner: $('#ghOwner').value.trim(), repo: $('#ghRepo').value.trim(), branch: $('#ghBranch').value.trim() || 'main', token: $('#ghToken').value.trim()};
  try {
    const repo = await gh('');
    if (!repo.permissions?.push) throw new Error('Token này chỉ có quyền đọc. Hãy cấp quyền "Contents: Read and write".');
    await ghGetFile('data/content.json');
    try { store.set(GH_KEY, JSON.stringify(GH)); } catch(err) {}
    MODE = 'github'; msg.textContent = ''; startApp();
  } catch(err) { GH = null; msg.textContent = errMsg(err); }
};
$('#demoBtn').onclick = () => { MODE = 'demo'; startApp(); };

(async () => {
  const saved = JSON.parse(store.get(GH_KEY) || 'null');
  if (saved?.token) {
    GH = saved;
    try { await gh(''); MODE = 'github'; return startApp(); } catch(e) { GH = null; }
  }
  showLogin();
})();
}
