import { state, P1, CPU } from './state.js';
export function refreshTurns() {
  document.getElementById('turnTop').classList.toggle("active", state.turn===CPU);
  document.getElementById('turnBottom').classList.toggle("active", state.turn===P1);
}
export function showWin(who) {
  document.getElementById('winnerText').textContent = who + " Wins!";
  document.getElementById('overlay').classList.add('show');
  state.running = false;
}
export function showDraw() {
  document.getElementById('winnerText').textContent = "Game Drawn";
  document.getElementById('overlay').classList.add('show');
  state.running = false;
}
export function bindOverlay(onRestart) {
  document.getElementById('restartBtn').onclick = onRestart;
  document.getElementById('closeOverlayBtn').onclick = () => document.getElementById('overlay').classList.remove('show');
}
export function hideOverlay(){ document.getElementById('overlay').classList.remove('show'); }
