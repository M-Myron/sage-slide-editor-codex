// lib/pdf.js — a "Download PDF" button for the published film on the course website.
// It stays hidden until the pointer is near the top-right corner, and only exists when the
// film is served from docs/slides/films/<slug>.html (the PDF is ../pdfs/<slug>.pdf, made by
// _kit/pdf.sh). In the SAGE Talk app, in capture mode and in the presenter window it does nothing.
Talk.ready((T) => {
  const m = /\/films\/([^/]+)\.html$/.exec(location.pathname);
  if (!m || /[?&]capture/.test(location.search) || document.body.classList.contains('presenter')) return;
  const root = T.root || document.querySelector('.film');
  if (!root) return;
  const a = document.createElement('a');
  a.className = 'pdf-btn';
  a.href = '../pdfs/' + m[1] + '.pdf';
  a.download = m[1] + '.pdf';
  a.target = '_blank';
  a.rel = 'noopener';
  a.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/></svg>Download PDF';
  a.addEventListener('click', (e) => e.stopPropagation());
  a.addEventListener('pointerdown', (e) => e.stopPropagation());
  root.appendChild(a);
  root.addEventListener('pointermove', (e) => {
    const r = root.getBoundingClientRect();
    const near = e.clientX > r.right - Math.max(260, r.width * 0.24) && e.clientY < r.top + Math.max(120, r.height * 0.22);
    root.classList.toggle('pdf-near', near);
  });
  root.addEventListener('pointerleave', () => root.classList.remove('pdf-near'));
});
