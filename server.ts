import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Proxy endpoint to fetch CSV without CORS issues
  app.get("/api/proxy-csv", async (req, res) => {
    const url = req.query.url as string;
    if (!url) {
      return res.status(400).send("URL is required");
    }

    try {
      console.log(`[Proxy] Fetching: ${url}`);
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
        console.error(`[Proxy] Error ${response.status}: ${response.statusText}`);
        return res.status(response.status).send(`Erro ao buscar planilha: ${response.statusText} (${response.status})`);
      }

      const contentType = response.headers.get('content-type') || '';
      const data = await response.text();
      
      console.log(`[Proxy] Received ${data.length} bytes. Content-Type: ${contentType}`);
      
      // Log first 100 chars for debugging
      console.log(`[Proxy] Start of data: ${data.substring(0, 100).replace(/\n/g, ' ')}`);

      res.header("Content-Type", "text/plain; charset=utf-8");
      res.send(data);
    } catch (error) {
      console.error("[Proxy] Critical error:", error);
      res.status(500).send("Erro interno no servidor ao buscar a planilha.");
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        host: '0.0.0.0',
        port: 3000
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
