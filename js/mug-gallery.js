"use strict";
function initMugGallery(gallery) {
  const track = gallery.querySelector("[data-mug-track]");
  const previous = gallery.querySelector("[data-mug-prev]");
  const next = gallery.querySelector("[data-mug-next]");
  const count = gallery.querySelector("[data-mug-count]");
  const controls = gallery.querySelector("[data-mug-controls]");
  if (!track || !previous || !next || !count || !controls || !track.children.length) return;
  const slides = Array.from(track.children);
  let index = 0;
  function render() {
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    count.textContent = `${index + 1} / ${slides.length}`;
  }
  function go(target) {
    index = Math.max(0, Math.min(slides.length - 1, target));
    track.scrollTo({left: index * track.clientWidth, behavior: "auto"});
    render();
  }
  previous.addEventListener("click", () => go(index - 1));
  next.addEventListener("click", () => go(index + 1));
  track.addEventListener("scroll", () => {
    if (!track.clientWidth) return;
    index = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth)));
    render();
  }, {passive:true});
  track.addEventListener("keydown", event => {
    if (event.target !== track) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "Home" || event.key === "End") {
      event.preventDefault();
      go(event.key === "Home" ? 0 : event.key === "End" ? slides.length - 1 : index + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });
  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(() => go(index));
    observer.observe(track);
  }
  render();
  controls.hidden = slides.length < 2;
}
document.querySelectorAll("[data-mug-gallery]").forEach(initMugGallery);
