// Hands a shape to the worker and waits for its stitches; does it here when the browser has no module workers.
import { satin, rows } from './digit.js';
const here = (kind, A, w, h, o) => (kind === 'rows' ? rows : satin)(A, w, h, o), wait = new Map(); let hand = null, n = 0;
function hire() { try { hand = new Worker('/js/sew/worker.js', { type: 'module' }); hand.onmessage = ({ data }) => { wait.get(data.id)?.(data.out); wait.delete(data.id); }; hand.onerror = () => { hand = false; for (const f of wait.values()) f(null); wait.clear(); }; } catch { hand = false; } }
export async function away(kind, A, w, h, o) { if (hand === null) hire(); if (!hand) return here(kind, A, w, h, o); const id = ++n, out = await new Promise((r) => { wait.set(id, r); hand.postMessage({ id, kind, A, w, h, o }); }); return out ?? here(kind, A, w, h, o); }
