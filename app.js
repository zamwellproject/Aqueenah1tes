(() => {
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const products=window.AQUEENAH_PRODUCTS||[];
const categories={all:"Semua koleksi",abaya:"Abaya",khimar:"Khimar & French Khimar",niqab:"Cadar & Niqab",purdah:"Purdah",tunik:"Tunik",overhead:"Overhead",sportswear:"Sportswear",mukena:"Mukena"};
const money=v=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(v||0);
const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const readArray=(k)=>{const value=read(k,[]);return Array.isArray(value)?value:[]};
const persist=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const normalizeBag=readArray("aqueenah-bag").map(x=>typeof x==="string"?{id:x,variant:"",quantity:1}:x).filter(x=>x&&typeof x==="object"&&products.some(p=>p.id===x.id)).map(x=>({id:x.id,variant:typeof x.variant==="string"?x.variant:"",quantity:Math.max(1,Math.min(20,Number.parseInt(x.quantity,10)||1))}));
const state={bag:normalizeBag,saved:new Set(readArray("aqueenah-wishlist").filter(id=>products.some(p=>p.id===id))),compare:new Set(readArray("aqueenah-compare").filter(id=>products.some(p=>p.id===id)).slice(0,3)),filter:"all",sort:"featured",page:1,pageSize:8,activeProduct:null,toastTimer:0,heroSlide:0,search:"",variant:"",quantity:1,showSaved:false};
const toast=m=>{const e=$("#toast");e.textContent=m;e.classList.add("is-visible");clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>e.classList.remove("is-visible"),2600)};
let lastPanelTrigger=null;
function closePanels(){const restore=lastPanelTrigger;lastPanelTrigger=null;$(".drawer,.overlay,.search-panel,.quick-view").forEach(e=>{e.classList.remove("is-open");e.setAttribute("aria-hidden","true")});document.body.classList.remove("locked");if(restore&&restore.isConnected)restore.focus({preventScroll:true})}
function openPanel(panel,overlay){if(!document.body.classList.contains("locked"))lastPanelTrigger=document.activeElement;panel.classList.add("is-open");panel.setAttribute("aria-hidden","false");if(overlay)overlay.classList.add("is-open");document.body.classList.add("locked")}
function itemProduct(item){return products.find(p=>p.id===item.id)}
function renderBag(){
 const count=state.bag.reduce((n,x)=>n+x.quantity,0);
 $("#bag-count").textContent=count;$("#drawer-count").textContent=count;
 const root=$("#drawer-items"),priced=state.bag.length>0&&state.bag.every(x=>Number.isFinite(itemProduct(x)?.price)&&itemProduct(x).price>0);
 const total=state.bag.reduce((n,x)=>n+(itemProduct(x)?.price||0)*x.quantity,0);
 $("#cart-subtotal").textContent=!state.bag.length?"—":priced?money(total):"Menunggu harga resmi";
 $("#checkout").textContent=state.bag.length?"Salin ringkasan pesanan":"Jelajahi koleksi";
 $("#checkout").disabled=!state.bag.length;
 $("#checkout").setAttribute("aria-label",state.bag.length?"Salin ringkasan pesanan untuk dikirim ke Customer Care":"Jelajahi koleksi produk");
 if(!state.bag.length){
  root.innerHTML='<div class="bag-empty"><span class="bag-empty-index">AQ / YOUR SELECTION</span><h3>Ruang untuk<br><em>pilihan berikutnya.</em></h3><p>Produk yang Anda simpan akan muncul di sini. Jelajahi koleksi untuk menemukan pilihan yang tepat.</p><button type="button" class="bag-empty-link" data-empty-bag>Jelajahi koleksi <span aria-hidden="true">↗</span></button></div>';
  return;
 }
 root.innerHTML=state.bag.map((x,i)=>{const p=itemProduct(x);return '<article class="bag-item"><img src="'+safe(p.image)+'" alt="'+safe(p.name)+'"><div class="bag-item-copy"><h3>'+safe(p.name)+'</h3><p>'+(x.variant?safe(x.variant)+" · ":"")+(Number.isFinite(p.price)&&p.price>0?money(p.price):"Harga belum dikonfirmasi")+'</p><div class="bag-quantity"><button type="button" data-qty="-1" data-index="'+i+'" aria-label="Kurangi jumlah '+safe(p.name)+'"><span class="material-symbols-outlined" aria-hidden="true">remove</span></button><span>'+x.quantity+'</span><button type="button" data-qty="1" data-index="'+i+'" aria-label="Tambah jumlah '+safe(p.name)+'"><span class="material-symbols-outlined" aria-hidden="true">add</span></button></div></div><button class="remove-item" type="button" data-remove="'+i+'" aria-label="Hapus '+safe(p.name)+'">Hapus</button></article>'}).join("");
}
function addToBag(id,variant="",quantity=1){
 const p=products.find(x=>x.id===id);if(!p)return;
 const amount=Math.max(1,Math.min(20,Number.parseInt(quantity,10)||1));
 const existing=state.bag.find(x=>x.id===id&&x.variant===variant);
 if(existing)existing.quantity=Math.min(20,existing.quantity+amount);else state.bag.push({id,variant,quantity:amount});
 persist("aqueenah-bag",state.bag);renderBag();toast("Produk ditambahkan ke tas.");
}
function filteredProducts(query=state.search){
 let list=products.filter(p=>(state.filter==="all"||p.category===state.filter)&&(!state.showSaved||state.saved.has(p.id))&&[p.name,p.category,p.description,p.material].join(" ").toLowerCase().includes(query.toLowerCase()));
 if(state.sort==="az")list.sort((a,b)=>a.name.localeCompare(b.name));
 if(state.sort==="za")list.sort((a,b)=>b.name.localeCompare(a.name));
 if(state.sort==="price-low")list.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
 if(state.sort==="price-high")list.sort((a,b)=>(b.price??-1)-(a.price??-1));
 return list;
}
function syncCatalogControls(list){
 $$('.filter-button').forEach(button=>{
  const key=button.dataset.filter;
  const count=key==='all'?products.length:products.filter(product=>product.category===key).length;
  let badge=button.querySelector('.filter-count');
  if(!badge){badge=document.createElement('span');badge.className='filter-count';button.append(badge)}
  badge.textContent=String(count);
  button.setAttribute('aria-label',(categories[key]||key)+', '+count+' produk');
 });
 const sort=$('#product-sort');
 if(sort){
  const hasPrices=products.some(product=>Number.isFinite(product.price)&&product.price>0);
  for(const option of sort.options){if(option.value==='price-low'||option.value==='price-high'){option.disabled=!hasPrices;option.textContent=hasPrices?(option.value==='price-low'?'Harga: terendah':'Harga: tertinggi'):'Harga: data belum tersedia'}}
  if(!hasPrices&&(state.sort==='price-low'||state.sort==='price-high')){state.sort='featured';sort.value='featured'}
 }
}
function renderProducts(query=state.search){
 state.search=query;const list=filteredProducts(query),pages=Math.max(1,Math.ceil(list.length/state.pageSize));state.page=Math.min(state.page,pages);syncCatalogControls(list);
 const start=(state.page-1)*state.pageSize,visible=list.slice(start,start+state.pageSize);
 $("#collection-count").textContent=list.length+" produk";const context=$("#catalog-context");if(context)context.textContent=(state.showSaved?"Produk tersimpan":categories[state.filter]||"Seluruh koleksi")+(query?" · Pencarian: "+query:"")+" · "+list.length+" hasil";
 if(!$("#product-grid"))return;
 $("#product-grid").innerHTML=visible.length?visible.map((p,i)=>'<article class="product-card"><div class="product-image"><img src="'+safe(p.image)+'" alt="'+safe(p.name)+'" loading="lazy" decoding="async" width="900" height="1200"><span class="product-card-index">AQ / '+String(start+i+1).padStart(2,"0")+'</span><span class="product-label">'+safe(p.label||"Aqueenah")+'</span><button class="product-save" type="button" data-save="'+p.id+'" aria-label="'+(state.saved.has(p.id)?"Hapus dari":"Simpan")+' '+safe(p.name)+'" aria-pressed="'+state.saved.has(p.id)+'"><span class="material-symbols-outlined" aria-hidden="true">'+(state.saved.has(p.id)?"bookmark_added":"bookmark_add")+'</span></button><button class="product-compare" type="button" data-compare="'+p.id+'" aria-label="Bandingkan '+safe(p.name)+'" aria-pressed="'+state.compare.has(p.id)+'"><span class="material-symbols-outlined" aria-hidden="true">compare_arrows</span><span>'+(state.compare.has(p.id)?"Dipilih":"Bandingkan")+'</span></button><button class="product-preview" type="button" data-view="'+p.id+'"><span class="material-symbols-outlined" aria-hidden="true">visibility</span><span>Quick view</span></button><a class="product-view" href="product.html?id='+encodeURIComponent(p.id)+'">Detail produk <span class="material-symbols-outlined" aria-hidden="true">arrow_outward</span></a></div><div class="product-details"><div><h3>'+safe(p.name)+'</h3><p>'+safe(categories[p.category]||p.category)+'</p></div><span class="product-price">'+(p.price?money(p.price):"Harga belum dikonfirmasi")+'</span></div></article>').join(""):'<div class="catalog-empty"><span class="catalog-empty-index">AQ / COLLECTION</span><h3>'+(state.showSaved?"Belum ada produk tersimpan":state.filter!=="all"?"Kurasi kategori ini sedang disiapkan":"Belum ada produk yang cocok")+'</h3><p>'+(state.showSaved?"Simpan produk melalui tombol pada kartu produk untuk menemukannya kembali di sini.":state.filter!=="all"?"Koleksi untuk kategori ini akan ditampilkan setelah materi produk resminya tersedia. Jelajahi koleksi lain sementara ini.":"Coba kata kunci lain atau tampilkan seluruh koleksi.")+'</p><button type="button" class="catalog-reset" data-reset-catalog>Jelajahi semua koleksi <span class="material-symbols-outlined" aria-hidden="true">arrow_outward</span></button></div>';
 let pager=$("#catalog-pagination");if(!pager){pager=document.createElement("nav");pager.id="catalog-pagination";pager.className="catalog-pagination";pager.setAttribute("aria-label","Halaman katalog");$("#product-grid").after(pager)}
 pager.innerHTML=pages>1?'<button type="button" data-page="'+(state.page-1)+'" '+(state.page===1?"disabled":"")+' aria-label="Halaman sebelumnya"><span class="material-symbols-outlined" aria-hidden="true">arrow_back</span><span>Sebelumnya</span></button><span aria-live="polite">Halaman '+state.page+' dari '+pages+'</span><button type="button" data-page="'+(state.page+1)+'" '+(state.page===pages?"disabled":"")+' aria-label="Halaman berikutnya"><span>Berikutnya</span><span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span></button>':"";
 updateCompareBar();
}
function openQuickView(id){
 const p=products.find(x=>x.id===id);if(!p)return;state.activeProduct=id;state.quantity=1;
 $("#quick-view-image").src=p.image;$("#quick-view-image").alt=p.name;$("#quick-view-title").textContent=p.name;$("#quick-view-description").textContent=p.description||"";
 const variants=Array.isArray(p.variants)?p.variants:[];
 const quickImage=$("#quick-view-image");quickImage.onerror=()=>{$("#quick-view").classList.add("image-unavailable");quickImage.removeAttribute("src")};quickImage.onload=()=>$("#quick-view").classList.remove("image-unavailable");
 const variantMarkup=variants.length?'<label class="detail-control">Pilih varian<select id="detail-variant"><option value="">Pilih varian</option>'+variants.map(v=>{const label=typeof v==="string"?v:(v.label||v.name||v.value||"Varian");return '<option value="'+safe(label)+'">'+safe(label)+'</option>'}).join("")+'</select></label>':'<p class="detail-hint">Pilihan ukuran/warna akan ditampilkan setelah data varian resmi tersedia.</p>';
 const chart=Array.isArray(p.sizeChart)&&p.sizeChart.length?'<div class="size-chart"><h3>Panduan ukuran</h3><pre>'+safe(JSON.stringify(p.sizeChart,null,2))+'</pre></div>':'';
 const specs=[["Kategori",categories[p.category]||p.category],["Harga",p.price?money(p.price):"Belum dikonfirmasi"],["Material",p.material||"Menunggu spesifikasi resmi"],["Konstruksi",(p.construction||[]).join(", ")||"Menunggu spesifikasi resmi"],["Ketersediaan",p.stock==="unverified"?"Belum diverifikasi":(p.stock||"Belum dikonfirmasi")]];
 $("#quick-view-specs").innerHTML=variantMarkup+'<div class="detail-quantity"><span>Jumlah</span><div><button type="button" id="detail-minus" aria-label="Kurangi jumlah"><span class="material-symbols-outlined" aria-hidden="true">remove</span></button><output id="detail-quantity">1</output><button type="button" id="detail-plus" aria-label="Tambah jumlah"><span class="material-symbols-outlined" aria-hidden="true">add</span></button></div></div>'+specs.map(([k,v])=>'<div class="spec-row"><span>'+safe(k)+'</span><strong>'+safe(v)+'</strong></div>').join("")+chart;
 openPanel($("#quick-view"));$("#quick-view-close").focus();
}
function updateCompareBar(){
 let bar=$("#compare-bar");if(!bar){bar=document.createElement("div");bar.id="compare-bar";bar.className="compare-bar";document.body.append(bar)}
 bar.innerHTML=state.compare.size?'<span>'+state.compare.size+' produk dipilih untuk perbandingan</span><button type="button" id="compare-open">Bandingkan produk</button><button type="button" id="compare-clear" aria-label="Kosongkan perbandingan">Kosongkan</button>':"";
}
function closeCompare(){
 const panel=$("#compare-panel");if(!panel?.classList.contains("is-open"))return;
 panel.classList.remove("is-open");panel.setAttribute("aria-hidden","true");document.body.classList.remove("locked");
 const trigger=$("#compare-open");if(trigger?.isConnected)trigger.focus({preventScroll:true});
}
function showCompare(){
 const chosen=products.filter(p=>state.compare.has(p.id));if(!chosen.length)return;
 let panel=$("#compare-panel");
 if(!panel){
  panel=document.createElement("section");panel.id="compare-panel";panel.className="compare-panel";
  panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-hidden","true");panel.setAttribute("aria-labelledby","compare-title");
  panel.innerHTML='<div class="compare-panel-head"><div><span class="compare-kicker">AQ / SIDE BY SIDE</span><h2 id="compare-title">Perbandingan koleksi</h2></div><button type="button" id="compare-close" aria-label="Tutup perbandingan"><span class="material-symbols-outlined" aria-hidden="true">close</span></button></div><div id="compare-content"></div>';
  document.body.append(panel);
 }
 const rows=[["Kategori",p=>categories[p.category]||p.category],["Harga",p=>p.price?money(p.price):"Belum dikonfirmasi"],["Material",p=>p.material||"Belum tersedia"],["Konstruksi",p=>(p.construction||[]).join(", ")||"Belum tersedia"],["Varian",p=>(p.variants||[]).map(v=>typeof v==="string"?v:(v.label||v.name||"")).join(", ")||"Belum tersedia"]];
 $("#compare-content").innerHTML='<div class="compare-products">'+chosen.map((p,i)=>'<article class="compare-product"><div class="compare-product-image"><img src="'+safe(p.image)+'" alt="'+safe(p.name)+'" loading="lazy"><span>AQ / '+String(i+1).padStart(2,"0")+'</span></div><h3>'+safe(p.name)+'</h3><p>'+safe(categories[p.category]||p.category)+'</p><a href="product.html?id='+encodeURIComponent(p.id)+'">Lihat detail <span class="material-symbols-outlined" aria-hidden="true">arrow_outward</span></a></article>').join("")+'</div><div class="compare-table-wrap"><table class="compare-table"><thead><tr><th>Detail</th>'+chosen.map(p=>'<th>'+safe(p.name)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(([label,fn])=>'<tr><th>'+label+'</th>'+chosen.map(p=>'<td>'+safe(fn(p))+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 panel.querySelectorAll(".compare-product-image img").forEach(img=>img.addEventListener("error",()=>{img.hidden=true;img.parentElement.classList.add("image-unavailable")},{once:true}));
 panel.classList.add("is-open");panel.setAttribute("aria-hidden","false");document.body.classList.add("locked");$("#compare-close").focus();
}
$("#product-grid").addEventListener("error",e=>{const image=e.target;if(image instanceof HTMLImageElement){image.closest(".product-image")?.classList.add("is-unavailable");image.hidden=true}},true);
$("#product-grid").addEventListener("click",e=>{
 const save=e.target.closest("[data-save]");if(save){const id=save.dataset.save;state.saved.has(id)?state.saved.delete(id):state.saved.add(id);persist("aqueenah-wishlist",[...state.saved]);renderProducts();toast("Daftar simpan diperbarui.");return}
 const cmp=e.target.closest("[data-compare]");if(cmp){const id=cmp.dataset.compare;if(state.compare.has(id))state.compare.delete(id);else if(state.compare.size<3)state.compare.add(id);else{toast("Maksimal tiga produk dapat dibandingkan.");return}persist("aqueenah-compare",[...state.compare]);renderProducts();return}
 const view=e.target.closest("[data-view]");if(view){openQuickView(view.dataset.view);return}
 const add=e.target.closest("[data-add]");if(add)addToBag(add.dataset.add);
});
document.addEventListener("click",e=>{
 if(e.target.closest("[data-empty-bag]")){closePanels();$("#collection").scrollIntoView({behavior:motionOK?"smooth":"auto",block:"start"});}
 if(e.target.closest("[data-reset-catalog]")){state.filter="all";state.showSaved=false;state.search="";state.page=1;$("#search-input").value="";$("#saved-filter")?.setAttribute("aria-pressed","false");$(".filter-button").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.filter==="all")));renderProducts("");$("#collection").scrollIntoView({behavior:motionOK?"smooth":"auto",block:"start"});}
 const pageButton=e.target.closest("[data-page]");
 if(pageButton&&!pageButton.disabled){
  const requested=Number.parseInt(pageButton.dataset.page,10);
  const pageCount=Math.max(1,Math.ceil(filteredProducts().length/state.pageSize));
  if(Number.isInteger(requested)&&requested>=1&&requested<=pageCount){
   state.page=requested;renderProducts();
   if(window.aqueenahLenis)window.aqueenahLenis.scrollTo($("#collection"),{offset:-18,duration:motionOK?.75:0});
   else $("#collection").scrollIntoView({behavior:motionOK?"smooth":"auto",block:"start"});
  }
 }
 if(e.target.closest("#compare-open"))showCompare();
 if(e.target.closest("#compare-clear")){closeCompare();state.compare.clear();persist("aqueenah-compare",[]);updateCompareBar();renderProducts()}
 if(e.target.closest("#compare-close"))closeCompare()
 if(e.target.closest("#detail-minus")){state.quantity=Math.max(1,state.quantity-1);$("#detail-quantity").textContent=state.quantity}
 if(e.target.closest("#detail-plus")){state.quantity=Math.min(20,state.quantity+1);$("#detail-quantity").textContent=state.quantity}
});
$("#quick-view-add").innerHTML='Tambahkan ke tas <span class="material-symbols-outlined" aria-hidden="true">shopping_bag</span>';$("#quick-view-add").addEventListener("click",()=>{if(state.activeProduct){const variant=$("#detail-variant")?.value||"";if($("#detail-variant")&&!variant){toast("Silakan pilih varian terlebih dahulu.");return}addToBag(state.activeProduct,variant,state.quantity)}closePanels()});
$("#quick-view-close").addEventListener("click",closePanels);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#compare-panel.is-open")){closeCompare();return}if(e.key==="Escape"&&document.body.classList.contains("locked")){closePanels();return}if(e.key==="Tab"&&document.body.classList.contains("locked")){const panel=$(".drawer.is-open,.search-panel.is-open,.quick-view.is-open,#compare-panel.is-open").at(-1);if(!panel)return;const focusable=$('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',panel).filter(el=>el.getClientRects().length);if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
$("#drawer-items").addEventListener("click",e=>{
 const remove=e.target.closest("[data-remove]");if(remove){state.bag.splice(Number(remove.dataset.remove),1);persist("aqueenah-bag",state.bag);renderBag();return}
 const qty=e.target.closest("[data-qty]");if(qty){const item=state.bag[Number(qty.dataset.index)];item.quantity=Math.max(1,Math.min(20,item.quantity+Number(qty.dataset.qty)));persist("aqueenah-bag",state.bag);renderBag()}
});
$("#bag-open").addEventListener("click",()=>openPanel($("#bag-drawer"),$("#overlay")));$("#bag-close").addEventListener("click",closePanels);$("#overlay").addEventListener("click",closePanels);
$("#checkout").addEventListener("click",async()=>{
 if(!state.bag.length){closePanels();$("#collection").scrollIntoView({behavior:motionOK?"smooth":"auto",block:"start"});return}
 const lines=state.bag.map((item,index)=>{const product=itemProduct(item);return (index+1)+". "+product.name+(item.variant?" — "+item.variant:"")+" × "+item.quantity+" — "+(Number.isFinite(product.price)&&product.price>0?money(product.price*item.quantity):"harga menunggu konfirmasi")});
 const priced=state.bag.every(item=>Number.isFinite(itemProduct(item)?.price)&&itemProduct(item).price>0);
 const total=state.bag.reduce((sum,item)=>sum+(itemProduct(item)?.price||0)*item.quantity,0);
 const summary=["AQUEENAH EXCLUSIVE — RINGKASAN PESANAN","",...lines,"", "Subtotal: "+(priced?money(total):"Menunggu konfirmasi harga"),"Catatan: Mohon konfirmasi harga, stok, varian, dan ongkir melalui Customer Care resmi. Website ini belum memproses pembayaran."].join("\n");
 try{await navigator.clipboard.writeText(summary);closePanels();toast("Ringkasan disalin. Kirim melalui kanal resmi Customer Care.");}
 catch{toast("Clipboard tidak tersedia di browser ini. Coba buka website melalui browser yang mendukung salin teks.");}
});
$("#search-open").addEventListener("click",()=>{openPanel($("#search-panel"));window.setTimeout(()=>$("#search-input").focus(),80)});$("#search-close").addEventListener("click",closePanels);
$("#search-input").addEventListener("input",e=>{const q=e.target.value.trim();const matched=products.filter(p=>(p.name+" "+(categories[p.category]||p.category)+" "+p.description+" "+(p.material||"")).toLowerCase().includes(q.toLowerCase()));const matches=matched.slice(0,6);$("#search-results").innerHTML=q?(matches.length?'<span class="search-results-kicker">'+(matched.length>6?"6 hasil pertama dari "+matched.length+" produk":matched.length+" hasil teratas")+'</span>'+matches.map(p=>'<a class="search-result" href="product.html?id='+encodeURIComponent(p.id)+'"><img src="'+safe(p.image)+'" alt="" loading="lazy"><span class="search-result-copy"><strong>'+safe(p.name)+'</strong><small>'+safe(categories[p.category]||p.category)+'</small></span><span class="material-symbols-outlined" aria-hidden="true">arrow_outward</span></a>').join(""):"<span class=\"search-empty\">Tidak ada hasil. Coba kata kunci lain.</span>"):"<span class=\"search-hint\">Mulai dengan nama produk atau kategori.</span>"});
$("#search-results").addEventListener("error",e=>{if(e.target instanceof HTMLImageElement){e.target.hidden=true;e.target.closest(".search-result")?.classList.add("image-unavailable")}},true);
$("#search-results").addEventListener("click",e=>{if(e.target.closest("a.search-result"))closePanels()});
$(".collection-toolbar").insertAdjacentHTML("beforeend",'<button class="saved-filter" id="saved-filter" type="button" aria-pressed="false">Produk tersimpan</button>');
$("#saved-filter").addEventListener("click",()=>{state.showSaved=!state.showSaved;state.page=1;$("#saved-filter").setAttribute("aria-pressed",String(state.showSaved));renderProducts()});
$(".filters").addEventListener("click",e=>{
 const button=e.target.closest(".filter-button[data-filter]");
 if(!button||!$(".filters").contains(button))return;
 const category=button.dataset.filter;
 if(!Object.prototype.hasOwnProperty.call(categories,category))return;
 state.filter=category;state.page=1;state.showSaved=false;
 $("#saved-filter")?.setAttribute("aria-pressed","false");
 $(".filter-button").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
 const searchInput=$("#search-input");if(searchInput)searchInput.value="";
 state.search="";
 const url=new URL(window.location.href);
 if(category==="all")url.searchParams.delete("category");else url.searchParams.set("category",category);
 history.replaceState({}, "", url.pathname+url.search+url.hash);
 renderProducts("");
 if(window.aqueenahLenis)window.aqueenahLenis.scrollTo($("#collection"),{offset:-18,duration:motionOK?.85:0});
 else $("#collection").scrollIntoView({behavior:motionOK?"smooth":"auto",block:"start"});
});
$("#product-sort").addEventListener("change",e=>{
 const allowed=["featured","az","za","price-low","price-high"];
 state.sort=allowed.includes(e.target.value)?e.target.value:"featured";
 state.page=1;renderProducts();
});
$(".category-tile").forEach(tile=>tile.addEventListener("click",()=>{
 const category=tile.dataset.categoryShort;state.filter=category;state.page=1;
 $(".filter-button").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.filter===category)));
 renderProducts();if(window.aqueenahLenis)window.aqueenahLenis.scrollTo($("#collection"),{offset:-12,duration:1.05});else $("#collection").scrollIntoView({behavior:motionOK?"smooth":"auto",block:"start"});
}));
const menuButton=$("#menu-toggle"),primaryNav=$("#primary-nav"),menuIcon=menuButton.querySelector(".material-symbols-outlined");
const catalogNavLink=primaryNav.querySelector('a[href="katalog.html"]');
if(catalogNavLink)catalogNavLink.setAttribute("aria-current","page");
function setMobileMenu(open,restoreFocus=false){
 menuButton.setAttribute("aria-expanded",String(open));
 menuButton.setAttribute("aria-label",open?"Tutup navigasi":"Buka navigasi");
 primaryNav.classList.toggle("is-open",open);
 document.body.classList.toggle("nav-open",open);
 if(menuIcon)menuIcon.textContent=open?"close":"menu";
 if(open){window.setTimeout(()=>primaryNav.querySelector("a")?.focus(),80)}
 else if(restoreFocus)menuButton.focus();
}
menuButton.addEventListener("click",()=>setMobileMenu(menuButton.getAttribute("aria-expanded")!=="true"));
$$("#primary-nav a").forEach(a=>a.addEventListener("click",()=>setMobileMenu(false)));
document.addEventListener("click",event=>{
 if(menuButton.getAttribute("aria-expanded")!=="true")return;
 if(!primaryNav.contains(event.target)&&!menuButton.contains(event.target))setMobileMenu(false);
});
window.matchMedia("(min-width: 901px)").addEventListener("change",event=>{if(event.matches)setMobileMenu(false)});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&menuButton.getAttribute("aria-expanded")==="true"){setMobileMenu(false,true)}});

$("#newsletter-form")?.addEventListener("submit",e=>{e.preventDefault();toast("Formulir siap. Integrasi layanan email belum diaktifkan.");e.target.reset()});
const slides=[
 {image:"https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2200&q=88",eyebrow:"Beauty in piety",title:"A Queen<br><em>in Jannah.</em>",copy:"Busana muslimah syar’i yang dirancang dengan ketenangan, keanggunan, dan perhatian pada setiap detail.",caption:"Aqueenah Exclusive · Cikarang Utara",position:"center 37%"},
 {image:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2200&q=88",eyebrow:"A softer kind of statement",title:"Grace in<br><em>every detail.</em>",copy:"Koleksi modest wear dengan siluet anggun dan detail yang dipertimbangkan.",caption:"The considered edit",position:"center 42%"},
 {image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=2200&q=88",eyebrow:"An expression of individuality",title:"Beauty in<br><em>piety.</em>",copy:"Temukan koleksi busana muslimah untuk keseharian dan momen istimewa.",caption:"Aqueenah · Signature edit",position:"center 38%"}
];
const hero=$(".hero"),heroMedia=$(".hero-media"),heroProgress=$("#hero-progress-fill");
let heroTimer=null,heroTransition=null;
const motionOK=!matchMedia("(prefers-reduced-motion: reduce)").matches;
function resetHeroProgress(){
 if(!heroProgress)return;
 heroProgress.style.animation="none";
 void heroProgress.offsetWidth;
 heroProgress.style.animation=motionOK?"hero-progress 7.2s linear forwards":"none";
}
function setHero(index){
 if(!hero||!heroMedia)return;
 const next=(index+slides.length)%slides.length;
 if(next===state.heroSlide&&hero.dataset.initialized==="true")return;
 state.heroSlide=next;
 const slide=slides[next];
 const update=()=>{
  $(".hero .eyebrow").textContent=slide.eyebrow;
  $("#hero-title").innerHTML=slide.title;
  $(".hero-copy").textContent=slide.copy;
  $("#hero-caption").textContent=slide.caption;
  $("#hero-index").textContent=String(next+1).padStart(2,"0");
  heroMedia.style.backgroundImage='url("'+slide.image+'")';
  heroMedia.style.backgroundPosition=slide.position;
  hero.dataset.initialized="true";
 };
 if(heroTransition)heroTransition.kill();
 if(window.gsap&&motionOK){
  heroTransition=window.gsap.timeline({onComplete:()=>{hero.classList.remove("is-changing");}});
  heroTransition.to([hero.querySelector(".eyebrow"),$("#hero-title"),$(".hero-copy"),$(".hero-actions")],{autoAlpha:0,y:14,duration:.22,stagger:.025,ease:"power2.in"})
   .add(update)
   .fromTo([hero.querySelector(".eyebrow"),$("#hero-title"),$(".hero-copy"),$(".hero-actions")],{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration:.62,stagger:.075,ease:"power3.out"});
 }else{
  hero.classList.add("is-changing");
  window.setTimeout(()=>{update();hero.classList.remove("is-changing")},motionOK?180:0);
 }
 resetHeroProgress();
}
const startHero=()=>{
 if(!hero||heroTimer||document.hidden||hero.matches(":hover")||hero.contains(document.activeElement))return;
 hero.classList.remove("is-paused");
 heroTimer=window.setInterval(()=>setHero(state.heroSlide+1),7200);
 if(heroProgress)heroProgress.style.animationPlayState="running";
};
const stopHero=()=>{
 if(!hero)return;
 if(heroTimer){clearInterval(heroTimer);heroTimer=null;}
 hero.classList.add("is-paused");
 if(heroProgress)heroProgress.style.animationPlayState="paused";
};
if(hero){
 $("#hero-prev")?.addEventListener("click",()=>{setHero(state.heroSlide-1);stopHero()});
 $("#hero-next")?.addEventListener("click",()=>{setHero(state.heroSlide+1);stopHero()});
 hero.addEventListener("mouseenter",stopHero);
 hero.addEventListener("mouseleave",startHero);
 hero.addEventListener("focusin",stopHero);
 hero.addEventListener("focusout",event=>{if(!hero.contains(event.relatedTarget))startHero()});
 document.addEventListener("visibilitychange",()=>document.hidden?stopHero():startHero());
 slides.slice(1).forEach(slide=>{const image=new Image();image.src=slide.image;});
 resetHeroProgress();
 startHero();
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(menuButton.getAttribute("aria-expanded")==="true")setMobileMenu(false,true);closePanels();$("#compare-panel")?.classList.remove("is-open");document.body.classList.remove("locked")}if(e.key==="ArrowRight"&&!document.body.classList.contains("locked")&&menuButton.getAttribute("aria-expanded")!=="true")setHero(state.heroSlide+1);if(e.key==="ArrowLeft"&&!document.body.classList.contains("locked")&&menuButton.getAttribute("aria-expanded")!=="true")setHero(state.heroSlide-1)});
const progress=$("#scroll-progress-fill"),siteHeader=$(".site-header");let headerSpacer=null;
const syncHeader=()=>{
 const y=Math.max(window.scrollY||0,document.documentElement.scrollTop||0);
 const max=document.documentElement.scrollHeight-window.innerHeight;
 if(progress)progress.style.width=(max>0?y/max*100:0)+"%";
 if(!siteHeader)return;
 const floating=y>48;
 if(floating&&!headerSpacer){
  headerSpacer=document.createElement("div");
  headerSpacer.className="site-header-spacer";
  headerSpacer.setAttribute("aria-hidden","true");
  headerSpacer.style.height=siteHeader.offsetHeight+"px";
  siteHeader.before(headerSpacer);
 }
 if(!floating&&headerSpacer){headerSpacer.remove();headerSpacer=null}
 siteHeader.classList.toggle("scrolled",floating);
};
window.addEventListener("scroll",syncHeader,{passive:true});
window.addEventListener("resize",()=>{if(headerSpacer&&siteHeader)headerSpacer.style.height=siteHeader.offsetHeight+"px";syncHeader()},{passive:true});
if(window.aqueenahLenis&&typeof window.aqueenahLenis.on==="function")window.aqueenahLenis.on("scroll",syncHeader);
requestAnimationFrame(syncHeader);
if("IntersectionObserver"in window){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");io.unobserve(entry.target)}}),{threshold:.12});$$(".reveal").forEach(el=>io.observe(el))}else{$$(".reveal").forEach(el=>el.classList.add("is-visible"))}
const initialCategory=new URLSearchParams(location.search).get("category");
if(categories[initialCategory]){state.filter=initialCategory;$(".filter-button").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.filter===initialCategory)));}
persist("aqueenah-bag",state.bag);renderProducts();renderBag();
 const added=sessionStorage.getItem("aqueenah-added-notice");if(added){sessionStorage.removeItem("aqueenah-added-notice");toast(added)}
})();