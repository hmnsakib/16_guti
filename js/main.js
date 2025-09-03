import { ADJ, findLabelAtPixel } from './graph.js';
import { state, P1, CPU, resetState, cpuStartNodes, p1StartNodes } from './state.js';
import { legalMoves, captureMoves } from './rules.js';
import { drawBoard, placePiece, animateMove, animateToBox } from './render.js';
import { refreshTurns, showWin, bindOverlay, hideOverlay } from './ui.js';
import { bestMove } from './ai.js';

const piecesLayer = document.getElementById('pieces');
const svgBoard = document.getElementById('board');
const boxPlayer = document.getElementById('boxPlayer');
const boxComputer = document.getElementById('boxComputer');
const scorePlayer = document.getElementById('scorePlayer');
const scoreComputer = document.getElementById('scoreComputer');

function initSlots(){
  boxPlayer.innerHTML = ""; boxComputer.innerHTML = "";
  for (let i=0;i<16;i++){ boxPlayer.appendChild(document.createElement('div')).className="slot";
                          boxComputer.appendChild(document.createElement('div')).className="slot"; }
  scorePlayer.textContent = "0"; scoreComputer.textContent = "0";
}

function placeInitial(){
  const cpu = cpuStartNodes(); const p1 = p1StartNodes();
  cpu.forEach(n => { const img=placePiece(n, CPU, onPieceClick); state.board[n]={owner:CPU,el:img}; });
  p1.forEach(n => { const img=placePiece(n, P1, onPieceClick); state.board[n]={owner:P1,el:img}; });
}

function onPieceClick(n){
  if(!state.running) return;
  const info = state.board[n]; if(!info) return;
  // Only allow selecting current player's piece
  if(info.owner !== state.turn) return;
  // toggle
  if(state.selected && state.selected.node===n){ state.selected.el.classList.remove('spin'); state.selected=null; return; }
  if(state.selected) state.selected.el.classList.remove('spin');
  state.selected = { ...info, node:n }; state.selected.el.classList.add('spin');
}

// Also allow selecting by clicking the node circle that contains a piece
svgBoard.addEventListener('click', (e) => {
  if (!state.running) return;
  const target = e.target;
  if (target.tagName.toLowerCase() === 'circle' && target.dataset.label) {
    const node = target.dataset.label;
    if (state.board[node] && state.board[node].owner === state.turn) {
      onPieceClick(node); // selects
      return;
    }
  }
  // If a piece already selected and user clicked on an empty node area: try to move
  if (state.turn === P1 && state.selected) {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
    const dest = (target.dataset && target.dataset.label) ? target.dataset.label : findLabelAtPixel(loc.x, loc.y);
    if (!dest) return;
    tryMove(state.selected.node, dest);
  }
});

function nextSlot(forWho){
  const box = (forWho===P1) ? boxPlayer : boxComputer;
  const idx = (forWho===P1) ? state.taken[P1] : state.taken[CPU];
  return box.children[idx];
}
function capturePiece(label, byWho, done){
  const info = state.board[label]; if(!info){ done&&done(); return; }
  const slot = nextSlot(byWho);
  // center the guti inside 100x100 slot
  animateToBox(info.el, slot, () => {
    slot.innerHTML = "";
    const img = document.createElement('img');
    img.src = info.el.src; img.style.width="70px"; img.style.height="70px"; img.style.objectFit="contain";
    img.style.display="block"; img.style.margin="auto";
    slot.appendChild(img);
    info.el.remove();
    delete state.board[label];
    state.taken[byWho]++;
    scorePlayer.textContent = state.taken[P1];
    scoreComputer.textContent = state.taken[CPU];
    done&&done();
  });
}

function tryMove(from, to){
  if(!state.board[from] || state.board[from].owner!==state.turn) return false;
  const caps = captureMoves(from);
  const cap = caps.find(m => m.to===to);
  if (cap){
    const el = state.board[from].el; el.classList.remove('spin');
    animateMove(el, from, to, () => {
      capturePiece(cap.over, state.turn, () => {
        state.board[to] = state.board[from]; state.board[to].el.dataset.node = to; delete state.board[from];
        if (state.taken[state.turn] >= 16) { showWin(state.turn===P1? "Player 1" : "Computer"); return; }
        state.selected=null; toggleTurn(); if(state.turn===CPU) setTimeout(cpuTurn, 120);
      });
    });
    return true;
  }
  if ((ADJ[from]||[]).includes(to) && !state.board[to]){
    const el = state.board[from].el; el.classList.remove('spin');
    animateMove(el, from, to, () => {
      state.board[to] = state.board[from]; state.board[to].el.dataset.node = to; delete state.board[from];
      state.selected=null; toggleTurn(); if(state.turn===CPU) setTimeout(cpuTurn, 120);
    });
    return true;
  }
  return false;
}

function toggleTurn(){ state.turn = (state.turn===P1) ? CPU : P1; refreshTurns(); }

function cpuTurn(){
  if (!state.running) return;
  const mv = bestMove(mapBoard(), { P1: state.taken[P1], CPU: state.taken[CPU] });
  if (!mv || !state.board[mv.from]) { toggleTurn(); return; }
  const el = state.board[mv.from].el;
  animateMove(el, mv.from, mv.to, () => {
    if (mv.type==="cap"){
      capturePiece(mv.over, CPU, () => {
        state.board[mv.to] = state.board[mv.from]; state.board[mv.to].el.dataset.node = mv.to; delete state.board[mv.from];
        if (state.taken[CPU] >= 16) { showWin("Computer"); return; }
        toggleTurn();
      });
    } else {
      state.board[mv.to] = state.board[mv.from]; state.board[mv.to].el.dataset.node = mv.to; delete state.board[mv.from];
      toggleTurn();
    }
  });
}

function mapBoard(){ const b={}; for(const[k,v] of Object.entries(state.board)) b[k]={owner:v.owner}; return b; }

function restart(){
  hideOverlay();
  resetState();
  initSlots();
  drawBoard();
  placeInitial();
  refreshTurns();
}

(function init(){
  resetState();
  initSlots();
  drawBoard();
  placeInitial();
  refreshTurns();
  bindOverlay(restart);
})();

window.__state = state;
