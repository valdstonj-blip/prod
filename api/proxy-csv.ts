import type { IncomingMessage, ServerResponse } from "http";

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const parsedUrl = new URL(req.url || "", `http://${req.headers.host || "localhost"}`);
  const url = parsedUrl.searchParams.get("url");

  if (!url) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("URL is required");
    return;
  }

  try {
    console.log(`[Vercel Proxy] Fetching: ${url}`);
    const response = await fetch(url, {
      redirect: 'follow',
      cache: 'no-store',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/csv,text/plain,application/vnd.ms-excel,*/*',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    });

    if (!response.ok) {
      console.error(`[Vercel Proxy] Error ${response.status}: ${response.statusText}`);
      res.statusCode = response.status;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.end(`Erro ao buscar planilha: ${response.statusText} (${response.status})`);
      return;
    }

    const data = await response.text();
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.end(data);
  } catch (error) {
    console.error("[Vercel Proxy] Critical error:", error);
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Erro interno no servidor ao buscar a planilha.");
  }
}
