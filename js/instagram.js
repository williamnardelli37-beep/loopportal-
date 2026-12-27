/* Publicações reais do @loopweb.sites, pelo quadro oficial do Instagram (atualiza sozinho, sem senha nem chave).
   Abrem quando a pessoa chega perto da seção. Quem recusou o aviso de privacidade escolhe se quer ver. */
(function () {
  "use strict";
  var lugar = document.getElementById("instagram-feed"), botao = document.getElementById("instagram-ver"), texto = document.getElementById("instagram-aviso"); if (!lugar || !botao) return;
  var pronto = false, vigia;
  function recusou() { try { return localStorage.getItem("loopweb-visitas") === "nao"; } catch (e) { return false; } }
  function mostrar() {
    if (pronto) return; pronto = true; if (vigia) vigia.disconnect(); botao.hidden = true; texto.textContent = "Carregando as publicações…";
    var q = document.createElement("iframe");
    q.title = "Publicações da Loop Web no Instagram"; q.src = "https://www.instagram.com/loopweb.sites/embed/"; q.setAttribute("scrolling", "no");
    q.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");
    q.addEventListener("load", function () { lugar.classList.add("carregado"); });
    lugar.appendChild(q);
  }
  function conferir() { if (recusou()) { texto.textContent = "Você recusou o aviso de privacidade, por isso o Instagram não abre sozinho."; botao.hidden = false; } else mostrar(); }
  botao.addEventListener("click", mostrar);
  document.getElementById("ckok").addEventListener("click", function () { if (!botao.hidden) mostrar(); });
  vigia = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) conferir(); }, { rootMargin: "600px" });
  vigia.observe(document.getElementById("instagram"));
})();
