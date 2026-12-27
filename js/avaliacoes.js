/* Avaliações da Loop Web: mostra as publicadas e envia novas para o painel. A seção só aparece se o servidor responder. */
(function () {
  "use strict";
  var SERVIDOR = window.loopServidor, secao = document.getElementById("avaliacoes"), form = document.getElementById("avaliar"); if (!SERVIDOR || !secao) return;
  var lista = document.getElementById("av-lista"), topo = document.getElementById("av-media"), erro = document.getElementById("av-erro"), saida = document.getElementById("av-nota"), notas = [].slice.call(form.querySelectorAll('[name="nota"]')), pedido = null, convite = null, FEITA = "loopweb-avaliou";
  function jaAvaliou() { try { return localStorage.getItem(FEITA) === "1"; } catch (e) { return false; } }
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
      d.lista.slice(0, 5).forEach(function (a) { lista.append(item(a)); });
    }
    convidar(d.total); lista.append(convite);
    if (d.lista && d.lista.length > 5) { var b = el("button", "av-mais", "Ver mais avaliações"); b.type = "button"; b.addEventListener("click", function () { b.remove(); d.lista.slice(5).forEach(function (a) { convite.before(item(a)); }); }); lista.after(b); }
    secao.hidden = false; ["av-link", "av-menu", "av-hero"].forEach(function (id) { var n = document.getElementById(id); if (n) n.hidden = false; });
    // A média só vai para o topo da página com 3 avaliações ou mais; com menos, ela não diz nada
    if (d.total >= 3) { var h = document.getElementById("av-hero"); h.replaceChildren(estrelas(d.media), el("b", "", d.media.toLocaleString("pt-BR", { minimumFractionDigits: 1 })), " em " + d.total + " avaliações"); }
    if (d.notas) { var linha = el("p", "av-rapidas"); linha.append(estrelas(d.notas.media), d.notas.media.toLocaleString("pt-BR", { minimumFractionDigits: 1 }) + " de 5 em " + (d.notas.total === 1 ? "1 nota rápida de visitante" : d.notas.total + " notas rápidas de visitantes")); lista.before(linha); }
    if (!jaAvaliou()) ligarBotao("notas" in d);
  }
  // Último cartão da lista: chama o cliente para avaliar e abre o formulário
  function convidar(total) {
    convite = el("div", "av-convite"); if (jaAvaliou()) { convite.append(el("h3", "", "Obrigado pela sua avaliação!"), el("p", "", "Ela ajuda outras empresas a escolher.")); return; }
    var b = el("button", "", "Escrever avaliação"); b.type = "button"; b.addEventListener("click", function () { abrirForm(); notas[0] && notas[0].focus({ preventScroll: true }); });
    convite.append(el("h3", "", total ? "Já fez seu site com a gente?" : "Seja o primeiro a avaliar"), el("p", "", "Conte como foi, com sinceridade. Leva 1 minuto."), b);
  }
  function abrirForm() { form.hidden = false; form.scrollIntoView({ block: "start" }); }
  function carregar() {
    return pedido = pedido || fetch(SERVIDOR + "/api/avaliacoes").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(desenhar).catch(function () { /* servidor sem avaliações: a seção continua escondida */ });
  }
  function peloLink() { if (/^#avalia(r|coes)$/.test(location.hash)) carregar().then(function () { if (location.hash === "#avaliar") form.hidden = false; var alvo = document.getElementById(location.hash.slice(1)); if (alvo && !secao.hidden) requestAnimationFrame(function () { alvo.scrollIntoView(); }); }); }
  // Botão flutuante acima do "Fale com a gente": some quando o formulário está na tela e depois que a pessoa avalia
  var flutuante = null, caixa = null, envio = null;
  function daConversa(h) { try { var c = JSON.parse(localStorage.getItem("loopweb-chat")); if (c) h.Authorization = "Bearer " + c.id + "." + c.chave; } catch (e) { /* sem conversa neste aparelho */ } return h; }
  // Nota rápida: tocou na estrela, enviou. Há 1 segundo para trocar se o dedo errar.
  function abrirNota(aberta) {
    if (!caixa) return; caixa.hidden = !aberta; flutuante && flutuante.setAttribute("aria-expanded", String(aberta));
    if (aberta) caixa.querySelector("button").focus();
  }
  function criarNota() {
    caixa = el("div", "av-caixa"); caixa.id = "av-caixa"; caixa.hidden = true; caixa.setAttribute("role", "dialog"); caixa.setAttribute("aria-label", "Dar uma nota para a Loop Web");
    var titulo = el("p", "av-pergunta", "Que nota você dá para a Loop Web?"), linha = el("div", "av-toque"), aviso = el("p", "av-aviso"), texto = el("a", "av-escrever", "Prefiro escrever um comentário"); aviso.setAttribute("role", "status"); texto.href = "#avaliar";
    var botoes = [1, 2, 3, 4, 5].map(function (n) {
      var b = el("button", "", "★"); b.type = "button"; b.setAttribute("aria-label", n === 1 ? "1 estrela" : n + " estrelas");
      b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !envio) acender(n); });
      b.addEventListener("click", function () { acender(n); clearTimeout(envio); aviso.textContent = (n === 1 ? "1 estrela" : n + " estrelas") + ", enviando…"; envio = setTimeout(function () { mandar(n); }, 1000); });
      return b;
    });
    function acender(n) { botoes.forEach(function (b, i) { b.classList.toggle("cheia", i < n); }); }
    linha.addEventListener("pointerleave", function () { if (!envio) acender(0); });
    function mandar(n) {
      botoes.forEach(function (b) { b.disabled = true; });
      fetch(SERVIDOR + "/api/notas", { method: "POST", headers: daConversa({ "Content-Type": "application/json" }), body: JSON.stringify({ nota: n }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (r.status === 409) return "Você já avaliou. Obrigado!"; if (!r.ok) throw new Error(d.erro || "Não deu certo agora. Tente de novo."); return "Obrigado pela sua nota!"; }); }, function () { throw new Error("Sem conexão. Tente de novo."); })
        .then(function (t) { var pronta = caixa; caixa = null; encerrar("Você já avaliou a Loop Web. Obrigado!"); titulo.textContent = t; aviso.remove(); texto.remove(); pronta.hidden = false; setTimeout(function () { pronta.remove(); }, 3500); })
        .catch(function (e) { envio = null; acender(0); botoes.forEach(function (b) { b.disabled = false; }); aviso.textContent = e.message; });
    }
    texto.addEventListener("click", function (e) { abrirNota(false); e.preventDefault(); abrirForm(); });
    caixa.addEventListener("keydown", function (e) { if (e.key === "Escape") { abrirNota(false); flutuante.focus(); } });
    document.addEventListener("pointerdown", function (e) { if (caixa && !caixa.hidden && !caixa.contains(e.target) && !flutuante.contains(e.target)) abrirNota(false); });
    linha.append.apply(linha, botoes); caixa.append(titulo, linha, aviso, texto); document.body.append(caixa);
  }
  function ligarBotao(rapida) {
    flutuante = el("button", "av-abrir"); flutuante.type = "button"; flutuante.setAttribute("aria-expanded", "false"); flutuante.setAttribute("aria-controls", "av-caixa"); var estrela = el("span", "", "★"); estrela.setAttribute("aria-hidden", "true"); flutuante.append(estrela, "Avaliar");
    flutuante.addEventListener("click", function () { if (rapida) abrirNota(caixa.hidden); else abrirForm(); }); // servidor ainda sem nota rápida: leva ao formulário
    if (rapida) criarNota(); document.body.append(flutuante);
    new IntersectionObserver(function (e) { if (!flutuante) return; flutuante.hidden = e[e.length - 1].isIntersecting; if (flutuante.hidden) abrirNota(false); }).observe(form);
  }
  // Cada pessoa avalia uma vez: o formulário dá lugar ao agradecimento
  function encerrar(titulo, foco) {
    try { localStorage.setItem(FEITA, "1"); } catch (e) { /* vale só nesta visita */ }
    clearTimeout(envio); if (caixa) { caixa.remove(); caixa = null; }
    if (flutuante) { flutuante.remove(); flutuante = null; }
    if (convite) { var velho = convite; convidar(1); velho.replaceWith(convite); }
    var h = el("h3", "", titulo); h.tabIndex = -1; form.replaceChildren(h, el("p", "", "Nossa equipe lê cada avaliação antes de publicar. Para corrigir ou tirar a sua, fale com a gente no chat.")); if (foco) h.focus();
  }
  if (jaAvaliou()) encerrar("Você já avaliou a Loop Web. Obrigado!");
  carregar(); addEventListener("hashchange", peloLink); peloLink();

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
    var opcoes = { method: "POST", headers: daConversa({ "Content-Type": "application/json" }), body: JSON.stringify({ nota: nota, nome: f.nome.value, empresa: f.empresa.value, texto: f.texto.value, aceite: true, site: f.site.value }) };
    botao.disabled = true; erro.textContent = "";
    fetch(SERVIDOR + "/api/avaliacoes", opcoes).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (r.status === 409) return "Você já avaliou a Loop Web. Obrigado!"; if (!r.ok) throw new Error(d.erro || "Não deu certo agora. Tente de novo."); return "Avaliação enviada. Obrigado!"; }); }, function () { throw new Error("Sem conexão. O que você escreveu continua aqui, tente de novo."); })
      .then(function (titulo) { encerrar(titulo, true); })
      .catch(function (e) { botao.disabled = false; erro.textContent = e.message; });
  });
})();
