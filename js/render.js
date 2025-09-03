import { STAGE_W, STAGE_H, CELLX, CELLY } from './config.js';
import { ADJ, EDGES, toXY } from './graph.js';
import { SPRITES } from './state.js';

const rowLabels = document.getElementById('rowLabels');
const colLabels = document.getElementById('colLabels');
const gPaths = document.getElementById('paths');
const gPieces = document.getElementById('pieces');
const gClickTargets = document.getElementById('clickTargets');

export function drawBoard() {
  // Row labels a..i on left (slightly outside board)
  const ORDER = ["a","b","c","d","e","f","g","h","i"];
  for (let i=0;i<ORDER.length;i++) {
    const r = ORDER[i];
    const t = document.createElementNS("http://www.w3.org/2000/svg","text");
    t.setAttribute("x", -14);
    t.setAttribute("y", i*CELLY + 4);
    t.textContent = r;
    rowLabels.appendChild(t);
  }
  // Col labels 1..5 below board
  for (let c=1;c<=5;c++) {
    const t = document.createElementNS("http://www.w3.org/2000/svg","text");
    t.setAttribute("x", (c-1)*CELLX);
    t.setAttribute("y", STAGE_H + 18);
    t.setAttribute("text-anchor","middle");
    t.textContent = c;
    colLabels.appendChild(t);
  }

  // draw edges
  for (const key of EDGES) {
    const [a,b] = key.split("|");
    const A = toXY(a), B = toXY(b);
    const line = document.createElementNS("http://www.w3.org/2000/svg","line");
    line.setAttribute("x1", A.x); line.setAttribute("y1", A.y);
    line.setAttribute("x2", B.x); line.setAttribute("y2", B.y);
    gPaths.appendChild(line);
  }

  // click targets (bigger radius for easier clicking)
  for (const n of Object.keys(ADJ)) {
    const {x,y} = toXY(n);
    const c = document.createElementNS("http://www.w3.org/2000/svg","circle");
    c.setAttribute("cx", x);
    c.setAttribute("cy", y);
    c.setAttribute("r", 24);
    c.setAttribute("class", "click-helper");
    c.dataset.label = n;
    gClickTargets.appendChild(c);
  }
}

export function placePiece(label, who, onClick) {
  const {x,y} = toXY(label);
  const img = document.createElement("img");
  img.src = SPRITES[who];
  img.className = "piece";
  img.style.left = x + "px";
  img.style.top  = y + "px";
  img.dataset.owner = who;
  img.dataset.node = label;
  img.draggable = false;
  img.addEventListener("click", e => { e.stopPropagation(); onClick(e.currentTarget.dataset.node); });
  gPieces.appendChild(img);
  return img;
}

export function animateMove(el, from, to, done) {
  const A = toXY(from), B = toXY(to);
  el.style.transition = `transform 500ms ease`;
  el.style.transform = `translate(${B.x - A.x}px, ${B.y - A.y}px) translate(-50%,-50%)`;
  setTimeout(() => {
    el.style.transition = "";
    el.style.left = B.x + "px";
    el.style.top  = B.y + "px";
    el.style.transform = "translate(-50%,-50%)";
    done && done();
  }, 500);
}

export function animateToBox(el, slotEl, done) {
  const rectPiece = el.getBoundingClientRect();
  const rectSlot  = slotEl.getBoundingClientRect();
  const dx = rectSlot.left + rectSlot.width/2 - (rectPiece.left + rectPiece.width/2);
  const dy = rectSlot.top + rectSlot.height/2 - (rectPiece.top + rectPiece.height/2);
  el.style.transition = `transform 500ms ease`;
  el.style.transform = `translate(${dx}px, ${dy}px) translate(-50%,-50%)`;
  setTimeout(() => done && done(), 500);
}
