/* OFFCUT: front-end interactions only. Nothing is sent to a server. */
(function () {
  "use strict";

  /* ---- Replace these placeholders ---------------------------------- */
  var CONFIG = {
    whatsappNumber: "920000000000", // country code + number, digits only (no + or spaces)
    social: {
      instagram: "https://www.instagram.com/",
      facebook: "https://www.facebook.com/",
      pinterest: "https://www.pinterest.com/"
    }
  };
  /* ------------------------------------------------------------------ */

  var $$ = function (selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  };

  document.documentElement.classList.add("js");

  // WhatsApp and social links
  $$("[data-wa]").forEach(function (link) {
    link.href = "https://wa.me/" + CONFIG.whatsappNumber + "?text=" + encodeURIComponent(link.dataset.wa);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
  $$("[data-social]").forEach(function (link) {
    link.href = CONFIG.social[link.dataset.social] || link.href;
  });

  // Mobile menu
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  var label = toggle.querySelector(".menu-toggle__label");
  var outside = $$("main, footer");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    label.textContent = open ? "Close" : "Menu";
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    outside.forEach(function (el) { el.inert = open; });
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenu(false);
  });
  document.querySelector(".wordmark").addEventListener("click", function () { setMenu(false); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 901px)").addEventListener("change", function (query) {
    if (query.matches) setMenu(false);
  });

  // Header hairline once the page has moved
  var header = document.querySelector(".header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // New arrivals filter (also driven by the Men / Women / category links)
  var buttons = $$("[data-filter]");
  var products = $$(".product");
  var status = document.getElementById("filter-status");

  function applyFilter(filter) {
    var count = 0;
    products.forEach(function (product) {
      var show = filter === "all" || product.dataset.category === filter;
      product.hidden = !show;
      if (show) { product.classList.add("is-visible"); count += 1; }
    });
    buttons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
    });
    status.textContent = "Showing " + count + (count === 1 ? " piece" : " pieces");
  }
  buttons.forEach(function (button) {    
    button.addEventListener("click", function () {
      applyFilter(button.dataset.filter);
    });
  });
  $$("[data-filter-link]").forEach(function (link) {
    link.addEventListener("click", function () { applyFilter(link.dataset.filterLink); });
  });

  // Scroll reveal
  var revealed = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealed.forEach(function (el) { observer.observe(el); });
  } else {
    revealed.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // If a photo fails to load, show its description in the frame
  $$(".media img").forEach(function (image) {
    function fail() {
      image.parentElement.dataset.alt = image.alt;
      image.parentElement.classList.add("is-broken");
    }
    image.addEventListener("error", fail);
    if (image.complete && image.naturalWidth === 0 && image.loading !== "lazy") fail();
  });

  // Newsletter: validation only
  var form = document.getElementById("newsletter");
  var email = document.getElementById("email");
  var message = document.getElementById("form-message");

  function showMessage(text, isError) {
    message.textContent = text;
    message.classList.toggle("is-error", isError);
    email.setAttribute("aria-invalid", String(isError));
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var value = email.value.trim();
    if (!value) {
      showMessage("Enter your email address.", true);
      email.focus();
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      showMessage("Check the address. It should look like name@example.com.", true);
      email.focus();
    } else {
      showMessage("This address is valid. Demo only: you have not been subscribed.", false);
    }
  });
  email.addEventListener("input", function () {
    if (message.textContent) { showMessage("", false); }
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();