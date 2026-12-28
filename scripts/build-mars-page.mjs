import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';

const projectRoot = new URL('../', import.meta.url);
const sourceUrl = new URL('source/mars-source.html', projectRoot);
const manifestUrl = new URL('source/source-manifest.json', projectRoot);
const outputUrl = new URL('public/mars.html', projectRoot);
const temporaryUrl = new URL('public/mars.html.tmp', projectRoot);

function sha256(value) {
  return createHash('sha256').update(value).digest('hex').toUpperCase();
}

function countMatches(value, pattern) {
  return [...value.matchAll(pattern)].length;
}

function replaceRequired(value, search, replacement, label) {
  if (!value.includes(search)) {
    throw new Error(`Unable to transform ${label}`);
  }
  return value.replace(search, replacement);
}

function decodeSrcdoc(value) {
  return value
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&')
    .replaceAll('\r\n', '\n');
}

function encodeSrcdoc(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function transformCutaway(document) {
  const iframePattern = /(<iframe\s+srcdoc=")([\s\S]*?)("\s+title="交互式三维温度剖切"><\/iframe>)/;
  const match = document.match(iframePattern);
  if (!match) throw new Error('Unable to locate the 3D cutaway iframe');

  let srcdoc = decodeSrcdoc(match[2]);
  srcdoc = replaceRequired(
    srcdoc,
    '{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/"}}',
    '{"imports":{"three":"/vendor/three.module.js"}}',
    'Three.js import map',
  );
  srcdoc = replaceRequired(
    srcdoc,
    "import { OrbitControls } from 'three/addons/controls/OrbitControls.js';",
    "import { OrbitControls } from '/vendor/OrbitControls.js';",
    'OrbitControls import',
  );
  srcdoc = replaceRequired(
    srcdoc,
    '  <div class="hint">Drag to orbit · Scroll to zoom · Right-drag to pan</div>',
    '  <div class="hint">Drag to orbit · Scroll to zoom</div>\n  <button type="button" id="reset-view">重置视角</button>',
    'camera reset control',
  );
  srcdoc = replaceRequired(
    srcdoc,
    '  <div class="boundary-key"><span class="swatch"></span><span>Rc = 1800 km</span><span class="swatch mantle"></span><span>Rmantle = 3339.5 km</span><span class="swatch"></span><span>Rp = 3389.5 km</span></div>',
    '  <div class="boundary-key"><span class="swatch"></span><span>Rc = 1800 km</span><span class="swatch mantle"></span><span>Rmantle = 3339.5 km</span><span class="swatch"></span><span>Rp = 3389.5 km</span></div>\n  <div class="attribution">Mars surface: <a href="https://astrogeology.usgs.gov/search/map/mars_viking_colorized_global_mosaic_232m" target="_blank" rel="noopener">NASA/USGS Viking MDIM 2.1</a> · public domain</div>',
    'texture attribution',
  );
  srcdoc = replaceRequired(
    srcdoc,
    '.swatch.mantle { background: #67e8f9; }',
    '.swatch.mantle { background: #67e8f9; }\n#reset-view { margin-top: 10px; border: 1px solid rgba(148,163,184,.42); background: rgba(15,23,42,.72); color: #e2e8f0; border-radius: 999px; padding: 7px 12px; cursor: pointer; }\n#reset-view:hover, #reset-view:focus-visible { border-color: #67e8f9; color: #fff; outline: none; }\n.attribution { margin-top: 10px; color: #94a3b8; font-size: 10px; line-height: 1.4; }\n.attribution a { color: #cbd5e1; text-decoration-color: rgba(103,232,249,.55); }',
    '3D control styles',
  );
  srcdoc = replaceRequired(
    srcdoc,
    '@media (max-width: 700px) { .panel { left: 12px; top: 12px; } .legend { right: 12px; bottom: 12px; width: 240px; } }',
    '@media (max-width: 700px) { .panel { left: 8px; right: 8px; top: 8px; width: auto; padding: 10px 12px; } h1 { font-size: 18px; margin-bottom: 3px; } #subtitle { margin-bottom: 8px; font-size: 12px; } .buttons { gap: 5px; } button { padding: 6px 8px; font-size: 11px; } .hint { display: inline-block; margin-top: 8px; font-size: 10px; } #reset-view { margin: 8px 0 0 8px; padding: 5px 9px; } .legend { left: 8px; right: 8px; bottom: 8px; width: auto; padding: 8px 10px; } .legend-title { margin-bottom: 5px; font-size: 12px; } .gradient { height: 12px; } .ticks { font-size: 9px; } .boundary-key { grid-template-columns: 14px 1fr 14px 1fr 14px 1fr; gap: 4px 5px; margin-top: 7px; font-size: 9px; } .attribution { margin-top: 5px; font-size: 8px; } }',
    'narrow-screen layout',
  );
  srcdoc = replaceRequired(
    srcdoc,
    'camera.position.set(4.4, 3.4, 4.4);',
    'camera.position.set(-4.4, 3.4, 4.4);',
    'initial cutaway camera position',
  );
  srcdoc = replaceRequired(
    srcdoc,
    'controls.minDistance = 2.2;\ncontrols.maxDistance = 10;',
    'controls.enablePan = false;\ncontrols.minDistance = 2.8;\ncontrols.maxDistance = 8;\ncontrols.minAzimuthAngle = -Math.PI * 0.40;\ncontrols.maxAzimuthAngle = -Math.PI * 0.10;\ncontrols.minPolarAngle = Math.PI * 0.22;\ncontrols.maxPolarAngle = Math.PI * 0.78;',
    'stable camera constraints',
  );

  // SphereGeometry uses (-cos(phi), sin(phi)) in XZ. The open quadrant
  // runs from +Z to -X, while createCap uses (+cos(angle), sin(angle)).
  srcdoc = replaceRequired(srcdoc, 'createCap(0);', 'createCap(Math.PI);', 'negative X face');
  srcdoc = replaceRequired(srcdoc, 'addBoundaryArc(radius, 0, color);',
    'addBoundaryArc(radius, Math.PI, color);', 'negative X boundaries');
  srcdoc = replaceRequired(srcdoc, 'SphereGeometry(1, 128, 72,',
    'SphereGeometry(1, 192, 160,', 'match cap and shell latitude samples');
  // A full circle would cross the removed sector in free space.
  const wireStart = srcdoc.indexOf('function addWireCircle(');
  const wireEnd = srcdoc.indexOf('function updateProfile(', wireStart);
  if (wireStart < 0 || wireEnd < 0) throw new Error('Missing wireframe block');
  srcdoc = srcdoc.slice(0, wireStart) + `
  // Mark the common polar edge without shading the temperature field.
  model.add(new THREE.Mesh(
    new THREE.CylinderGeometry(0.003,0.003,2,12),
    new THREE.MeshBasicMaterial({color:0x5a3328,transparent:true,opacity:0.68})
  ));
  ` + srcdoc.slice(wireEnd);

  const proceduralStart = srcdoc.indexOf('function makeMarsTexture() {');
  const proceduralEndMarker = 'marsTexture.anisotropy = 4;';
  const proceduralEnd = srcdoc.indexOf(proceduralEndMarker, proceduralStart);
  if (proceduralStart === -1 || proceduralEnd === -1) {
    throw new Error('Unable to replace procedural Mars texture');
  }
  const textureLoader = `const marsTexture = await new THREE.TextureLoader().loadAsync('/assets/mars-viking-mdim21-4096.jpg');
marsTexture.colorSpace = THREE.SRGBColorSpace;
marsTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
marsTexture.wrapS = THREE.RepeatWrapping;`;
  srcdoc = `${srcdoc.slice(0, proceduralStart)}${textureLoader}${srcdoc.slice(proceduralEnd + proceduralEndMarker.length)}`;

  srcdoc = replaceRequired(
    srcdoc,
    'new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.82, metalness: 0, side: THREE.DoubleSide})',
    'new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide, depthTest: true, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1})',
    'thermal cap material',
  );
  srcdoc = replaceRequired(
    srcdoc,
    '  mesh.userData.radialSegments = radialSegments;\n  model.add(mesh);',
    '  mesh.userData.radialSegments = radialSegments;\n  mesh.renderOrder = 2;\n  model.add(mesh);',
    'thermal cap render order',
  );
  srcdoc = replaceRequired(
    srcdoc,
    "const labels = {'4.5':'Initial thermal state — 4.50 Ga','2.25':'Midpoint thermal state — 2.25 Ga','0.0':'Present thermal state — 0.00 Ga'};",
    "let activeAge = '4.5';\nconst labels = {'4.5':'Initial thermal state — 4.50 Ga','2.25':'Midpoint thermal state — 2.25 Ga','0.0':'Present thermal state — 0.00 Ga'};",
    'active thermal age state',
  );
  srcdoc = replaceRequired(
    srcdoc,
    '    document.getElementById(\'subtitle\').textContent = labels[button.dataset.age];\n    updateProfile(button.dataset.age);',
    '    activeAge = button.dataset.age;\n    document.getElementById(\'subtitle\').textContent = labels[activeAge];\n    updateProfile(activeAge);',
    'thermal age controls',
  );
  srcdoc = replaceRequired(
    srcdoc,
    "updateProfile('4.5');",
    `updateProfile('4.5');

function resetView() {
  const dampingEnabled = controls.enableDamping;
  controls.enableDamping = false;
  controls.reset();
  camera.position.copy(controls.position0);
  controls.target.copy(controls.target0);
  controls.update();
  controls.enableDamping = dampingEnabled;
}
document.getElementById('reset-view').addEventListener('click', resetView);

Object.defineProperty(window, '__marsCutawayDiagnostics', {
  get() {
    return {
      activeAge,
      azimuth: controls.getAzimuthalAngle(),
      polar: controls.getPolarAngle(),
      distance: camera.position.distanceTo(controls.target),
      capCount: capMeshes.length,
      capsVisible: capMeshes.every((cap) => cap.visible),
      localTexture: marsTexture.image?.currentSrc || marsTexture.image?.src || '',
    };
  },
});`,
    'reset view and diagnostics',
  );

  return document.replace(iframePattern, `${match[1]}${encodeSrcdoc(srcdoc)}${match[3]}`);
}

async function main() {
  const [sourceBuffer, manifestText] = await Promise.all([
    readFile(sourceUrl),
    readFile(manifestUrl, 'utf8'),
  ]);
  const manifest = JSON.parse(manifestText);
  const actualHash = sha256(sourceBuffer);
  if (actualHash !== manifest.sourceSha256) {
    throw new Error(`Source checksum mismatch: expected ${manifest.sourceSha256}, received ${actualHash}`);
  }

  const source = sourceBuffer.toString('utf8');
  if (countMatches(source, /id="interactive3d"/g) !== 1) {
    throw new Error('Expected exactly one #interactive3d section');
  }
  if (countMatches(source, /<iframe\s+srcdoc=/g) !== 1) {
    throw new Error('Expected exactly one inline 3D iframe');
  }
  if (!source.includes('</head>')) {
    throw new Error('Source page has no closing head tag');
  }

  const marker = '<!-- MARS SITE GENERATED BUILD: source checksum verified -->\n';
  const marked = source.replace('</head>', `${marker}</head>`);
  const generated = transformCutaway(marked);
  await mkdir(new URL('public/', projectRoot), { recursive: true });
  await writeFile(temporaryUrl, generated, 'utf8');
  await rename(temporaryUrl, outputUrl);
}

await main();
