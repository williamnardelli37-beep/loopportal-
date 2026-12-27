(function () {
  "use strict";

  var WHATSAPP_NUMBER = "5554996230237";
  var WHATSAPP_MESSAGES = {
    geral: "Olá! Vi o site da Loop Web e quero uma prévia gratuita do site da minha empresa.\n\nMeu nome: \nNome da empresa: \nO que eu vendo ou faço: \n\nPode me ajudar?",
    "Portfólio": "Olá! Tenho interesse no plano Portfólio da Loop Web. Quero um site para mostrar a minha empresa na internet e gostaria de receber uma prévia.\n\nMeu nome: \nNome da empresa: \nRamo de atuação: ",
    Vendas: "Olá! Tenho interesse no plano Vendas da Loop Web. Quero vender online com controle de estoque e pagamentos e gostaria de receber uma prévia.\n\nMeu nome: \nNome da loja: \nO que eu vendo: ",
    Empresarial: "Olá! Tenho interesse no plano Empresarial da Loop Web. Minha empresa tem equipe e quero conhecer o sistema completo, com código de barras e o Genius 1.3.\n\nMeu nome: \nNome da empresa: \nQuantos funcionários usariam o sistema: ",
    pagamentos: "Olá! Quero receber as vendas da minha loja pelo Mercado Pago. Como funciona na Loop Web?\n\nMeu nome: \nNome da loja: ",
    ai: "Olá! Quero conhecer o Genius 1.3, a inteligência artificial do sistema da Loop Web. Podemos marcar uma demonstração?\n\nMeu nome: \nNome da empresa: "
  };

  var PAGE_ROUTES = {
    "sistema-ai": { page: "ai", title: "Genius 1.3 | Sistema com AI | Loop Web" },
    "area-do-cliente": { page: "cliente", title: "Área do cliente | Loop Web" },
    servidores: { page: "servidores", title: "Servidores e integrações | Loop Web" },
    entrar: { page: "entrar", title: "Entrar | Loop Web" },
    termos: { page: "termos", title: "Termos de Uso | Loop Web" },
    privacidade: { page: "privacidade", title: "Política de Privacidade | Loop Web" }
  };
  var DEFAULT_TITLE = "Loop Web | Edição de Dezembro — Especial de Natal";
  var PAGE_IDS = ["home", "ai", "cliente", "servidores", "entrar", "termos", "privacidade"];
  var refreshScrollEffects = null;

  function getWhatsAppMessage(anchor) {
    var plan = anchor.closest(".plan");
    if (plan) {
      var heading = plan.querySelector("h3");
      var planName = heading ? heading.textContent.trim() : "";
      if (WHATSAPP_MESSAGES[planName]) return WHATSAPP_MESSAGES[planName];
    }
    if (anchor.closest("#ai")) return WHATSAPP_MESSAGES.ai;
    if (anchor.closest("#pagamentos")) return WHATSAPP_MESSAGES.pagamentos;
    return WHATSAPP_MESSAGES.geral;
  }

  function initializeWhatsAppLinks() {
    document.querySelectorAll("[data-wa]").forEach(function (anchor) {
      var message = getWhatsAppMessage(anchor);
      anchor.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    });
  }

  function updateFloatingWhatsApp() {
    var anchor = document.querySelector(".wa");
    if (!anchor) return;
    anchor.hidden = false;
    anchor.textContent = "Fale conosco no WhatsApp";
    anchor.removeAttribute("aria-label");
    anchor.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(getWhatsAppMessage(anchor));
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
  }

  function getPageForHash(hash) {
    var route = PAGE_ROUTES[hash];
    if (route) return route.page;

    if (!hash || hash === "home") return "home";
    var target = document.getElementById(hash);
    if (!target) return "home";

    var parentPage = target.closest("main");
    return parentPage && PAGE_IDS.indexOf(parentPage.id) !== -1 ? parentPage.id : "home";
  }

  function updateNavigationState(hash) {
    document.querySelectorAll("#primary-nav a[href^='#']").forEach(function (link) {
      var target = link.getAttribute("href").slice(1);
      var active = target === hash || (target === "sistema-ai" && getPageForHash(hash) === "ai") || (target === "area-do-cliente" && getPageForHash(hash) === "cliente");
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }


  function route() {
    var hash = window.location.hash.replace(/^#/, "");
    var activePage = getPageForHash(hash);
    var route = PAGE_ROUTES[hash];

    PAGE_IDS.forEach(function (id) {
      var page = document.getElementById(id);
      if (page) page.hidden = id !== activePage;
    });

    document.title = route ? route.title : DEFAULT_TITLE;
    if (refreshScrollEffects) window.requestAnimationFrame(refreshScrollEffects);
    updateNavigationState(hash);
    updateFloatingWhatsApp(activePage);

    var target = hash && document.getElementById(hash);
    if (target && !target.hidden) {
      window.requestAnimationFrame(function () {
        target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      });
    } else if (route) {
      window.scrollTo({ top: 0, behavior: "auto" });
    } else if (!hash || hash === "home") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }

    closeMobileMenu();
  }

  function closeMobileMenu() {
    var header = document.querySelector("header");
    var toggle = document.getElementById("menu-toggle");
    var nav = document.getElementById("primary-nav");
    if (!header || !toggle || !nav) return;
    header.classList.remove("menu-open");
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
  }

  function initializeMobileMenu() {
    var header = document.querySelector("header");
    var toggle = document.getElementById("menu-toggle");
    var nav = document.getElementById("primary-nav");
    if (!header || !toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var opening = toggle.getAttribute("aria-expanded") !== "true";
      header.classList.toggle("menu-open", opening);
      nav.classList.toggle("is-open", opening);
      toggle.setAttribute("aria-expanded", String(opening));
      toggle.setAttribute("aria-label", opening ? "Fechar menu" : "Abrir menu");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMobileMenu();
    });

    document.addEventListener("click", function (event) {
      if (!header.contains(event.target)) closeMobileMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMobileMenu();
    });
  }

  function initializePrivacyNotice() {
    var notice = document.getElementById("ck");
    var accept = document.getElementById("ckok");
    if (!notice || !accept) return;

    try {
      if (window.localStorage.getItem("loopweb-aviso") === "1") notice.hidden = true;
    } catch (error) {
      // O aviso continua utilizável mesmo quando o navegador bloqueia o armazenamento local.
    }
    document.body.classList.toggle("privacy-notice-open", !notice.hidden);

    accept.addEventListener("click", function () {
      notice.hidden = true;
      document.body.classList.remove("privacy-notice-open");
      try {
        window.localStorage.setItem("loopweb-aviso", "1");
      } catch (error) {
        // A decisão vale para esta visita caso o armazenamento esteja indisponível.
      }
    });
  }

  function closeLivePreview(view, trigger) {
    if (!view) return;
    var frame = view.querySelector("iframe");
    if (frame) frame.remove();
    var toolbar = view.querySelector(".preview-toolbar");
    if (toolbar) toolbar.remove();
    view.classList.remove("on");
    if (trigger) {
      trigger.setAttribute("aria-expanded", "false");
      trigger.textContent = "Navegar aqui ›";
    }
  }

  function initializeLivePreviews() {
    document.querySelectorAll("[data-live]").forEach(function (button) {
      button.setAttribute("aria-expanded", "false");
      button.addEventListener("click", function () {
        var tile = button.closest(".tile");
        var view = tile && tile.querySelector(".view");
        if (!view) return;

        if (view.querySelector("iframe")) {
          closeLivePreview(view, button);
          return;
        }

        document.querySelectorAll(".tile .view").forEach(function (otherView) {
          if (otherView !== view) {
            var previousButton = otherView.closest(".tile").querySelector("[data-live]");
            closeLivePreview(otherView, previousButton);
          }
        });

        var previewToolbar = document.createElement("div");
        previewToolbar.className = "preview-toolbar";
        previewToolbar.setAttribute("role", "status");

        var hint = document.createElement("span");
        hint.textContent = "Prévia externa. Alguns sites bloqueiam a exibição incorporada.";
        previewToolbar.appendChild(hint);

        var visit = document.createElement("a");
        visit.href = button.dataset.live;
        visit.target = "_blank";
        visit.rel = "noopener noreferrer";
        visit.textContent = "Abrir em nova aba";
        previewToolbar.appendChild(visit);

        var close = document.createElement("button");
        close.type = "button";
        close.className = "preview-close";
        close.textContent = "Fechar prévia";
        close.addEventListener("click", function () { closeLivePreview(view, button); });
        previewToolbar.appendChild(close);

        var frame = document.createElement("iframe");
        frame.src = button.dataset.live;
        frame.title = "Prévia do site " + (tile.querySelector("h3") ? tile.querySelector("h3").textContent.trim() : "do cliente");
        frame.loading = "lazy";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.setAttribute("sandbox", "allow-forms allow-scripts allow-same-origin allow-popups");
        frame.setAttribute("allow", "fullscreen");

        view.classList.add("on");
        view.appendChild(previewToolbar);
        view.appendChild(frame);
        button.setAttribute("aria-expanded", "true");
        button.textContent = "Fechar prévia ×";
      });
    });
  }

  function initializeTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;

    function selectTab(tab, moveFocus) {
      tabs.forEach(function (item) {
        var selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(item.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      if (moveFocus) tab.focus();
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { selectTab(tab, false); });
      tab.addEventListener("keydown", function (event) {
        var nextIndex = index;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = tabs.length - 1;
        else return;
        event.preventDefault();
        selectTab(tabs[nextIndex], true);
      });
    });

    var initiallySelected = tabs.find(function (tab) { return tab.getAttribute("aria-selected") === "true"; }) || tabs[0];
    selectTab(initiallySelected, false);
  }



  function initializeScrollEffects() {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var targets = document.querySelectorAll(
      "main > .hero, main > section, main > .legal, main .tile, main .feat, main .plan, main .step, main .urban-card, main .final, main .aihero"
    );
    document.body.classList.add("motion-ready");

    targets.forEach(function (element) {
      element.classList.add("scroll-reveal");
      var siblings = Array.prototype.filter.call(element.parentElement.children, function (item) {
        return item.classList && (item.matches(".tile, .feat, .plan, .step, .urban-card") || item.matches("section"));
      });
      var index = Math.max(0, siblings.indexOf(element));
      element.style.setProperty("--reveal-delay", Math.min(index * 75, 360) + "ms");
    });

    var progress = document.createElement("div");
    progress.className = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);

    var topButton = document.createElement("button");
    topButton.type = "button";
    topButton.className = "to-top";
    topButton.setAttribute("aria-label", "Voltar ao topo");
    topButton.title = "Voltar ao topo";
    topButton.textContent = "↑";
    topButton.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
    document.body.appendChild(topButton);

    var hero = document.querySelector("#home .home-hero");
    var observer = null;
    if (!reduced && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -42px 0px" });
    }

    function observeActivePage() {
      var activeMain = document.querySelector("main:not([hidden])");
      if (!activeMain) return;
      activeMain.querySelectorAll(".scroll-reveal:not(.is-visible)").forEach(function (element) {
        var rect = element.getBoundingClientRect();
        if (reduced || (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) || !observer) {
          element.classList.add("is-visible");
        } else {
          observer.observe(element);
        }
      });
    }

    var ticking = false;
    function updateScrollUI() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      var scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var ratio = Math.min(1, Math.max(0, scrollTop / scrollable));
      progress.style.transform = "scaleX(" + ratio + ")";
      document.body.classList.toggle("has-scrolled", scrollTop > 24);
      topButton.classList.toggle("is-visible", scrollTop > 620);
      if (hero && !reduced) {
        var shift = Math.min(110, Math.max(-24, scrollTop * 0.11));
        hero.style.setProperty("--hero-parallax", shift.toFixed(1) + "px");
      }
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    }, { passive: true });
    window.addEventListener("resize", observeActivePage, { passive: true });
    window.addEventListener("hashchange", function () { window.requestAnimationFrame(observeActivePage); });
    window.addEventListener("load", function () {
      observeActivePage();
      updateScrollUI();
    }, { once: true });
    observeActivePage();
    updateScrollUI();

    return observeActivePage;
  }



  function initialize() {
    initializeWhatsAppLinks();
    initializeMobileMenu();
    initializePrivacyNotice();
    initializeLivePreviews();
    initializeTabs();
    refreshScrollEffects = initializeScrollEffects();

    window.addEventListener("hashchange", route);
    route();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }
})();
