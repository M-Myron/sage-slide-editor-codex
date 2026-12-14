// lib/lec.js — helpers shared by every COP 4331C lecture (Talk.lib.lec, reached as B.lib.lec).
// At load it also fills <i class="ic" data-ic="name"> icon discs and <div class="dots" data-dots="n"> grids.
(function () {
  const IC = {
    code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>',
    git: '<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 7.5v9M18 10.5c0 4-6 3-12 6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.2c2.7.2 4.5 2.3 4.5 5.3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    edit: '<path d="M4 20l1-5L16.5 3.5l4 4L9 19z"/>',
    send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    book: '<path d="M4 4.5h6a2 2 0 012 2V20a2 2 0 00-2-2H4zM20 4.5h-6a2 2 0 00-2 2V20a2 2 0 012-2h6z"/>',
    flask: '<path d="M9 3h6M10 3v6l-5.5 9.5A1.5 1.5 0 005.8 21h12.4a1.500 1.500 0 001.3-2.5L14 9V3"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
    bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4.5M9 13v2M15 13v2"/><circle cx="12" cy="3.500" r="1"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.3 7.8-8 9-4.7-1.2-8-4.5-8-9V6z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>',
    bug: '<ellipse cx="12" cy="14" rx="5" ry="6"/><path d="M12 8v12M9 5.500l1.500 2.500M15 5.500l-1.500 2.500M3 13h4M17 13h4M4 19l3.500-2M20 19l-3.500-2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.300 3 14.700 0 18M12 3c-3 3.300-3 14.700 0 18"/>',
    phone: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
    msg: '<path d="M4 5h16v11H9l-5 4z"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    box: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
    eye: '<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 115 0c0 1.700-2.500 2-2.500 4M12 17.500v.01"/>',
    alert: '<path d="M12 3.500l9.500 16.500h-19zM12 10v4.500M12 17.500v.01"/>',
    zap: '<path d="M13 2.500L4.500 13.500H12l-1 8 8.500-11H12z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    key: '<circle cx="8" cy="15" r="4.500"/><path d="M11.300 11.700L20 3M16 7l3 3M13.500 9.500l2 2"/>',
    db: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.500v.01M7 16.500v.01"/>',
    scale: '<path d="M12 3v18M6 21h12M5 7h14M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z"/>',
    flag: '<path d="M5 21V4M5 4h13l-2.500 4.500L18 13H5"/>',
  };
  document.querySelectorAll('.stage [data-ic]').forEach((el) => {
    el.innerHTML = '<svg viewBox="0 0 24 24">' + (IC[el.dataset.ic] || IC.help) + '</svg>';
  });
  document.querySelectorAll('.stage [data-dots]').forEach((el) => {
    const n = +el.dataset.dots, on = +(el.dataset.on || 0);
    for (let k = 0; k < n; k++) { const d = document.createElement('i'); d.setAttribute('data-a', ''); if (k < on) d.className = 'on'; el.appendChild(d); }
  });

  Talk.lib.lec = {
    // Leave a pane: fade every animated element inside it. Opacity only, so bars keep their widths.
    leave: (B, sel, t = 0) => B.anim(sel + ' [data-a]', t, 0.4, [{ opacity: 0 }], { ease: 'inOut' }),
    // The pane title arrives in the header band.
    head: (B, sel, t = 0.3) => B.in(sel, t, { dur: 0.7, y: 0, x: -26, blur: 8 }),
    // Cards rise in one after another.
    cards: (B, sel, t, stagger = 0.14) => B.in(sel, t, { dur: 0.7, y: 28, blur: 8, stagger }),
    // Icons, chips, dots and marks pop.
    pop: (B, sel, t, stagger = 0.08) => B.in(sel, t, { dur: 0.5, y: 0, scale: 0.4, blur: 0, ease: 'spring', stagger }),
    // The header band slides down to mid-stage for a PART divider, and back up after it.
    divide: (B, t = 0.1) => B.anim('#hdr', t, 0.9, [{ transform: 'translateY(0px)' }, { transform: 'translateY(440px)' }], { ease: 'inOut' }),
    undivide: (B, t = 0) => B.anim('#hdr', t, 0.8, [{ transform: 'translateY(440px)' }, { transform: 'translateY(0px)' }], { ease: 'inOut' }),
    // A bar grows to its width.
    grow: (B, sel, t, px, dur = 1.1) => B.anim(sel, t, dur, [{ width: '0px' }, { width: px + 'px' }], { ease: 'out' }),
  };
})();
