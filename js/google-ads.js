/*! © Loop Web. Todos os direitos reservados. loopweb.company */
// Conta no Google Ads os pedidos de prévia enviados pelo site.
// Só carrega o Google depois que a pessoa toca em "Aceitar" no aviso de privacidade.
// Nunca envia nome, telefone, e-mail nem as respostas do pedido.
(function () {
  "use strict";
  var CONTA = "AW-18667044308";
  var PEDIDO = CONTA + "/yiGbCLSd-dgdENT7kcVF";
  var CHAVE = "loopweb-anuncios";
  var ligado = false, pendente = false;
  var pronto = document.querySelector("#pedido [data-pronto]");
  var aceitar = document.getElementById("ckok"), recusar = document.getElementById("ckno");

  function ler() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(CHAVE, v); } catch (e) {} }
  function gtag() { window.dataLayer.push(arguments); }

  function ligar() {
    if (!ligado) {
      ligado = true;
      window.dataLayer = window.dataLayer || [];
      gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "denied", analytics_storage: "denied" });
      gtag("js", new Date());
      gtag("config", CONTA, { allow_enhanced_conversions: false, allow_ad_personalization_signals: false });
      var s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + CONTA;
      document.head.appendChild(s);
    } else {
      gtag("consent", "update", { ad_storage: "granted", ad_user_data: "granted" });
    }
    if (pendente) contar();
  }
  function contar() {
    if (ler() !== "sim" && !ligado) { pendente = true; return; }
    pendente = false;
    gtag("event", "conversion", { send_to: PEDIDO, value: 1, currency: "BRL" });
  }

  if (aceitar) aceitar.addEventListener("click", function () { guardar("sim"); ligar(); });
  if (recusar) recusar.addEventListener("click", function () {
    guardar("nao");
    pendente = false;
    if (ligado) gtag("consent", "update", { ad_storage: "denied", ad_user_data: "denied" });
  });
  // A tela "pedido enviado" só aparece depois que o servidor confirma o pedido
  if (pronto) new MutationObserver(function () {
    if (!pronto.hidden && ler() !== "nao") contar();
  }).observe(pronto, { attributes: true, attributeFilter: ["hidden"] });

  if (ler() === "sim") ligar();
})();
