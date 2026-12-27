/* Medição de visitas da Loop Web: o que cada visitante viu e clicou. Sem cookies e sem serviços de terceiros. */
(function () {
  "use strict";
  var SERVIDOR = window.loopServidor;
  var ESCOLHA = "loopweb-visitas", CODIGO = "loopweb-visitante";
  var SECOES = { provas: "Sites prontos", servicos: "O que fazemos", pagamentos: "Mercado Pago", como: "Como funciona", preco: "Planos", duvidas: "Dúvidas", avaliacoes: "Avaliações", instagram: "Instagram", ai: "Sistema com AI", cliente: "Área do cliente" };

  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* sem armazenamento */ } }
  function codigo() { return Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return b.toString(16).padStart(2, "0"); }).join(""); }

  var aviso = document.getElementById("ck"), aceitar = document.getElementById("ckok"), recusar = document.getElementById("ckno");
  if (recusar) recusar.addEventListener("click", function () {
    gravar(ESCOLHA, "nao"); gravar(CODIGO, null); gravar("loopweb-aviso", "1");
    aviso.hidden = true; document.body.classList.remove("privacy-notice-open");
    window.loopVisita = "";
  });
  if (aceitar) aceitar.addEventListener("click", function () { gravar(ESCOLHA, "sim"); mudou = true; });
  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-visitas]")) return;
    e.preventDefault(); aviso.hidden = false; document.body.classList.add("privacy-notice-open"); aceitar.focus();
  });
  var mudou = true;
  if (!SERVIDOR || ler(ESCOLHA) === "nao") return;

  var id = window.loopVisita = codigo();
  var secoes = {}, cliques = {}, segundos = 0, visiveis = new Set(), enviado = 0;

  function visitante() {
    if (ler(ESCOLHA) !== "sim") return null;
    var v = ler(CODIGO); if (!v) { v = codigo(); gravar(CODIGO, v); } return v;
  }
  function fonte() {
    var q = new URLSearchParams(location.search).get("utm_source"); if (q) return q.slice(0, 60);
    try { var h = new URL(document.referrer).hostname.replace(/^(www|l|m|lm)\./, ""); return h === location.hostname.replace(/^www\./, "") ? "Direto" : h; } catch (e) { return "Direto"; }
  }
  var origem = fonte();
  function enviar() {
    if (!mudou || !window.loopVisita) return;
    mudou = false; enviado = segundos;
    fetch(SERVIDOR + "/api/visita", { method: "POST", keepalive: true, body: JSON.stringify({
      id: id, visitante: visitante(), segundos: segundos, secoes: secoes, cliques: cliques, fonte: origem,
      aparelho: matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 900 ? "Celular" : "Computador"
    }) }).catch(function () { mudou = true; });
  }
  function clicou(nome) { cliques[nome] = (cliques[nome] || 0) + 1; mudou = true; }

  // Conta a seção que está no meio da tela
  var olho = new IntersectionObserver(function (itens) {
    itens.forEach(function (i) { if (i.isIntersecting) visiveis.add(i.target.id); else visiveis.delete(i.target.id); });
  }, { rootMargin: "-40% 0px -40% 0px" });
  Object.keys(SECOES).forEach(function (s) { var alvo = document.getElementById(s); if (alvo) olho.observe(alvo); });

  // Conta só o tempo com a página aberta na frente; para de contar após 10 minutos sem mexer.
  var ultimoGesto = Date.now(), vistas = {};
  ["scroll", "pointerdown", "keydown", "pointermove"].forEach(function (t) { addEventListener(t, function () { ultimoGesto = Date.now(); }, { passive: true }); });
  setInterval(function () {
    if (document.hidden || Date.now() - ultimoGesto > 600000) return;
    segundos++;
    visiveis.forEach(function (s) {
      vistas[s] = (vistas[s] || 0) + 1;
      if (vistas[s] >= 3) secoes[SECOES[s]] = vistas[s]; // passar correndo não conta como interesse
    });
    mudou = true;
    if (segundos - enviado >= 30) enviar();
  }, 1000);

  document.addEventListener("loop:chat", function () { clicou("Abriu o chat"); enviar(); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a, button"); if (!a || a.closest("#lwc")) return;
    var plano = a.closest(".plan");
    if (a.matches("[data-pagar-demo]")) clicou("Testou o checkout");
    else if (plano && a.matches("[data-wa]")) clicou("Plano " + plano.querySelector("h3").textContent.trim());
    else if (a.matches("[data-wa]")) clicou("Pediu prévia");
    else if (a.matches("[data-live]") || (a.closest("#provas") && a.href)) clicou("Viu site de cliente");
    else if (/apps\.apple\.com/.test(a.href)) clicou("App do Sebo");
    else if (/instagram\.com|ig\.me/.test(a.href)) clicou("Instagram");
  }, true);
  document.addEventListener("visibilitychange", function () { if (document.hidden) enviar(); });
  addEventListener("pagehide", enviar);
  setTimeout(enviar, 1500);
})();
