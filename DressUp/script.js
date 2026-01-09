// Dress Up - click-to-wear & drag-and-drop

const ASSETS = {
  hair: [
    {name:'Rizado', front:'img/hair-front-1.svg', back:'img/hair-back-1.svg'},
    {name:'Lacio', front:'img/hair-front-2.svg', back:'img/hair-back-2.svg'}
  ],
  clothes: [
    {name:'Vestido Rojo', src:'img/clothes-1.svg'},
    {name:'Falda Azul', src:'img/clothes-2.svg'}
  ],
  shoes: [
    {name:'Zapatos Rosa', src:'img/shoes-1.svg'},
    {name:'Botas', src:'img/shoes-2.svg'}
  ],
  accessories: [
    {name:'Corona', src:'img/accessory-1.svg'},
    {name:'Varita', src:'img/accessory-2.svg'}
  ]
};

// Layers
const layers = {
  hairBack: document.getElementById('layer-hair-back'),
  body: document.getElementById('layer-body'),
  eyes: document.getElementById('layer-eyes'),
  underwear: document.getElementById('layer-underwear'),
  clothes: document.getElementById('layer-clothes'),
  hairFront: document.getElementById('layer-hair-front'),
  shoes: document.getElementById('layer-shoes'),
  accessories: document.getElementById('layer-accessories')
};

const itemsEl = document.getElementById('items');
const tabs = document.querySelectorAll('.tabs button');
const doll = document.getElementById('doll');
const resetBtn = document.getElementById('reset');
const photoBtn = document.getElementById('photo');

let currentCategory = 'hair';

function renderCategory(cat){
  itemsEl.innerHTML = '';
  const list = ASSETS[cat];
  list.forEach((it, idx) => {
    const div = document.createElement('div');
    div.className = 'item';
    div.draggable = true;

    const img = document.createElement('img');
    img.alt = it.name;

    if (cat === 'hair') img.src = it.front; else img.src = it.src;

    div.appendChild(img);

    // click-to-wear
    div.addEventListener('click', ()=> wearItem(cat, idx));

    // drag and drop
    div.addEventListener('dragstart', (e)=>{
      e.dataTransfer.setData('text/plain', JSON.stringify({category:cat,index:idx}));
      // set drag image if available
      if (e.dataTransfer.setDragImage) e.dataTransfer.setDragImage(img, 20, 20);
    });

    itemsEl.appendChild(div);
  });
}

tabs.forEach(t => {
  t.addEventListener('click', ()=>{
    tabs.forEach(x=> x.setAttribute('aria-selected','false'));
    t.setAttribute('aria-selected','true');
    currentCategory = t.dataset.cat;
    renderCategory(currentCategory);
  });
});

// initial render
renderCategory(currentCategory);

function wearItem(category, index){
  const item = ASSETS[category][index];
  if (category === 'hair'){
    layers.hairBack.src = item.back || 'img/hair-back-empty.svg';
    layers.hairFront.src = item.front || 'img/hair-front-empty.svg';
  } else if (category === 'clothes'){
    layers.clothes.src = item.src || 'img/clothes-empty.svg';
  } else if (category === 'shoes'){
    layers.shoes.src = item.src || 'img/shoes-empty.svg';
  } else if (category === 'accessories'){
    layers.accessories.src = item.src || 'img/accessory-empty.svg';
  }
}

// Drag & Drop onto doll
['dragenter','dragover'].forEach(ev => {
  doll.addEventListener(ev, (e)=>{ e.preventDefault(); });
});

doll.addEventListener('drop', (e)=>{
  e.preventDefault();
  const dt = e.dataTransfer.getData('text/plain');
  if (!dt) return;
  let payload;
  try { payload = JSON.parse(dt); } catch(e){ return; }
  wearItem(payload.category, payload.index);
});

// Reset to defaults
function resetDoll(){
  layers.hairBack.src = 'img/hair-back-empty.svg';
  layers.hairFront.src = 'img/hair-front-empty.svg';
  layers.clothes.src = 'img/clothes-empty.svg';
  layers.shoes.src = 'img/shoes-empty.svg';
  layers.accessories.src = 'img/accessory-empty.svg';
  layers.underwear.src = 'img/underwear-empty.svg';
}
resetBtn.addEventListener('click', resetDoll);

// Photo: compose layers onto canvas and download
photoBtn.addEventListener('click', async ()=>{
  const w = doll.clientWidth;
  const h = doll.clientHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');

  // draw in z-order
  const order = [ 'hairBack','body','eyes','underwear','clothes','hairFront','shoes','accessories' ];
  for (const key of order){
    const imgEl = layers[key];
    // ensure the image is loaded (if it's a svg, it should be fine)
    await drawImageToCanvas(c, imgEl, w, h);
  }

  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a'); a.href = url; a.download = 'muñeca.png'; document.body.appendChild(a); a.click(); a.remove();
});

function drawImageToCanvas(ctx, imgEl, w, h){
  return new Promise(resolve=>{
    // if image already complete, draw immediately
    if (imgEl.complete && imgEl.naturalWidth !== 0){
      ctx.drawImage(imgEl, 0, 0, w, h);
      resolve();
    } else {
      // ensure we load the image
      const temp = new Image();
      temp.crossOrigin = 'anonymous';
      temp.onload = ()=>{ ctx.drawImage(temp,0,0,w,h); resolve(); };
      temp.onerror = ()=>{ resolve(); };
      temp.src = imgEl.src;
    }
  });
}

// Make wardrobe items keyboard accessible: allow Enter to wear
itemsEl.addEventListener('keydown', (e)=>{
  const itemDiv = e.target.closest('.item');
  if (!itemDiv) return;
  if (e.key === 'Enter'){ const index = Array.from(itemsEl.children).indexOf(itemDiv); wearItem(currentCategory, index); }
});

// initial reset
resetDoll();