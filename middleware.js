// Troca a versão do site sozinho, no horário de Brasília:
//   1º de janeiro de 2027, 00:00 → Ano Novo (pasta ano-novo)
//   7 de janeiro de 2027, 00:00 → versão normal, sem tema de festa (pasta normal)
// Antes da hora, os arquivos de cada pasta não abrem para ninguém (só com o código de prévia).
const VERSOES = [
  { pasta: null, desde: 0 },
  { pasta: "ano-novo", desde: Date.UTC(2027, 0, 1, 3, 0, 0) },
  { pasta: "normal", desde: Date.UTC(2027, 0, 7, 3, 0, 0) },
];
const PREVIA = "fb3893dcfc59a955b201e10be53c887ddabb0389a5bc0be221e769ac7ca578ca";

export const config = { matcher: ["/", "/index.html", "/ano-novo", "/ano-novo/:path*", "/normal", "/normal/:path*"] };

async function codigoCerto(codigo) {
  if (!codigo || codigo.length > 60) return false;
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(codigo)));
  return Array.from(h, (b) => b.toString(16).padStart(2, "0")).join("") === PREVIA;
}
// "código" mostra o Ano Novo; "normal-código" mostra a versão normal
async function versaoDaPrevia(valor) {
  if (!valor) return 0;
  const normal = valor.startsWith("normal-");
  return (await codigoCerto(normal ? valor.slice(7) : valor)) ? (normal ? 2 : 1) : 0;
}

export default async function middleware(request) {
  const url = new URL(request.url);
  const agora = Date.now();
  const atual = VERSOES.findLastIndex((v) => agora >= v.desde);
  const pedido = url.searchParams.get("previa");
  const cookie = /(?:^|;\s*)previa_ano_novo=([\w-]+)/.exec(request.headers.get("cookie") || "")?.[1];
  const inicio = url.pathname === "/" || url.pathname === "/index.html";

  if (inicio && pedido === "sair") {
    return new Response(null, { status: 302, headers: { Location: "/", "Set-Cookie": "previa_ano_novo=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax" } });
  }
  // A prévia só adianta o site; nunca segura uma versão que já passou
  const previa = await versaoDaPrevia(inicio && pedido ? pedido : cookie);
  const mostrar = Math.max(atual, previa);

  if (inicio) {
    if (!mostrar) return; // segue para a versão atual
    const headers = { "x-middleware-rewrite": new URL(`/${VERSOES[mostrar].pasta}/index.html`, request.url).toString() };
    if (previa > atual) {
      headers["X-Robots-Tag"] = "noindex";
      headers["Cache-Control"] = "private, no-store";
      if (pedido) headers["Set-Cookie"] = `previa_ano_novo=${pedido}; Path=/; Max-Age=604800; Secure; HttpOnly; SameSite=Lax`;
    }
    return new Response(null, { headers });
  }
  const pasta = url.pathname.split("/")[1];
  if (VERSOES.findIndex((v) => v.pasta === pasta) > mostrar) return new Response("Página não encontrada", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  if (/^\/[\w-]+\/?(index\.html)?$/.test(url.pathname)) return new Response(null, { status: 302, headers: { Location: "/" } });
}
