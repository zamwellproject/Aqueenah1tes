(() => {
"use strict";
const root=document.getElementById("product-detail-root");
const products=window.AQUEENAH_PRODUCTS||[];
const params=new URLSearchParams(location.search);
const id=params.get("id");
const product=products.find(item=>item.id===id);
const safe=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const categories={abaya:"Abaya",khimar:"Khimar & French Khimar",niqab:"Cadar & Niqab",purdah:"Purdah",tunik:"Tunik",overhead:"Overhead",sportswear:"Sportswear",mukena:"Mukena"};
const money=value=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value||0);
if(!product){root.innerHTML='<div class="product-page-error">Produk tidak ditemukan.<br><a href="katalog.html">Kembali ke koleksi</a></div>';return}
document.title=product.name+" — Aqueenah Exclusive";
const variants=Array.isArray(product.variants)?product.variants:[];
const variantField=variants.length?'<label class="product-variant-field"><span>Pilih varian</span><select id="product-variant" required><option value="">Pilih varian</option>'+variants.map(item=>{const name=typeof item==="string"?item:(item.label||item.name||item.value||"Varian");const unavailable=typeof item==="object"&&item.available===false;return '<option value="'+safe(name)+'"'+(unavailable?' disabled':'')+'>'+safe(name)+(unavailable?' — tidak tersedia':'')+'</option>'}).join("")+'</select></label>':'';
const construction=Array.isArray(product.construction)?product.construction.filter(Boolean):[];
const features=Array.isArray(product.features)?product.features.filter(Boolean):[];
const specs=[
 ["Material",product.material],
 ["Konstruksi",construction.join(", ")],
 ["Finishing",product.finishing],
 ["Fitur",features.join(", ")],
 ["Ketersediaan",product.stock&&product.stock!=="unverified"?product.stock:"Belum dikonfirmasi"]
].filter(([,value])=>typeof value==="string"&&value.trim());
const sizeRows=Array.isArray(product.sizeChart)?product.sizeChart.filter(row=>row&&typeof row==="object"&&!Array.isArray(row)):[];
const sizeKeys=sizeRows.length?Object.keys(sizeRows[0]).filter(key=>sizeRows.some(row=>row[key]!==undefined&&row[key]!==null&&String(row[key]).trim())):[];
const sizeChartMarkup=sizeRows.length&&sizeKeys.length?'<div class="product-size-table-wrap"><table class="product-size-table"><thead><tr>'+sizeKeys.map(key=>'<th scope="col">'+safe(key.replace(/([A-Z])/g," $1"))+'</th>').join("")+'</tr></thead><tbody>'+sizeRows.map(row=>'<tr>'+sizeKeys.map(key=>'<td>'+safe(row[key]??"—")+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>':'<p>Panduan ukuran dan toleransi akan ditampilkan setelah data ukuran resmi tersedia.</p>';
const featureMarkup=features.length?'<ul class="product-feature-list">'+features.map(feature=>'<li>'+safe(feature)+'</li>').join("")+'</ul>':'<p>Informasi fitur khusus akan ditambahkan setelah detail produk dikonfirmasi.</p>';
const productIntro=product.shortDescription||product.description||"Informasi produk resmi akan diperbarui setelah data dari Aqueenah Exclusive tersedia.";
const related=products.filter(item=>item.id!==product.id&&item.category===product.category).slice(0,3);
const fallback=products.filter(item=>item.id!==product.id).slice(0,3-related.length);
const recommendations=[...related,...fallback].slice(0,3);
const mediaUrl=value=>{
 const raw=String(value||"").trim();
 if(!raw)return "";
 try{const url=new URL(raw,location.href);return (url.protocol==="https:"||(url.origin===location.origin&&url.protocol==="http:"))?url.href:""}catch{return ""}
};
const productMedia=(Array.isArray(product.media)?product.media:[])
 .map(item=>({type:item?.type==="video"?"video":"image",src:mediaUrl(item?.src),poster:mediaUrl(item?.poster),alt:typeof item?.alt==="string"?item.alt:product.name}))
 .filter(item=>item.src);
if(!productMedia.length&&mediaUrl(product.image))productMedia.push({type:"image",src:mediaUrl(product.image),poster:"",alt:product.name});
const renderMedia=item=>item.type==="video"
 ? '<video class="product-media-video" controls playsinline preload="metadata"'+(item.poster?' poster="'+safe(item.poster)+'"':'')+' aria-label="'+safe(item.alt)+'"><source src="'+safe(item.src)+'"><span>Browser tidak mendukung pemutaran video.</span></video>'
 : '<img class="product-media-image" src="'+safe(item.src)+'" alt="'+safe(item.alt)+'" decoding="async" fetchpriority="high">';
const galleryMarkup='<div class="product-gallery" data-reveal><div class="product-gallery-main" id="product-gallery-main" role="group" tabindex="0" aria-label="Galeri media produk. Gunakan tombol panah kiri dan kanan untuk berpindah media.">'+(productMedia[0]?renderMedia(productMedia[0]):'<div class="product-media-empty">Media produk belum tersedia</div>')+'<button class="gallery-zoom" id="gallery-zoom" type="button" aria-label="Perbesar foto produk"'+(productMedia[0]?.type==="video"?' hidden':'')+'>Perbesar foto <span class="material-symbols-outlined" aria-hidden="true">zoom_in</span></button><span class="product-gallery-caption">Aqueenah Exclusive · Editorial preview</span><span class="product-media-status" id="product-media-status" aria-live="polite" aria-atomic="true"></span></div>'+(productMedia.length>1?'<div class="product-gallery-thumbnails" role="group" aria-label="Pilih media produk">'+productMedia.map((item,index)=>'<button class="product-media-thumb'+(index===0?' is-active':'')+'" type="button" data-media-index="'+index+'" aria-label="'+(item.type==="video"?'Putar video':'Lihat foto')+' '+(index+1)+'" aria-pressed="'+(index===0)+'">'+(item.type==="video"?(item.poster?'<img src="'+safe(item.poster)+'" alt="" loading="lazy">':'')+'<span class="product-media-play material-symbols-outlined" aria-hidden="true">play_circle</span>':'<img src="'+safe(item.src)+'" alt="" loading="lazy">')+'</button>').join("")+'</div>':'')+'</div>';
const readStoredArray=key=>{
 try{const value=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(value)?value:[]}catch{return[]}
};
const writeStoredArray=(key,value)=>{
 try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
};
const knownProductIds=new Set(products.map(item=>item.id));
const savedItems=readStoredArray("aqueenah-wishlist").filter(item=>typeof item==="string"&&knownProductIds.has(item));
const isSaved=savedItems.includes(product.id);
root.innerHTML='<nav class="product-breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="katalog.html">Collection</a><span>/</span><span>'+safe(categories[product.category]||product.category)+'</span></nav>'+
'<div class="product-detail-layout">'+galleryMarkup+''+
'<section class="product-detail-info" data-reveal><div class="product-detail-kicker">The considered collection</div><h1>'+safe(product.name)+'</h1><div class="product-detail-category">'+safe(categories[product.category]||product.category)+'</div><div class="product-detail-price">'+(Number.isFinite(Number(product.price))&&product.price!==null?money(product.price):"Harga belum dikonfirmasi")+'</div><p class="product-detail-description">'+safe(productIntro)+'</p>'+
'<div class="product-detail-meta"><span>PRODUCT REFERENCE</span><strong>'+safe(product.sku||"Preview collection")+'</strong></div>'+
'<form class="product-detail-form" id="product-detail-form">'+variantField+'<div class="product-detail-quantity"><span>Jumlah</span><div class="product-detail-quantity-controls"><button type="button" id="quantity-minus" aria-label="Kurangi jumlah"><span class="material-symbols-outlined" aria-hidden="true">remove</span></button><output id="quantity-value" aria-live="polite">1</output><button type="button" id="quantity-plus" aria-label="Tambah jumlah"><span class="material-symbols-outlined" aria-hidden="true">add</span></button></div></div><div class="product-detail-actions"><button class="product-detail-add" type="submit">Tambahkan ke tas <span class="material-symbols-outlined" aria-hidden="true">shopping_bag</span></button><button class="product-save-detail" id="product-save-detail" type="button" aria-pressed="'+isSaved+'">'+(isSaved?"Tersimpan":"Simpan")+'</button></div><p class="product-detail-disclaimer">Katalog ini masih dalam tahap pratinjau. Harga, stok, varian, dan spesifikasi belum menjadi konfirmasi pemesanan. Website belum memproses pembayaran.</p></form>'+
'<div class="product-detail-accordions"><details open><summary>Product details</summary>'+(specs.length?'<dl class="product-spec-list">'+specs.map(([label,value])=>'<div><dt>'+safe(label)+'</dt><dd>'+safe(value)+'</dd></div>').join("")+'</dl>':'<p>Spesifikasi resmi belum tersedia untuk produk pratinjau ini.</p>')+'</details><details><summary>Features & craftsmanship</summary>'+featureMarkup+'</details><details><summary>Size & fit</summary>'+sizeChartMarkup+'</details><details><summary>Shipping & assistance</summary><p>Untuk konfirmasi ketersediaan, pengiriman, dan informasi pemesanan, silakan hubungi Customer Care melalui kanal resmi Aqueenah.</p></details></div></section></div>'+
'<section class="product-related" data-reveal><div class="product-related-heading"><div class="product-detail-kicker">The Aqueenah edit</div><h2>Continue <em>exploring.</em></h2></div><div class="product-related-grid">'+recommendations.map(item=>'<a class="product-related-card" href="product.html?id='+encodeURIComponent(item.id)+'"><div class="related-image-wrap"><img src="'+safe(item.image)+'" alt="'+safe(item.name)+'" loading="lazy"><span class="material-symbols-outlined" aria-hidden="true">arrow_outward</span></div><strong>'+safe(item.name)+'</strong><span>'+safe(categories[item.category]||item.category)+'</span></a>').join("")+'</div></section>'+
'<div class="image-lightbox" id="image-lightbox" role="dialog" aria-modal="true" aria-label="Foto produk diperbesar" aria-hidden="true"><button type="button" id="image-lightbox-close" aria-label="Tutup foto"><span class="material-symbols-outlined" aria-hidden="true">close</span></button><img id="lightbox-image" src="'+(productMedia[0]?.type==='image'?safe(productMedia[0].src):'')+'" alt="'+safe(product.name)+'"></div>';
let quantity=1;
const quantityOutput=document.getElementById("quantity-value");
document.getElementById("quantity-minus").addEventListener("click",()=>{quantity=Math.max(1,quantity-1);quantityOutput.textContent=quantity});
document.getElementById("quantity-plus").addEventListener("click",()=>{quantity=Math.min(20,quantity+1);quantityOutput.textContent=quantity});
const saveButton=document.getElementById("product-save-detail");
saveButton.addEventListener("click",()=>{
 const saved=readStoredArray("aqueenah-wishlist").filter(item=>typeof item==="string"&&knownProductIds.has(item));
 const active=saved.includes(product.id);
 const next=active?saved.filter(item=>item!==product.id):[...saved,product.id];
 if(writeStoredArray("aqueenah-wishlist",next)){saveButton.setAttribute("aria-pressed",String(!active));saveButton.textContent=active?"Simpan":"Tersimpan"}
});
const lightbox=document.getElementById("image-lightbox");
const lightboxClose=document.getElementById("image-lightbox-close");
let galleryZoom=document.getElementById("gallery-zoom");
const mainStage=document.getElementById("product-gallery-main");
const mediaStatus=document.getElementById("product-media-status");
let activeMediaIndex=0;
const setMediaStatus=message=>{if(mediaStatus)mediaStatus.textContent=message||""};
const attachVideoFeedback=video=>{
 if(!video)return;
 video.addEventListener("waiting",()=>{mainStage.classList.add("is-loading");setMediaStatus("Memuat video…")});
 video.addEventListener("playing",()=>{mainStage.classList.remove("is-loading");setMediaStatus("Video sedang diputar")});
 video.addEventListener("loadedmetadata",()=>{mainStage.classList.remove("is-loading");setMediaStatus("Video siap diputar")},{once:true});
 video.addEventListener("canplay",()=>mainStage.classList.remove("is-loading"));
 video.addEventListener("pause",()=>{if(video.currentTime>0&&!video.ended)setMediaStatus("Video dijeda")});
 video.addEventListener("ended",()=>setMediaStatus("Video selesai"));
 video.addEventListener("error",()=>{
  mainStage.classList.remove("is-loading");
  video.replaceWith(Object.assign(document.createElement("div"),{className:"product-media-empty",textContent:"Video tidak dapat dimuat. Periksa format dan alamat file."}));
  setMediaStatus("Video gagal dimuat");
 },{once:true});
};
const setActiveMedia=index=>{
 const item=productMedia[index];
 const currentMedia=mainStage?.querySelector(item?.type==="video"?"video":".product-media-image");
 if(!item||!mainStage||index===activeMediaIndex&&currentMedia&&!currentMedia.hidden)return;
 const currentVideo=mainStage.querySelector("video");
 if(currentVideo){currentVideo.pause();currentVideo.removeAttribute("src");currentVideo.querySelector("source")?.removeAttribute("src");currentVideo.load()}
 mainStage.querySelector(".product-media-image,.product-media-video,.product-media-empty")?.remove();
 mainStage.classList.remove("image-unavailable","is-loading");
 activeMediaIndex=index;
 mainStage.insertAdjacentHTML("afterbegin",renderMedia(item));
 galleryZoom=document.getElementById("gallery-zoom");
 galleryZoom.hidden=item.type==="video";
 document.querySelectorAll(".product-media-thumb").forEach((button,i)=>{const active=i===index;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active))});
 if(item.type==="video"){
  const video=mainStage.querySelector("video");setMediaStatus("Video siap diputar");attachVideoFeedback(video);
 }else{
  mainStage.classList.add("is-loading");
  setMediaStatus("Memuat foto…");
  const image=mainStage.querySelector(".product-media-image");
  image?.addEventListener("load",()=>{image.classList.add("is-loaded");mainStage.classList.remove("is-loading");setMediaStatus("Foto "+(index+1)+" dari "+productMedia.length)},{once:true});
  image?.addEventListener("error",()=>{image.hidden=true;mainStage.classList.add("image-unavailable");mainStage.classList.remove("is-loading");setMediaStatus("Foto gagal dimuat")},{once:true});
  if(image?.complete&&image.naturalWidth>0){image.classList.add("is-loaded");mainStage.classList.remove("is-loading");setMediaStatus("Foto "+(index+1)+" dari "+productMedia.length)}
  else if(image?.complete){image.hidden=true;mainStage.classList.add("image-unavailable");mainStage.classList.remove("is-loading");setMediaStatus("Foto gagal dimuat")}
 }
};
document.querySelectorAll(".product-media-thumb").forEach(button=>button.addEventListener("click",()=>setActiveMedia(Number(button.dataset.mediaIndex))));
let swipeStart=null;
mainStage?.addEventListener("touchstart",event=>{if(event.touches.length!==1||mainStage.querySelector("video"))return;swipeStart={x:event.touches[0].clientX,y:event.touches[0].clientY}},{passive:true});
mainStage?.addEventListener("touchend",event=>{
 if(!swipeStart||!event.changedTouches.length)return;
 const dx=event.changedTouches[0].clientX-swipeStart.x,dy=event.changedTouches[0].clientY-swipeStart.y;swipeStart=null;
 if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.25)return;
 const indices=productMedia.map((item,index)=>item.type==="image"?index:-1).filter(index=>index>=0);
 const position=indices.indexOf(activeMediaIndex);if(position<0||indices.length<2)return;
 setActiveMedia(indices[(position+(dx<0?1:-1)+indices.length)%indices.length]);
},{passive:true});
const lightboxImage=document.getElementById("lightbox-image");
const openLightbox=()=>{
 const active=mainStage?.querySelector(".product-media-image");
 if(!active)return;
 lightboxImage.src=active.currentSrc||active.src;lightboxImage.alt=active.alt;
 lightbox.classList.add("is-open");lightbox.setAttribute("aria-hidden","false");document.body.classList.add("locked");lightboxClose.focus()
};
const closeLightbox=()=>{if(!lightbox.classList.contains("is-open"))return;lightbox.classList.remove("is-open");lightbox.setAttribute("aria-hidden","true");document.body.classList.remove("locked");galleryZoom?.focus({preventScroll:true})};
galleryZoom?.addEventListener("click",openLightbox);
lightboxClose.addEventListener("click",closeLightbox);
lightbox.addEventListener("click",event=>{if(event.target===lightbox)closeLightbox()});
document.addEventListener("keydown",event=>{
 if(!lightbox.classList.contains("is-open"))return;
 if(event.key==="Escape"){event.preventDefault();closeLightbox();return}
 if(event.key==="Tab"){event.preventDefault();lightboxClose.focus()}
});
const initialImage=mainStage?.querySelector(".product-media-image");
if(initialImage){
 if(!initialImage.complete)mainStage.classList.add("is-loading");
 initialImage.addEventListener("error",()=>{initialImage.hidden=true;mainStage.classList.add("image-unavailable");mainStage.classList.remove("is-loading");setMediaStatus("Foto gagal dimuat")},{once:true});
 initialImage.addEventListener("load",()=>{initialImage.classList.add("is-loaded");mainStage.classList.remove("is-loading");setMediaStatus("Foto 1 dari "+productMedia.length)},{once:true});
 if(initialImage.complete&&initialImage.naturalWidth>0){initialImage.classList.add("is-loaded");mainStage.classList.remove("is-loading");setMediaStatus("Foto 1 dari "+productMedia.length)}
 else if(initialImage.complete){initialImage.hidden=true;mainStage.classList.add("image-unavailable");mainStage.classList.remove("is-loading");setMediaStatus("Foto gagal dimuat")}
}else if(productMedia[0]?.type==="video"){setMediaStatus("Video siap diputar");attachVideoFeedback(mainStage.querySelector("video"))}
mainStage?.addEventListener("keydown",event=>{
 if(!["ArrowLeft","ArrowRight"].includes(event.key)||event.target!==mainStage)return;
 const direction=event.key==="ArrowRight"?1:-1;
 const next=(activeMediaIndex+direction+productMedia.length)%productMedia.length;
 if(productMedia.length>1){event.preventDefault();setActiveMedia(next)}
});
const productHeader=document.querySelector(".product-page-header");
const syncProductHeader=()=>{
 const y=Math.max(window.scrollY||0,document.documentElement.scrollTop||0);
 productHeader?.classList.toggle("is-floating",y>48);
 const progress=document.getElementById("scroll-progress-fill");
 const max=document.documentElement.scrollHeight-window.innerHeight;
 if(progress)progress.style.width=(max>0?y/max*100:0)+"%";
};
window.addEventListener("scroll",syncProductHeader,{passive:true});
window.addEventListener("resize",syncProductHeader,{passive:true});
syncProductHeader();

const menuButton=document.getElementById("menu-toggle");
const primaryNav=document.getElementById("primary-nav");
const menuIcon=menuButton?.querySelector(".material-symbols-outlined");
const setMobileMenu=(open,restoreFocus=false)=>{
 if(!menuButton||!primaryNav)return;
 menuButton.setAttribute("aria-expanded",String(open));
 menuButton.setAttribute("aria-label",open?"Tutup navigasi":"Buka navigasi");
 primaryNav.classList.toggle("is-open",open);
 document.body.classList.toggle("nav-open",open);
 if(menuIcon)menuIcon.textContent=open?"close":"menu";
 if(open)window.setTimeout(()=>primaryNav.querySelector("a")?.focus(),80);
 else if(restoreFocus)menuButton.focus();
};
menuButton?.addEventListener("click",()=>setMobileMenu(menuButton.getAttribute("aria-expanded")!=="true"));
primaryNav?.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>setMobileMenu(false)));
document.addEventListener("click",event=>{
 if(menuButton?.getAttribute("aria-expanded")!=="true")return;
 if(!primaryNav?.contains(event.target)&&!menuButton?.contains(event.target))setMobileMenu(false);
});
window.matchMedia("(min-width: 901px)").addEventListener("change",event=>{if(event.matches)setMobileMenu(false)});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"&&menuButton?.getAttribute("aria-expanded")==="true")setMobileMenu(false,true);
});
if("IntersectionObserver"in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}}),{threshold:.12});
 root.querySelectorAll("[data-reveal]").forEach(element=>observer.observe(element));
}else{root.querySelectorAll("[data-reveal]").forEach(element=>element.classList.add("is-visible"))}
root.querySelectorAll(".related-image-wrap img").forEach(image=>image.addEventListener("error",()=>{image.hidden=true;image.parentElement.classList.add("image-unavailable")},{once:true}));
document.getElementById("product-detail-form").addEventListener("submit",event=>{
 event.preventDefault();
 const variant=document.getElementById("product-variant")?.value||"";
 if(document.getElementById("product-variant")&&!variant)return;
 const bag=readStoredArray("aqueenah-bag").map(item=>typeof item==="string"?{id:item,variant:"",quantity:1}:item)
  .filter(item=>item&&typeof item==="object"&&knownProductIds.has(item.id))
  .map(item=>({id:item.id,variant:typeof item.variant==="string"?item.variant:"",quantity:Math.max(1,Math.min(20,Number.parseInt(item.quantity,10)||1))}));
 const existing=bag.find(item=>item.id===product.id&&item.variant===variant);
 if(existing)existing.quantity=Math.min(20,existing.quantity+quantity);else bag.push({id:product.id,variant,quantity:Math.max(1,Math.min(20,quantity))});
 if(writeStoredArray("aqueenah-bag",bag)){
  try{sessionStorage.setItem("aqueenah-added-notice","Produk ditambahkan ke tas.");location.href="katalog.html"}
  catch{location.href="katalog.html"}
 }else{window.alert("Penyimpanan browser tidak tersedia. Silakan coba kembali.")}
});
})();