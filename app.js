(() => {
"use strict";
const products=[
{id:"piece-01",name:"The Amina Dress",category:"dress",description:"A considered silhouette for everyday occasions.",image:"https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85",label:"New arrival"},
{id:"piece-02",name:"The Saira Set",category:"set",description:"An effortless expression of modern tailoring.",image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",label:"Signature"},
{id:"piece-03",name:"The Zahra Outer",category:"outer",description:"A graceful layer with a confident presence.",image:"https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",label:"The edit"},
{id:"piece-04",name:"The Noura Abaya",category:"dress",description:"Quiet statement dressing, thoughtfully composed.",image:"https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85",label:"Selected"}
];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const state={bag:[],filter:"all",toastTimer:0};
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("is-visible");clearTimeout(state.toastTimer);state.toastTimer=setTimeout(()=>el.classList.remove("is-visible"),2600);}
function openPanel(panel,overlay){panel.classList.add("is-open");if(overlay)overlay.classList.add("is-open");document.body.classList.add("locked");}
function closePanels(){$$(".drawer,.overlay,.search-panel").forEach(el=>el.classList.remove("is-open"));document.body.classList.remove("locked");}
function renderBag(){
$("#bag-count").textContent=state.bag.length;$("#drawer-count").textContent=state.bag.length;
const root=$("#drawer-items");
if(!state.bag.length){root.innerHTML='<div class="empty-state">Your bag is waiting.</div>';return;}
root.innerHTML=state.bag.map((id,index)=>{const item=products.find(p=>p.id===id);return '<article class="bag-item"><img src="'+item.image+'" alt=""><div><h3>'+item.name+'</h3><p>Price and availability to be confirmed</p></div><button class="remove-item" type="button" data-remove="'+index+'">Remove</button></article>';}).join("");
}
function addToBag(id){const item=products.find(p=>p.id===id);if(!item)return;state.bag.push(id);renderBag();toast(item.name+" added to your bag");}
function renderProducts(){
const visible=products.filter(p=>state.filter==="all"||p.category===state.filter);
$("#product-grid").innerHTML=visible.map((p,index)=>'<article class="product-card reveal is-visible" style="transition-delay:'+(index*55)+'ms"><div class="product-image"><img src="'+p.image+'" alt="'+p.name+'" loading="lazy" width="900" height="1200"><span class="product-label">'+p.label+'</span><button class="product-quick" type="button" data-add="'+p.id+'" aria-label="Add '+p.name+' to bag">Add to bag <span aria-hidden="true">＋</span></button></div><div class="product-details"><div><h3>'+p.name+'</h3><p>'+p.description+'</p></div><span class="product-price">Discover piece</span></div></article>').join("");
}
$$(".filter-button").forEach(button=>button.addEventListener("click",()=>{state.filter=button.dataset.filter;$$(".filter-button").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));renderProducts();}));
$("#product-grid").addEventListener("click",event=>{const button=event.target.closest("[data-add]");if(button)addToBag(button.dataset.add);});
$("#drawer-items").addEventListener("click",event=>{const button=event.target.closest("[data-remove]");if(!button)return;state.bag.splice(Number(button.dataset.remove),1);renderBag();toast("Item removed from your bag");});
$("#bag-open").addEventListener("click",()=>openPanel($("#bag-drawer"),$("#overlay")));
$("#bag-close").addEventListener("click",closePanels);$("#overlay").addEventListener("click",closePanels);
$("#checkout").addEventListener("click",()=>toast("Checkout will be connected after product and payment details are confirmed."));
$("#search-open").addEventListener("click",()=>openPanel($("#search-panel")));
$("#search-close").addEventListener("click",closePanels);
$("#search-input").addEventListener("input",event=>{const query=event.target.value.trim().toLowerCase();const matches=products.filter(p=>(p.name+" "+p.category+" "+p.description).toLowerCase().includes(query));$("#search-results").textContent=query?(matches.length?matches.map(p=>p.name).join(" · "):"No matching pieces in this preview."):"Type to explore the collection.";});
$("#menu-toggle").addEventListener("click",()=>{const nav=$("#primary-nav"),expanded=$("#menu-toggle").getAttribute("aria-expanded")==="true";$("#menu-toggle").setAttribute("aria-expanded",String(!expanded));nav.classList.toggle("is-open",!expanded);});
$$(".primary-nav a").forEach(link=>link.addEventListener("click",()=>{$("#primary-nav").classList.remove("is-open");$("#menu-toggle").setAttribute("aria-expanded","false");}));
$("#newsletter-form").addEventListener("submit",event=>{event.preventDefault();if(!$("#newsletter-email").value.trim())return;toast("Thank you. Newsletter signup will be connected in a later phase.");event.target.reset();});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closePanels();});
if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}}),{threshold:.12});$$(".reveal").forEach(el=>observer.observe(el));}else{$$(".reveal").forEach(el=>el.classList.add("is-visible"));}
renderProducts();renderBag();
})();