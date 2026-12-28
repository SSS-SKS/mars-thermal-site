import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const sourceUrl = new URL('../source/mars-source.html', import.meta.url);
const builtUrl = new URL('../public/mars.html', import.meta.url);
const protectedSectionIds = [
  'key-results',
  'mars-through-time',
  'timeseries',
  'radial',
  'temperature',
  'sensitivity',
  'mesh',
  'literature',
  'mars-magnetosphere',
  'gallery',
  'data',
  'conclusion',
];

function sha256(value) {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

function sectionById(html, id) {
  const start = html.indexOf(`<section id="${id}"`);
  assert.notEqual(start, -1, `missing section #${id}`);
  const end = html.indexOf('</section>', start);
  assert.notEqual(end, -1, `unclosed section #${id}`);
  return html.slice(start, end + '</section>'.length);
}

function outerScripts(html) {
  return [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(
    (match) => match[1],
  );
}

test('generated page carries the deterministic build marker', async () => {
  const built = await readFile(builtUrl, 'utf8');
  assert.match(built, /MARS SITE GENERATED BUILD/);
});

test('protected scientific sections remain byte-identical', async () => {
  const [source, built] = await Promise.all([
    readFile(sourceUrl, 'utf8'),
    readFile(builtUrl, 'utf8'),
  ]);
  for (const id of protectedSectionIds) {
    assert.equal(sha256(sectionById(built, id)), sha256(sectionById(source, id)), id);
  }
});

test('the first four business scripts remain byte-identical', async () => {
  const [source, built] = await Promise.all([
    readFile(sourceUrl, 'utf8'),
    readFile(builtUrl, 'utf8'),
  ]);
  const sourceScripts = outerScripts(source);
  const builtScripts = outerScripts(built);
  assert.ok(sourceScripts.length >= 5);
  assert.equal(builtScripts.length, sourceScripts.length);
  for (let index = 0; index < 4; index += 1) {
    assert.equal(sha256(builtScripts[index]), sha256(sourceScripts[index]), `script ${index + 1}`);
  }
});

test('temperature profile JSON remains byte-identical', async () => {
  const [source, built] = await Promise.all([
    readFile(sourceUrl, 'utf8'),
    readFile(builtUrl, 'utf8'),
  ]);
  const pattern = /&lt;script id=&quot;temperature-profiles&quot;[\s\S]*?&lt;\/script&gt;/;
  const sourceProfile = source.match(pattern)?.[0];
  const builtProfile = built.match(pattern)?.[0];
  assert.ok(sourceProfile);
  assert.equal(builtProfile, sourceProfile);
});

test('3D cutaway uses local scientific assets and a stable constrained camera', async () => {
  const built = await readFile(builtUrl, 'utf8');
  assert.match(built, /\/vendor\/three\.module\.js/);
  assert.match(built, /\/vendor\/OrbitControls\.js/);
  assert.match(built, /\/assets\/mars-viking-mdim21-4096\.jpg/);
  assert.doesNotMatch(built, /makeMarsTexture|Math\.random\(\)/);
  assert.match(built, /controls\.minAzimuthAngle/);
  assert.match(built, /controls\.maxAzimuthAngle/);
  assert.match(built, /controls\.minPolarAngle/);
  assert.match(built, /controls\.maxPolarAngle/);
  assert.match(built, /camera\.position\.set\(-4\.4, 3\.4, 4\.4\)/);
  assert.match(built, /controls\.minAzimuthAngle = -Math\.PI \* 0\.40/);
  assert.match(built, /controls\.maxAzimuthAngle = -Math\.PI \* 0\.10/);
  assert.match(built, /id=&quot;reset-view&quot;/);
  assert.match(built, /function resetView\(\) \{[\s\S]*?controls\.reset\(\)/);
  assert.match(built, /function resetView\(\) \{[\s\S]*?controls\.enableDamping = false/);
  assert.match(built, /function resetView\(\) \{[\s\S]*?camera\.position\.copy\(controls\.position0\)/);
  assert.match(built, /NASA\/USGS Viking MDIM 2\.1/);
});

test('3D overlay remains readable on narrow screens', async () => {
  const built = await readFile(builtUrl, 'utf8');
  assert.match(built, /@media \(max-width: 700px\)[\s\S]*?\.panel \{ left: 8px; right: 8px;/);
  assert.match(built, /@media \(max-width: 700px\)[\s\S]*?\.legend \{ left: 8px; right: 8px;/);
});

test('3D cutaway keeps depth-safe double-sided thermal caps', async () => {
  const built = await readFile(builtUrl, 'utf8');
  assert.match(built, /side: THREE\.DoubleSide/);
  assert.match(built, /depthTest: true/);
  assert.match(built, /depthWrite: true/);
  assert.match(built, /polygonOffset: true/);
  assert.match(built, /mesh\.renderOrder = 2/);
});

test('both caps and layer curves meet the two cut meridians', async () => {
  const built = await readFile(builtUrl, 'utf8');
  assert.ok(built.includes('SphereGeometry(1, 192, 160, Math.PI / 2, Math.PI * 1.5'));
  for (const angle of ['Math.PI', 'Math.PI / 2']) {
    assert.ok(built.includes('createCap(' + angle + ');'));
    assert.ok(built.includes('addBoundaryArc(radius, ' + angle + ', color);'));
  }
  assert.ok(!built.includes('createCap(0);'));
  assert.ok(!built.includes('addWireCircle('));
});
