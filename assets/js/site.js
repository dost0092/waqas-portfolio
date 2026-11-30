/* Waqas Dost — small vanilla JS. No dependencies. */
(function () {
  "use strict";
  var root = document.documentElement;

  /* ---------- Theme toggle ---------- */
  var mql = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function currentTheme() {
    var t = root.getAttribute("data-theme");
    if (t === "light" || t === "dark") return t;
    return mql && mql.matches ? "dark" : "light";
  }
  function syncToggle(btn) {
    var dark = currentTheme() === "dark";
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
    btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  }
  document.querySelectorAll(".theme-toggle").forEach(function (btn) {
    syncToggle(btn);
    btn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
      syncToggle(btn);
    });
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-toggle");
  var navList = document.getElementById("nav-links");
  if (menuBtn && navList) {
    menuBtn.addEventListener("click", function () {
      var open = navList.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navList.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        navList.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navList.classList.contains("is-open")) {
        navList.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }

  /* ---------- Active section highlight (index only) ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (navLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var sections = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var active = null;
      for (var i = 0; i < sections.length; i++) { if (visible[sections[i].id]) { active = sections[i].id; break; } }
      navLinks.forEach(function (a) { a.classList.toggle("is-active", a === byId[active]); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Project filter ---------- */
  var filterBar = document.querySelector("[data-filter-bar]");
  if (filterBar) {
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-cats]"));
    var buttons = Array.prototype.slice.call(filterBar.querySelectorAll("[data-filter]"));
    var status = document.getElementById("filter-status");
    // Show the real count per filter so the labels always match the items.
    buttons.forEach(function (b) {
      var f = b.getAttribute("data-filter");
      var n = f === "all" ? items.length : items.filter(function (it) {
        return it.getAttribute("data-cats").split(" ").indexOf(f) !== -1;
      }).length;
      var c = b.querySelector(".count");
      if (c) c.textContent = n;
    });
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;
      var f = btn.getAttribute("data-filter");
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      var shown = 0;
      items.forEach(function (it) {
        var match = f === "all" || it.getAttribute("data-cats").split(" ").indexOf(f) !== -1;
        it.hidden = !match;
        if (match) { shown++; it.classList.add("is-visible"); }
      });
      if (status) status.textContent = shown + " project" + (shown === 1 ? "" : "s") + " shown";
    });
  }

  /* ---------- Fade-in on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Contact form (Formspree) ---------- */
  var form = document.getElementById("contact-form");
  if (form && window.fetch && window.FormData) {
    var out = document.getElementById("form-status");
    var submit = form.querySelector('button[type="submit"]');
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      out.className = "form-status";
      out.textContent = "Sending…";
      submit.disabled = true;
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (res) {
          if (res.ok) {
            out.className = "form-status ok";
            out.textContent = "Thanks, your message was sent. I'll reply by email.";
            form.reset();
            return;
          }
          return res.json().catch(function () { return {}; }).then(function (data) {
            out.className = "form-status err";
            out.textContent = (data && data.errors && data.errors.map(function (x) { return x.message; }).join(", ")) ||
              "Something went wrong. Please email me directly instead.";
          });
        })
        .catch(function () {
          out.className = "form-status err";
          out.textContent = "Network error. Please email me directly instead.";
        })
        .then(function () { submit.disabled = false; });
    });
  }
})();
