(()=>{'use strict';
const THEME_KEY='naufal_farma_theme',THRESHOLD_KEY='naufal_farma_stock_threshold',SHORTCUT_KEY='naufal_farma_shortcut_usage';
const $=id=>document.getElementById(id),money=n=>'Rp '+Number(n||0).toLocaleString('id-ID');
const safe=(fn,fallback)=>{try{return fn()}catch(e){return fallback}};
function get(k,d){return safe(()=>localStorage.getItem(k),d)||d}
function set(k,v){safe(()=>localStorage.setItem(k,v),null)}
function threshold(){const n=Number(get(THRESHOLD_KEY,'5'));return Number.isFinite(n)&&n>=0?n:5}
function applyTheme(pref){
 const mode=pref==='system'?(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):pref;
 document.documentElement.dataset.theme=mode;document.documentElement.style.colorScheme=mode;
 document.querySelectorAll('[data-theme-toggle]').forEach(b=>{b.setAttribute('aria-pressed',String(mode==='dark'));b.innerHTML=(mode==='dark'?'☀':'◐')+' &nbsp; '+(mode==='dark'?'Mode Terang':'Mode Gelap')});
}
function toggleTheme(){const next=(document.documentElement.dataset.theme||'light')==='dark'?'light':'dark';set(THEME_KEY,next);applyTheme(next)}
function todayKey(){const d=new Date();return [String(d.getDate()).padStart(2,'0'),String(d.getMonth()+1).padStart(2,'0'),d.getFullYear()].join('/')}
function salesToday(){if(!window.Android||typeof Android.listSales!=='function')return[];return JSON.parse(Android.listSales(500)||'[]').filter(x=>String(x.date||'').slice(0,10)===todayKey())}
function outflowsToday(){if(!window.Android||typeof Android.listOutflows!=='function')return[];return JSON.parse(Android.listOutflows(100)||'[]').filter(x=>String(x.date||'').slice(0,10)===todayKey())}
function usage(){return safe(()=>JSON.parse(localStorage.getItem(SHORTCUT_KEY)||'{}'),{})||{}}
function bump(k){const u=usage();u[k]=(Number(u[k])||0)+1;set(SHORTCUT_KEY,JSON.stringify(u))}
const routes=[
 {key:'price',label:'Cari Harga',desc:'Cari obat dan barcode',icon:'⌕',go:()=>window.focusSearch?window.focusSearch(false):window.nfGo('price')},
 {key:'transaction',label:'Transaksi Baru',desc:'Buka keranjang kasir',icon:'▣',go:()=>window.nfGo('transaction')},
 {key:'out',label:'Barang Keluar',desc:'Catat stok keluar',icon:'↗',go:()=>window.nfGo('out')},
 {key:'items',label:'Daftar Item',desc:'Kelola produk dan CSV',icon:'▤',go:()=>window.nfGo('items')},
 {key:'report',label:'Laporan',desc:'Penjualan dan rekap',icon:'▥',go:()=>window.nfGo('report')},
 {key:'sync',label:'Sync Data',desc:'Perbarui database',icon:'↻',go:()=>window.nfGo('sync')}
];
function makeDashboard(){
 const home=$('nfHome');if(!home||$('nfInsights'))return;
 const section=document.createElement('section');section.id='nfInsights';
 section.innerHTML='<div class="nf-insight-head"><h3>Ringkasan Apotek</h3><small>Data lokal perangkat</small></div><div class="nf-insight-grid"><article class="nf-insight-card"><span class="nf-insight-icon">▣</span><small>Total Produk</small><strong data-insight-products>—</strong></article><article class="nf-insight-card"><span class="nf-insight-icon">Rp</span><small>Penjualan Hari Ini</small><strong data-insight-sales>—</strong></article><article class="nf-insight-card"><span class="nf-insight-icon">↗</span><small>Transaksi Hari Ini</small><strong data-insight-transactions>—</strong></article><article class="nf-insight-card"><span class="nf-insight-icon">!</span><small>Stok Menipis</small><strong data-insight-lowstock>—</strong></article><article class="nf-insight-card"><span class="nf-insight-icon">↗</span><small>Barang Keluar Hari Ini</small><strong data-insight-outflows>—</strong></article></div><section class="nf-stock-alert" id="nfStockAlert" tabindex="-1" aria-live="polite"><div class="nf-stock-alert-head"><strong>⚠ Stok Menipis</strong><button type="button" data-stock-threshold>Atur batas</button></div><div class="nf-stock-list" data-stock-list><div class="nf-stock-empty">Memuat kondisi persediaan…</div></div></section>';
 const hero=$('nfHero');if(hero)hero.insertAdjacentElement('afterend',section);else home.prepend(section);
 const smart=document.createElement('section');smart.className='nf-smart-shortcuts';smart.id='nfSmartShortcuts';
 smart.innerHTML='<div class="nf-insight-head"><h3>Pintasan Cerdas</h3><small>Sering digunakan</small></div><div class="nf-smart-grid" data-smart-grid></div>';
 section.insertAdjacentElement('afterend',smart);
 const grid=smart.querySelector('[data-smart-grid]');
 function renderShortcuts(){const u=usage();const sorted=routes.slice().sort((a,b)=>(u[b.key]||0)-(u[a.key]||0));grid.innerHTML=sorted.map(x=>'<button type="button" class="nf-smart-shortcut" data-shortcut="'+x.key+'"><span>'+x.icon+'</span><b>'+x.label+'<small style="display:block;color:var(--nf-muted);font-size:9px;font-weight:500;margin-top:3px">'+x.desc+'</small></b></button>').join('');grid.querySelectorAll('[data-shortcut]').forEach(b=>b.addEventListener('click',()=>{const item=routes.find(x=>x.key===b.dataset.shortcut);if(item){bump(item.key);item.go();renderShortcuts()}}))}
 renderShortcuts();
 section.querySelector('[data-stock-threshold]').addEventListener('click',()=>{const v=prompt('Batas stok minimum default (produk dengan batas khusus mengikuti nilai produknya):',String(threshold()));if(v===null)return;const n=Number(v);if(!Number.isFinite(n)||n<0){alert('Masukkan angka nol atau lebih.');return}set(THRESHOLD_KEY,String(n));refresh()});
}
function refresh(){
 if(!$('nfHome'))return;
 try{
  if(!window.Android||typeof Android.dashboardSummary!=='function')throw Error('Ringkasan native belum tersedia');
  const summary=JSON.parse(Android.dashboardSummary(threshold())||'{}'),sales=summary.sales||{},out=summary.outflows||{};
  const setText=(s,v)=>{const e=document.querySelector(s);if(e)e.textContent=v};
  setText('[data-insight-products]',Number(summary.products||0).toLocaleString('id-ID'));
  setText('[data-insight-sales]',money(sales.total||0));
  setText('[data-insight-transactions]',Number(sales.count||0).toLocaleString('id-ID'));
  setText('[data-insight-lowstock]',Number(summary.lowStockCount||0).toLocaleString('id-ID'));
  setText('[data-insight-outflows]',Number(out.count||0).toLocaleString('id-ID'));
 }catch(e){['[data-insight-products]','[data-insight-sales]','[data-insight-transactions]','[data-insight-lowstock]','[data-insight-outflows]'].forEach(s=>{const e=document.querySelector(s);if(e)e.textContent='—'})}
 const list=$('[data-stock-list]');if(!list)return;
 try{
  if(!window.Android||typeof Android.listLowStock!=='function'){list.innerHTML='<div class="nf-stock-empty">Informasi stok belum tersedia pada versi ini.</div>';return}
  const rows=JSON.parse(Android.listLowStock(12,threshold())||'[]');
  if(!rows.length){list.innerHTML='<div class="nf-stock-empty">✓ Tidak ada produk di bawah batas stok.</div>';return}
  list.innerHTML=rows.map(x=>'<div class="nf-stock-row"><div><b>'+String(x.name||'Produk').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</b><small>'+String(x.code||'Tanpa kode')+(x.rak?' • Rak '+String(x.rak):'')+'</small></div><span class="nf-stock-qty">'+Number(x.stok||0).toLocaleString('id-ID')+' '+String(x.satuan||'')+'</span></div>').join('');
 }catch(e){list.innerHTML='<div class="nf-stock-empty">Gagal membaca data stok. Coba buka kembali dashboard.</div>'}
}
function init(){
 applyTheme(get(THEME_KEY,'system'));
 const drawer=document.querySelector('.nf-hero-drawer');
 if(drawer&&!drawer.querySelector('[data-theme-toggle]')){const b=document.createElement('button');b.type='button';b.dataset.themeToggle='';b.setAttribute('aria-pressed','false');drawer.appendChild(b)}
 document.querySelectorAll('[data-theme-toggle]').forEach(b=>b.addEventListener('click',toggleTheme));
 const notify=document.querySelector('.top-notify');if(notify){notify.setAttribute('aria-label','Lihat peringatan stok menipis');notify.addEventListener('click',()=>{$('nfStockAlert')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});$('nfStockAlert')?.focus()})}
 makeDashboard();refresh();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.nfDashboardRefresh=refresh;
})();