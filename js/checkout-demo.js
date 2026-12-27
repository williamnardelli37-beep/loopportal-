/* Checkout de demonstração: tudo acontece no navegador, sem cobrança e sem envio de dados. */
(function () {
  "use strict";
  var raiz = document.getElementById("demo-checkout"); if (!raiz) return;
  var loja = raiz.querySelector("[data-loja]"), painel = raiz.querySelector("[data-painel]");
  var PRODUTOS = [{ id: "caneca", nome: "Caneca de cerâmica", preco: 5900, estoque: 12 }, { id: "vela", nome: "Vela de lavanda", preco: 4200, estoque: 8 }];
  var FORMAS = { pix: "Pix", cartao: "Cartão de crédito", boleto: "Boleto" };
  var carrinho = { caneca: 1, vela: 1 }, forma = "pix", vezes = 1, pedidos = [], numero = 1042;

  function reais(c) { return (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
  function el(tag, classe, texto) { var n = document.createElement(tag); if (classe) n.className = classe; if (texto != null) n.textContent = texto; for (var i = 3; i < arguments.length; i++) n.appendChild(arguments[i]); return n; }
  function botao(texto, classe, acao) { var b = el("button", classe, texto); b.type = "button"; b.addEventListener("click", acao); return b; }
  function total() { return PRODUTOS.reduce(function (s, p) { return s + p.preco * carrinho[p.id]; }, 0); }
  function tela(titulo, passo) {
    loja.replaceChildren(el("div", "dl-barra", null, el("b", "", "Ateliê Exemplo"), el("span", "", passo)), el("h4", "", titulo));
  }
  function linhaTotal() { return el("p", "dl-total", null, el("span", "", "Total"), el("b", "", reais(total()))); }

  function telaCarrinho(foco) {
    tela("Seu carrinho", "1 de 3");
    PRODUTOS.forEach(function (p) {
      function mudar(d) { return function () { carrinho[p.id] = Math.max(0, Math.min(5, carrinho[p.id] + d)); telaCarrinho(p.id + d); }; }
      var menos = botao("−", "dl-qtd", mudar(-1)), mais = botao("+", "dl-qtd", mudar(1));
      menos.setAttribute("aria-label", "Tirar uma " + p.nome); mais.setAttribute("aria-label", "Colocar mais uma " + p.nome);
      menos.disabled = !carrinho[p.id]; mais.disabled = carrinho[p.id] === 5; menos.dataset.f = p.id + -1; mais.dataset.f = p.id + 1;
      loja.appendChild(el("div", "dl-item", null, el("div", "", null, el("strong", "", p.nome), el("small", "", reais(p.preco))), el("div", "dl-contador", null, menos, el("span", "", carrinho[p.id]), mais)));
    });
    var seguir = botao("Ir para o pagamento", "btn buy dl-ir", function () { telaPagamento(true); }); seguir.disabled = !total();
    loja.append(linhaTotal(), seguir);
    if (foco) { var b = loja.querySelector('[data-f="' + foco + '"]'); if (b) (b.disabled ? loja.querySelector(".dl-qtd:not(:disabled)") : b).focus(); }
  }

  // Desenho que lembra um QR Code, mas não é um código que funcione
  function desenhoPix() {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), d = "", semente = 7;
    for (var y = 0; y < 21; y++) for (var x = 0; x < 21; x++) { semente = (semente * 1103515245 + 12345) % 2147483648; if (semente / 2147483648 > .52) d += "M" + x + " " + y + "h1v1h-1z"; }
    s.setAttribute("viewBox", "0 0 21 21"); s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(ns, "path"); p.setAttribute("d", d); s.appendChild(p);
    return el("div", "dl-qr", null, s, el("span", "", "EXEMPLO"));
  }
  function telaPagamento(entrou) {
    tela("Como quer pagar?", "2 de 3");
    var formas = el("div", "dl-formas"); formas.setAttribute("role", "group"); formas.setAttribute("aria-label", "Forma de pagamento");
    Object.keys(FORMAS).forEach(function (f) {
      var b = botao(FORMAS[f], "", function () { forma = f; telaPagamento(); loja.querySelector('[aria-pressed="true"]').focus(); });
      b.setAttribute("aria-pressed", String(f === forma)); formas.appendChild(b);
    });
    var corpo = el("div", "dl-forma");
    if (forma === "pix") corpo.append(desenhoPix(), el("p", "", "Na loja de verdade, seu cliente aponta a câmera do banco ou copia o código. A confirmação chega na hora."));
    if (forma === "cartao") {
      corpo.classList.add("coluna");
      [["Número do cartão", "0000 0000 0000 0000"], ["Nome no cartão", "CLIENTE EXEMPLO"], ["Validade e código", "00/00   000"]].forEach(function (c) { corpo.appendChild(el("p", "dl-campo", null, el("small", "", c[0]), el("span", "", c[1]))); });
      var sel = el("select"); [1, 2, 3].forEach(function (n) { sel.appendChild(new Option(n + "x de " + reais(Math.ceil(total() / n)), n, n === vezes, n === vezes)); });
      sel.addEventListener("change", function () { vezes = Number(sel.value); });
      corpo.append(el("label", "dl-campo", null, el("small", "", "Parcelas"), sel), el("p", "dl-nota", "Os dados já vêm preenchidos com um exemplo. Nunca digite um cartão real em uma demonstração."));
    }
    if (forma === "boleto") corpo.append(el("div", "dl-barras"), el("p", "", "O cliente recebe o boleto e paga no banco. O pedido só é liberado depois da compensação."));
    var pagar = botao(forma === "boleto" ? "Simular boleto" : "Simular pagamento", "btn buy dl-ir", function () { processar(); }); pagar.setAttribute("data-pagar-demo", "");
    loja.append(formas, corpo, linhaTotal(), pagar, botao("Voltar ao carrinho", "dl-voltar", function () { telaCarrinho(); loja.querySelector(".dl-ir").focus(); }));
    if (entrou) formas.querySelector('[aria-pressed="true"]').focus();
  }
  function processar() {
    var pago = forma !== "boleto";
    tela(pago ? "Confirmando o pagamento…" : "Gerando o boleto…", "3 de 3");
    loja.appendChild(el("div", "dl-espera"));
    setTimeout(function () {
      var n = numero++;
      PRODUTOS.forEach(function (p) { p.estoque -= carrinho[p.id]; if (p.estoque < 5) p.estoque += 12; });
      pedidos.unshift({ n: n, valor: total(), forma: FORMAS[forma] + (forma === "cartao" && vezes > 1 ? " em " + vezes + "x" : ""), pago: pago });
      desenharPainel(true);
      tela(pago ? "Pagamento aprovado" : "Boleto gerado", "3 de 3");
      var novo = botao("Testar de novo", "btn buy dl-ir", function () { carrinho = { caneca: 1, vela: 1 }; vezes = 1; telaCarrinho(); loja.querySelector(".dl-qtd").focus(); });
      loja.append(el("p", "dl-ok", "Pedido " + n + " no valor de " + reais(total()) + ". " + (pago ? "Seu cliente vê esta tela, e o pedido já aparece no seu sistema." : "No seu sistema, o pedido fica aguardando até o banco confirmar.")), el("p", "dl-nota", "Isto foi uma simulação. Nenhum dinheiro saiu ou entrou."), novo);
      novo.focus({ preventScroll: true });
    }, 1300);
  }
  function desenharPainel(chegou) {
    painel.replaceChildren();
    if (!pedidos.length) painel.appendChild(el("p", "dp-vazio", "Finalize a compra e veja o pedido chegar aqui."));
    pedidos.slice(0, 3).forEach(function (p, i) {
      painel.appendChild(el("div", "dp-pedido" + (chegou && !i ? " novo" : ""), null, el("div", "", null, el("strong", "", "Pedido " + p.n), el("small", "", p.forma)), el("div", "dp-valor", null, el("b", "", reais(p.valor)), el("small", p.pago ? "pago" : "aguarda", p.pago ? "Pago" : "Aguardando"))));
    });
    var pagos = pedidos.filter(function (p) { return p.pago; }).reduce(function (s, p) { return s + p.valor; }, 0);
    painel.append(el("p", "dp-linha", null, el("span", "", "Recebido hoje"), el("b", "", reais(pagos))));
    PRODUTOS.forEach(function (p) { painel.append(el("p", "dp-linha", null, el("span", "", "Estoque: " + p.nome), el("b", "", p.estoque))); });
  }
  telaCarrinho(); desenharPainel();
})();
