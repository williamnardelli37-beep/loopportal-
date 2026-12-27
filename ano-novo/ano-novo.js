/* Show da virada: contagem 3, 2, 1, o 2027 em luzes e fogos em volta.
   Dura 2 minutos no total e acontece uma vez por visitante; depois fica só o 2027 aceso, parado. */
(function () {
  "use strict";
  var rastros = document.querySelector(".fogos"); if (!rastros) return;
  var DURACAO = 120, ENTRA = 5.2, MEIO = 60, FINAL = 97, ULTIMOS = 113, GUARDA = "loopweb-fogos-2027";
  var topo = rastros.parentElement, luzes = rastros.cloneNode(false);
  rastros.after(luzes); // uma tela guarda o rastro das faíscas; a outra, os números sempre nítidos
  var c = rastros.getContext("2d"), n = luzes.getContext("2d");
  var OURO = ["#ffb52e", "#ffd27a", "#fff1c9", "#ee9b00", "#ffe2a3", "#94d2bd"];
  var PARES = [["#ffb52e", "#fff1c9"], ["#5fe0c4", "#e8fff6"], ["#ff6b5e", "#ffd27a"], ["#6aa8ff", "#e3efff"], ["#ff7ac2", "#ffe0f1"], ["#b08cff", "#94f0e0"], ["#8ee36a", "#fff1a8"]];
  var L = 0, A = 0, dpr = 1, estreita = false, centro = { x: 0, y: 0 }, texto = null, alvos = {}, numeros = [], faiscas = [], foguetes = [], claroes = [], fila = [];
  var tempo = 0, proximo = ENTRA + 2, salva = 15, cena = "", visivel = true, rodando = false, ultimo = 0, gravado = 0, qualidade = 1, media = 16, apaga = 0, bruma = document.createElement("canvas"), b = bruma.getContext("2d");
  var calmo = matchMedia("(prefers-reduced-motion: reduce)"), previa = /[?&]previa=/.test(location.search), brilhos = {};

  function sorte(a, b) { return a + Math.random() * (b - a); }
  function um(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
  // Guarda quantos segundos a pessoa já viu: recarregar a página continua o show, não recomeça.
  function lerVisto() { if (previa) return 0; try { return Math.min(DURACAO, Math.max(0, parseFloat(localStorage.getItem(GUARDA)) || 0)); } catch (e) { return 0; } }
  function gravarVisto() { gravado = tempo; if (previa) return; try { localStorage.setItem(GUARDA, String(Math.min(DURACAO, Math.ceil(tempo)))); } catch (e) { /* sem armazenamento, vale só nesta visita */ } }
  function brilho(cor) {
    if (brilhos[cor]) return brilhos[cor];
    var t = document.createElement("canvas"), k = t.getContext("2d"), g = k.createRadialGradient(32, 32, 0, 32, 32, 32);
    t.width = t.height = 64; g.addColorStop(0, cor); g.addColorStop(.18, cor + "88"); g.addColorStop(.5, cor + "22"); g.addColorStop(1, cor + "00");
    k.fillStyle = g; k.fillRect(0, 0, 64, 64); return (brilhos[cor] = t);
  }
  function halo(k, cor, x, y, r, alfa) { if (alfa <= 0) return; k.globalAlpha = Math.min(1, alfa); k.drawImage(brilho(cor), x - r, y - r, r * 2, r * 2); }

  function medir() {
    dpr = Math.min(devicePixelRatio || 1, 2); L = topo.clientWidth; A = topo.clientHeight; estreita = L <= 600;
    [rastros, luzes].forEach(function (t) { t.width = L * dpr; t.height = A * dpr; });
    // O rastro usa resolução menor: fica mais macio e leve
    var e = Math.min(dpr, 1.5); rastros.width = L * e; rastros.height = A * e; c.setTransform(e, 0, 0, e, 0, 0); n.setTransform(dpr, 0, 0, dpr, 0, 0);
    bruma.width = Math.ceil(L / 7); bruma.height = Math.ceil(A / 7);
    var borda = Math.max(24, (L - 1120) / 2), h1 = topo.querySelector("h1").getBoundingClientRect(), base = topo.getBoundingClientRect();
    var esquerda = estreita ? 24 : h1.right - base.left + 36, largura = estreita ? L - 48 : Math.min(500, L - borda - esquerda, h1.height * 2.9);
    centro = { x: esquerda + largura / 2, y: estreita ? A - 215 : h1.top - base.top + h1.height / 2 };
    texto = { x: estreita ? L : Math.max(h1.right - base.left, borda + 480) + 10, y0: h1.top - base.top - 70, y1: estreita ? A - 300 : A };
    alvos = {}; ["3", "2", "1", "2027"].forEach(function (s) { alvos[s] = pontos(s, largura); });
  }
  function pontos(s, largura) {
    var folha = document.createElement("canvas"), f = folha.getContext("2d", { willReadFrequently: true }), corpo = largura / 2.3 * (s.length === 1 ? 1.25 : 1), lista = [];
    folha.width = Math.ceil(largura); folha.height = Math.ceil(corpo * 1.2);
    f.font = "800 " + corpo + "px -apple-system, 'Segoe UI', Roboto, Arial, sans-serif"; f.textAlign = "center"; f.textBaseline = "middle"; f.fillText(s, largura / 2, folha.height / 2, largura);
    var d = f.getImageData(0, 0, folha.width, folha.height).data, passo = Math.max(3.4, largura / 104);
    for (var y = 0; y < folha.height; y += passo) for (var x = 0; x < folha.width; x += passo) if (d[(Math.floor(y) * folha.width + Math.floor(x)) * 4 + 3] > 130) lista.push({ x: centro.x - largura / 2 + x, y: centro.y - folha.height / 2 + y });
    return lista;
  }
  // Leva as luzes para um novo desenho, com um empurrão para fora
  function formar(nome, forca) {
    var lista = alvos[nome], total = alvos["2027"].length; cena = nome;
    if (!numeros.length) for (var i = 0; i < total; i++) numeros.push({ x: centro.x, y: centro.y, vx: 0, vy: 0, cor: um(OURO), r: sorte(1.2, 2.1), fase: sorte(0, 6.28) });
    numeros.length = total;
    for (var j = 0; j < total; j++) {
      var p = numeros[j] || (numeros[j] = { x: centro.x, y: centro.y, vx: 0, vy: 0, cor: um(OURO), r: sorte(1.2, 2.1), fase: sorte(0, 6.28) }), q = lista[Math.floor(j * lista.length / total)], a = sorte(0, 6.283), v = sorte(.1, 1) * forca;
      p.ax = q.x; p.ay = q.y; p.sobra = j > 0 && lista[Math.floor((j - 1) * lista.length / total)] === q; p.vx += Math.cos(a) * v; p.vy += Math.sin(a) * v; p.espera = forca > 300 ? .35 : .08;
    }
  }
  function assentar() { formar("2027", 0); numeros.forEach(function (p) { p.x = p.ax; p.y = p.ay; p.vx = p.vy = p.espera = 0; }); }

  function faisca(x, y, vx, vy, dura, cor, fim, extra) {
    if (faiscas.length > (estreita ? 1700 : 4200) * qualidade) return;
    faiscas.push(Object.assign({ x: x, y: y, vx: vx, vy: vy, vida: 0, dura: dura, cor: cor, fim: fim, peso: 46, ar: 1.5, r: 1.7 }, extra));
  }
  // Direção sorteada numa esfera: o estouro fica cheio, com volume
  function esfera(i, total) { var z = 1 - 2 * (i + .5) / total, a = i * 2.39996 + sorte(-.12, .12), r = Math.sqrt(1 - z * z); return { x: Math.cos(a) * r, y: Math.sin(a) * r }; }
  var TIPOS = {
    peonia: function (x, y, f, p, q) { for (var i = 0, t = 210 * q; i < t; i++) { var d = esfera(i, t), v = f * sorte(.94, 1.05); faisca(x, y, d.x * v, d.y * v, sorte(1.3, 2), p[0], p[1]); } for (i = 0, t = 70 * q; i < t; i++) { d = esfera(i, t); faisca(x, y, d.x * f * .45, d.y * f * .45, sorte(1, 1.5), p[1], "#ffffff"); } },
    crisantemo: function (x, y, f, p, q) { for (var i = 0, t = 230 * q; i < t; i++) { var d = esfera(i, t), v = f * 1.12 * sorte(.88, 1.04); faisca(x, y, d.x * v, d.y * v, sorte(1.7, 2.5), p[0], "#fff1c9", { pisca: true, r: 1.3 }); } },
    salgueiro: function (x, y, f, p, q) { for (var i = 0, t = 180 * q; i < t; i++) { var d = esfera(i, t), v = f * sorte(.7, 1.02); faisca(x, y, d.x * v, d.y * v - 18, sorte(2.5, 3.5), "#ffd27a", "#ee9b00", { peso: 58, ar: 1.25, r: 1.3, pisca: i % 3 === 0 }); } },
    anel: function (x, y, f, p, q) { var g = sorte(0, 3.14), achata = sorte(.3, .75); for (var i = 0, t = 96 * q; i < t; i++) { var a = i / t * 6.283, u = Math.cos(a) * f * 1.15, w = Math.sin(a) * f * 1.15 * achata; faisca(x, y, u * Math.cos(g) - w * Math.sin(g), u * Math.sin(g) + w * Math.cos(g), sorte(1.5, 1.8), p[0], p[1], { r: 1.8 }); } for (i = 0, t = 110 * q; i < t; i++) { var d = esfera(i, t); faisca(x, y, d.x * f * .55, d.y * f * .55, sorte(1.2, 1.7), p[1], p[0]); } },
    palmeira: function (x, y, f, p, q) { for (var b = 0; b < 13; b++) { var a = b / 13 * 6.283 + sorte(-.1, .1), v = f * sorte(.95, 1.2); for (var i = 0; i < 13 * q; i++) { var k = 1 - i * .05; faisca(x, y, Math.cos(a) * v * k + sorte(-5, 5), Math.sin(a) * v * k + sorte(-5, 5) - 16, sorte(1.8, 2.4), "#ffd27a", p[0], { r: 2 - i * .1, peso: 62 }); } } },
    ramos: function (x, y, f, p, q) { for (var i = 0; i < 18; i++) { var a = i / 18 * 6.283 + sorte(-.12, .12), v = f * sorte(.55, 1.05); faisca(x, y, Math.cos(a) * v, Math.sin(a) * v, sorte(.75, .95), "#fff1c9", p[0], { r: 2.2, divide: p, q: q }); } }
  };
  function estourar(f) {
    var q = qualidade * (estreita ? .62 : 1), p = f.par; claroes.push({ x: f.x0, y: f.y0, cor: p[0], vida: 0, r: f.forca * 1.7 });
    TIPOS[f.tipo](f.x0, f.y0, f.forca, p, q);
  }
  function subir(x, y, tipo, par, forca) { foguetes.push({ x: x + sorte(-40, 40), x0: x, y0: y, px: 0, py: 0, t: 0, dura: sorte(.95, 1.25), tipo: tipo || um(Object.keys(TIPOS)), par: par || um(PARES), forca: forca || (estreita ? sorte(135, 195) : sorte(230, 370)) }); }
  function lugar() {
    if (estreita) return { x: sorte(L * .12, L * .88), y: Math.random() < .3 ? sorte(50, 110) : sorte(A - 320, A - 90) };
    var s = Math.random(), inicio = texto.x;
    if (s < .5) return { x: sorte(inicio - 60, L * .97), y: sorte(A * .1, A * .26) };
    if (s < .82) return { x: sorte(inicio + 20, L * .97), y: sorte(A * .56, A * .72) };
    return { x: sorte(L * .06, inicio), y: sorte(A * .08, A * .16) };
  }
  // Salva: cinco foguetes abrindo em leque, um atrás do outro
  function leque(tipo, total) {
    var par = um(PARES), de = estreita ? L * .1 : texto.x - 20, ate = estreita ? L * .9 : L * .95, volta = Math.random() < .5;
    for (var i = 0; i < total; i++) (function (k) {
      fila.push({ em: tempo + k * .2, faz: function () { var u = (volta ? total - 1 - k : k) / (total - 1), arco = Math.sin(u * 3.14); subir(de + (ate - de) * u, (estreita ? A - 230 : A * .3) - arco * (estreita ? 70 : A * .17), tipo, par, estreita ? 120 : 235); } });
    })(i);
  }
  function roteiro(antes) {
    function passou(s) { return antes < s && tempo >= s; }
    if (passou(.9)) formar("3", 260);
    if (passou(2.3)) formar("2", 170);
    if (passou(3.7)) formar("1", 170);
    if (passou(ENTRA)) { formar("2027", 620); claroes.push({ x: centro.x, y: centro.y, cor: "#ffd27a", vida: 0, r: estreita ? 230 : 420 }); TIPOS.crisantemo(centro.x, centro.y, estreita ? 210 : 380, PARES[0], qualidade * (estreita ? .7 : 1.2)); fila.push({ em: tempo + .5, faz: function () { leque("peonia", 5); } }); }
    if (passou(MEIO)) { formar("2027", 760); TIPOS.salgueiro(centro.x, centro.y, estreita ? 190 : 330, PARES[0], qualidade); leque("crisantemo", 5); }
    if (tempo > ENTRA && !cena) assentar();
    if (tempo > salva && tempo < ULTIMOS - 3) { leque(um(["peonia", "crisantemo", "palmeira", "anel", "salgueiro"]), estreita ? 4 : 5); salva = tempo + (tempo > FINAL ? 3.6 : sorte(9, 13)); }
    if (tempo > proximo && tempo < ULTIMOS) {
      var u = lugar(); subir(u.x, u.y); if (Math.random() < .3) { u = lugar(); subir(u.x, u.y); }
      proximo = tempo + (tempo > FINAL ? sorte(.26, .46) : tempo > MEIO ? sorte(.45, .85) : sorte(.6, 1.15)) * (estreita ? 1.35 : 1);
    }
    // Despedida: cortina dourada
    if (passou(ULTIMOS + .6)) for (var i = 0; i < 4; i++) subir(estreita ? L * (.14 + i * .24) : texto.x + (L * .95 - texto.x) * i / 3, estreita ? A - 240 : A * .22, "salgueiro", PARES[0], estreita ? 125 : 230);
    fila = fila.filter(function (f) { if (tempo < f.em) return true; f.faz(); return false; });
  }
  // Atrás do texto as faíscas ficam mais fracas, para a leitura continuar fácil
  function forcaEm(x, y) { return x < texto.x && y > texto.y0 && y < texto.y1 ? .3 : 1; }

  function desenharRastros(dt) {
    apaga += dt; var some = 1 - Math.exp(-apaga * 3.6); // apaga em passos: passos muito pequenos deixariam uma névoa cinza
    if (some > .14) { apaga = 0; c.globalCompositeOperation = "destination-out"; c.globalAlpha = some; c.fillStyle = "#000"; c.fillRect(0, 0, L, A); }
    c.globalCompositeOperation = "lighter"; c.lineCap = "round";
    claroes = claroes.filter(function (k) { k.vida += dt; var v = 1 - k.vida / .7; if (v <= 0) return false; k.forca = v * v * .2 * forcaEm(k.x, k.y); return true; });
    foguetes = foguetes.filter(function (f) {
      f.t += dt; var p = Math.min(1, f.t / f.dura), e = 1 - Math.pow(1 - p, 2.1), x = f.x + (f.x0 - f.x) * e + Math.sin(f.t * 13) * 1.4 * (1 - p), y = A + 8 + (f.y0 - A - 8) * e, k = forcaEm(x, y);
      if (f.py) { c.globalAlpha = .85 * k; c.strokeStyle = "#ffe2a3"; c.lineWidth = 2; c.beginPath(); c.moveTo(f.px, f.py); c.lineTo(x, y); c.stroke(); halo(c, "#ffd27a", x, y, 9, .5 * k); if (Math.random() < .55) faisca(x, y, sorte(-16, 16), sorte(10, 50), sorte(.3, .7), "#ffd27a", "#ee9b00", { r: .9 }); }
      f.px = x; f.py = y; if (p >= 1) { estourar(f); return false; } return true;
    });
    var novas = [];
    faiscas = faiscas.filter(function (s) {
      s.vida += dt; var k = 1 - s.vida / s.dura;
      if (k <= 0) { if (s.divide) novas.push(s); return false; }
      var x = s.x, y = s.y, freio = Math.exp(-s.ar * dt); s.vx *= freio; s.vy = s.vy * freio + s.peso * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      var alfa = Math.min(1, k * 1.7) * forcaEm(s.x, s.y); if (s.pisca && k < .55) alfa *= Math.random() < .45 ? 1.25 : .15;
      c.globalAlpha = Math.min(1, alfa); c.strokeStyle = k > .42 ? s.cor : s.fim; c.lineWidth = s.r * (.55 + k * .6);
      c.beginPath(); c.moveTo(x, y); c.lineTo(s.x + .01, s.y); c.stroke(); return true;
    });
    novas.forEach(function (s) { for (var i = 0, t = 13 * s.q; i < t; i++) { var a = sorte(0, 6.283), w = sorte(35, 125); faisca(s.x, s.y, Math.cos(a) * w + s.vx * .4, Math.sin(a) * w + s.vy * .4, sorte(.8, 1.25), s.divide[0], s.divide[1], { pisca: true }); } });
    c.globalAlpha = 1;
  }
  function desenharNumeros(dt, fixo) {
    n.clearRect(0, 0, L, A); n.globalCompositeOperation = "lighter"; n.lineCap = "round";
    if (!fixo) {
      // Brilho em volta das faíscas: a cena reduzida e devolvida ampliada
      claroes.forEach(function (k) { halo(n, k.cor, k.x, k.y, k.r, k.forca); });
      b.clearRect(0, 0, bruma.width, bruma.height); b.drawImage(rastros, 0, 0, bruma.width, bruma.height); if (media < 40) { n.globalAlpha = .75; n.imageSmoothingQuality = "high"; n.drawImage(bruma, 0, 0, L, A); }
    }
    if (!numeros.length) return;
    if (cena === "2027") { halo(n, "#ffb52e", centro.x, centro.y, estreita ? 210 : 330, fixo ? .16 : .13 + .04 * Math.sin(tempo * 1.6)); }
    var varre = (tempo * 260) % 1500 - 500; // reflexo que atravessa o número de tempos em tempos
    numeros.forEach(function (p) {
      if (!fixo) {
        if (p.espera > 0) p.espera -= dt; else { var m = Math.exp(-7.2 * dt); p.vx = (p.vx + (p.ax - p.x) * 44 * dt) * m; p.vy = (p.vy + (p.ay - p.y) * 44 * dt) * m; }
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
      var rapido = Math.abs(p.vx) + Math.abs(p.vy), luz = Math.max(0, 1 - Math.abs(p.x - centro.x - varre + (p.y - centro.y) * .4) / 80), alfa = fixo ? .92 : .74 + .22 * Math.sin(tempo * 3.1 + p.fase) + luz * .3;
      if (!fixo && rapido > 70) { n.globalAlpha = .6; n.strokeStyle = p.cor; n.lineWidth = p.r * 1.3; n.beginPath(); n.moveTo(p.x - p.vx * .05, p.y - p.vy * .05); n.lineTo(p.x, p.y); n.stroke(); }
      if (p.sobra && rapido < 60) return;
      halo(n, p.cor, p.x, p.y, p.r * (3.2 + luz * 2.5), .3 + luz * .1);
      n.globalAlpha = Math.min(1, alfa); n.fillStyle = !fixo && luz > .72 ? "#ffffff" : p.cor; n.beginPath(); n.arc(p.x, p.y, p.r * (1 + luz * .35), 0, 6.283); n.fill();
    });
    n.globalAlpha = 1;
  }
  function repouso() { faiscas = []; foguetes = []; claroes = []; fila = []; c.clearRect(0, 0, L, A); assentar(); desenharNumeros(0, true); }
  function acabou() { return tempo >= DURACAO || calmo.matches; }

  function laco(t) {
    if (!visivel || document.hidden || calmo.matches) { rodando = false; if (calmo.matches) repouso(); else gravarVisto(); return; }
    var real = Math.min(.25, Math.max(.001, (t - ultimo) / 1000)), dt = Math.min(.04, real), antes = tempo; ultimo = t; tempo += real;
    if (tempo >= DURACAO) { rodando = false; tempo = DURACAO; gravarVisto(); repouso(); return; }
    // Aparelho mais lento: menos faíscas por estouro, para continuar liso
    media += (real * 1000 - media) * .04; qualidade = media > 26 ? Math.max(.4, qualidade - .004) : Math.min(1, qualidade + .002);
    roteiro(antes); desenharRastros(dt); desenharNumeros(dt, false);
    if (tempo - gravado > 2 || !gravado) gravarVisto();
    requestAnimationFrame(laco);
  }
  function ligar() {
    if (!L) return; if (acabou()) { repouso(); return; }
    if (!rodando && visivel && !document.hidden) { rodando = true; ultimo = performance.now(); requestAnimationFrame(laco); }
  }
  var larguraAtual = 0;
  function ajustar() {
    if (!topo.clientWidth || Math.abs(topo.clientWidth - larguraAtual) < 2) return;
    larguraAtual = topo.clientWidth; medir(); if (cena) formar(cena, 0); ligar();
  }
  tempo = lerVisto(); proximo = Math.max(proximo, tempo + .4); salva = Math.max(salva, tempo + 4);
  ajustar(); addEventListener("resize", ajustar); addEventListener("hashchange", function () { setTimeout(ajustar, 50); });
  addEventListener("pagehide", function () { if (rodando) gravarVisto(); });
  new IntersectionObserver(function (e) { visivel = e[e.length - 1].isIntersecting; ligar(); }).observe(topo);
  document.addEventListener("visibilitychange", ligar); calmo.addEventListener("change", ligar);
})();
