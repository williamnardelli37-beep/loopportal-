/* Publicações reais do @loopweb.sites, pelo quadro oficial do Instagram (atualiza sozinho, sem senha nem chave).
   O Instagram só é carregado se o visitante aceitou o aviso de privacidade ou pediu para ver. */
(function () {
  "use strict";
  var lugar = document.getElementById("instagram-feed"), botao = document.getElementById("instagram-ver"); if (!lugar || !botao) return;
  var secao = document.getElementById("instagram"), cartoes = secao.querySelector(".instagram-cards"), perto = false, pronto = false;
  function aceitou() { try { return localStorage.getItem("loopweb-visitas") === "sim"; } catch (e) { return false; } }
  function mostrar() {
    if (pronto) return; pronto = true; botao.hidden = true;
    var q = document.createElement("iframe");
    q.title = "Publicações da Loop Web no Instagram"; q.src = "https://www.instagram.com/loopweb.sites/embed/"; q.setAttribute("scrolling", "no");
    q.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");
    q.addEventListener("load", function () { lugar.classList.add("carregado"); });
    lugar.hidden = false; cartoes.hidden = true; lugar.appendChild(q);
  }
  botao.addEventListener("click", mostrar);
  document.getElementById("ckok").addEventListener("click", function () { if (perto) mostrar(); });
  new IntersectionObserver(function (e) { perto = e[e.length - 1].isIntersecting; if (perto && aceitou()) mostrar(); }, { rootMargin: "500px" }).observe(secao);
})();
