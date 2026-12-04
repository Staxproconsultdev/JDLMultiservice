// Proxy mTLS para a API do Banco Inter
// Uso: PROXY_TOKEN=um_token_forte node proxy-mtls-inter.js
const http = require("http");
const https = require("https");
const TOKEN = process.env.PROXY_TOKEN;
const PORT = process.env.PORT || 8080;
if (!TOKEN) { console.error("Defina PROXY_TOKEN"); process.exit(1); }

const responder = (res, status, obj) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
};

http.createServer((req, res) => {
  if (req.method === "GET") return responder(res, 200, { ok: true, servico: "proxy-mtls-inter" });
  if (req.method !== "POST" || req.headers["x-proxy-token"] !== TOKEN) return responder(res, 401, { error: "Não autorizado" });
  let dados = "";
  req.on("data", (d) => { dados += d; if (dados.length > 2e6) req.destroy(); });
  req.on("end", () => {
    let p;
    try { p = JSON.parse(dados); } catch (e) { return responder(res, 400, { error: "JSON inválido" }); }
    let u;
    try { u = new URL(p.url); } catch (e) { return responder(res, 400, { error: "URL inválida" }); }
    if (u.protocol !== "https:" || !/(^|\.)bancointer\.com\.br$/.test(u.hostname)) return responder(res, 403, { error: "Destino não permitido" });
    const r = https.request({
      hostname: u.hostname, port: 443, path: u.pathname + u.search, method: p.method || "GET",
      headers: p.headers || {}, cert: p.cert, key: p.key, timeout: 30000,
    }, (rr) => {
      let corpo = "";
      rr.setEncoding("utf8");
      rr.on("data", (d) => { corpo += d; });
      rr.on("end", () => responder(res, 200, { status: rr.statusCode, body: corpo }));
    });
    r.on("timeout", () => r.destroy(new Error("Tempo excedido com o Inter")));
    r.on("error", (e) => responder(res, 502, { error: e.message }));
    if (p.body) r.write(p.body);
    r.end();
  });
}).listen(PORT, () => console.log("Proxy mTLS na porta " + PORT));
