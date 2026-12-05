(function(){
'use strict';
(function(){
  const wrap=document.querySelector('.wrap');
  if(!wrap || document.getElementById('nfHome')) return;

  const welcome=wrap.querySelector('.welcome-card');
  const stats=wrap.querySelector('.stats-grid');
  const quick=wrap.querySelector('.quick-section');
  const legacyStatus=Array.from(wrap.querySelectorAll('.small')).find(e=>/produk offline/i.test(e.textContent||''));
  if(!welcome||!stats||!quick) return;

  const nodes={
    search:document.getElementById('searchArea'),
    results:document.getElementById('results'),
    cartAnchor:document.getElementById('cartAnchor'),
    cart:document.querySelector('.cart'),
    report:document.getElementById('laporanSection'),
    bottom:document.getElementById('bottomNavV15')
  };

  const make=(id,title,desc)=>{
    const p=document.createElement('section');
    p.id=id; p.className='nf-page';
    const head=document.createElement('div'); head.className='nf-page-head';
    head.innerHTML='<button type="button" class="nf-back" data-back>‹</button><div><h2>'+title+'</h2><p>'+desc+'</p></div>';
    head.querySelector('[data-back]').onclick=()=>window.nfGo('home');
    p.appendChild(head);
    wrap.appendChild(p);
    return p;
  };

  // Cinematic first-screen hero. All application pages remain intact behind the CTA.
  const hero=document.createElement('section');
  hero.id='nfHero'; hero.className='nf-hero-page';
  hero.innerHTML=`
    <div class="nf-hero-top">
      <a class="nf-hero-brand" href="#nfHero" aria-label="Naufal Farma beranda">
        <span class="nf-hero-mark"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 2h8v10h10v8H20v10h-8V20H2v-8h10V2Z" fill="currentColor"/><path d="M15 19c3-7 8-10 13-11-1 7-5 13-13 15-3 1-6 0-7-2 2 0 5-1 7-2Z" fill="#D7F7E5"/></svg></span>
        <span>NAUFAL FARMA</span>
      </a>
      <button class="nf-hero-menu" type="button" aria-label="Buka menu lainnya" aria-controls="nfMoreDrawer" aria-expanded="false">☰</button>
    </div>
    <div class="nf-hero-copy">
      <div class="nf-hero-status"><span>⌁</span><span>Offline System</span><i></i></div>
      <h1>Your<br>Pharmacy,<em>Simplified.</em></h1>
      <p>Kelola apotek dengan<br>lebih mudah.</p>
      <button class="nf-hero-cta" type="button"><span class="nf-cta-grid">▦</span><b>Explore Dashboard</b><span class="nf-cta-arrow">→</span></button>
    </div>
    <img class="nf-hero-image" src="pharmacy-hero.svg" alt="Ilustrasi interior apotek Naufal Farma dengan rak obat dan botol farmasi" loading="eager" decoding="sync">
    <div class="nf-hero-bottom">
      <div class="nf-hero-stats">
        <div><span class="nf-hero-pill">◒</span><strong data-hero-products>—</strong><small>Produk Obat</small></div>
        <div><span class="nf-hero-chart">↗</span><strong>Transaksi Cepat</strong><small>Kasir praktis</small></div>
        <div><span class="nf-hero-shield">♢</span><strong>Stok Akurat</strong><small>Database offline</small></div>
      </div>
      <button class="nf-hero-scroll" type="button"><span>↓</span><small>SCROLL TO EXPLORE</small></button>
    </div>
    <nav class="nf-hero-drawer" id="nfMoreDrawer" aria-label="Menu lainnya" hidden>
      <div class="nf-drawer-heading"><strong>Menu Lainnya</strong><small>Fitur pengelolaan apotek</small></div>
      <button type="button" data-hero-page="home">Dashboard</button><button type="button" data-hero-page="price">Cek Harga</button>
      <button type="button" data-hero-page="transaction">Transaksi</button><button type="button" data-hero-page="out">Barang Keluar</button>
      <button type="button" data-hero-page="items">▤ &nbsp; Daftar Item</button><button type="button" data-hero-page="sync">↻ &nbsp; Sync Data</button><button type="button" data-hero-page="report">▥ &nbsp; Laporan</button><button type="button" data-theme-toggle aria-pressed="false">◐ &nbsp; Mode Gelap</button>
    </nav>`;
  // Hero is the opening section of the home page, not a separate route.
  // Keep the full Hero identity and make its primary action reveal the real dashboard shortcuts.
  const dashboardCta=hero.querySelector('.nf-hero-cta');
  dashboardCta.setAttribute('aria-controls','nfDashboardActions');
  dashboardCta.setAttribute('aria-label','Jelajahi menu dashboard');
  const heroTop=hero.querySelector('.nf-hero-top');
  if(heroTop&&stats)heroTop.after(stats);
  dashboardCta.onclick=()=> (document.getElementById('nfInsights')||document.getElementById('nfDashboardActions'))?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  hero.querySelector('.nf-hero-scroll')?.remove();
  const menuButton=hero.querySelector('.nf-hero-menu'),drawer=hero.querySelector('.nf-hero-drawer');
  const closeDrawer=()=>{drawer.hidden=true;menuButton.setAttribute('aria-expanded','false');menuButton.textContent='☰';};
  menuButton.onclick=()=>{const open=drawer.hidden;drawer.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));menuButton.textContent=open?'×':'☰';};
  drawer.querySelectorAll('[data-hero-page]').forEach(b=>b.onclick=()=>window.nfGo(b.dataset.heroPage));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.hidden){closeDrawer();menuButton.focus();}});
  try{
    const count=window.Android&&typeof window.Android.productCount==='function'?Number(window.Android.productCount()):0;
    hero.querySelector('[data-hero-products]').textContent=count>0?count.toLocaleString('id-ID')+'+':'Database Offline';
    const stat=document.querySelector('.stat-products b');
    if(stat&&count>0)stat.textContent=count.toLocaleString('id-ID');
  }catch(e){hero.querySelector('[data-hero-products]').textContent='Database Offline';}

  const home=document.createElement('section'); home.id='nfHome'; home.className='nf-page';
  welcome.id='nfDashboardStart';
  quick.id='nfDashboardActions';
  home.append(hero,quick);
  const outShortcut=document.createElement('button');
  outShortcut.type='button';outShortcut.className='quick-btn';outShortcut.innerHTML='<span>↗</span><b>Barang Keluar</b><small>Rusak, kedaluwarsa, internal</small>';
  outShortcut.addEventListener('click',()=>window.nfGo('out'));
  quick.querySelector('.quick-grid')?.appendChild(outShortcut);
  if(legacyStatus) home.appendChild(legacyStatus);

  const more=document.createElement('div'); more.className='nf-more-link';
  more.innerHTML='<div class="nf-home-tools-title"><b>DATABASE & SINKRONISASI</b><small>Kelola item lokal dan perbarui data perangkat</small></div><div class="nf-home-tools"><button type="button" data-open-items><span>▤</span><b>Daftar Item</b><small>Tambah, edit, import CSV</small></button><button type="button" data-open-sync><span>↻</span><b>Sync Data</b><small>Perbarui dari cloud</small></button></div>';
  home.insertBefore(more,quick);

  const price=make('nfPrice','Cek Harga','Cari nama, kode, barcode, dan harga jual.');
  const priceIntro=document.createElement('div'); priceIntro.className='nf-page-intro';
  priceIntro.textContent='Harga jual, satuan, dan stok dibaca dari database lokal.';
  price.appendChild(priceIntro);
  if(nodes.search)price.appendChild(nodes.search);
  if(nodes.results)price.appendChild(nodes.results);

  const tx=make('nfTransaction','Transaksi','Keranjang penjualan dan pembayaran.');
  if(nodes.cartAnchor)tx.appendChild(nodes.cartAnchor);
  if(nodes.cart)tx.appendChild(nodes.cart);

  const out=make('nfOut','Barang Keluar','Pencatatan barang keluar menggunakan Harga Beli.');
  const report=make('nfReport','Laporan','Ringkasan penjualan, detail transaksi, dan ekspor.');
  if(nodes.report)report.appendChild(nodes.report);

  const items=make('nfItems','Daftar Item','Kelola database produk secara offline.');
  const host=document.createElement('div'); host.id='nfItemsHost'; host.className='nf-crud-host'; items.appendChild(host);
  const sync=make('nfSync','Sync Data','Sinkronkan database item dari sumber cloud.');
  const syncIntro=document.createElement('div'); syncIntro.className='nf-page-intro';
  syncIntro.textContent='Gunakan tombol sinkronisasi di bawah untuk memperbarui database item pada perangkat ini.';
  sync.appendChild(syncIntro);
  const syncHost=document.createElement('div'); syncHost.id='nfSyncHost'; syncHost.className='nf-sync-host'; sync.appendChild(syncHost);
  setTimeout(()=>window.nfCrudInit?.(),0);

  // Rebuild the existing navigation instead of creating a second navigation bar.
  if(nodes.bottom){
    nodes.bottom.innerHTML=
      '<button type="button" data-page="home"><span>⌂</span><b>Beranda</b></button>'+
      '<button type="button" data-page="price"><span>⌕</span><b>Harga</b></button>'+
      '<button type="button" data-page="transaction"><span>▣</span><b>Transaksi</b></button>'+
      '<button type="button" data-page="out"><span>↗</span><b>Barang Keluar</b></button>'+
      '<button type="button" data-page="report"><span>▥</span><b>Laporan</b></button>';
    nodes.bottom.classList.add('nf-glass-nav');
    nodes.bottom.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>window.nfGo(b.dataset.page)));
  }

  wrap.innerHTML='';
  wrap.append(home,price,tx,out,report,items,sync);

  // Keep dynamically created Barang Keluar inside its own page.
  const relocate=()=>{
    const el=document.getElementById('barangKeluarSection');
    if(el && el.parentNode!==out) out.appendChild(el);
  };
  const observer=new MutationObserver(relocate);
  observer.observe(document.body,{childList:true,subtree:true});
  relocate();
  setTimeout(relocate,100);
  setTimeout(relocate,500);

  const map={home:'nfHome',price:'nfPrice',transaction:'nfTransaction',out:'nfOut',report:'nfReport',items:'nfItems',sync:'nfSync'};
  window.nfGo=function(page){
    if(!map[page])page='home';
    Object.entries(map).forEach(([key,id])=>{
      const el=document.getElementById(id);
      if(el)el.classList.toggle('nf-active',key===page);
    });
    document.body.classList.toggle('nf-home-active',page==='home');
    closeDrawer();
    if(nodes.bottom)nodes.bottom.querySelectorAll('button').forEach(b=>{
      const active=b.dataset.page===page;
      b.classList.toggle('active',active);
      if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    });
    drawer.querySelectorAll('[data-hero-page]').forEach(b=>{
      const active=b.dataset.heroPage===page;
      b.classList.toggle('active',active);
      if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    });
    menuButton.classList.toggle('nf-menu-page-active',page==='items'||page==='sync');
    menuButton.setAttribute('aria-label',page==='items'?'Menu lainnya, halaman Daftar Item':page==='sync'?'Menu lainnya, halaman Sync Data':'Buka menu lainnya');
    window.scrollTo({top:0,behavior:'auto'});
    if(page==='price')setTimeout(()=>document.getElementById('q')?.focus(),0);
    if(page==='items')window.nfCrudRefresh?.();
    if(page==='sync')window.nfCloudSyncInit?.();
    if(page==='report')window.nfReportRefresh?.();
  };

  window.focusSearch=function(scan){
    window.nfGo('price');
    setTimeout(()=>{
      if(scan && window.Android?.scanBarcode){try{window.Android.scanBarcode();}catch(e){}}
      else document.getElementById('q')?.focus();
    },140);
  };
  window.focusCart=function(){window.nfGo('transaction')};
  window.focusReport=function(){window.nfGo('report')};
  window.focusOut=function(){window.nfGo('out')};
  window.focusItems=function(){window.nfGo('items')};
  window.focusSync=function(){window.nfGo('sync')};
  more.querySelector('[data-open-items]').onclick=window.focusItems;
  more.querySelector('[data-open-sync]').onclick=function(){window.nfGo('sync')};

  // Remove legacy bottom navigation and menu hooks that could scroll instead of navigating.
  document.querySelectorAll('#bottomNavV15 button').forEach(b=>{
    b.onclick=null;
  });

  window.nfGo('home');
})();
})();