(() => {
"use strict";
const $=(s,r=document)=>r.querySelector(s);
const menuButton=$("#menu-toggle"),nav=$("#primary-nav");
if(menuButton&&nav){
 const icon=menuButton.querySelector(".material-symbols-outlined");
 const close=()=>{menuButton.setAttribute("aria-expanded","false");nav.classList.remove("is-open");document.body.classList.remove("nav-open");if(icon)icon.textContent="menu"};
 menuButton.addEventListener("click",()=>{const open=menuButton.getAttribute("aria-expanded")!=="true";menuButton.setAttribute("aria-expanded",String(open));nav.classList.toggle("is-open",open);document.body.classList.toggle("nav-open",open);if(icon)icon.textContent=open?"close":"menu";if(open)setTimeout(()=>nav.querySelector("a")?.focus(),80)});
 nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));
 document.addEventListener("click",e=>{if(menuButton.getAttribute("aria-expanded")==="true"&&!nav.contains(e.target)&&!menuButton.contains(e.target))close()});
 window.matchMedia("(min-width: 761px)").addEventListener("change",e=>{if(e.matches)close()});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menuButton.getAttribute("aria-expanded")==="true"){close();menuButton.focus()}});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menuButton.getAttribute("aria-expanded")==="true"){close();menuButton.focus()}});
}
const slides=[
 {image:"https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2200&q=88",eyebrow:"Beauty in piety",title:"A Queen<br><em>in Jannah.</em>",copy:"Busana muslimah syar’i yang dirancang dengan ketenangan, keanggunan, dan perhatian pada setiap detail.",caption:"Aqueenah Exclusive · Cikarang Utara",position:"center 37%"},
 {image:"https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2200&q=88",eyebrow:"A softer kind of statement",title:"Grace in<br><em>every detail.</em>",copy:"Koleksi modest wear dengan siluet anggun dan detail yang dipertimbangkan.",caption:"The considered edit",position:"center 42%"},
 {image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=2200&q=88",eyebrow:"An expression of individuality",title:"Beauty in<br><em>piety.</em>",copy:"Temukan koleksi busana muslimah untuk keseharian dan momen istimewa.",caption:"Aqueenah · Signature edit",position:"center 38%"}
];
const hero=$(".hero"),media=$(".hero-media"),progress=$("#hero-progress-fill");
let current=0,timer=null,transition=null;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
function resetProgress(){if(!progress)return;progress.style.animation="none";void progress.offsetWidth;progress.style.animation=reduced?"none":"hero-progress 7.2s linear forwards"}
function show(index){
 if(!hero||!media)return;
 current=(index+slides.length)%slides.length;const slide=slides[current];
 const update=()=>{$(".hero .eyebrow").textContent=slide.eyebrow;$("#hero-title").innerHTML=slide.title;$(".hero-copy").textContent=slide.copy;$("#hero-caption").textContent=slide.caption;$("#hero-index").textContent=String(current+1).padStart(2,"0");media.style.backgroundImage='url("'+slide.image+'")';media.style.backgroundPosition=slide.position};
 if(transition)transition.kill();
 if(window.gsap&&!reduced){transition=gsap.timeline().to([$(".hero .eyebrow"),$("#hero-title"),$(".hero-copy"),$(".hero-actions")],{autoAlpha:0,y:14,duration:.2,stagger:.02}).add(update).fromTo([$(".hero .eyebrow"),$("#hero-title"),$(".hero-copy"),$(".hero-actions")],{autoAlpha:0,y:16},{autoAlpha:1,y:0,duration:.6,stagger:.06,ease:"power3.out"})}
 else update();
 resetProgress();
}
function stop(){if(timer){clearInterval(timer);timer=null}if(progress)progress.style.animationPlayState="paused"}
function start(){if(!hero||timer||document.hidden||hero.matches(":hover")||hero.contains(document.activeElement))return;timer=setInterval(()=>show(current+1),7200);if(progress)progress.style.animationPlayState="running"}
if(hero){
 $("#hero-prev")?.addEventListener("click",()=>{show(current-1);stop()});
 $("#hero-next")?.addEventListener("click",()=>{show(current+1);stop()});
 hero.addEventListener("mouseenter",stop);hero.addEventListener("mouseleave",start);hero.addEventListener("focusin",stop);hero.addEventListener("focusout",e=>{if(!hero.contains(e.relatedTarget))start()});
 document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
 slides.slice(1).forEach(s=>{const img=new Image();img.src=s.image});
 resetProgress();start();
}
document.addEventListener("keydown",e=>{if(!hero||document.body.classList.contains("nav-open"))return;if(e.key==="ArrowRight")show(current+1);if(e.key==="ArrowLeft")show(current-1)});

const homeProducts=window.AQUEENAH_PRODUCTS||[];
const homeCategory={abaya:"Abaya",khimar:"Khimar",niqab:"Cadar & Niqab",purdah:"Purdah",tunik:"Tunik",overhead:"Overhead",sportswear:"Sportswear",mukena:"Mukena"};
const shelfSets=[
 {id:"new-arrivals",ids:["piece-05","piece-06","piece-07","piece-08"]},
 {id:"best-sellers",ids:["piece-01","piece-02","piece-03","piece-04"]}
];
const shelfSafe=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
shelfSets.forEach(set=>{
 const root=document.querySelector("#"+set.id+"-track");if(!root)return;
 const items=set.ids.map(id=>homeProducts.find(p=>p.id===id)).filter(Boolean);
 root.innerHTML=items.map((p,index)=>'<article class="shelf-card"><a class="shelf-card-image" href="product.html?id='+encodeURIComponent(p.id)+'"><img src="'+shelfSafe(p.image)+'" alt="'+shelfSafe(p.name)+'" loading="lazy" decoding="async"><span class="shelf-card-number">AQ / '+String(index+1).padStart(2,"0")+'</span><span class="shelf-card-open" aria-hidden="true"><i class="material-symbols-outlined">arrow_outward</i></span></a><div class="shelf-card-meta"><div><span>'+shelfSafe(homeCategory[p.category]||p.category)+'</span><h3><a href="product.html?id='+encodeURIComponent(p.id)+'">'+shelfSafe(p.name)+'</a></h3></div><span class="shelf-card-price">Preview</span></div></article>').join("");
 const section=root.closest(".home-shelf"),prev=section.querySelector("[data-shelf-prev]"),next=section.querySelector("[data-shelf-next]");
 const progress=section.querySelector(".shelf-progress span");
 const step=()=>Math.max(250,root.clientWidth*.72);
 const sync=()=>{prev.disabled=root.scrollLeft<=4;next.disabled=root.scrollLeft+root.clientWidth>=root.scrollWidth-4;const max=root.scrollWidth-root.clientWidth;if(progress)progress.style.transform="scaleX("+(max>0?Math.max(.08,root.scrollLeft/max):1)+")"};
 prev.addEventListener("click",()=>root.scrollBy({left:-step(),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));
 next.addEventListener("click",()=>root.scrollBy({left:step(),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));
 root.addEventListener("scroll",sync,{passive:true});window.addEventListener("resize",sync);sync();
});


/* Keep the home navigation in sync with the section currently in view. */
const sectionLinks=[...document.querySelectorAll('.primary-nav a[href^="#"]')];
const observedSections=sectionLinks.map(link=>({link,section:document.querySelector(link.getAttribute("href"))})).filter(item=>item.section);
if("IntersectionObserver"in window&&observedSections.length){
 const sectionObserver=new IntersectionObserver(entries=>{
  const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
  if(!visible)return;
  observedSections.forEach(({link,section})=>{
   const active=section===visible.target;
   if(active)link.setAttribute("aria-current","location");
   else link.removeAttribute("aria-current");
  });
 },{rootMargin:"-28% 0px -58% 0px",threshold:[0,.15,.35,.6]});
 observedSections.forEach(({section})=>sectionObserver.observe(section));
}

const fill=$("#scroll-progress-fill"),siteHeader=$(".site-header");const syncHeader=()=>{const max=document.documentElement.scrollHeight-innerHeight;if(fill)fill.style.width=(max?scrollY/max*100:0)+"%";siteHeader?.classList.toggle("scrolled",scrollY>48)};window.addEventListener("scroll",syncHeader,{passive:true});syncHeader();
if("IntersectionObserver"in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target)}}),{threshold:.12});document.querySelectorAll(".reveal").forEach(el=>observer.observe(el))}
$("#newsletter-form")?.addEventListener("submit",e=>{e.preventDefault();const button=e.currentTarget.querySelector("button");if(button){button.textContent="Terima kasih";button.disabled=true}e.currentTarget.reset()});
})();