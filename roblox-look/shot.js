// serve the rlook folder and screenshot the canvas
const http = require('http'), fs = require('fs'), path = require('path');
const root = process.argv[2], out = process.argv[3];
const types = {'.html': 'text/html', '.js': 'text/javascript'};
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, {'Content-Type': types[path.extname(p)] || 'application/octet-stream'}); r.end(d); }); });
srv.listen(0, async () => {
  const {chromium} = require('playwright');
  const b = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  const pg = await b.newPage({viewport: {width: 1080, height: 1920}});
  pg.on('console', (m) => console.log('console:', m.text())); pg.on('pageerror', (e) => console.log('ERR', e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await pg.waitForFunction(() => window.__done === true, null, {timeout: 600000});
  await pg.locator('canvas').screenshot({path: out});
  await b.close(); srv.close(); console.log('saved', out);
});
