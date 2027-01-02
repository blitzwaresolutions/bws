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
    const observer = new ResizeObserver(() => { if (track.clientWidth) go(index); });
    observer.observe(track);
  }
  render();
  controls.hidden = slides.length < 2;
}
document.querySelectorAll("[data-mug-gallery]").forEach(initMugGallery);

function initMugSizeSelector(card) {
  const controls = card.querySelector("[data-mug-size-controls]");
  const options = Array.from(card.querySelectorAll("[data-mug-size-option]"));
  const panels = Array.from(card.querySelectorAll("[data-mug-size-panel]"));
  if (!controls || options.length !== 2 || panels.length !== 2 ||
      !options.every(option => panels.filter(panel => panel.dataset.mugSizePanel === option.value).length === 1)) return;
  function show(value) {
    if (!options.some(option => option.value === value)) return;
    panels.forEach(panel => { panel.hidden = panel.dataset.mugSizePanel !== value; });
    options.forEach(option => { option.checked = option.value === value; });
  }
  options.forEach(option => option.addEventListener("change", () => { if (option.checked) show(option.value); }));
  show(options.find(option => option.checked)?.value || options[0].value);
  controls.hidden = false;
}
document.querySelectorAll("[data-mug-product]").forEach(initMugSizeSelector);

// Never substitute another size or a generated image for an unavailable production render.
document.querySelectorAll("img[data-mug-remote]").forEach(img => {
  const markUnavailable = () => {
    img.hidden = true;
    const message = img.parentElement.querySelector(".mug-photo-error");
    if (message) message.hidden = false;
  };
  img.addEventListener("error", markUnavailable, {once:true});
  if (img.complete && img.naturalWidth === 0) markUnavailable();
});
