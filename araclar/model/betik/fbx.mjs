import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
const R = process.argv[2];
const T = pathToFileURL(R + '/node_modules/three/').href;
globalThis.self = globalThis;
globalThis.window = globalThis;
globalThis.document = {
  createElementNS: () => ({ addEventListener() {}, removeEventListener() {}, set src(v) {} }),
};
const THREE = await import(T + 'build/three.module.js');
const { FBXLoader } = await import(T + 'examples/jsm/loaders/FBXLoader.js');
const b = fs.readFileSync(process.argv[3]);
const o = new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), '');
o.updateMatrixWorld(true);
const idx = [];
const bufs = [];
let off = 0;
o.traverse((m) => {
  if (!m.isMesh) return;
  const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
  const p = g.attributes.position;
  const a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    a[3 * i] = p.getX(i);
    a[3 * i + 1] = p.getY(i);
    a[3 * i + 2] = p.getZ(i);
  }
  g.computeBoundingBox();
  const bb = g.boundingBox;
  const yol = [];
  let q = m.parent;
  while (q) {
    if (q.name) yol.push(q.name);
    q = q.parent;
  }
  idx.push({
    ad: m.name,
    yol: yol.slice(0, 4),
    off,
    n: p.count,
    bb: [bb.min.toArray(), bb.max.toArray()].flat().map((x) => +x.toFixed(3)),
    mat: [].concat(m.material).map((x) => x.name),
    grup: g.groups.map((x) => [x.start, x.count, x.materialIndex]),
    uv: !!g.attributes.uv,
  });
  bufs.push(Buffer.from(a.buffer));
  off += p.count;
});
fs.writeFileSync(process.argv[4] + '.json', JSON.stringify(idx));
fs.writeFileSync(process.argv[4] + '.bin', Buffer.concat(bufs));
console.log(idx.length, off / 3);
