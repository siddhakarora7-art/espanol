import { readFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

const TYPES: Record<string, string> = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', m4a: 'audio/mp4', webmanifest: 'application/manifest+json' };

/** The built site under /espanol/, as GitHub serves it, but one that can be switched off, slowed down or updated. */
export class Site {
  #server!: Server;
  #port = 0;
  /** Asked before each file is served. Return false to fail the request, or a promise to delay it. */
  allow: (path: string) => boolean | Promise<boolean> = () => true;
  /** Set to publish a new version of the site. */
  version = 1;
  requests: string[] = [];

  get url() { return `http://localhost:${this.#port}/espanol/`; }

  async up() {
    this.#server = createServer(async (request, response) => {
      const path = new URL(request.url!, 'http://x').pathname.replace(/^\/espanol\//, '') || 'index.html';
      this.requests.push(path);
      try {
        if (!(await this.allow(path))) { response.writeHead(503).end(); return; }
        const body = await this.#read(path);
        const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '') ?? [];
        const headers = { 'content-type': TYPES[path.split('.').at(-1)!] ?? 'text/plain', 'accept-ranges': 'bytes' };
        if (from === undefined) { response.writeHead(200, { ...headers, 'content-length': body.length }).end(body); return; }
        const end = to ? Math.min(Number(to), body.length - 1) : body.length - 1;
        response.writeHead(206, { ...headers, 'content-range': `bytes ${from}-${end}/${body.length}`, 'content-length': end - Number(from) + 1 }).end(body.subarray(Number(from), end + 1));
      } catch { response.writeHead(404).end(); }
    });
    await new Promise<void>((resolve) => this.#server.listen(this.#port, 'localhost', resolve));
    this.#port = (this.#server.address() as AddressInfo).port;
  }

  /** Nothing answers any more, exactly as without a connection. */
  async down() {
    this.#server.closeAllConnections();
    await new Promise((resolve) => this.#server.close(resolve));
  }

  async #read(path: string) {
    const body = await readFile(`dist/${path}`);
    if (this.version === 1) return body;
    const edit = (change: (text: string) => string) => Buffer.from(change(body.toString()));
    if (path === 'index.html') return edit((s) => s.replace('<html lang="en">', `<html lang="en" data-version="${this.version}">`));
    // The list of stored files carries a fingerprint of each one.
    if (path === 'sw.js') return edit((s) => s.replace(/("?url"?:\s*["`]index\.html["`])|("?revision"?:\s*["`])(\w+)(["`],\s*"?url"?:\s*["`]index\.html["`])/, (all) => all.replace(/(revision"?:\s*["`])\w+/, `$1v${this.version}`)) + `\n// ${this.version}`);
    return body;
  }
}
