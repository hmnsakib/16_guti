import { ALL_NODES } from './graph.js';
export const P1 = "P1";
export const CPU = "CPU";

export const state = {
  turn: P1,
  board: {},          // label -> { owner, el }
  selected: null,     // { owner, el, node }
  taken: { [P1]: 0, [CPU]: 0 },
  running: true
};

export function resetState() {
  state.turn = P1;
  state.board = {};
  state.selected = null;
  state.taken = { [P1]: 0, [CPU]: 0 };
  state.running = true;
}

export const SPRITES = { [P1]: "./assets/white-guti.png", [CPU]: "./assets/black-guti.png" };

export function hasPiece(n) { return !!state.board[n]; }
export function ownerAt(n)  { return hasPiece(n) ? state.board[n].owner : null; }

export function cpuStartNodes() { return ALL_NODES.filter(n => ["a","b","c","d"].includes(n[0])).slice(0,16); }
export function p1StartNodes()  { return ALL_NODES.filter(n => ["f","g","h","i"].includes(n[0])).slice(0,16); }
