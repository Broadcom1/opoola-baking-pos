const seedProducts = [
  {id:"p1",name:"Cake Mixer 5L",category:"Mixing",barcode:"100001",price:85000,stock:8},
  {id:"p2",name:"Rolling Pin",category:"Tools",barcode:"100002",price:6500,stock:24},
  {id:"p3",name:"Cake Turntable",category:"Decoration",barcode:"100003",price:18000,stock:7},
  {id:"p4",name:"Fondant Icing Sugar 1kg",category:"Ingredients",barcode:"100004",price:4200,stock:35},
  {id:"p5",name:"Cake Boards 12in",category:"Packaging",barcode:"100005",price:1500,stock:50},
  {id:"p6",name:"Piping Bags Pack",category:"Decoration",barcode:"100006",price:2800,stock:2},
  {id:"p7",name:"Cupcake Tray 12",category:"Baking",barcode:"100007",price:9500,stock:11},
  {id:"p8",name:"Round Pan 10in",category:"Baking",barcode:"100008",price:7200,stock:16},
  {id:"p9",name:"Digital Weighing Scale",category:"Tools",barcode:"100009",price:12500,stock:5},
  {id:"p10",name:"Food Colour Set",category:"Decoration",barcode:"100010",price:5500,stock:1}
];

const STORE = "opoola-pos-state-v1";
const saved = JSON.parse(localStorage.getItem(STORE) || "null");
let state = saved || {products:seedProducts,cart:{},sales:[]};
let activeCategory = "All";

const money = value => "₦" + Number(value).toLocaleString("en-NG",{minimumFractionDigits:2,maximumFractionDigits:2});
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function save(){ localStorage.setItem(STORE,JSON.stringify(state)); }
function categories(){
  return ["All",...new Set(state.products.map(p=>p.category))];
}
function stockStatus(stock){
  if(stock <= 0) return ["out","Out"];
  if(stock <= 5) return ["low","Low"];
  return ["","In stock"];
}

function renderCategories(){
  document.querySelector("#categoryChips").innerHTML = categories().map(c =>
    `<button class="chip ${c===activeCategory?"active":""}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
}

function renderProducts(){
  const search = document.querySelector("#productSearch").value.trim().toLowerCase();
  const products = state.products.filter(p =>
    (activeCategory==="All" || p.category===activeCategory) &&
    (`${p.name} ${p.barcode}`.toLowerCase().includes(search)));
  document.querySelector("#productGrid").innerHTML = products.map(p=>{
    const [className,label]=stockStatus(p.stock);
    return `<button class="product-card" data-product="${p.id}" ${p.stock<=0?"disabled":""}>
      <strong>${escapeHtml(p.name)}</strong>
      <span>${money(p.price)}</span>
      <span class="stock-pill ${className}">${p.stock} · ${label}</span>
    </button>`;
  }).join("") || "<p>No products found.</p>";
}

function renderCart(){
  const rows = Object.entries(state.cart).map(([id,qty])=>{
    const p=state.products.find(x=>x.id===id);
    if(!p) return "";
    return `<tr>
      <td>${escapeHtml(p.name)}</td><td>${money(p.price)}</td>
      <td><span class="qty-control"><button data-action="minus" data-id="${id}">−</button>${qty}<button data-action="plus" data-id="${id}">+</button></span></td>
      <td>${money(p.price*qty)}</td><td><button class="remove-button" data-action="remove" data-id="${id}" aria-label="Remove">×</button></td>
    </tr>`;
  }).join("");
  document.querySelector("#cartItems").innerHTML = rows || '<tr><td colspan="5">Your cart is empty.</td></tr>';
  const total=Object.entries(state.cart).reduce((sum,[id,qty])=>{
    const p=state.products.find(x=>x.id===id); return sum+(p?p.price*qty:0);
  },0);
  document.querySelector("#total").textContent=money(total);
  document.querySelector("#paymentButton").disabled=total<=0;
}

function renderInventory(){
  document.querySelector("#inventoryRows").innerHTML=state.products.map(p=>{
    const [className,label]=stockStatus(p.stock);
    return `<tr><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.category)}</td><td>${money(p.price)}</td><td>${p.stock}</td>
      <td><span class="status ${className}">${label}</span></td>
      <td><button class="secondary-button" data-edit="${p.id}">Edit</button></td></tr>`;
  }).join("");
}

function renderSales(){
  const today=new Date().toDateString();
  const todaySales=state.sales.filter(s=>new Date(s.date).toDateString()===today).reduce((sum,s)=>sum+s.total,0);
  document.querySelector("#todaySales").textContent=money(todaySales);
  document.querySelector("#transactionCount").textContent=state.sales.length;
  document.querySelector("#salesRows").innerHTML=[...state.sales].reverse().map(s=>
    `<tr><td>${escapeHtml(s.receipt)}</td><td>${new Date(s.date).toLocaleString()}</td><td>${s.items}</td><td>${money(s.total)}</td><td>${escapeHtml(s.method)}</td></tr>`
  ).join("") || '<tr><td colspan="5">No sales yet.</td></tr>';
}

function renderAll(){renderCategories();renderProducts();renderCart();renderInventory();renderSales();}

function toast(message){
  const el=document.querySelector("#toast"); el.textContent=message; el.classList.add("show");
  setTimeout(()=>el.classList.remove("show"),1800);
}

document.querySelector("#productGrid").addEventListener("click",e=>{
  const card=e.target.closest("[data-product]"); if(!card) return;
  const p=state.products.find(x=>x.id===card.dataset.product);
  if(p.stock<=0) return;
  state.cart[p.id]=(state.cart[p.id]||0)+1;
  if(state.cart[p.id]>p.stock){state.cart[p.id]=p.stock; toast("Maximum available stock reached");}
  save(); renderCart();
});

document.querySelector("#categoryChips").addEventListener("click",e=>{
  const chip=e.target.closest("[data-category]"); if(!chip)return;
  activeCategory=chip.dataset.category; renderCategories();renderProducts();
});

document.querySelector("#productSearch").addEventListener("input",renderProducts);
document.querySelector("#cartItems").addEventListener("click",e=>{
  const button=e.target.closest("[data-action]"); if(!button)return;
  const id=button.dataset.id; const p=state.products.find(x=>x.id===id);
  if(button.dataset.action==="plus") state.cart[id]=Math.min(p.stock,(state.cart[id]||0)+1);
  if(button.dataset.action==="minus") state.cart[id]=(state.cart[id]||1)-1;
  if(button.dataset.action==="remove" || (state.cart[id]||0)<=0) delete state.cart[id];
  save();renderCart();
});

document.querySelectorAll(".nav-button").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll(".nav-button").forEach(b=>b.classList.remove("active"));
  button.classList.add("active");
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  document.querySelector(`#${button.dataset.view}View`).classList.add("active");
}));

document.querySelector("#clearCart").addEventListener("click",()=>{state.cart={};save();renderCart();});

document.querySelector("#paymentButton").addEventListener("click",()=>{
  const total=Object.entries(state.cart).reduce((sum,[id,qty])=>{const p=state.products.find(x=>x.id===id);return sum+(p?p.price*qty:0)},0);
  document.querySelector("#paymentTotal").textContent=money(total);
  document.querySelector("#paymentDialog").showModal();
});

document.querySelector("#confirmPayment").addEventListener("click",e=>{
  e.preventDefault();
  const entries=Object.entries(state.cart);
  if(!entries.length)return;
  const total=entries.reduce((sum,[id,qty])=>{const p=state.products.find(x=>x.id===id);return sum+(p?p.price*qty:0)},0);
  const items=entries.reduce((sum,[,qty])=>sum+qty,0);
  entries.forEach(([id,qty])=>{const p=state.products.find(x=>x.id===id);p.stock-=qty;});
  state.sales.push({receipt:`OP-${Date.now().toString().slice(-8)}`,date:new Date().toISOString(),items,total,method:document.querySelector("#paymentMethod").value});
  state.cart={};save();
  document.querySelector("#paymentDialog").close();
  renderAll();toast("Sale completed");
});

const productDialog=document.querySelector("#productDialog");
const categorySelect=document.querySelector("#productCategory");

function openProduct(product){
  const cats=["Mixing","Tools","Decoration","Ingredients","Packaging","Baking"];
  categorySelect.innerHTML=cats.map(c=>`<option>${c}</option>`).join("");
  document.querySelector("#productDialogTitle").textContent=product?"Edit product":"Add product";
  document.querySelector("#productId").value=product?.id||"";
  document.querySelector("#productName").value=product?.name||"";
  document.querySelector("#productCategory").value=product?.category||cats[0];
  document.querySelector("#productBarcode").value=product?.barcode||"";
  document.querySelector("#productPrice").value=product?.price||"";
  document.querySelector("#productStock").value=product?.stock||0;
  productDialog.showModal();
}

document.querySelector("#addProduct").addEventListener("click",()=>openProduct());
document.querySelector("#cancelProduct").addEventListener("click",()=>productDialog.close());
document.querySelector("#inventoryRows").addEventListener("click",e=>{
  const button=e.target.closest("[data-edit]");if(!button)return;
  openProduct(state.products.find(p=>p.id===button.dataset.edit));
});

document.querySelector("#productForm").addEventListener("submit",e=>{
  e.preventDefault();
  const id=document.querySelector("#productId").value;
  const product={id:id||"p"+Date.now(),name:document.querySelector("#productName").value.trim(),category:document.querySelector("#productCategory").value,barcode:document.querySelector("#productBarcode").value.trim(),price:Number(document.querySelector("#productPrice").value),stock:Number(document.querySelector("#productStock").value)};
  if(id) state.products[state.products.findIndex(p=>p.id===id)]=product;
  else state.products.push(product);
  save();productDialog.close();renderAll();toast("Product saved");
});

document.querySelector("#scanButton").addEventListener("click",()=>{
  const barcode=prompt("Enter or scan barcode:");
  if(!barcode)return;
  const p=state.products.find(x=>x.barcode===barcode);
  if(p){document.querySelector("#productSearch").value=p.name;renderProducts();toast(p.name);}
  else toast("Barcode not found");
});

let deferredPrompt;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;document.querySelector("#installButton").classList.remove("hidden");});
document.querySelector("#installButton").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;document.querySelector("#installButton").classList.add("hidden");});

if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});

document.querySelector("#importPriceList").addEventListener("click",()=>{
  document.querySelector("#priceListImport").click();
});

document.querySelector("#importBundledPriceList").addEventListener("click",async()=>{
  try{
    const response=await fetch("./Opoola%20Price%20List.pdf");
    if(!response.ok)throw new Error("Uploaded PDF is not available on the web server");
    await importPdfPriceList(new File([await response.blob()],"Opoola Price List.pdf",{type:"application/pdf"}));
  }catch(error){
    console.error(error);
    toast("Could not load uploaded PDF");
  }
});

document.querySelector("#priceListImport").addEventListener("change",async e=>{
  const file=e.target.files?.[0];
  if(!file)return;
  try{
    if(file.name.toLowerCase().endsWith(".csv")){
      await importCsvPriceList(file);
    }else if(file.type==="application/pdf" || file.name.toLowerCase().endsWith(".pdf")){
      await importPdfPriceList(file);
    }else{
      toast("Choose a PDF or CSV price list");
    }
  }catch(error){
    console.error(error);
    toast("Could not import price list");
  }finally{
    e.target.value="";
  }
});

function parseMoney(value){
  return Number(String(value).replace(/[^0-9.-]/g,""));
}

function categoriseName(name){
  const n=name.toLowerCase();
  if(/mixer|oven|blender|scale|burner|grinder|toaster|fr(y|i)ing|air fryer|sealer|maker/.test(n)) return "Equipment";
  if(/cake|topper|ribbon|balloon|ballon|foil|box|pack|flower|decor|sticker|bento/.test(n)) return "Decor & Packaging";
  if(/powder|sugar|flour|butter|cream|chocolate|flavou|spice|sauce|yeast|colour|milk|oat/.test(n)) return "Ingredients";
  return "Tools & Materials";
}

async function importCsvPriceList(file){
  const text=await file.text();
  const rows=text.split(/\r?\n/).filter(Boolean).slice(1);
  const products=[];
  for(const row of rows){
    const cols=row.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map(c=>c.replace(/,$/,"").replace(/^"|"$/g,"").replace(/""/g,'"'));
    if(!cols || cols.length<4)continue;
    const [serial,name,cost,selling,...rest]=cols;
    if(!name || !selling)continue;
    products.push(makeImportedProduct(name,cost,selling,serial));
  }
  applyImportedProducts(products);
}

function makeImportedProduct(name,cost,selling,serial){
  const cleanName=String(name).trim();
  const safeSerial=String(serial||Date.now()).replace(/[^a-z0-9]+/gi,"-");
  return {id:"import-"+safeSerial+"-"+encodeURIComponent(cleanName).slice(0,20),barcode:"",name:cleanName,category:categoriseName(cleanName),costPrice:parseMoney(cost),price:parseMoney(selling),stock:0};
}

function applyImportedProducts(products){
  if(!products.length){toast("No products found in the file");return;}
  const byName=new Map(products.map(p=>[p.name.toLowerCase(),p]));
  state.products=[...byName.values()];
  save();activeCategory="All";renderAll();
  toast(`${state.products.length} products imported`);
}

async function importPdfPriceList(file){
  if(!window.pdfjsLib){
    throw new Error("PDF.js did not load. Check the internet connection and try again.");
  }
  window.pdfjsLib.GlobalWorkerOptions.workerSrc="./pdf.worker.min.js";
  const buffer=await file.arrayBuffer();
  const pdf=await window.pdfjsLib.getDocument({data:buffer}).promise;
  const extracted=[];
  for(let pageNumber=1;pageNumber<=pdf.numPages;pageNumber++){
    const page=await pdf.getPage(pageNumber);
    const content=await page.getTextContent();
    const lines=groupPdfLines(content.items);
    let pending=null;
    for(const line of lines){
      const complete=line.match(/^(\d+)?\s*(.*?)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s*$/);
      if(complete && complete[2]){
        let name=complete[2].trim();
        let serial=complete[1];
        if(!serial && pending){
          name=pending.name+" "+name;
          serial=pending.serial;
          pending=null;
        }
        extracted.push(makeImportedProduct(name,complete[3],complete[4],serial));
        continue;
      }
      const serialOnly=line.match(/^(\d+)\s+(.+)$/);
      if(serialOnly){
        pending={serial:serialOnly[1],name:serialOnly[2].trim()};
      }else if(pending){
        const continuation=line.match(/^(.*?)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s*$/);
        if(continuation){
          extracted.push(makeImportedProduct(pending.name+" "+continuation[1].trim(),continuation[2],continuation[3],pending.serial));
          pending=null;
        }
      }
    }
  }
  applyImportedProducts(extracted);
}

function groupPdfLines(items){
  const groups=[];
  for(const item of items){
    if(!item.str?.trim())continue;
    const y=item.transform?.[5] ?? 0;
    let group=groups.find(g=>Math.abs(g.y-y)<3);
    if(!group){group={y,items:[]};groups.push(group);}
    group.items.push({x:item.transform?.[4]??0,text:item.str.trim()});
  }
  return groups.sort((a,b)=>b.y-a.y).map(g=>g.items.sort((a,b)=>a.x-b.x).map(i=>i.text).join(" ").replace(/\s+/g," ").trim());
}
renderAll();
