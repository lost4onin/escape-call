// Serves public/ with the headers from vercel.json, so a policy that breaks the
// page breaks it here first.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const vercel = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const headers = Object.fromEntries(vercel.headers[0].headers.map(({ key, value }) => [key, value]));

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
};

export const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const file = normalize(join(root, pathname === "/" ? "index.html" : pathname));
  const type = types[extname(file)];
  try {
    if (!type || !file.startsWith(root)) throw new Error("not served");
    const body = await readFile(file);
    response.writeHead(200, { ...headers, "Content-Type": type }).end(body);
  } catch {
    response.writeHead(404, headers).end("Not found");
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(4173, "localhost", () => console.log("http://localhost:4173"));
}
