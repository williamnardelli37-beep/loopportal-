/* Página Servidores: testa na hora se o site e o servidor do chat estão respondendo. */
(function () {
  "use strict";
  function testar(nome, endereco) {
    var item = document.querySelector('[data-teste="' + nome + '"]'); if (!item || !endereco) return;
    var inicio = performance.now(), texto = item.querySelector("b");
    item.className = ""; texto.textContent = "Testando…";
    fetch(endereco, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error();
      item.className = "ok"; texto.textContent = "No ar, respondeu em " + Math.round(performance.now() - inicio) + " ms";
    }).catch(function () { item.className = "fora"; texto.textContent = "Não respondeu agora"; });
  }
  function abrir() {
    if (location.hash !== "#servidores") return;
    testar("site", "/assets/loop-web-icone.svg");
    testar("chat", window.loopServidor && window.loopServidor + "/api/estado");
  }
  addEventListener("hashchange", abrir); abrir();
})();
