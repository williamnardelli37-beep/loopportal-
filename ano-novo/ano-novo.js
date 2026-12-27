/* Fogos da virada: um foguete sobe, estoura e as faíscas formam 2027. */
(function () {
  "use strict";
  var tela = document.querySelector(".fogos"); if (!tela) return;
  var c = tela.getContext("2d"), topo = tela.parentElement;
  var CORES = ["#ee9b00", "#ffd27a", "#e9d8a6", "#fff4d6", "#94d2bd"], FESTA = [["#ee9b00", "#ffe2a3"], ["#94d2bd", "#e8fff6"], ["#ff7a59", "#ffd0b8"], ["#7fb4ff", "#e3efff"]];
  var L = 0, A = 0, alvo = [], centro = { x: 0, y: 0 }, numeros = [], faiscas = [], foguetes = [], relogio = 0, fase = "sobe", desde = 0, proximo = 1.4, visivel = true, ultimo = 0, rodando = false;
  var parado = matchMedia("(prefers-reduced-motion: reduce)");
  function sorte(a, b) { return a + Math.random() * (b - a); }

  function medir() {
    var dpr = Math.min(devicePixelRatio || 1, 2), estreita;
    L = topo.clientWidth; A = topo.clientHeight; estreita = L <= 600;
    tela.width = L * dpr; tela.height = A * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Onde o 2027 aparece: à direita no computador, embaixo do texto no celular
    var borda = Math.max(24, (L - 1120) / 2), texto = topo.querySelector("h1").getBoundingClientRect(), base = topo.getBoundingClientRect();
    var esquerda = estreita ? 24 : texto.right - base.left + 36, largura = estreita ? L - 48 : Math.min(500, L - borda - esquerda, texto.height * 2.9);
    centro = { x: esquerda + largura / 2, y: estreita ? A - 175 : texto.top - base.top + texto.height / 2 };
    var folha = document.createElement("canvas"), f = folha.getContext("2d", { willReadFrequently: true }), corpo = largura / 2.3;
    folha.width = Math.ceil(largura); folha.height = Math.ceil(corpo * 1.2);
    f.font = "800 " + corpo + "px -apple-system, 'Segoe UI', Roboto, Arial, sans-serif"; f.textAlign = "center"; f.textBaseline = "middle"; f.fillText("2027", largura / 2, folha.height / 2, largura);
    var d = f.getImageData(0, 0, folha.width, folha.height).data, passo = Math.max(3.6, largura / 92); alvo = [];
    for (var y = 0; y < folha.height; y += passo) for (var x = 0; x < folha.width; x += passo) if (d[(Math.floor(y) * folha.width + Math.floor(x)) * 4 + 3] > 130) alvo.push({ x: centro.x - largura / 2 + x, y: centro.y - folha.height / 2 + y });
  }
  function subir(x, y, principal) { foguetes.push({ x: x + sorte(-30, 30), y: A + 8, x0: x, y0: y, t: 0, dura: principal ? 1.05 : sorte(.9, 1.2), principal: principal, cor: FESTA[Math.floor(Math.random() * FESTA.length)] }); }
  function estourar(f) {
    if (f.principal) {
      numeros = alvo.map(function (p) { var a = sorte(0, 6.283), v = sorte(60, 520); return { x: f.x0, y: f.y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ax: p.x, ay: p.y, cor: CORES[Math.floor(Math.random() * CORES.length)], r: sorte(1.3, 2.3), brilho: sorte(0, 6.28), solta: sorte(0, .9) }; });
      fase = "numero"; desde = relogio; return;
    }
    var n = L <= 600 ? 46 : 74, forca = sorte(130, 230);
    for (var i = 0; i < n; i++) { var a = i / n * 6.283 + sorte(-.05, .05), v = forca * (i % 3 ? 1 : .58) * sorte(.9, 1.06); faiscas.push({ x: f.x0, y: f.y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0, dura: sorte(1.1, 1.8), cor: f.cor[i % 3 ? 0 : 1] }); }
  }
  function risco(x, y, vx, vy, cor, alfa, r) { c.globalAlpha = Math.max(0, alfa); c.strokeStyle = cor; c.lineWidth = r; c.beginPath(); c.moveTo(x - vx, y - vy); c.lineTo(x, y); c.stroke(); }
  function ponto(p, alfa) { c.globalAlpha = Math.max(0, Math.min(1, alfa)); c.fillStyle = p.cor; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fill(); }

  function quadro(dt) {
    relogio += dt; c.clearRect(0, 0, L, A); c.lineCap = "round"; c.globalCompositeOperation = "lighter";
    if (fase === "sobe" && !foguetes.some(function (f) { return f.principal; })) subir(centro.x, centro.y, true);
    if (relogio > proximo) {
      var estreita = L <= 600;
      subir(estreita ? sorte(L * .1, L * .9) : sorte(L * .55, L * .97), estreita ? sorte(A * .62, A * .72) : (Math.random() < .5 ? sorte(A * .1, A * .2) : sorte(A * .66, A * .78)), false);
      proximo = relogio + sorte(1.1, 2.3);
    }
    foguetes = foguetes.filter(function (f) {
      f.t += dt; var p = Math.min(1, f.t / f.dura), e = 1 - Math.pow(1 - p, 2.2), x = f.x + (f.x0 - f.x) * e, y = f.y + (f.y0 - f.y) * e;
      risco(x, y, 0, -26 * (1 - p) - 4, "#ffe2a3", .9, 2.2);
      if (p >= 1) { estourar(f); return false; } return true;
    });
    faiscas = faiscas.filter(function (s) {
      s.vida += dt; s.vx *= 1 - 1.5 * dt; s.vy = s.vy * (1 - 1.5 * dt) + 62 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      var k = 1 - s.vida / s.dura; if (k <= 0) return false;
      risco(s.x, s.y, s.vx * .07, s.vy * .07, s.cor, k * 1.1, 1.8); return true;
    });
    if (fase !== "sobe") {
      var idade = relogio - desde;
      if (fase === "numero" && idade > 9) { fase = "cai"; desde = relogio; idade = 0; }
      numeros.forEach(function (p) {
        if (fase === "numero") {
          var puxa = Math.min(1, Math.max(0, idade - .28) * 1.7) * 34;
          p.vx += ((p.ax - p.x) * puxa - p.vx * 6.4) * dt; p.vy += ((p.ay - p.y) * puxa - p.vy * 6.4) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          var rapido = Math.abs(p.vx) + Math.abs(p.vy);
          if (rapido > 60) risco(p.x, p.y, p.vx * .045, p.vy * .045, p.cor, .8, p.r * 1.5);
          ponto(p, .76 + .24 * Math.sin(relogio * 3.4 + p.brilho));
        } else if (idade > p.solta) { p.vy += 120 * dt; p.x += p.vx * dt + Math.sin(relogio * 3 + p.brilho) * .25; p.y += p.vy * dt; ponto(p, 1 - (idade - p.solta) / 1.5); }
        else ponto(p, .9);
      });
      if (fase === "cai" && idade > 2.6) { numeros = []; fase = "sobe"; }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  }
  function laco(t) {
    if (!visivel || document.hidden || parado.matches) { rodando = false; return; }
    quadro(Math.min(.04, (t - ultimo) / 1000 || .016)); ultimo = t; requestAnimationFrame(laco);
  }
  function ligar() {
    if (parado.matches) { c.clearRect(0, 0, L, A); alvo.forEach(function (p, i) { ponto({ x: p.x, y: p.y, r: 1.6, cor: CORES[i % CORES.length] }, .92); }); return; }
    if (!rodando && visivel && !document.hidden) { rodando = true; ultimo = performance.now(); requestAnimationFrame(laco); }
  }
  var largura = 0;
  function ajustar() { if (!topo.clientWidth || Math.abs(topo.clientWidth - largura) < 2) return; largura = topo.clientWidth; medir(); if (fase === "numero") numeros = alvo.map(function (p, i) { var n = numeros[i % numeros.length]; return Object.assign({}, n, { ax: p.x, ay: p.y }); }); ligar(); }
  ajustar(); addEventListener("resize", ajustar); addEventListener("hashchange", function () { setTimeout(ajustar, 50); });
  new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; ligar(); }).observe(topo);
  document.addEventListener("visibilitychange", ligar); parado.addEventListener("change", ligar);
})();
