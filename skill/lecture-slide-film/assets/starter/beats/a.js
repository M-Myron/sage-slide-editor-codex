// beats/a.js — Part 1. A part opens with a divider (the band slides to mid-stage), and the first
// pane after it calls L.undivide. Each beat that replaces a pane leaves the old one first.
Talk.beat('a.divider', (B) => {
  const L = B.lib.lec;
  L.leave(B, '#wu');
  L.divide(B);
  B.in('#a-part', 0.8, { dur: 0.6, y: 10 });
  L.head(B, '#a-dt', 0.9);
});

Talk.beat('a.idea', (B) => {
  const L = B.lib.lec;
  L.leave(B, '#a-div');
  L.undivide(B, 0.1);
  L.head(B, '#a-idea-t', 0.7);
  L.cards(B, '#a-i1, #a-i2', 1.0, 0.3);
  B.in('#a-idea-src', 1.6, { dur: 0.5, y: 0 });
});

Talk.beat('a.activity', (B) => {
  const L = B.lib.lec;
  L.leave(B, '#a-idea');
  L.head(B, '#a-act-t');
  L.cards(B, '#a-act1, #a-act2', 0.6, 0.3);
});
