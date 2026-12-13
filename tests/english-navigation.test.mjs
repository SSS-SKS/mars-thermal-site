import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const hub = new URL('../public/english-learning/', import.meta.url);
const html = await readFile(new URL('index.html', hub), 'utf8');
const links = [...html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)]
  .map(([, href]) => new URL(href, hub).href);

for (const [path, topic] of [['vocabulary/', '词汇'], ['writing-translation/', '翻译']]) {
  test(`English hub links to ${path} under the Pages project path`, async () => {
    const directory = new URL(path, hub);
    assert.ok(links.includes(directory.href), `Missing relative link to ${path}`);
    const page = await readFile(new URL('index.html', directory), 'utf8');
    assert.ok(page.match(/<title>(.*?)<\/title>/is)?.[1].includes(topic));
  });
}
