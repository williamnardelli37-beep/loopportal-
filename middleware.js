// Troca o site para a versão de Ano Novo em 1º de janeiro de 2027, 00:00 no horário de Brasília.
// Antes disso, os arquivos da pasta ano-novo não abrem para ninguém (só com o código de prévia).
const VIRADA = Date.UTC(2027, 0, 1, 3, 0, 0);
const PREVIA = "fb3893dcfc59a955b201e10be53c887ddabb0389a5bc0be221e769ac7ca578ca";

export const config = { matcher: ["/", "/index.html", "/ano-novo", "/ano-novo/:path*"] };

async function codigoCerto(codigo) {
  if (!codigo || codigo.length > 60) return false;
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(codigo)));
  return Array.from(h, (b) => b.toString(16).padStart(2, "0")).join("") === PREVIA;
}

export default async function middleware(request) {
  const url = new URL(request.url);
  const naHora = Date.now() >= VIRADA;
  const pedido = url.searchParams.get("previa");
  const cookie = /(?:^|;\s*)previa_ano_novo=([\w-]+)/.exec(request.headers.get("cookie") || "")?.[1];
  const inicio = url.pathname === "/" || url.pathname === "/index.html";

  if (inicio && pedido === "sair") {
    return new Response(null, { status: 302, headers: { Location: "/", "Set-Cookie": "previa_ano_novo=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax" } });
  }
  const previa = !naHora && (await codigoCerto(inicio && pedido ? pedido : cookie));

  if (inicio) {
    if (!naHora && !previa) return; // segue para a versão atual
    const headers = { "x-middleware-rewrite": new URL("/ano-novo/index.html", request.url).toString() };
    if (previa) {
      headers["X-Robots-Tag"] = "noindex";
      headers["Cache-Control"] = "private, no-store";
      if (pedido) headers["Set-Cookie"] = `previa_ano_novo=${pedido}; Path=/; Max-Age=604800; Secure; HttpOnly; SameSite=Lax`;
    }
    return new Response(null, { headers });
  }
  if (!naHora && !previa) return new Response("Página não encontrada", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  if (/^\/ano-novo\/?(index\.html)?$/.test(url.pathname)) return new Response(null, { status: 302, headers: { Location: "/" } });
}
