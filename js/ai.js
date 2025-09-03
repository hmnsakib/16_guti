import { AI_DEPTH } from './config.js';
import { ADJ, captureTargets } from './graph.js';
import { P1, CPU } from './state.js';

function evaluate(board, taken) {
  const cap = 10 * (taken[CPU] - taken[P1]);
  const mob = mobility(board, CPU) - mobility(board, P1);
  const cen = centerScore(board, CPU) - centerScore(board, P1);
  return cap + 1*mob + 0.5*cen;
}
function mobility(board, who) {
  let cnt=0;
  for (const [n,info] of Object.entries(board)) {
    if (info.owner !== who) continue;
    for (const m of (ADJ[n]||[])) if (!board[m]) cnt++;
  }
  return cnt;
}
function centerScore(board, who) {
  const idx = r => ({a:0,b:1,c:2,d:3,e:4,f:5,g:6,h:7,i:8})[r];
  let s=0;
  for (const [n,info] of Object.entries(board)) if (info.owner===who) s += (4 - Math.abs(4 - idx(n[0])));
  return s;
}
function generateMoves(board, who) {
  const moves = [];
  for (const [from,info] of Object.entries(board)) {
    if (info.owner !== who) continue;
    // captures first
    for (const m of captureTargets(from)) {
      const {over,to} = m;
      if (board[over] && board[over].owner !== who && !board[to]) moves.push({type:"cap", from, over, to});
    }
    // general
    for (const to of (ADJ[from]||[])) if (!board[to]) moves.push({type:"move", from, to});
  }
  moves.sort((a,b)=>(a.type==="cap"?-1:1)-(b.type==="cap"?-1:1));
  return moves;
}
function cloneBoard(board){ const out={}; for(const[k,v] of Object.entries(board)) out[k]={owner:v.owner}; return out; }
function cloneTaken(t){ return { P1:t.P1, CPU:t.CPU }; }
function applyMove(board,taken,mv){
  if(mv.type==="cap"){ const who=board[mv.from].owner; delete board[mv.over]; board[mv.to]=board[mv.from]; delete board[mv.from]; taken[who]++; }
  else { board[mv.to]=board[mv.from]; delete board[mv.from]; }
}
export function bestMove(board, taken){
  const res = minimax(cloneBoard(board), cloneTaken(taken), AI_DEPTH, -Infinity, Infinity, true);
  return res.move||null;
}
function minimax(board, taken, depth, alpha, beta, maximizing){
  if(depth===0) return {score:evaluate(board,taken)};
  const who = maximizing? CPU : P1;
  const moves = generateMoves(board, who);
  if(moves.length===0) return {score:evaluate(board,taken)};
  let best = maximizing ? {score:-Infinity} : {score:Infinity};
  for(const mv of moves){
    const b2=cloneBoard(board); const t2=cloneTaken(taken);
    applyMove(b2,t2,mv);
    const r=minimax(b2,t2,depth-1,alpha,beta,!maximizing);
    if(maximizing){ if(r.score>best.score) best={score:r.score, move:mv}; alpha=Math.max(alpha,r.score); }
    else { if(r.score<best.score) best={score:r.score, move:mv}; beta=Math.min(beta,r.score); }
    if(beta<=alpha) break;
  }
  return best;
}
