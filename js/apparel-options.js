"use strict";
document.querySelectorAll(".product-options").forEach(group => {
 const select = group.querySelector("select"), link = group.querySelector("a.test-entry");
 function sync() { const params = new URLSearchParams({product:group.dataset.product,size:select.value}); link.href="checkout.html?"+params.toString(); }
 select.addEventListener("change",sync); sync();
});
