const fs = require('node:fs/promises');
const path = require('node:path');
const types = {
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json',
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml',
  '.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'
};
const policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'";
function makeHandler(root) {
  return async req => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed',{status:405});
      const u = new URL(req.url);
      if (u.protocol !== 'becoming:' || u.hostname !== 'planner' || u.port || u.username || u.password) return new Response('Not found',{status:404});
      const name = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
      if (name.includes('\\') || name.includes('\0') || name.split('/').some(p=>p==='..'||p.startsWith('.'))) return new Response('Not found',{status:404});
      const full = path.resolve(root,name);
      if (!full.startsWith(path.resolve(root)+path.sep)) return new Response('Not found',{status:404});
      const type = types[path.extname(full).toLowerCase()];
      if (!type) return new Response('Not found',{status:404});
      const data = await fs.readFile(full);
      return new Response(req.method==='HEAD'?null:data,{headers:{'Content-Type':type,'Content-Security-Policy':policy,'X-Content-Type-Options':'nosniff'}});
    } catch { return new Response('Not found',{status:404}); }
  };
}
module.exports={makeHandler};
