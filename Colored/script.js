// Coloring Book - Canvas + Flood Fill (stack-based with tolerance)

const images = [
  'img/dibujo1.svg',
  'img/dibujo2.svg',
  'img/dibujo3.svg'
];

const paletteColors = [
  '#ff6b6b','#ffb86b','#ffd56b','#8bdc89','#69e6c8','#6fc3ff','#8b9bff','#cda4ff','#ff9ad0','#ffffff','#ffdcb3','#bde0fe'
];

const thumbsEl = document.getElementById('thumbs');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const paletteEl = document.getElementById('palette');
const eraserBtn = document.getElementById('eraser');
const clearBtn = document.getElementById('clear');
const downloadBtn = document.getElementById('download');
const notice = document.getElementById('notice');

let selectedColor = '#ff6b6b';
let currentImage = new Image();
let originalImage = null; // Image object
let imageLoaded = false;
let tolerance = 40; // color tolerance for flood fill (works on anti-aliased edges)

// Populate gallery
images.forEach((src, i) => {
  const div = document.createElement('div');
  div.className = 'thumb';
  const img = document.createElement('img');
  img.src = src;
  img.alt = `Dibujo ${i+1}`;
  div.appendChild(img);
  div.addEventListener('click', ()=> selectImage(src, div));
  thumbsEl.appendChild(div);
  if (i === 0) div.classList.add('selected');
});

// Populate palette
paletteColors.forEach((c)=>{
  const b = document.createElement('button');
  b.className = 'color-btn';
  b.style.background = c;
  if (c === selectedColor) b.classList.add('selected');
  b.addEventListener('click', ()=> selectColor(c, b));
  paletteEl.appendChild(b);
});

function selectColor(color, el){
  selectedColor = color;
  document.querySelectorAll('.color-btn').forEach(btn => btn.classList.toggle('selected', btn === el));
}

eraserBtn.addEventListener('click', ()=>{
  // eraser paints white (as per spec)
  selectedColor = '#ffffff';
  document.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('selected'));
  eraserBtn.classList.add('active');
  setTimeout(()=> eraserBtn.classList.remove('active'), 200);
});

clearBtn.addEventListener('click', ()=>{
  if (!originalImage) return;
  drawImageToCanvas(originalImage);
});

downloadBtn.addEventListener('click', ()=>{
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mi-arte.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
});

// Select image and load
function selectImage(src, thumbEl){
  document.querySelectorAll('.thumb').forEach(t => t.classList.toggle('selected', t === thumbEl));
  loadImage(src);
}

function loadImage(src){
  imageLoaded = false;
  currentImage = new Image();
  currentImage.crossOrigin = 'anonymous'; // helpful for local hosting; will fail if remote without CORS
  currentImage.onload = ()=>{
    originalImage = currentImage;
    drawImageToCanvas(currentImage);
    imageLoaded = true;
    notice.style.opacity = 0.9; // remind about server if needed
    setTimeout(()=> notice.style.opacity = 0.5, 2000);
  };
  currentImage.onerror = ()=>{
    alert('No se pudo cargar la imagen. Si usas imágenes locales, abre el proyecto en un servidor (Live Server) para evitar problemas de CORS.');
  };
  currentImage.src = src;
}

function drawImageToCanvas(img){
  // Fit image to canvas while preserving aspect ratio
  const cw = canvas.width;
  const ch = canvas.height;
  ctx.clearRect(0,0,cw,ch);
  const scale = Math.min(cw / img.width, ch / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  const x = (cw - w) / 2;
  const y = (ch - h) / 2;
  ctx.drawImage(img, x, y, w, h);
}

// Convert hex color to rgba array
function hexToRgba(hex){
  const c = hex.replace('#','');
  const bigint = parseInt(c, 16);
  return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255, 255];
}

// helper: compare colors within tolerance
function colorClose(r1,g1,b1, r2,g2,b2, tol){
  return Math.abs(r1-r2) <= tol && Math.abs(g1-g2) <= tol && Math.abs(b1-b2) <= tol;
}

// Flood fill (stack-based) with tolerance and 4-connectivity
function floodFill(startX, startY, fillColorHex){
  const cw = canvas.width;
  const ch = canvas.height;
  const imgData = ctx.getImageData(0,0,cw,ch);
  const data = imgData.data;

  const targetOffset = ((startY * cw) + startX) * 4;
  const tr = data[targetOffset];
  const tg = data[targetOffset+1];
  const tb = data[targetOffset+2];
  const ta = data[targetOffset+3];

  // If clicked on near-black (lines), do nothing
  const nearBlack = (tr <= 30 && tg <= 30 && tb <= 30 && ta > 0);
  if (nearBlack) return;

  const fillRgba = hexToRgba(fillColorHex);
  // If target color already equals fill color within tolerance, do nothing
  if (colorClose(tr,tg,tb, fillRgba[0],fillRgba[1],fillRgba[2], 10)) return;

  const tol = tolerance;
  const pixelStack = [[startX, startY]];
  const visited = new Uint8Array(cw * ch);

  while(pixelStack.length){
    const [x,y] = pixelStack.pop();
    if (x < 0 || y < 0 || x >= cw || y >= ch) continue;
    const idx = (y * cw) + x;
    if (visited[idx]) continue;
    visited[idx] = 1;
    const offset = idx * 4;
    const r = data[offset];
    const g = data[offset+1];
    const b = data[offset+2];
    const a = data[offset+3];
    // skip if alpha zero
    if (a === 0) continue;
    // do not paint over near-black lines
    if (r <= 30 && g <= 30 && b <= 30) continue;
    // check target-match within tolerance
    if (!colorClose(r,g,b, tr,tg,tb, tol)) continue;
    // set pixel to fill color
    data[offset] = fillRgba[0];
    data[offset+1] = fillRgba[1];
    data[offset+2] = fillRgba[2];
    data[offset+3] = 255;
    // push neighbors
    pixelStack.push([x+1,y]);
    pixelStack.push([x-1,y]);
    pixelStack.push([x,y+1]);
    pixelStack.push([x,y-1]);
  }

  ctx.putImageData(imgData, 0, 0);
}

// Map pointer event to canvas pixel coordinates
function getCanvasCoords(e){
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const clientX = (e.clientX !== undefined) ? e.clientX : (e.touches && e.touches[0].clientX);
  const clientY = (e.clientY !== undefined) ? e.clientY : (e.touches && e.touches[0].clientY);
  const x = Math.floor((clientX - rect.left) * scaleX);
  const y = Math.floor((clientY - rect.top) * scaleY);
  return {x,y};
}

// Pointer handler (click / touch)
canvas.addEventListener('pointerdown', (e)=>{
  if (!imageLoaded) return;
  const {x,y} = getCanvasCoords(e);
  // bounds check
  if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return;
  floodFill(x,y, selectedColor);
});

// responsive: adjust canvas size on window resize while preserving drawing
function resizeCanvasToDisplay(){
  // use fixed internal resolution but scale via CSS if desired; keep internal 800x600 for stability
}

// initial default load
window.addEventListener('load', ()=>{
  // draw first thumbnail by default
  selectImage(images[0], document.querySelector('.thumb'));
  // give a subtle notice to run via server
  notice.style.opacity = 0.8;
});

// Helpful note about CORS
// If your images are local files (file://) getImageData will throw a security error. Use a simple local server (e.g., Live Server in VS Code or `python -m http.server`) when testing.
