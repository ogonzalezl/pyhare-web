'use strict';
const $ = selector => document.querySelector(selector);
const gallery = $('#galeria');
const thumbs = [...document.querySelectorAll('.thumbs a')];
const cinema = $('#cinema');
const full = $('#full');
const video = cinema.querySelector('video');
let current = 0;

function show(index) {
  current = (index + thumbs.length) % thumbs.length;
  const thumb = thumbs[current];
  const title = thumb.getAttribute('aria-label');
  const description = thumb.querySelector('img').alt;
  for (const item of thumbs) item.removeAttribute('aria-current');
  thumb.setAttribute('aria-current', 'true');
  $('#num').textContent = String(current + 1).padStart(2, '0');
  $('#scene').textContent = title;
  $('#shot').src = thumb.href;
  $('#shot').alt = description;
  $('#openShot').href = thumb.href;
  $('#caption').textContent = description;
  if (full.open) {
    full.querySelector('img').src = thumb.href;
    full.querySelector('img').alt = description;
    full.querySelector('span').textContent = (current + 1) + ' / ' + thumbs.length + ' · ' + title;
  }
}

for (const [i, a] of thumbs.entries()) {
  a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show(i);
  });
}
$('#prev').onclick = $('.zoom-controls button:first-child').onclick = () => show(current - 1);
$('#next').onclick = $('.zoom-controls button:last-child').onclick = () => show(current + 1);
for (const area of [gallery, full]) {
  area.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    show(current + (e.key === 'ArrowRight' ? 1 : -1));
    if (thumbs.includes(e.target)) thumbs[current].focus({preventScroll: true});
  });
}
for (const node of [$('#openShot'), full.querySelector('img')]) {
  let start;
  let swiped = false;
  node.addEventListener('touchstart', e => {
    swiped = false;
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  node.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(42, 1.4 * Math.abs(dy))) {
      show(current + (dx < 0 ? 1 : -1));
      swiped = true;
    }
    start = null;
  }, {passive:true});
  node.addEventListener('click', e => {
    if (swiped) { e.preventDefault(); e.stopImmediatePropagation(); swiped = false; }
  });
}
function openDialog(link, modal, onOpen) {
  if (typeof modal.showModal !== 'function') return;
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    modal.showModal();
    onOpen();
  });
  modal.querySelector('.close').onclick = () => modal.close();
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
}
openDialog($('#openShot'), full, () => show(current));
openDialog($('#ver'), cinema, () => {
  if (video.ended) video.currentTime = 0;
  video.play().catch(() => { /* Los controles nativos permiten reanudar. */ });
});
cinema.addEventListener('close', () => video.pause());
$('#seeCredits').onclick = () => { $('#creditos').open = true; };
if (location.hash === '#creditos') $('#creditos').open = true;
