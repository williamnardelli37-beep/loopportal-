/* Avaliações da Loop Web: mostra as publicadas e envia novas para o painel. A seção só aparece se o servidor responder. */
(function () {
  "use strict";
  var SERVIDOR = window.loopServidor, secao = document.getElementById("avaliacoes"), form = document.getElementById("avaliar"); if (!SERVIDOR || !secao) return;
  var lista = document.getElementById("av-lista"), topo = document.getElementById("av-media"), erro = document.getElementById("av-erro"), saida = document.getElementById("av-nota"), notas = [].slice.call(form.querySelectorAll('[name="nota"]')), pedido = null;
  function el(tag, classe, texto) { var n = document.createElement(tag); if (classe) n.className = classe; if (texto != null) n.textContent = texto; return n; }
  function estrelas(n) { var s = el("span", "av-estrelas"); s.setAttribute("role", "img"); s.setAttribute("aria-label", n.toLocaleString("pt-BR") + " de 5 estrelas"); var cheias = Math.round(n); s.append("★".repeat(cheias), el("i", "", "★".repeat(5 - cheias))); return s; }
  function item(a) {
    var n = el("article", "av-item"), quem = el("p", "av-quem"); quem.append(el("b", "", a.nome), a.empresa ? ", " + a.empresa : "");
    if (a.cliente) quem.append(el("span", "av-selo", "Cliente confirmado"));
    n.append(estrelas(a.nota), el("p", "av-texto", a.texto), quem);
    if (a.resposta) { var r = el("div", "av-resposta"); r.append(el("b", "", "Resposta da Loop Web"), el("p", "", a.resposta)); n.append(r); }
    return n;
  }
  function desenhar(d) {
    lista.replaceChildren(); topo.hidden = !d.total;
    if (d.total) {
      topo.replaceChildren(el("b", "", d.media.toLocaleString("pt-BR", { minimumFractionDigits: 1 })), estrelas(d.media), el("span", "", d.total === 1 ? "1 avaliação" : d.total + " avaliações"));
      d.lista.slice(0, 4).forEach(function (a) { lista.append(item(a)); });
      if (d.lista.length > 4) { var b = el("button", "av-mais", "Ver mais avaliações"); b.type = "button"; b.addEventListener("click", function () { b.remove(); d.lista.slice(4).forEach(function (a) { lista.append(item(a)); }); }); lista.append(b); }
    } else lista.append(el("p", "av-vazia", "Ainda não temos avaliações publicadas aqui. A sua pode ser a primeira."));
    secao.hidden = false; document.getElementById("av-link").hidden = false;
  }
  function carregar() {
    return pedido = pedido || fetch(SERVIDOR + "/api/avaliacoes").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(desenhar).catch(function () { /* servidor sem avaliações: a seção continua escondida */ });
  }
  function peloLink() { if (/^#avalia(r|coes)$/.test(location.hash)) carregar().then(function () { var alvo = document.getElementById(location.hash.slice(1)); if (alvo && !secao.hidden) requestAnimationFrame(function () { alvo.scrollIntoView(); }); }); }
  var vigia = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { vigia.disconnect(); carregar(); } }, { rootMargin: "1500px" });
  vigia.observe(document.getElementById("preco")); addEventListener("hashchange", peloLink); peloLink();

  function pintar(n) { notas.forEach(function (r, i) { r.parentNode.classList.toggle("cheia", i < n); }); }
  function escolhida() { return notas.findIndex(function (r) { return r.checked; }) + 1; }
  notas.forEach(function (r, i) {
    r.addEventListener("change", function () { pintar(i + 1); saida.textContent = r.parentNode.querySelector("b").textContent; });
    r.parentNode.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") pintar(i + 1); });
    r.parentNode.addEventListener("pointerleave", function () { pintar(escolhida()); });
  });
  form.addEventListener("submit", function (ev) {
    ev.preventDefault(); var f = form.elements, nota = escolhida(), botao = form.querySelector("button");
    var falta = !nota ? [notas[0], "Escolha de 1 a 5 estrelas."] : !f.nome.value.trim() ? [f.nome, "Escreva seu nome."] : f.texto.value.trim().length < 10 ? [f.texto, "Conte um pouco mais, com pelo menos 10 letras."] : !f.aceite.checked ? [f.aceite, "Marque a caixinha para a gente poder publicar."] : null;
    if (falta) { erro.textContent = falta[1]; falta[0].focus(); return; }
    var opcoes = { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nota: nota, nome: f.nome.value, empresa: f.empresa.value, texto: f.texto.value, aceite: true, site: f.site.value }) };
    try { var c = JSON.parse(localStorage.getItem("loopweb-chat")); if (c) opcoes.headers.Authorization = "Bearer " + c.id + "." + c.chave; } catch (e) { /* sem conversa neste aparelho */ }
    botao.disabled = true; erro.textContent = "";
    fetch(SERVIDOR + "/api/avaliacoes", opcoes).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.erro || "Não deu certo agora. Tente de novo."); }); }, function () { throw new Error("Sem conexão. O que você escreveu continua aqui, tente de novo."); })
      .then(function () { var h = el("h3", "", "Avaliação enviada. Obrigado!"); h.tabIndex = -1; form.replaceChildren(h, el("p", "", "Nossa equipe lê cada avaliação antes de publicar. A sua aparece aqui depois disso.")); h.focus(); })
      .catch(function (e) { botao.disabled = false; erro.textContent = e.message; });
  });
})();
