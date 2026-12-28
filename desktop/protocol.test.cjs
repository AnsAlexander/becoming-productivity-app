const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs/promises');
const { makeHandler } = require('./protocol.cjs');
test('desktop protocol serves local assets and denies external paths and writes', async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(),'becoming-test-'));
  try {
    await fs.writeFile(path.join(root,'index.html'),'<h1>Demo</h1>');
    await fs.writeFile(path.join(root,'style.css'),'body { color: black; }');
    const handle = makeHandler(root);
    const response = await handle(new Request('becoming://planner/'));
    assert.equal(response.status,200);
    assert.equal(await response.text(),'<h1>Demo</h1>');
    assert.match(response.headers.get('content-security-policy'), /connect-src 'none'/);
    assert.equal((await handle(new Request('becoming://planner/style.css'))).status,200);
    for(const url of ['becoming://outside/index.html','becoming://planner/%2e%2e%2fpackage.json','becoming://planner/secret.txt','becoming://planner/.env']) assert.equal((await handle(new Request(url))).status,404);
    assert.equal((await handle(new Request('becoming://planner/',{method:'POST'}))).status,405);
  } finally { await fs.rm(root,{recursive:true,force:true}); }
});
