// lib/slideno.js — the slide number in #slideno (scenes/layers.html): the hold being shown,
// as a plain number, in the box at the bottom left (the CEN 5016 deck style).
Talk.ready((T) => {
  const CP = T.cps, el = document.getElementById('slideno');
  T.onRender = (t) => { el.textContent = Math.min(CP.length, CP.filter((c) => c.at < t - 0.05).length + 1); };
});
