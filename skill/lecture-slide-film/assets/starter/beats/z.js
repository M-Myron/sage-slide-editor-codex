// beats/z.js — key takeaways, the Questions divider naming the next class, and the references.
Talk.beat('z.takeaways', (B) => {
  const L = B.lib.lec;
  L.leave(B, '#a-act');
  L.head(B, '#z-tk-t');
  L.cards(B, '#z-tk .crd', 0.6, 0.25);
});

Talk.beat('z.questions', (B) => {
  const L = B.lib.lec;
  L.leave(B, '#z-tk');
  L.divide(B);
  B.in('#z-next', 0.8, { dur: 0.6, y: 10 });
  L.head(B, '#z-qt', 0.9);
});

Talk.beat('z.references', (B) => {
  const L = B.lib.lec;
  L.leave(B, '#z-q');
  L.undivide(B, 0.1);
  L.head(B, '#z-rf-t', 0.7);
  B.in('#z-rf .refs li', 1.0, { dur: 0.5, y: 12, stagger: 0.12 });
});
