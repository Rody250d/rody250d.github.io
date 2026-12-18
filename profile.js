(() => {
 const activate=(img)=>{
   const parent=img.closest(".logo-art,.venture-logo");
   if(!parent)return;
   function fail(){ if(img.dataset.fallback&&!img.dataset.fallbackTried){img.dataset.fallbackTried="true";img.src=img.dataset.fallback;return;}parent.classList.add("is-unavailable"); }
   img.addEventListener("error",fail);img.addEventListener("load",()=>parent.classList.remove("is-unavailable"));
   if(img.complete&&!img.naturalWidth)fail();
 };
 document.querySelectorAll(".logo-art img,.venture-logo img").forEach(activate);
 const now=new Date();
 for(const el of document.querySelectorAll("[data-tenure-start]")){
   const parts=el.dataset.tenureStart.split("-").map(Number), months=(now.getFullYear()-parts[0])*12+(now.getMonth()+1-parts[1]);
   if(!Number.isFinite(months)||months<0)continue;
   const years=Math.floor(months/12), rest=months%12;
   el.textContent=[years?years+" an"+(years>1?"s":""):"",rest?rest+" mois":""].filter(Boolean).join(" et ")||"Depuis ce mois-ci";
 }
 for(const audio of document.querySelectorAll(".podcast-card audio")){
   const card=audio.closest(".podcast-card"), stop=()=>card.classList.remove("is-playing");
   audio.addEventListener("play",()=>card.classList.add("is-playing"));
   for(const event of ["pause","ended","error"])audio.addEventListener(event,stop);
 }
})();