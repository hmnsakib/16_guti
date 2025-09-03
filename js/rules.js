import { neighbors, captureTargets } from './graph.js';
import { state, hasPiece, ownerAt } from './state.js';

export function legalMoves(from) { return (neighbors(from) || []).filter(to => !hasPiece(to)); }

export function captureMoves(from) {
  const mine = ownerAt(from);
  if (!mine) return [];
  const moves = [];
  for (const m of captureTargets(from)) {
    const { over, to } = m;
    if (!hasPiece(to) && hasPiece(over) && ownerAt(over) !== mine) moves.push(m);
  }
  return moves; // single jump only
}

export function canMove(from, to) { return legalMoves(from).includes(to); }
export function canCapture(from, to) { return !!captureMoves(from).find(m => m.to === to); }
