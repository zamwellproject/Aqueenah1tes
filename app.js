(() => {
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const products=window.AQUEENAH_PRODUCTS||[];
const categories={all:"All collections",abaya:"Abaya",khimar:"Khimar & French Khimar",niqab:"Cadar & Niqab",purdah:"Purdah",tunik:"Tunik",overhead:"Overhead",sportswear:"Sportswear",mukena:"Mukena"};
const money=value=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value||0);
const safe=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const persist=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
const state={bag:read("aqueenah-bag",[]).filter(x=>products.some(p=>p.id===x)),saved:new Set(read("aqueenah-wishlist",[])),filter:"all",sort:"featured",activeProduct:null,toastTimer:0,heroSlide:0};
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("is-visible");clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.classList.remove("is-visible"),2800)}
function openPanel(panel,overlay){panel.classList.add("is-open");panel.setAttribute("aria-hidden","false");if(overlay)overlay.classList.add("is-open");document.body.classList.add("locked")}
function closePanels(){$$(".drawer,.overlay,.search-panel,.quick-view").forEach(el=>{el.classList.remove("is-open");if(el.hasAttribute("aria-hidden"))el.setAttribute("aria-hidden","true")});document.body.classList.remove("locked")}
function subtotal(){return state.bag.reduce((sum,id)=>sum+(products.find(p=>p.id===id)?.price||0),0)}
function renderBag(){
 $("#bag-count").textContent=state.bag.length;$("#drawer-count").textContent=state.bag.length;
 const priced=state.bag.length&&state.bag.every(id=>Number.isFinite(products.find(p=>p.id===id)?.price));
 $("#cart-subtotal").textContent=priced?money(subtotal()):"Menunggu harga";
 const root=$("#drawer-items");
 if(!state.bag.length){root.innerHTML='<div class="empty-state">Tas belanja Anda masih kosong.</div>';return}
 root.innerHTML=state.bag.map((id,index)=>{const p=products.find(x=>x.id===id);return '<article class="bag-item"><img src="'+safe(p.image)+'" alt=""><div><h3>'+safe(p.name)+'</h3><p>'+(p.price?money(p.price):"Harga menunggu konfirmasi")+'</p></div><button class="remove-item" type="button" data-remove="'+index+'">Hapus</button></article>'}).join("");
}
function addToBag(id){const p=products.find(x=>x.id===id);if(!p)return;state.bag.push(id);persist("aqueenah-bag",state.bag);renderBag();toast(p.price?"Produk ditambahkan ke tas.":"Produk preview ditambahkan. Harga belum diverifikasi.")}
function renderProducts(query=""){
 let visible=products.filter(p=>(state.filter==="all"||p.category===state.filter)&&[p.name,p.category,p.description,p.material].join(" ").toLowerCase().includes(query.toLowerCase()));
 if(state.sort==="az")visible.sort((a,b)=>a.name.localeCompare(b.name));if(state.sort==="za")visible.sort((a,b)=>b.name.localeCompare(a.name));
 $("#collection-count").textContent=visible.length+" produk";
 $("#product-grid").innerHTML=visible.length?visible.map(p=>'<article class="product-card reveal is-visible"><div class="product-image"><img src="'+safe(p.image)+'" alt="'+safe(p.name)+'" loading="lazy" width="900" height="1200"><span class="product-label">'+safe(p.label||"Aqueenah")+'</span><button class="product-save" type="button" data-save="'+p.id+'" aria-label="Simpan '+safe(p.name)+'" aria-pressed="'+state.saved.has(p.id)+'">♡</button><button class="product-view" type="button" data-view="'+p.id+'">Lihat detail</button><button class="product-quick" type="button" data-add="'+p.id+'">Tambah ke tas <span aria-hidden="true">+</span></button></div><div class="product-details"><div><h3>'+safe(p.name)+'</h3><p>'+safe(categories[p.category]||p.category)+'</p></div><span class="product-price">'+(p.price?money(p.price):"Harga segera")+'</span></div></article>').join(""):'<p class="empty-state">Produk tidak ditemukan. Coba kata kunci atau kategori lain.</p>';
}
function openQuickView(id){
 const p=products.find(x=>x.id===id);if(!p)return;state.activeProduct=id;
 $("#quick-view-image").src=p.image;$("#quick-view-image").alt=p.name;$("#quick-view-title").textContent=p.name;$("#quick-view-description").textContent=p.description;
 const specs=[["Kategori",categories[p.category]||p.category],["Harga",p.price?money(p.price):"Belum dikonfirmasi"],["Harga normal",p.originalPrice?money(p.originalPrice):"Belum tersedia"],["Rating",p.rating??"Belum tersedia"],["Stok",p.stock==="unverified"?"Menunggu verifikasi":p.stock],["Material",p.material||"Detail material akan dilengkapi"],["Konstruksi",(p.construction||[]).join(", ")||"Menunggu spesifikasi resmi"],["Varian",(p.variants||[]).map(v=>v.label||v.name).join(" · ")||"Menunggu data ukuran/warna"],["Size chart",(p.sizeChart||[]).length?"Tersedia":"Menunggu data ukuran"]];
 $("#quick-view-specs").innerHTML=specs.map(([k,v])=>'<div class="spec-row"><span>'+safe(k)+'</span><strong>'+safe(v)+'</strong></div>').join("");openPanel($("#quick-view"));
}
$$(".filter-button").forEach(b=>b.addEventListener("click",()=>{state.filter=b.dataset.filter;$$(".filter-button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));renderProducts($("#search-input").value)}));
$("#product-sort").addEventListener("change",e=>{state.sort=e.target.value;renderProducts($("#search-input").value)});
$("#product-grid").addEventListener("click",e=>{const save=e.target.closest("[data-save]");if(save){const id=save.dataset.save;state.saved.has(id)?state.saved.delete(id):state.saved.add(id);persist("aqueenah-wishlist",[...state.saved]);save.setAttribute("aria-pressed",String(state.saved.has(id)));toast("Daftar simpan diperbarui.");return}const view=e.target.closest("[data-view]");if(view){openQuickView(view.dataset.view);return}const add=e.target.closest("[data-add]");if(add)addToBag(add.dataset.add)});
$("#quick-view-add").addEventListener("click",()=>{if(state.activeProduct)addToBag(state.activeProduct);closePanels()});$("#quick-view-close").addEventListener("click",closePanels);
$("#drawer-items").addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(!b)return;state.bag.splice(Number(b.dataset.remove),1);persist("aqueenah-bag",state.bag);renderBag();toast("Produk dihapus dari tas.")});
$("#bag-open").addEventListener("click",()=>openPanel($("#bag-drawer"),$("#overlay")));$("#bag-close").addEventListener("click",closePanels);$("#overlay").addEventListener("click",closePanels);
$("#checkout").addEventListener("click",()=>{closePanels();toast("Silakan hubungi Customer Care untuk konfirmasi pesanan dan pembayaran.")});
$("#search-open").addEventListener("click",()=>openPanel($("#search-panel")));$("#search-close").addEventListener("click",closePanels);
$("#search-input").addEventListener("input",e=>{const q=e.target.value.trim();const matches=products.filter(p=>(p.name+" "+p.category+" "+p.description).toLowerCase().includes(q.toLowerCase()));$("#search-results").innerHTML=q?(matches.length?matches.map(p=>'<button class="search-result" type="button" data-search-view="'+p.id+'">'+safe(p.name)+'<span>Lihat produk</span></button>').join(""):"Produk tidak ditemukan."):"Ketik untuk mencari koleksi."});
$("#search-results").addEventListener("click",e=>{const b=e.target.closest("[data-search-view]");if(!b)return;closePanels();openQuickView(b.dataset.searchView)});
$("#menu-toggle").addEventListener("click",()=>{const nav=$("#primary-nav"),expanded=$("#menu-toggle").getAttribute("aria-expanded")==="true";$("#menu-toggle").setAttribute("aria-expanded",String(!expanded));nav.classList.toggle("is-open",!expanded)});
$$(".primary-nav a").forEach(a=>a.addEventListener("click",()=>{$("#primary-nav").classList.remove("is-open");$("#menu-toggle").setAttribute("aria-expanded","false")}));
$("#newsletter-form").addEventListener("submit",e=>{e.preventDefault();toast("Formulir siap — integrasi newsletter perlu dihubungkan ke layanan email.");e.target.reset()});
const slides=[{image:"https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2200&q=88",eyebrow:"Beauty in piety",title:"A Queen<br><em>in Jannah.</em>",copy:"Busana muslimah syar’i yang dirancang dengan ketenangan, keanggunan, dan perhatian pada setiap detail.",caption:"Aqueenah Exclusive · Cikarang Utara"},{image:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2200&q=88",eyebrow:"A softer kind of statement",title:"Grace in<br><em>every detail.</em>",copy:"Koleksi modest wear dengan siluet anggun dan detail yang dipertimbangkan.",caption:"The considered edit"},{image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=2200&q=88",eyebrow:"An expression of individuality",title:"Beauty in<br><em>piety.</em>",copy:"Temukan koleksi busana muslimah untuk keseharian dan momen istimewa.",caption:"Aqueenah · Signature edit"}];
function setHero(index){state.heroSlide=(index+slides.length)%slides.length;const s=slides[state.heroSlide],hero=$(".hero");hero.classList.add("is-changing");setTimeout(()=>{$(".hero-media").style.backgroundImage='url("'+s.image+'")';$(".hero .eyebrow").textContent=s.eyebrow;$("#hero-title").innerHTML=s.title;$(".hero-copy").textContent=s.copy;$("#hero-caption").textContent=s.caption;$("#hero-index").textContent=String(state.heroSlide+1).padStart(2,"0");hero.classList.remove("is-changing")},220)}
$("#hero-prev").addEventListener("click",()=>setHero(state.heroSlide-1));$("#hero-next").addEventListener("click",()=>setHero(state.heroSlide+1));
let heroTimer=null;const motionOK=!matchMedia("(prefers-reduced-motion: reduce)").matches;const startHero=()=>{if(motionOK&&!heroTimer)heroTimer=setInterval(()=>setHero(state.heroSlide+1),7200)},stopHero=()=>{clearInterval(heroTimer);heroTimer=null};startHero();$(".hero").addEventListener("mouseenter",stopHero);$(".hero").addEventListener("mouseleave",startHero);$(".hero").addEventListener("focusin",stopHero);$(".hero").addEventListener("focusout",startHero);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closePanels();if(e.key==="ArrowRight"&&!document.body.classList.contains("locked"))setHero(state.heroSlide+1);if(e.key==="ArrowLeft"&&!document.body.classList.contains("locked"))setHero(state.heroSlide-1)});
const progress=$("#scroll-progress-fill");window.addEventListener("scroll",()=>{const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?window.scrollY/max*100:0)+"%";$(".site-header").classList.toggle("scrolled",window.scrollY>24)},{passive:true});
if("IntersectionObserver"in window){const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");io.unobserve(entry.target)}}),{threshold:.12});$$(".reveal").forEach(el=>io.observe(el))}else{$$(".reveal").forEach(el=>el.classList.add("is-visible"))}
renderProducts();renderBag();
})();