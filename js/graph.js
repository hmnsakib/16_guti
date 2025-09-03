import { ORDER, ROW_INDEX, STAGE_W, STAGE_H, CELLX, CELLY } from './config.js';
export const ADJ = window.ADJ;

export function toXY(label) {
  const r = label[0];
  const c = parseInt(label.slice(1),10);
  const x = (c-1) * CELLX;
  const y = (ROW_INDEX[r]) * CELLY;
  return { x, y };
}

export const EDGES = (() => {
  const s = new Set();
  for (const [a, nbrs] of Object.entries(ADJ)) for (const b of nbrs) s.add([a,b].sort().join("|"));
  return s;
})();

export function neighbors(label) { return ADJ[label] || []; }
export function isImmediateEdge(a, b) { return EDGES.has([a,b].sort().join("|")); }

export function findLabelAtPixel(px, py) {
  const cx = Math.round(px / CELLX);
  const cy = Math.round(py / CELLY);
  const col = cx+1;
  const row = ORDER[cy];
  const lbl = row ? (row+col) : null;
  return (lbl && ADJ[lbl]) ? lbl : null;
}

export function captureTargets(from) {
  const out = [];
  for (const b of neighbors(from)) {
    const A = toXY(from), B = toXY(b);
    const dx = B.x - A.x, dy = B.y - A.y;
    const tx = B.x + dx, ty = B.y + dy;
    const c = findLabelAtPixel(tx, ty);
    if (!c) continue;
    if (isImmediateEdge(b, c)) out.push({ over: b, to: c });
  }
  return out;
}

export const ALL_NODES = Object.keys(ADJ);
