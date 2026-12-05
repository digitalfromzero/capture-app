const KEY = "capture.items.v1";
const form = document.querySelector("#capture-form");
const titleEl = document.querySelector("#title");
const kindEl = document.querySelector("#kind");
const bodyEl = document.querySelector("#body");
const itemsEl = document.querySelector("#items");
const searchEl = document.querySelector("#search");
const statusEl = document.querySelector("#status");
let entries = readItems();

function readItems(){ try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } }
function persist(){ localStorage.setItem(KEY, JSON.stringify(entries)); render(); }
function render(){
  const q = searchEl.value.trim().toLowerCase();
  const shown = entries.filter(x => (x.title + " " + x.body + " " + x.kind).toLowerCase().includes(q));
  itemsEl.replaceChildren();
  if(!shown.length){ const p=document.createElement("p"); p.className="empty"; p.textContent=entries.length ? "No matching items." : "Your saved items will appear here."; itemsEl.append(p); return; }
  shown.slice().reverse().forEach(x=>{
    const card=document.createElement("article"); card.className="item";
    const heading=document.createElement("strong"); heading.textContent=x.title;
    const meta=document.createElement("small"); meta.textContent=x.kind+" · "+new Date(x.createdAt).toLocaleString();
    const content=document.createElement("p"); content.textContent=x.body;
    card.append(heading,meta,content); itemsEl.append(card);
  });
}
form.addEventListener("submit",e=>{
  e.preventDefault();
  const title=titleEl.value.trim(), body=bodyEl.value.trim();
  if(!title){statusEl.textContent="Please add a title.";return;}
  entries.push({id:crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),title,kind:kindEl.value,body,createdAt:new Date().toISOString()});
  persist(); form.reset(); statusEl.textContent="Saved on this device.";
});
searchEl.addEventListener("input",render);
document.querySelector("#export").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({app:"CAPTURE",version:1,exportedAt:new Date().toISOString(),items:entries},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="capture-backup.json"; a.click(); URL.revokeObjectURL(url);
});
render();
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
