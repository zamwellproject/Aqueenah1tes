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
if(!product){root.innerHTML='<div class="product-page-error">Produk tidak ditemukan.<br><a href="index.html#collection">Kembali ke koleksi</a></div>';return}
document.title=product.name+" — Aqueenah Exclusive";
const variants=Array.isArray(product.variants)?product.variants:[];
const variantField=variants.length?'<label>Pilih varian<select id="product-variant" required><option value="">Pilih varian</option>'+variants.map(item=>{const name=typeof item==="string"?item:(item.label||item.name||item.value||"Varian");return '<option value="'+safe(name)+'">'+safe(name)+'</option>'}).join("")+'</select></label>':'';
const specs=[
 ["Material",product.material||"Menunggu spesifikasi resmi"],
 ["Konstruksi",(product.construction||[]).join(", ")||"Menunggu spesifikasi resmi"],
 ["Ketersediaan",product.stock==="unverified"?"Belum diverifikasi":(product.stock||"Belum dikonfirmasi")]
];
const related=products.filter(item=>item.id!==product.id&&item.category===product.category).slice(0,3);
const fallback=products.filter(item=>item.id!==product.id).slice(0,3-related.length);
const recommendations=[...related,...fallback].slice(0,3);
root.innerHTML='<nav class="product-breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="index.html#collection">Collection</a><span>/</span><span>'+safe(categories[product.category]||product.category)+'</span></nav>'+
'<div class="product-detail-layout"><div class="product-gallery-main"><img src="'+safe(product.image)+'" alt="'+safe(product.name)+'" fetchpriority="high"><span class="product-gallery-caption">Aqueenah Exclusive · Editorial preview</span></div>'+
'<section class="product-detail-info"><div class="product-detail-kicker">The considered collection</div><h1>'+safe(product.name)+'</h1><div class="product-detail-category">'+safe(categories[product.category]||product.category)+'</div><div class="product-detail-price">'+(product.price?money(product.price):"Harga belum dikonfirmasi")+'</div><p class="product-detail-description">'+safe(product.description||"Informasi produk akan diperbarui setelah data resmi tersedia.")+'</p>'+
'<form class="product-detail-form" id="product-detail-form">'+variantField+'<div class="product-detail-quantity"><span>Jumlah</span><div class="product-detail-quantity-controls"><button type="button" id="quantity-minus" aria-label="Kurangi jumlah">−</button><output id="quantity-value">1</output><button type="button" id="quantity-plus" aria-label="Tambah jumlah">+</button></div></div><button class="product-detail-add" type="submit">Tambahkan ke tas</button><p class="product-detail-disclaimer">Katalog ini masih dalam tahap pratinjau. Harga, stok, varian, dan spesifikasi belum menjadi konfirmasi pemesanan. Website belum memproses pembayaran.</p></form>'+
'<div class="product-detail-accordions"><details open><summary>Product information</summary><ul>'+specs.map(([label,value])=>'<li><strong>'+safe(label)+':</strong> '+safe(value)+'</li>').join("")+'</ul></details><details><summary>Size & fit</summary><p>Panduan ukuran dan toleransi akan ditampilkan setelah data ukuran resmi disediakan oleh Aqueenah Exclusive.</p></details><details><summary>Shipping & assistance</summary><p>Untuk konfirmasi ketersediaan, pengiriman, dan informasi pemesanan, silakan hubungi Customer Care melalui kanal resmi Aqueenah.</p></details></div></section></div>'+
'<section class="product-related"><h2>Continue <em>exploring.</em></h2><div class="product-related-grid">'+recommendations.map(item=>'<a class="product-related-card" href="product.html?id='+encodeURIComponent(item.id)+'"><img src="'+safe(item.image)+'" alt="'+safe(item.name)+'" loading="lazy"><strong>'+safe(item.name)+'</strong><span>'+safe(categories[item.category]||item.category)+'</span></a>').join("")+'</div></section>';
let quantity=1;
document.getElementById("quantity-minus").addEventListener("click",()=>{quantity=Math.max(1,quantity-1);document.getElementById("quantity-value").textContent=quantity});
document.getElementById("quantity-plus").addEventListener("click",()=>{quantity=Math.min(20,quantity+1);document.getElementById("quantity-value").textContent=quantity});
document.getElementById("product-detail-form").addEventListener("submit",event=>{
 event.preventDefault();
 const variant=document.getElementById("product-variant")?.value||"";
 if(document.getElementById("product-variant")&&!variant)return;
 let bag=[];try{bag=JSON.parse(localStorage.getItem("aqueenah-bag")||"[]")}catch{}
 const existing=bag.find(item=>item.id===product.id&&item.variant===variant);
 if(existing)existing.quantity=Math.min(20,(existing.quantity||1)+quantity);else bag.push({id:product.id,variant,quantity});
 try{localStorage.setItem("aqueenah-bag",JSON.stringify(bag));sessionStorage.setItem("aqueenah-added-notice","Produk ditambahkan ke tas.");location.href="index.html#collection"}catch{alert("Penyimpanan browser tidak tersedia. Silakan coba kembali.")}
});
})();