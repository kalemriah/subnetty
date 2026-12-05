/* Events and boot */
app.addEventListener('click', (e) => {
const b = e.target.closest('[data-a]'); if (!b) return;
const a = b.dataset.a, v = b.dataset.v;
if (a === 'noop') return;
if (a === 'range') { store.set('range', v); render(); return; }
if (a === 'howto') { howto = v; render(); return; }
if (a === 'closehow') { howto = null; render(); return; }
if (a === 'settings') { sheet = 'settings'; render(); return; }
if (a === 'closesheet') { sheet = null; render(); return; }
if (a === 'skin') { store.set('skin', v); applySkin(v); render(); return; }
if (a === 'toggle31') { store.set('allow31', store.get().allow31 !== true); render(); return; }
if (a === 'togglehaptics') { store.set('haptics', !hapticsOn()); render(); return; }
if (a === 'font') { store.set('font', v); applyFont(v); render(); return; }
if (a === 'togglesave') { setSaving(!saveOn()); toast(saveOn() ? 'Saving progress on this device' : 'Progress will not be saved'); render(); return; }
if (a === 'clearprog') { if (!clearArm) { clearArm = true; render(); setTimeout(() => { clearArm = false; if (sheet) render(); }, 3000); return; } clearArm = false; clearProgress(); toast('Saved progress cleared'); render(); return; }
if (a === 'copylog') { copyLog(); return; }
if (a === 'home') { view = 'home'; render(); window.scrollTo(0, 0); }
else if (a === 'portslearn') { view = 'portslearn'; render(); window.scrollTo(0, 0); }
else if (a === 'play') begin(b.dataset.m, b.dataset.k, Number(v || 0));
else if (a === 'key') { if (view === 'wire') wireKey(v); else fsKey(v); }
else if (a === 'wsel') { if (wire && wire.phase === 'assign') { wire.sel = v; wire.typed = ''; const sg = wire.z.segs.find((x) => x.id === v); wire.note = wire.asg[v] ? 'Re-enter ' + sg.name + ' to change it.' : ''; wire.tone = ''; render(); } }
else if (a === 'qpick') quizPick(Number(v));
else if (a === 'qnext') quizNext();
else if (a === 'hint') fsHint();
else if (a === 'togglehints') { store.set('hints', !hintsOn()); render(); }
else if (a === 'bdtap') bdTap(Number(v));
else if (a === 'leaf') fitLeaf(Number(v));
else if (a === 'chip') {
const i = Number(v), l = fit.leaves.find((x) => x.o === i);
if (l) { fit.hist.push(snap()); l.o = -1; fit.sel = i; fit.msg = fit.z.teams[i][0] + ' picked up. Tap a block to place it.'; fit.tone = ''; }
else { fit.sel = fit.sel === i ? -1 : i; fit.msg = fit.sel >= 0 ? 'Now tap a block with room for ' + fit.z.teams[i][1] + ' hosts.' : 'Tap a block to split it.'; fit.tone = ''; }
render();
}
else if (a === 'undo') fitUndo();
else if (a === 'reset') { fit.hist.push(snap()); fit.leaves = [{ s: 0, p: 24, o: -1 }]; fit.splits = 0; fit.sel = -1; fit.msg = 'Reset. Undo brings it back.'; fit.tone = ''; render(); }
else if (a === 'check') fitCheck();
else if (a === 'share') share(v);
});
/* Keyboard: typing modes take digits . / Enter Backspace; quiz takes 1-4 and Enter; Fit takes U (undo), Enter (check), Esc. */
document.addEventListener('keydown', (e) => {
if (e.metaKey || e.ctrlKey || e.altKey) return;
if (e.key === 'Escape') {
if (howto || sheet) { howto = null; sheet = null; render(); return; }
if (view === 'fit' && fit && fit.sel >= 0) { fit.sel = -1; fit.msg = 'Tap a block to split it.'; render(); return; }
if (view !== 'home') { view = 'home'; render(); }
return;
}
if (howto || sheet) { if (e.key === 'Enter') { e.preventDefault(); howto = null; sheet = null; render(); } return; }
if (view === 'fs' || view === 'wire') {
const K = view === 'wire' ? wireKey : fsKey;
if (/^[0-9]$/.test(e.key)) K(e.key);
else if (e.key === '.' || e.key === '/') K(e.key);
else if (e.key === 'Backspace') { e.preventDefault(); K('⌫'); }
else if (e.key === 'Enter') { e.preventDefault(); K('ENTER'); }
else if (view === 'fs' && (e.key === 'h' || e.key === '?')) fsHint();
} else if (view === 'quiz' && quiz) {
if (/^[1-4]$/.test(e.key) && quiz.picked === null) quizPick(Number(e.key) - 1);
else if (e.key === 'Enter' && quiz.picked !== null) { e.preventDefault(); quizNext(); }
} else if (view === 'fit' && fit) {
if (e.key === 'u' || e.key === 'U') fitUndo();
else if (e.key === 'Enter') { e.preventDefault(); fitCheck(); }
}
});
let rz = 0;
window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (view === 'fit') render(); }, 150); });

/* Boot: theme (index.html already set it before paint), then the first screen, then offline support. */
applySkin(skin() || document.documentElement.dataset.skin || CONFIG.defaultSkin);
applyFont(store.get().font);
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}
