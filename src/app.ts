import { readFile } from "node:fs/promises";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { demoDate, demoNow, demoOrders } from "./demo-data.js";
import { createReturnsDesk } from "./returns.js";

const assets = new Map([
  ["/", { file: "../../web/index.html", type: "text/html" }],
  ["/styles.css", { file: "../../web/styles.css", type: "text/css" }],
  ["/app.js", { file: "../web/app.js", type: "text/javascript" }],
]);

function json(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > 8192) {
      req.resume();
      throw new Error("Body too large");
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export function createApp() {
  const desk = createReturnsDesk(demoOrders, demoNow);

  return createServer(async (req, res) => {
    const path = req.url?.split("?")[0] ?? "";

    if (req.method === "POST" && path === "/api/returns") {
      let body: unknown;
      try {
        body = await readJson(req);
      } catch {
        return json(res, 400, { error: "Send a valid JSON request." });
      }
      const result = desk.submit(body);
      return json(res, result.status, result.body);
    }

    if (req.method === "GET") {
      if (path === "/api/returns") {
        return json(res, 200, desk.listReturns());
      }
      if (path === "/api/orders") {
        return json(res, 200, { today: demoDate, orders: demoOrders });
      }
      const asset = assets.get(path);
      if (asset) {
        try {
          const content = await readFile(new URL(asset.file, import.meta.url));
          res.writeHead(200, { "Content-Type": `${asset.type}; charset=utf-8` });
          return res.end(content);
        } catch {
          return json(res, 500, { error: "Unable to load the page." });
        }
      }
    }

    return json(res, 404, { error: "Not found." });
  });
}
