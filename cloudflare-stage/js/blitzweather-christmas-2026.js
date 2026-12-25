/* Temporary Christmas 2026 feature; no network requests until visitor opens tracker. */
(() => {
  "use strict";
  const center = document.getElementById("santa-tracking");
  if (!center) return;
  const start = Date.parse("2026-12-24T00:00:00-06:00");
  const christmas = Date.parse("2026-12-25T00:00:00-06:00");
  const expiry = Date.parse("2026-12-26T00:00:00-06:00");
  const clock = document.getElementById("santa-countdown");
  const gag = document.getElementById("santa-grinch");
  const launch = document.getElementById("santa-load");
  const frameHost = document.getElementById("santa-map");
  const jokes = ["Grinch status: attempting to intercept the cookie supply.", "Grinch status: unauthorized sleigh modifications denied.", "Grinch status: coal inventory exceeds expectations."];
  let timer;
  function active(now) { return now >= start && now < expiry; }
  function tick() {
    const now = Date.now();
    if (!active(now)) {
      center.remove();
      if (timer !== undefined) window.clearInterval(timer);
      return;
    }
    center.hidden = false;
    const seconds = Math.max(0, Math.ceil((christmas - now) / 1000));
    const pad = n => String(n).padStart(2, "0");
    clock.textContent = seconds === 0 ? "Merry Christmas!" : pad(Math.floor(seconds / 3600)) + "h : " + pad(Math.floor(seconds / 60) % 60) + "m : " + pad(seconds % 60) + "s";
    gag.textContent = jokes[Math.floor((now - start) / 20000) % jokes.length];
  }
  launch.addEventListener("click", () => {
    if (!active(Date.now())) { tick(); return; }
    if (frameHost.firstElementChild) return;
    const frame = document.createElement("iframe");
    frame.className = "santa-frame";
    frame.title = "Official NORAD Tracks Santa map";
    frame.src = "https://www.noradsanta.org/embed.html";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    frameHost.appendChild(frame);
    launch.hidden = true;
  });
  tick();
  if (center.isConnected) timer = window.setInterval(tick, 1000);
})();
