// The phone menu on pages that have their own address, like /cpa. The home page uses home.js instead.
const btn=document.getElementById("menuBtn"),nav=document.getElementById("mainNav");
btn.onclick=()=>btn.setAttribute("aria-expanded",nav.classList.toggle("open"));
