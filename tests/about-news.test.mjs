import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('About announces the latest creative tools and marks them as new', () => {
  const html = read('index.html');
  const news = html.slice(html.indexOf('id="about-news"'), html.indexOf('</ul>', html.indexOf('id="about-news"')));
  for (const heading of ['Draw in the view', 'Scene history and recovery', 'Change several at once', 'Your object library', 'Performance before export']) {
    assert.ok(news.includes(heading), `${heading} is in What is new`);
    assert.ok(news.indexOf(heading) < news.indexOf('Two more particle textures'), `${heading} precedes older news`);
  }
  assert.match(news, /kept in this browser/);
  const app = read('js/app.js');
  assert.ok(news.includes('Particle trails'));
  assert.match(app, /const NEWS = 'live-linked-trails-update';/);
  assert.match(app, /recalled\('news\.seen', ''\) !== NEWS/);
  assert.match(app, /keep\('news\.seen', NEWS\)/);
});
