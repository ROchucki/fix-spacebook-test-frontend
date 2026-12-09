const initialListings = [
  {id:1,type:"hire",title:"Montaż szafy i komody",category:"Naprawy i montaż",location:"Warszawa, Mokotów",description:"Szukam osoby, która pomoże skręcić szafę i komodę z paczek. Narzędzia i instrukcje są na miejscu.",date:"Dzisiaj",contact:""},
  {id:2,type:"offer",title:"Pomoc w koszeniu trawnika",category:"Ogród i otoczenie",location:"Piaseczno",description:"Mam wolne terminy w weekendy. Mogę pomóc w koszeniu trawy i podstawowych pracach porządkowych w ogrodzie.",date:"Wczoraj",contact:""},
  {id:3,type:"hire",title:"Przewiezienie kilku mebli",category:"Transport",location:"Warszawa, Wola",description:"Potrzebna pomoc przy przewiezieniu biurka, fotela i kilku kartonów. Szczegóły do ustalenia.",date:"2 dni temu",contact:""}
];
let listings = [...initialListings];
let activeCategory = "all";
let modalMode = "hire";
const listEl = document.getElementById("listingList");
const searchEl = document.getElementById("searchInput");
const typeEl = document.getElementById("typeFilter");
const countEl = document.getElementById("resultCount");
const emptyEl = document.getElementById("emptyState");
const backdrop = document.getElementById("modalBackdrop");
const form = document.getElementById("listingForm");
const toast = document.getElementById("toast");

function escapeHTML(value){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
function render(){
  const q=searchEl.value.trim().toLocaleLowerCase("pl");
  const type=typeEl.value;
  const filtered=listings.filter(item=>{
    const text=[item.title,item.description,item.category,item.location].join(" ").toLocaleLowerCase("pl");
    return (type==="all"||item.type===type)&&(activeCategory==="all"||item.category===activeCategory)&&(!q||text.includes(q));
  });
  countEl.textContent=filtered.length+" "+(filtered.length===1?"ogłoszenie":filtered.length>=2&&filtered.length<=4?"ogłoszenia":"ogłoszeń");
  emptyEl.classList.toggle("hidden",filtered.length!==0);
  listEl.innerHTML=filtered.map(item=>`<article class="listing-card">
    <div class="card-top"><span class="type-tag ${item.type==="offer"?"offer":""}">${item.type==="hire"?"ZLECĘ PRACĘ":"WYKONAM"}</span><span class="card-date">${escapeHTML(item.date)}</span></div>
    <h3>${escapeHTML(item.title)}</h3><p class="card-description">${escapeHTML(item.description)}</p>
    <div class="card-meta"><span>⌖ ${escapeHTML(item.location)}</span><span>◷ Osoba prywatna</span></div>
    <div class="card-bottom"><span class="category-label">${escapeHTML(item.category)}</span><button class="details-button" data-details="${item.id}">Szczegóły</button></div>
  </article>`).join("");
}
function openModal(mode="hire"){
  setMode(mode);backdrop.classList.remove("hidden");document.body.style.overflow="hidden";document.getElementById("listingTitle").focus();
}
function closeModal(){backdrop.classList.add("hidden");document.body.style.overflow="";}
function setMode(mode){
  modalMode=mode;
  document.getElementById("modalTitle").textContent=mode==="hire"?"Dodaj zlecenie":"Dodaj ofertę";
  document.querySelectorAll("[data-modal-mode]").forEach(b=>b.classList.toggle("selected",b.dataset.modalMode===mode));
  document.querySelector(".submit-button").textContent=mode==="hire"?"Pokaż podgląd zlecenia":"Pokaż podgląd oferty";
}
function showToast(message){toast.textContent=message;toast.classList.remove("hidden");window.clearTimeout(showToast.timer);showToast.timer=window.setTimeout(()=>toast.classList.add("hidden"),3200);}

document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>openModal(b.dataset.mode)));
document.getElementById("startCreate").addEventListener("click",()=>openModal("hire"));
document.querySelectorAll("[data-modal-mode]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.modalMode)));
document.getElementById("closeModal").addEventListener("click",closeModal);
backdrop.addEventListener("click",e=>{if(e.target===backdrop)closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!backdrop.classList.contains("hidden"))closeModal();});
searchEl.addEventListener("input",render);
typeEl.addEventListener("change",render);
document.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{
  activeCategory=b.dataset.category;
  document.querySelectorAll("[data-category]").forEach(x=>x.classList.toggle("active",x===b));
  render();
}));
listEl.addEventListener("click",e=>{
  const button=e.target.closest("[data-details]");if(!button)return;
  const item=listings.find(x=>x.id===Number(button.dataset.details));if(!item)return;
  showToast(item.contact?("Kontakt: "+item.contact):"To ogłoszenie jest przykładowe. Kontakt nie jest dostępny w wersji testowej.");
});
form.addEventListener("submit",e=>{
  e.preventDefault();
  if(!form.reportValidity())return;
  const data=new FormData(form);
  const title=String(data.get("title")).trim();
  const description=String(data.get("description")).trim();
  if(!title||!description)return;
  listings.unshift({id:Date.now(),type:modalMode,title,category:String(data.get("category")),location:String(data.get("location")).trim(),description,date:"Przed chwilą",contact:String(data.get("contact")||"").trim()});
  form.reset();closeModal();searchEl.value="";typeEl.value="all";activeCategory="all";
  document.querySelectorAll("[data-category]").forEach(b=>b.classList.toggle("active",b.dataset.category==="all"));
  render();document.getElementById("ogloszenia").scrollIntoView({behavior:"smooth"});showToast("Dodano podgląd ogłoszenia. Dane pozostają w tej sesji.");
});
render();