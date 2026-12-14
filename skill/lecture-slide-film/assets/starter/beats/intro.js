// beats/intro.js — title, lecture overview, warm-up question. Times are relative to each beat's start.
Talk.beat('intro.title', (B) => {
  B.in('#t-gold', 0, { dur: 0.9, y: 0, x: -90, blur: 0 });
  B.in('#t-course', 0.5, { dur: 0.9, y: 22 });
  B.in('#t-term', 0.9, { dur: 0.8, y: 18 });
  B.in('#t-r1, #t-ucf, #t-r2, #t-prof', 1.2, { dur: 0.8, y: 16, stagger: 0.14 });
  B.in('#t-wk', 1.2, { dur: 0.8, y: 16 });
  B.words('#t-name', 1.5, { stagger: 0.14 });
  B.in('#t-card', 2.0, { dur: 0.9, y: 30 });
});

Talk.beat('intro.overview', (B) => {
  const L = B.lib.lec;
  L.leave(B, '#t');
  B.in('#hdr', 0.3, { dur: 0.8, y: -150, blur: 0 });   // the header band arrives once, here
  L.head(B, '#ov-t', 0.8);
  L.cards(B, '#ov .ov', 1.0, 0.16);
});

Talk.beat('intro.warmup', (B) => {
  const L = B.lib.lec;
  L.leave(B, '#ov');
  L.head(B, '#wu-t');
  B.in('#wu-q1', 0.5, { dur: 0.8, y: 20 });
  B.in('#wu-q2', 1.0, { dur: 0.8, y: 20 });
  L.cards(B, '#wu .crd', 1.6, 0.22);
});
