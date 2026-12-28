// Optional dismissal enhancement; the disclosure is usable without JS.
(() => {
  const menu = document.querySelector('details.bws-global-menu');
  if (!menu) return;
  const trigger = menu.querySelector('summary');
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      trigger.focus();
    }
  });
})();

// Permanent Education & Resources link, preserving existing menus.
(()=>{for(const menu of document.querySelectorAll(".bws-global-links")){if(menu.querySelector('a[href$="/education.html"]')||menu.querySelector('a[href="education.html"]'))continue;const a=document.createElement("a");a.href="https://blitzwaresolutions.github.io/bws/education.html";a.textContent="Education & Resources";const merch=menu.querySelector('a[href$="/merch.html"]');if(merch)menu.insertBefore(a,merch);else menu.appendChild(a);}})();
