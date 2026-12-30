/* ============================================================
   Punto Master · interacciones del sitio
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.PM_CONFIG || {};
  var root = document.documentElement;
  root.classList.add("js");

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- 1. Datos de configuración en el HTML ---------- */
  $$("[data-cfg]").forEach(function (el) {
    var key = el.getAttribute("data-cfg");
    if (cfg[key] !== undefined && cfg[key] !== null && cfg[key] !== "") {
      el.textContent = cfg[key];
    }
  });

  var emailLink = $("#linkEmail");
  if (emailLink && cfg.email) emailLink.setAttribute("href", "mailto:" + cfg.email);
  var emailLink2 = $("#linkEmail2");
  if (emailLink2 && cfg.email2) emailLink2.setAttribute("href", "mailto:" + cfg.email2);

  /* ---------- 2. Enlaces de WhatsApp ---------- */
  function waUrl(msg) {
    var tel = String(cfg.telefono || "").replace(/\D/g, "");
    return "https://wa.me/" + tel + "?text=" + encodeURIComponent(msg || "Hola, vengo de la página de Punto Master y quiero información.");
  }

  $$(".js-wa").forEach(function (a) {
    var msg = a.getAttribute("data-msg") || "Hola, vengo de la página de Punto Master y quiero información.";
    a.setAttribute("href", waUrl(msg));
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener");
  });

  /* ---------- 3. Menú móvil ---------- */
  var nav = $("#nav");
  var navToggle = $("#navToggle");
  if (nav && navToggle) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.classList.toggle("is-active", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });
    $$("a", nav).forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("is-open");
        navToggle.classList.remove("is-active");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- 4. Sombra del encabezado al hacer scroll ---------- */
  var header = $("#header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 5. Animación de aparición ---------- */
  var reveals = $$(".reveal");
  var showAll = /[?&]static\b/.test(window.location.search) ||
    (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  if (showAll) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 60) + "ms";
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- 6. Lightbox para ampliar imágenes ---------- */
  var lightbox = $("#lightbox");
  var lbImg = lightbox ? $("img", lightbox) : null;
  var lbCap = lightbox ? $(".lightbox__caption", lightbox) : null;
  var lbClose = $("#lightboxClose");
  var lastFocus = null;

  function openLightbox(src, alt, caption) {
    if (!lightbox || !lbImg) return;
    lastFocus = document.activeElement;
    lbImg.setAttribute("src", src);
    lbImg.setAttribute("alt", alt || "Imagen ampliada");
    if (lbCap) lbCap.textContent = caption || alt || "";
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    if (lbClose) lbClose.focus();
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  $$(".js-zoom").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var img = $("img", btn);
      var full = btn.getAttribute("data-full") || (img ? img.getAttribute("src") : "");
      var caption = btn.getAttribute("data-caption") || (img ? img.getAttribute("alt") : "");
      openLightbox(full, caption, caption);
    });
  });

  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
  });

  /* ---------- 7. Formulario -> WhatsApp ---------- */
  var form = $("#contactForm");
  var toast = $("#toast");
  var toastTimer = null;

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 4200);
  }

  function markInvalid(field, invalid) {
    if (!field) return;
    field.classList.toggle("is-invalid", !!invalid);
    field.setAttribute("aria-invalid", invalid ? "true" : "false");
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nombre = $("#f-nombre");
      var negocio = $("#f-negocio");
      var asunto = $("#f-asunto");
      var mensaje = $("#f-mensaje");

      var missing = false;
      [nombre, mensaje].forEach(function (f) {
        var bad = !f.value.trim();
        markInvalid(f, bad);
        if (bad) missing = true;
      });

      if (missing) {
        showToast("Escribe tu nombre y tu mensaje para poder cotizarte.");
        (nombre.value.trim() ? mensaje : nombre).focus();
        return;
      }

      var lineas = [
        "Hola, soy " + nombre.value.trim() + ". Vengo de la página de Punto Master.",
        negocio.value.trim() ? "Negocio / giro: " + negocio.value.trim() : "",
        "Me interesa: " + asunto.value,
        "Mensaje: " + mensaje.value.trim()
      ].filter(Boolean);

      window.open(waUrl(lineas.join("\n")), "_blank", "noopener");
      showToast("Listo: abrimos WhatsApp con tu mensaje.");
    });

    [ $("#f-nombre"), $("#f-mensaje") ].forEach(function (f) {
      if (!f) return;
      f.addEventListener("input", function () {
        if (f.value.trim()) markInvalid(f, false);
      });
    });
  }

  /* ---------- 8. Año del pie de página ---------- */
  var year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
