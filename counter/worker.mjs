import { DurableObject } from 'cloudflare:workers';

export class PageLoadCounter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS page_loads (
        id INTEGER PRIMARY KEY,
        count INTEGER NOT NULL
      )
    `);
  }

  fetch() {
    const { count } = this.sql.exec(`
      INSERT INTO page_loads (id, count) VALUES (1, 1)
      ON CONFLICT(id) DO UPDATE SET count = count + 1
      RETURNING count
    `).one();

    return Response.json({ count }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  }
}

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/page-load-count') return fetch(request);

    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    }

    if (request.headers.get('Origin') !== url.origin) {
      return new Response(null, { status: 403 });
    }

    return env.PAGE_LOAD_COUNTER.getByName('homepage').fetch(request);
  },
};
