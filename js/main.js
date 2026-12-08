/*
 * main.js — her sayfada çalışan ortak davranışlar
 * - Mobil menü aç / kapat
 * - Açık / koyu tema düğmesi
 * - Kaydırınca beliren bölümler
 * - Ana sayfadaki sayaçlar
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobil menü ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      setMenu(navToggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (nav.classList.contains("is-open") && !nav.contains(event.target) && !navToggle.contains(event.target)) {
        setMenu(false);
      }
    });
  }

  /* ---------- Tema düğmesi ---------- */
  var themeToggle = document.querySelector(".theme-toggle");

  function syncThemeButton() {
    var dark = root.getAttribute("data-theme") === "dark";
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.setAttribute("aria-label", dark ? "Açık temaya geç" : "Koyu temayı aç");
  }

  if (themeToggle) {
    syncThemeButton();
    themeToggle.addEventListener("click", function () {
      var dark = root.getAttribute("data-theme") !== "dark";
      if (dark) {
        root.setAttribute("data-theme", "dark");
      } else {
        root.removeAttribute("data-theme");
      }
      try {
        localStorage.setItem("yuvaport-tema", dark ? "dark" : "light");
      } catch (err) {
        /* Gizli sekmede kayıt yapılamayabilir; tema yine de değişir. */
      }
      syncThemeButton();
    });
  }

  /* ---------- Sayaçlar ---------- */
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (reduceMotion || !target) {
      return;
    }
    var start = null;
    var duration = 1200;

    function step(time) {
      if (start === null) {
        start = time;
      }
      var progress = Math.min((time - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }

    el.textContent = "0";
    window.requestAnimationFrame(step);
  }

  /* ---------- Kaydırınca belirme ---------- */
  var revealEls = document.querySelectorAll(".reveal");

  function show(el) {
    el.classList.add("is-visible");
    el.querySelectorAll("[data-count]").forEach(runCounter);
  }

  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }
})();
