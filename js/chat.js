/* Chat da Loop Web. O endereço do servidor é preenchido pelo publicador. */
(function () {
  "use strict";
  var SERVIDOR = "https://loopweb-chat.williamnardelli37.workers.dev";
  var GUARDA = "loopweb-chat";
  // Identificadores públicos do Google e do Firebase (não são senhas)
  var GOOGLE_ID = "720219172228-gmn4498m7lv71lvvnp3s7ps9vv4k377n.apps.googleusercontent.com";
  var FIREBASE_CHAVE = "AIzaSyC4Omy3t7BvhFgv6zO3zz6lDOMmEoACuik";

  var NECESSIDADES = [
    { rotulo: "Mostrar minha empresa", plano: "Portfólio", preco: "R$ 49,90" },
    { rotulo: "Vender pela internet", plano: "Vendas", preco: "R$ 119,90" },
    { rotulo: "Organizar loja com equipe", plano: "Empresarial", preco: "R$ 299,90" },
    { rotulo: "Ainda não sei", plano: "", preco: "" }
  ];

  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (local) SERVIDOR = "http://localhost:8787";

  if (!SERVIDOR) return;
  window.loopServidor = SERVIDOR;

  var sessao = ler(), escolha = null, origem = "botão flutuante";
  var ultimoId = 0, soquete = null, espera = 1000, pulso = null, religar = null, naoLidas = 0, vistos = {};

  function ler() { try { return JSON.parse(localStorage.getItem(GUARDA)) || null; } catch (e) { return null; } }
  function guardarConta(v) {
    conta = v; atualizarEntrar();
    try { if (v) localStorage.setItem("loopweb-conta", JSON.stringify(v)); else localStorage.removeItem("loopweb-conta"); } catch (e) { /* vale só nesta visita */ }
  }
  function guardar(v) {
    sessao = v;
    try { if (v) localStorage.setItem(GUARDA, JSON.stringify(v)); else localStorage.removeItem(GUARDA); } catch (e) { /* vale só nesta visita */ }
  }
  function el(tag, props) {
    var n = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === "texto") n.textContent = props[k];
      else if (k in n && k !== "list") n[k] = props[k];
      else n.setAttribute(k, props[k]);
    });
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) n.appendChild(arguments[i]);
    return n;
  }
  function credencial() { return sessao.id + "." + sessao.chave; }

  function pedir(caminho, corpo, passe) {
    var opcoes = { headers: {} };
    if (passe || sessao) opcoes.headers.Authorization = "Bearer " + (passe || credencial());
    if (corpo) { opcoes.method = "POST"; opcoes.headers["Content-Type"] = "application/json"; opcoes.body = JSON.stringify(corpo); }
    return fetch(SERVIDOR + caminho, opcoes).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.ok) return d;
        var e = new Error(d.erro || "Não deu certo agora."); e.status = r.status; throw e;
      });
    });
  }

  /* ---------- login com Google ---------- */
  var conta = null, googlePronto = false, googlePagina = document.querySelector("#entrar [data-google]"), scriptGoogle = null, caixaGoogle = el("div", { className: "lwc-google", hidden: true });
  function carregarGoogle() {
    return scriptGoogle = scriptGoogle || new Promise(function (ok, falha) {
      var s = el("script", { src: "https://accounts.google.com/gsi/client", async: true });
      s.onload = ok; s.onerror = function () { scriptGoogle = null; falha(); };
      document.head.appendChild(s);
    });
  }
  function prepararGoogle() {
    if (conta) return;
    carregarGoogle().then(function () {
      if (!googlePronto) { google.accounts.id.initialize({ client_id: GOOGLE_ID, callback: entrou, ux_mode: "popup" }); googlePronto = true; }
      caixaGoogle.replaceChildren(); caixaGoogle.hidden = false;
      if (caixaGoogle.parentNode) caixaGoogle.parentNode.hidden = false;
      var estilo = { theme: "outline", size: "large", text: "signin_with", shape: "pill", width: 300, locale: "pt-BR" };
      google.accounts.id.renderButton(caixaGoogle, estilo);
      if (googlePagina) { googlePagina.replaceChildren(); google.accounts.id.renderButton(googlePagina, estilo); avisoLogin(""); }
    }).catch(function () { caixaGoogle.hidden = true; avisoLogin("O login do Google não carregou. Verifique a internet ou um bloqueador de anúncios e recarregue a página."); });
  }
  // Firebase Authentication: troca a confirmação do Google por um login do projeto Loop Web
  function firebase(endereco, corpo, tipo) {
    return fetch("https://" + endereco + "?key=" + FIREBASE_CHAVE, { method: "POST", headers: { "Content-Type": tipo }, body: corpo }).then(function (r) {
      if (!r.ok) { var e = new Error("O Firebase não confirmou o login. Tente de novo."); e.status = r.status; throw e; }
      return r.json();
    });
  }
  function entrou(r) {
    avisoLogin("Entrando…");
    firebase("identitytoolkit.googleapis.com/v1/accounts:signInWithIdp", JSON.stringify({
      postBody: "id_token=" + encodeURIComponent(r.credential) + "&providerId=google.com", requestUri: location.origin, returnSecureToken: true, returnIdpCredential: false
    }), "application/json").then(function (u) {
      guardarConta({ nome: u.displayName || u.email.split("@")[0], email: u.email, renovar: u.refreshToken });
      return ligarConta(u.idToken);
    }).then(function (d) {
      caixaGoogle.hidden = true; avisoLogin("");
      if (d && d.id) abrirSessao(d); else if (!sessao) { if (escolha) telaDados(); else telaEscolha(); }
      if (location.hash === "#entrar") mostrarPagina();
    }).catch(function (e) {
      var texto = e.status ? e.message : "Sem conexão. Verifique a internet e tente de novo.";
      avisoLogin(texto);
      var a = corpoChat.querySelector(".lwc-erro"); if (a) a.textContent = texto;
    });
  }
  // Apresenta o login ao servidor do chat. Se ele estiver fora do ar, a pessoa continua conectada e tentamos depois.
  function ligarConta(comprovante) {
    return pedir("/api/google", { credencial: comprovante }).then(function (d) {
      guardarConta({ passe: d.passe, nome: d.nome, email: d.email }); return d;
    }, function (e) { if (e.status === 401) { guardarConta(null); throw e; } return null; });
  }
  function retomarConta() {
    return firebase("securetoken.googleapis.com/v1/token", "grant_type=refresh_token&refresh_token=" + encodeURIComponent(conta.renovar), "application/x-www-form-urlencoded")
      .then(function (t) { return ligarConta(t.id_token); }, function (e) { if (e.status === 400) { guardarConta(null); throw e; } return null; });
  }
  function abrirSessao(d) {
    guardar({ id: d.id, chave: d.chave });
    telaConversa(); receber(d.mensagens); mostrarPasso(d.passo); mostrarPresenca(d.online); conectar();
  }

  /* ---------- estrutura ---------- */
  var contador = el("b", { className: "lwc-n", hidden: true });
  var abrir = el("button", { type: "button", className: "lwc-abrir", "aria-expanded": "false", "aria-controls": "lwc" }, el("span", { texto: "Fale com a gente" }), contador);
  var estado = el("p", { className: "lwc-estado", texto: "Deixe sua mensagem" });
  var fechar = el("button", { type: "button", className: "lwc-fechar", "aria-label": "Fechar chat", texto: "×" });
  var corpoChat = el("div", { className: "lwc-corpo" });
  var caixa = el("div", { id: "lwc", className: "lwc", role: "dialog", "aria-label": "Chat com a Loop Web", hidden: true },
    el("div", { className: "lwc-topo" }, el("div", {}, el("strong", { texto: "Loop Web" }), estado), fechar), corpoChat);

  function mostrarPresenca(online) {
    estado.textContent = online ? "Equipe online agora" : "Deixe sua mensagem, respondemos assim que der";
    estado.classList.toggle("on", !!online);
  }
  function atualizarContador() { contador.hidden = !naoLidas; contador.textContent = naoLidas; }

  /* ---------- tela de login (#entrar) ---------- */
  var pagina = document.getElementById("entrar"), depoisDoLogin = false;
  var SITUACAO = { novo: "Recebido", conversando: "Em atendimento", previa: "Prévia enviada", negociando: "Em conversa", fechado: "Site contratado", perdido: "Encerrado" };
  function parte(nome) { return pagina.querySelector("[data-" + nome + "]"); }
  function avisoLogin(t) { if (pagina) parte("aviso").textContent = t; }
  function atualizarEntrar() {
    document.querySelectorAll('.navr a[href="#entrar"]').forEach(function (b) { b.textContent = conta ? "Minha conta" : "Entrar"; });
    if (!pagina) return;
    parte("fora").hidden = !!conta; parte("dentro").hidden = !conta;
    if (conta) { parte("nome").textContent = "Olá, " + conta.nome.split(" ")[0]; parte("email").textContent = conta.email; }
  }
  function mostrarPagina() {
    if (!pagina || location.hash !== "#entrar") return;
    atualizarEntrar();
    if (conta) return carregarConta();
    avisoLogin("Carregando o login do Google…");
    prepararGoogle();
  }
  function carregarConta() {
    var lista = parte("lista");
    if (!conta.passe) {
      retomarConta().then(function (d) {
        if (d) return mostrarPagina();
        lista.replaceChildren(el("p", { className: "conta-vazia", texto: "Você entrou. Não conseguimos carregar seus pedidos agora. Para falar com a gente, use o chat." }));
      }, mostrarPagina);
      return;
    }
    pedir("/api/conta", null, conta.passe).then(function (d) {
      lista.replaceChildren();
      if (!d.conversas.length) lista.appendChild(el("p", { className: "conta-vazia", texto: "Você ainda não tem pedidos. Conte o que precisa e receba uma prévia grátis do seu site." }));
      d.conversas.forEach(function (c) {
        var abrirBt = el("button", { type: "button", className: "btn buy", texto: "Abrir conversa" });
        abrirBt.addEventListener("click", function () {
          abrirBt.disabled = true;
          pedir("/api/conta/abrir", { id: c.id }, conta.passe).then(function (r) { abrirSessao(r); if (caixa.hidden) alternar(true); })
            .catch(function (e) { lista.appendChild(el("p", { className: "conta-erro", role: "alert", texto: e.status ? e.message : "Sem conexão. Tente de novo." })); })
            .then(function () { abrirBt.disabled = false; });
        });
        lista.appendChild(el("article", { className: "conta-item" }, el("div", {},
          el("h2", { texto: c.empresa || "Seu pedido" }),
          el("p", { texto: (c.perguntas ? "Faltam respostas para enviar o pedido" : SITUACAO[c.etapa]) + (c.plano ? ", plano " + c.plano : "") + ", desde " + new Date(c.criado).toLocaleDateString("pt-BR") })), abrirBt));
      });
      if (depoisDoLogin && d.conversas.length) { depoisDoLogin = false; lista.querySelector("button").click(); }
    }).catch(function (e) {
      if (e.status === 401) { guardarConta(null); mostrarPagina(); return; }
      lista.replaceChildren(el("p", { className: "conta-erro", role: "alert", texto: "Não consegui carregar seus pedidos. Recarregue a página." }));
    });
  }
  if (pagina) {
    parte("nova").addEventListener("click", function () { if (sessao) encerrada(); origem = "minha conta"; alternar(true); telaEscolha(); });
    parte("sair").addEventListener("click", function () {
      var passe = conta.passe;
      if (sessao) pedir("/api/sair", {}).catch(function () {});
      if (passe) pedir("/api/conta/sair", {}, passe).catch(function () {});
      if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
      guardarConta(null); if (!caixa.hidden) alternar(false); encerrada(); mostrarPagina();
    });
  }
  addEventListener("hashchange", mostrarPagina);

  /* ---------- 1. o que a pessoa precisa ---------- */
  function telaEscolha() {
    corpoChat.replaceChildren();
    var opcoes = el("div", { className: "lwc-opcoes" });
    NECESSIDADES.forEach(function (n) {
      var b = el("button", { type: "button", texto: n.rotulo });
      b.addEventListener("click", function () { escolha = n; telaDados(); });
      opcoes.appendChild(b);
    });
    corpoChat.appendChild(el("div", { className: "lwc-passo" },
      el("h2", { texto: "O que você quer resolver?" }),
      el("p", { texto: conta ? "Você entrou como " + conta.email + "." : "Você recebe uma prévia do site antes de pagar. Se não gostar, não paga nada." }), opcoes,
      conta ? null : el("div", { className: "lwc-ja", hidden: caixaGoogle.hidden }, el("p", { texto: "Já conversou com a gente? Entre para continuar." }), caixaGoogle),
      el("p", { className: "lwc-erro", role: "alert" })));
    var primeiro = opcoes.querySelector("button"); if (!caixa.hidden) primeiro.focus();
  }

  /* ---------- 2. contato ---------- */
  function campo(rotulo, props) { return el("label", {}, el("span", { texto: rotulo }), el(props.linhas ? "textarea" : "input", props)); }
  function telaDados() {
    corpoChat.replaceChildren();
    var aviso = el("p", { className: "lwc-erro", role: "alert" });
    var aceite = el("label", { className: "lwc-aceite" }, el("input", { type: "checkbox", name: "aceite", required: true }),
      el("span", {}, document.createTextNode("Aceito que a Loop Web use estes dados para me responder. "), el("a", { href: "#privacidade", texto: "Política de Privacidade" })));
    var enviar = el("button", { type: "submit", className: "lwc-enviar", texto: "Começar conversa" });
    var voltar = el("button", { type: "button", className: "lwc-voltar", texto: "‹ Voltar" });
    voltar.addEventListener("click", telaEscolha);
    var form = el("form", { className: "lwc-passo", noValidate: true }, voltar,
      el("h2", { texto: escolha.plano ? "O plano " + escolha.plano + " combina com isso" : "A gente ajuda você a escolher" }),
      el("p", { texto: escolha.plano ? escolha.preco + " por mês, mais R$ 100 por ano de manutenção. A prévia é grátis." : "Conte um pouco do seu negócio. A prévia é grátis." }),
      conta ? el("p", { className: "lwc-conta", texto: "Entrou como " + conta.email }) : el("div", { className: "lwc-ja", hidden: caixaGoogle.hidden }, caixaGoogle, el("p", { texto: "ou preencha seus dados" })),
      campo("Seu nome", { name: "nome", autocomplete: "name", maxLength: 80, required: true, value: conta ? conta.nome : "" }),
      campo(conta && conta.passe ? "Telefone com DDD (opcional)" : "Telefone com DDD", { name: "whatsapp", type: "tel", inputMode: "tel", autocomplete: "tel", maxLength: 20, placeholder: "(54) 99999-9999", required: !(conta && conta.passe) }),
      conta ? null : campo("E-mail para receber a resposta (opcional)", { name: "email", type: "email", autocomplete: "email", maxLength: 200, placeholder: "voce@exemplo.com" }),
      campo("O que sua empresa faz?", { name: "negocio", maxLength: 160, placeholder: "Ex.: barbearia no centro" }),
      campo("Quer contar mais? (opcional)", { name: "mensagem", linhas: true, rows: 2, maxLength: 2000 }),
      el("input", { name: "site", className: "lwc-isca", tabIndex: -1, autocomplete: "off", "aria-hidden": "true" }),
      aceite, aviso, enviar);

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = form.elements;
      var falta = !f.nome.value.trim() ? [f.nome, "Escreva seu nome."]
        : (!(conta && conta.passe) || f.whatsapp.value.trim()) && f.whatsapp.value.replace(/\D/g, "").length < 10 ? [f.whatsapp, "Confira o telefone com DDD."]
        : !conta && f.email.value.trim() && !f.email.validity.valid ? [f.email, "Confira o e-mail."]
        : !f.aceite.checked ? [f.aceite, "Marque a caixinha para a gente poder responder."] : null;
      if (falta) { aviso.textContent = falta[1]; falta[0].focus(); return; }
      var dados = { nome: f.nome.value, whatsapp: f.whatsapp.value, email: conta ? conta.email : f.email.value.trim(), negocio: f.negocio.value, mensagem: f.mensagem.value, plano: escolha.plano, origem: origem, passe: conta && conta.passe || "", visita: window.loopVisita || "", aceite: true, site: f.site.value };
      enviar.disabled = true; aviso.textContent = "";
      pedir("/api/conversas", dados).then(function (d) {
        abrirSessao(d);
      }).catch(function (e) {
        enviar.disabled = false;
        if (e.status === 401) { guardarConta(null); telaDados(); prepararGoogle(); corpoChat.querySelector(".lwc-erro").textContent = e.message; return; }
        aviso.textContent = e.status ? e.message : "Sem conexão com o chat. O que você escreveu continua aqui, tente de novo.";
      });
    });
    corpoChat.appendChild(form);
    form.elements.nome.focus();
  }

  /* ---------- 3. conversa ---------- */
  var lista = null, caixaPasso = null;
  // Botões das perguntas automáticas
  function mostrarPasso(p) {
    if (!caixaPasso) return;
    caixaPasso.replaceChildren(); caixaPasso.hidden = !p;
    if (!p) return;
    var marcadas = [], opcoes = el("div", { className: "lwc-chips" });
    (p.opcoes || []).forEach(function (o) {
      var b = el("button", { type: "button", texto: o });
      if (p.varias) b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        if (!p.varias) return mandar(o);
        var i = marcadas.indexOf(o); if (i < 0) marcadas.push(o); else marcadas.splice(i, 1);
        b.setAttribute("aria-pressed", String(i < 0)); seguir.disabled = !marcadas.length;
      });
      opcoes.appendChild(b);
    });
    if (p.pular) { var pular = el("button", { type: "button", texto: p.pular }); pular.addEventListener("click", function () { mandar(p.pular); }); opcoes.appendChild(pular); }
    var seguir = el("button", { type: "button", className: "lwc-enviar", texto: "Continuar", disabled: true, hidden: !p.varias });
    seguir.addEventListener("click", function () { mandar(marcadas.join(", ")); });
    var pessoa = el("button", { type: "button", className: "lwc-pessoa", texto: "Falar com uma pessoa" });
    pessoa.addEventListener("click", function () { travar(true); pedir("/api/pessoa", {}).then(sincronizar).catch(falhou); });
    caixaPasso.append(opcoes, seguir, pessoa);
    lista.scrollTop = lista.scrollHeight;
  }
  function travar(sim) { caixaPasso.querySelectorAll("button").forEach(function (b) { if (sim || !b.classList.contains("lwc-enviar")) b.disabled = sim; }); }
  function falhou(e) {
    if (e.status === 401) return encerrada();
    travar(false); corpoChat.querySelector(".lwc-erro").textContent = e.status ? e.message : "Sem conexão. Tente de novo.";
  }
  function mandar(t) {
    travar(true); corpoChat.querySelector(".lwc-erro").textContent = "";
    pedir("/api/mensagens", { texto: t }).then(sincronizar).catch(falhou);
  }
  function telaConversa() {
    lista = el("div", { className: "lwc-lista", role: "log", "aria-live": "polite" });
    caixaPasso = el("div", { className: "lwc-passos", hidden: true });
    vistos = {}; ultimoId = 0;
    var aviso = el("p", { className: "lwc-erro", role: "alert" });
    var texto = el("textarea", { rows: 1, maxLength: 2000, placeholder: "Escreva sua mensagem", "aria-label": "Sua mensagem" });
    var botao = el("button", { type: "submit", className: "lwc-enviar", texto: "Enviar" });
    var form = el("form", { className: "lwc-escrever" }, texto, botao);
    texto.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
    });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var t = texto.value.trim(); if (!t || botao.disabled) return;
      botao.disabled = true; aviso.textContent = "";
      pedir("/api/mensagens", { texto: t }).then(function () { texto.value = ""; return sincronizar(); })
        .catch(function (e) { if (e.status === 401) return encerrada(); aviso.textContent = e.status ? e.message : "Sem conexão. Sua mensagem continua aqui, tente de novo."; })
        .then(function () { botao.disabled = false; texto.focus(); });
    });
    var sair = el("button", { type: "button", className: "lwc-sair", texto: "Sair desta conversa neste aparelho" });
    sair.addEventListener("click", function () { pedir("/api/sair", {}).then(encerrada, function (e) { if (e.status === 401) encerrada(); else aviso.textContent = "Sem conexão. Você ainda não saiu, tente de novo."; }); });
    corpoChat.replaceChildren(lista, caixaPasso, aviso, form, sair);
  }
  function encerrada() { desligar(); guardar(null); naoLidas = 0; atualizarContador(); escolha = null; telaEscolha(); prepararGoogle(); }

  function receber(mensagens) {
    if (!lista) return;
    mensagens.forEach(function (m) {
      if (vistos[m.id]) return;
      vistos[m.id] = 1; ultimoId = Math.max(ultimoId, m.id);
      var hora = new Date(m.criado).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
      var quem = m.autor === "cliente" ? "" : m.autor === "auto" ? "Resposta automática, " : "Loop Web, ";
      lista.appendChild(el("div", { className: "lwc-m " + (m.autor === "cliente" ? "eu" : "eles") }, el("p", { texto: m.texto }), el("small", { texto: quem + hora })));
      if (m.autor === "equipe" && (caixa.hidden || document.hidden) && m.id > (sessao.lida || 0)) { naoLidas++; atualizarContador(); }
    });
    if (!caixa.hidden && !document.hidden) marcarLida();
    lista.scrollTop = lista.scrollHeight;
  }
  function marcarLida() { naoLidas = 0; atualizarContador(); if (sessao && sessao.lida !== ultimoId) { sessao.lida = ultimoId; guardar(sessao); if (!document.hidden) pedir("/api/lida", { ate: ultimoId }).catch(function () {}); } }

  function sincronizar() {
    return pedir("/api/mensagens?desde=" + ultimoId).then(function (d) { receber(d.mensagens); mostrarPasso(d.passo); mostrarPresenca(d.online); });
  }
  function desligar() {
    clearInterval(pulso); clearTimeout(religar);
    if (soquete) { soquete.onclose = null; soquete.close(); soquete = null; }
  }
  function conectar() {
    desligar();
    if (!sessao) return;
    var s = soquete = new WebSocket(SERVIDOR.replace(/^http/, "ws") + "/api/ao-vivo", ["loopweb", credencial()]);
    s.onopen = function () {
      espera = 1000; sincronizar().catch(function () {});
      pulso = setInterval(function () { if (s.readyState === 1) s.send("ping"); }, 30000);
    };
    s.onmessage = function (e) {
      if (e.data === "pong") return;
      var d = JSON.parse(e.data);
      if (d.t === "msg") receber([d.msg]);
      if (d.t === "passo") mostrarPasso(d.passo);
      if (d.t === "presenca") mostrarPresenca(d.online);
    };
    s.onclose = function (e) {
      clearInterval(pulso);
      if (e.code === 4004) return encerrada();
      religar = setTimeout(function () {
        sincronizar().then(conectar, function (er) { if (er.status === 401) encerrada(); else conectar(); });
      }, espera);
      espera = Math.min(espera * 2, 60000);
    };
  }

  /* ---------- abrir e fechar ---------- */
  function alternar(aberto) {
    if (aberto) document.dispatchEvent(new CustomEvent("loop:chat"));
    caixa.hidden = !aberto;
    abrir.setAttribute("aria-expanded", String(aberto));
    document.body.classList.toggle("lwc-aberto", aberto);
    if (!aberto) { abrir.focus(); return; }
    if (sessao) { marcarLida(); lista.scrollTop = lista.scrollHeight; caixa.querySelector("textarea").focus(); }
    else {
      if (!corpoChat.firstChild) telaEscolha(); else corpoChat.querySelector("button, input").focus();
      prepararGoogle();
      pedir("/api/estado").then(function (d) { mostrarPresenca(d.online); }).catch(function () {});
    }
  }
  abrir.addEventListener("click", function () { if (caixa.hidden) origem = "botão flutuante"; alternar(caixa.hidden); });
  fechar.addEventListener("click", function () { alternar(false); });
  caixa.addEventListener("keydown", function (e) { if (e.key === "Escape") alternar(false); });
  caixa.addEventListener("click", function (e) { if (e.target.closest('a[href="#privacidade"]')) alternar(false); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-chat]"); if (!a) return;
    e.preventDefault(); origem = a.dataset.chat || "página"; alternar(true);
  });

  document.addEventListener("visibilitychange", function () { if (!document.hidden && sessao && !caixa.hidden) marcarLida(); });
  function peloLink() { if (location.hash === "#chat" && caixa.hidden) { if (sessao) { origem = "e-mail"; alternar(true); } else { depoisDoLogin = true; location.hash = "entrar"; } } }
  addEventListener("hashchange", peloLink);
  document.body.append(caixa, abrir);
  document.body.classList.add("lwc-pronto");
  if (sessao) { telaConversa(); conectar(); } else { sessao = null; }
  try { conta = JSON.parse(localStorage.getItem("loopweb-conta")) || null; } catch (e) { conta = null; }
  atualizarEntrar(); peloLink(); mostrarPagina();
})();
