/* Навигация, копирование IP, активный пункт меню */

(function () {
  "use strict";

  /* Мобильное меню */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Кнопка "Копировать" */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var sel = btn.getAttribute("data-copy");
      var target = document.querySelector(sel);
      if (!target) return;

      var text = target.textContent.trim();
      var done = function () {
        var old = btn.textContent;
        btn.textContent = "Скопировано";
        setTimeout(function () { btn.textContent = old; }, 1500);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (err) { /* noop */ }
        document.body.removeChild(ta);
      }
    });
  });

  /* Заглушки для внешних ссылок (Discord и т.п.) */
  document.querySelectorAll("[data-placeholder]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      var old = el.textContent;
      el.textContent = "Ссылка будет позже";
      setTimeout(function () { el.textContent = old; }, 1600);
    });
  });

  /* Модальное окно покупки */
  var modal = document.getElementById("buy-modal");
  var modalTitle = document.getElementById("buy-modal-title");

  if (modal && modalTitle) {
    var openModal = function (name) {
      modalTitle.textContent = name || "Товар";
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      var closeBtn = modal.querySelector(".modal-close");
      if (closeBtn) { closeBtn.focus(); }
    };

    var closeModal = function () {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    document.querySelectorAll("[data-buy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openModal(btn.getAttribute("data-buy"));
      });
    });

    modal.querySelectorAll("[data-modal-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("is-open")) { closeModal(); }
    });
  }
})();