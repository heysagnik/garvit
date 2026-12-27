// The yellow and black E42 buggy, modelled in code from public/photos/campus.jpg. An illustration, not CAD.
// Units are roughly metres. +x is forward, +y up, +z the right-hand side.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const YELLOW = '#e8aa00';
const DARK = '#17171a';

function texture(width, height, draw) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// grey speckle used for bump and roughness, so surfaces don't read as smooth plastic
function grain(size, base, spread, repeat) {
  const t = texture(size, size, c => {
    const img = c.createImageData(size, size);
    let seed = 7;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      img.data.fill(base + (seed % spread) - spread / 2, i, i + 3);
      img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  });
  t.colorSpace = THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  return t;
}

// road dust rising from the bottom edge, plus a few scuffs
function wear(c, width, height) {
  const dust = c.createLinearGradient(0, height, 0, height * 0.55);
  dust.addColorStop(0, 'rgba(150,125,95,.34)');
  dust.addColorStop(1, 'rgba(150,125,95,0)');
  c.fillStyle = dust;
  c.fillRect(0, 0, width, height);
  c.strokeStyle = 'rgba(255,255,255,.12)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 137) % width;
    const y = height - ((i * 71) % (height * 0.5));
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 6 + (i % 17), y - 2 + (i % 5));
    c.stroke();
  }
}

function shape(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.fill();
}

// the graphic on the tall panel behind the driver
const backArt = () => texture(512, 640, c => {
  shape(c, DARK, [[0, 0], [512, 0], [512, 640], [0, 640]]);
  shape(c, YELLOW, [[18, 18], [236, 18], [220, 240]]);
  shape(c, YELLOW, [[276, 18], [494, 18], [292, 240]]);
  shape(c, '#6d6e73', [[22, 140], [95, 120], [215, 285], [215, 345], [120, 430], [22, 345]]);
  shape(c, '#6d6e73', [[490, 140], [417, 120], [297, 285], [297, 345], [392, 430], [490, 345]]);
  for (const flip of [false, true]) {
    const p = points => points.map(([x, y]) => [flip ? 512 - x : x, y]);
    shape(c, YELLOW, p([[0, 385], [215, 640], [160, 640], [0, 450]]));
    shape(c, '#eeeadf', p([[0, 450], [160, 640], [65, 640], [0, 562]]));
    shape(c, YELLOW, p([[0, 562], [65, 640], [0, 640]]));
  }
  wear(c, 512, 640);
});

// lower side panels
const sideArt = () => texture(640, 320, c => {
  shape(c, DARK, [[0, 0], [640, 0], [640, 320], [0, 320]]);
  shape(c, '#35363b', [[300, 40], [390, 40], [330, 320], [240, 320]]);
  shape(c, YELLOW, [[320, 130], [505, 320], [135, 320]]);
  wear(c, 640, 320);
});

const numberArt = () => texture(256, 256, c => {
  shape(c, DARK, [[0, 0], [256, 0], [256, 256], [0, 256]]);
  c.fillStyle = YELLOW;
  c.font = '900 150px Arial, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('E42', 128, 138, 236);
});

export function buildBuggy() {
  const car = new THREE.Group();
  const mat = (color, roughness, metalness = 0, extra) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const coat = (color, roughness, metalness) => new THREE.MeshPhysicalMaterial({
    color, roughness, metalness, clearcoat: 0.6, clearcoatRoughness: 0.3,
    bumpMap: grain(128, 128, 90, [1, 6]), bumpScale: 0.25,
  });
  const yellow = coat(0xe0a200, 0.42, 0.2);
  const frame = coat(0x121215, 0.45, 0.35);
  const plate = mat(0x17171a, 0.6, 0.15, { bumpMap: grain(128, 128, 120, [3, 3]), bumpScale: 0.3 });
  const rubber = mat(0x141416, 0.92, 0, { bumpMap: grain(256, 128, 200, [8, 2]), bumpScale: 1.2 });
  const rim = mat(0x0d0d10, 0.32, 0.65);
  const steel = mat(0xb9bbc2, 0.32, 0.95, { roughnessMap: grain(128, 190, 110, [1, 8]) });
  const blue = mat(0x1747c9, 0.28, 0.75);
  const bronze = mat(0x6a4a34, 0.3, 0.8);
  const foam = mat(0xdedbd2, 0.95, 0, { bumpMap: grain(128, 128, 160, [2, 8]), bumpScale: 0.8 });
  const leather = mat(0x74291a, 0.5, 0, { bumpMap: grain(128, 128, 180, [6, 1]), bumpScale: 0.6 });
  const fabric = mat(0x202025, 0.95, 0, { bumpMap: grain(128, 128, 200, [4, 4]), bumpScale: 0.9 });
  const red = mat(0xa8131f, 0.4, 0.3);
  const orange = mat(0xd8560f, 0.55);

  const add = (geometry, material, position, parent = car) => {
    const mesh = new THREE.Mesh(geometry, material);
    if (position) mesh.position.copy(position);
    parent.add(mesh);
    return mesh;
  };
  // identical parts share one geometry: far less to build
  const cache = new Map();
  const shared = (key, make) => cache.get(key) ?? cache.set(key, make()).get(key);
  const ball = r => shared(`ball${r}`, () => new THREE.SphereGeometry(r, 10, 6));
  const tube = (a, b, r = 0.033, material = frame) => {
    const dir = b.clone().sub(a);
    const mesh = add(new THREE.CylinderGeometry(r, r, dir.length(), 14), material, a.clone().add(b).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(V(0, 1), dir.normalize());
    add(ball(r), material, a);
    add(ball(r), material, b);
  };
  const path = (points, material, r) => points.slice(1).forEach((p, i) => tube(points[i], p, r, material));
  // white foam padding over part of a tube
  const pad = (a, b, from, to) => tube(a.clone().lerp(b, from), a.clone().lerp(b, to), 0.052, foam);
  // flat panel; corners run top-left, top-right, bottom-right, bottom-left
  const panel = (corners, material) => {
    const g = new THREE.BufferGeometry().setFromPoints([0, 3, 1, 1, 3, 2].map(i => corners[i]));
    const uv = [[0, 1], [1, 1], [1, 0], [0, 0]];
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 3, 1, 1, 3, 2].flatMap(i => uv[i]), 2));
    g.computeVertexNormals();
    const m = material.clone();
    m.side = THREE.DoubleSide;
    add(g, m).userData.skin = true;
    const normal = corners[1].clone().sub(corners[0]).cross(corners[3].clone().sub(corners[0])).normalize();
    const centre = corners.reduce((sum, p) => sum.add(p), new THREE.Vector3()).multiplyScalar(0.25);
    for (const corner of corners) {
      for (const side of [1, -1]) {
        const screw = add(shared('screw', () => new THREE.CylinderGeometry(0.012, 0.012, 0.008, 8)), steel,
          corner.clone().lerp(centre, 0.09).addScaledVector(normal, 0.006 * side));
        screw.quaternion.setFromUnitVectors(V(0, 1), normal);
        screw.userData.skin = true;
      }
    }
  };
  const art = map => new THREE.MeshStandardMaterial({ map, roughness: 0.45, metalness: 0.1 });
  const back = art(backArt());
  const side = art(sideArt());

  for (const s of [1, -1]) {
    const p = (x, y, z) => V(x, y, z * s);
    // front hoop: two long bars running from the nose to the roof
    const foot = p(1.24, 0.97, 0.27);
    const head = p(0.14, 1.82, 0.28);
    path([p(1.25, 0.5, 0.27), foot, head], yellow);
    pad(foot, head, 0.34, 0.68);
    pad(foot, head, 0.92, 1);
    // roof rails back to the tall panel
    const rear = p(-0.72, 1.75, 0.37);
    tube(head, rear, 0.033, yellow);
    pad(head, rear, 0.06, 0.78);
    path([rear, p(-0.5, 0.96, 0.45), p(-0.58, 0.43, 0.45)], frame);
    path([rear, p(-0.86, 1.62, 0.37), p(-1.14, 0.8, 0.33), p(-1.1, 0.55, 0.33)], frame);
    // sill and floor rails
    path([p(1.24, 0.9, 0.27), p(0.6, 0.95, 0.44), p(-0.5, 0.96, 0.46), p(-1.14, 0.8, 0.33)], frame);
    path([p(1.25, 0.5, 0.27), p(0.58, 0.43, 0.44), p(-0.58, 0.43, 0.45), p(-1.1, 0.55, 0.33)], frame);
    path([p(0.6, 0.43, 0.44), p(0.6, 1.14, 0.42), p(0.95, 0.93, 0.34)], frame);

    const corners = [p(0.58, 0.93, 0.455), p(-0.72, 0.96, 0.46), p(-0.55, 0.45, 0.46), p(0.55, 0.45, 0.45)];
    panel(s > 0 ? [corners[1], corners[0], corners[3], corners[2]] : corners, side);
    tube(p(0.5, 0.46, 0.48), p(0.04, 0.92, 0.48), 0.022, yellow);
    tube(p(-0.04, 0.92, 0.48), p(-0.5, 0.46, 0.48), 0.022, yellow);
  }
  // cross members
  for (const [x, y, z, m] of [
    [1.25, 0.5, 0.27, yellow], [1.24, 0.97, 0.27, frame], [0.14, 1.82, 0.28, frame], [-0.72, 1.75, 0.37, frame],
    [-0.5, 0.96, 0.45, frame], [-1.14, 0.8, 0.33, yellow], [-1.1, 0.55, 0.33, frame], [0.6, 1.14, 0.42, frame],
    [0.58, 0.43, 0.44, frame], [-0.58, 0.43, 0.45, frame],
  ]) tube(V(x, y, -z), V(x, y, z), 0.03, m);

  // tall back panel, nose plates and floor
  panel([V(-0.72, 1.73, -0.36), V(-0.72, 1.73, 0.36), V(-0.5, 0.96, 0.45), V(-0.5, 0.96, -0.45)], back);
  panel([V(0.88, 1.17, -0.3), V(0.88, 1.17, 0.3), V(1.29, 0.96, 0.29), V(1.29, 0.96, -0.29)], plate);
  panel([V(1.285, 0.94, 0.25), V(1.285, 0.94, -0.25), V(1.285, 0.52, -0.25), V(1.285, 0.52, 0.25)], art(numberArt()));
  panel([V(0.58, 0.43, -0.43), V(0.58, 0.43, 0.43), V(-0.58, 0.43, 0.44), V(-0.58, 0.43, -0.44)], plate);
  // front bumper bar
  tube(V(1.43, 0.47, -0.3), V(1.43, 0.47, 0.3), 0.032);
  for (const s of [1, -1]) {
    tube(V(1.25, 0.5, 0.2 * s), V(1.43, 0.47, 0.2 * s), 0.025);
    add(new THREE.SphereGeometry(0.037, 12, 8), foam, V(1.43, 0.47, 0.31 * s));
  }

  // seat, steering wheel, motor and aerial
  const box = (w, h, d, material, position, r = 0.025) => add(new RoundedBoxGeometry(w, h, d, 3, r), material, position);
  const hose = (points, r, material) =>
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 40, r, 8), material);
  // bucket seat with side bolsters and a four-point harness
  box(0.4, 0.09, 0.36, fabric, V(-0.12, 0.53), 0.04);
  box(0.1, 0.62, 0.34, fabric, V(-0.37, 0.87), 0.045).rotation.z = 0.2;
  box(0.14, 0.15, 0.22, fabric, V(-0.45, 1.25), 0.05).rotation.z = 0.2;
  for (const s of [1, -1]) {
    box(0.4, 0.14, 0.07, fabric, V(-0.12, 0.57, 0.2 * s), 0.03);
    box(0.13, 0.5, 0.07, fabric, V(-0.33, 0.86, 0.19 * s), 0.03).rotation.z = 0.2;
    hose([V(-0.62, 1.2, 0.09 * s), V(-0.43, 1.14, 0.09 * s), V(-0.3, 0.85, 0.09 * s), V(-0.2, 0.6, 0.08 * s)], 0.014, red);
    // pedals
    box(0.025, 0.13, 0.08, steel, V(0.84, 0.57, 0.14 * s), 0.008).rotation.z = -0.3;
    tube(V(0.84, 0.54, 0.14 * s), V(0.9, 0.44, 0.14 * s), 0.01, steel);
  }
  box(0.07, 0.035, 0.09, steel, V(-0.21, 0.6), 0.008);
  const steering = add(new THREE.TorusGeometry(0.17, 0.03, 14, 40), leather, V(0.34, 1.05));
  steering.rotation.set(0, Math.PI / 2, 0);
  steering.rotateX(-0.35);
  for (const s of [1, -1]) tube(V(0.34, 1.05), V(0.34, 1.0, 0.15 * s), 0.012);
  tube(V(0.34, 1.05), V(0.74, 0.78), 0.022);
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.38, 28), steel, V(-0.86, 0.6)).rotation.x = Math.PI / 2;
  for (let i = -4; i <= 4; i++) {
    add(new THREE.TorusGeometry(0.175, 0.008, 8, 32), steel, V(-0.86, 0.6, i * 0.036));
  }
  box(0.28, 0.2, 0.46, plate, V(-0.86, 0.84), 0.03);
  for (let i = -3; i <= 3; i++) box(0.24, 0.025, 0.018, steel, V(-0.86, 0.95, i * 0.055), 0.006);
  for (const s of [1, -1]) {
    hose([V(-0.78, 0.9, 0.18 * s), V(-0.66, 1.0, 0.22 * s), V(-0.6, 0.78, 0.25 * s), V(-0.76, 0.6, 0.2 * s)], 0.02, orange);
    hose([V(1.05, 0.62, 0.1 * s), V(0.9, 0.86, 0.18 * s), V(0.65, 0.66, 0.34 * s), V(0, 0.5, 0.4 * s), V(-0.7, 0.62, 0.34 * s)], 0.009, rubber);
    hose([V(0.9, 0.86, 0.12 * s), V(1.12, 0.9, 0.04 * s), V(1.18, 0.66, 0.16 * s), V(0.96, 0.5, 0.42 * s)], 0.007, rubber);
  }
  tube(V(-0.78, 1.74, -0.34), V(-0.86, 2.08, -0.34), 0.004, steel);

  // wheels, arms and air shocks
  const tyreProfile = [[0.23, -0.12], [0.34, -0.15], [0.39, -0.12], [0.41, -0.06], [0.41, 0.06], [0.39, 0.12], [0.34, 0.15], [0.23, 0.12]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  // one arrow-shaped tread block, shared by every tyre
  const block = new THREE.Shape([[-0.045, -0.014], [0, 0.008], [0.045, -0.014], [0.045, 0.012], [0, 0.034], [-0.045, 0.012]]
    .map(([x, y]) => new THREE.Vector2(x, y)));
  const tread = new THREE.ExtrudeGeometry(block, { depth: 0.022, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 1 });
  tread.translate(0, -0.01, -0.011);

  for (const x of [1.0, -0.98]) {
    for (const s of [1, -1]) {
      const wheel = new THREE.Group();
      wheel.position.set(x, 0.43, 0.8 * s);
      car.add(wheel);
      const turn = mesh => {
        mesh.rotation.x = Math.PI / 2;
        return mesh;
      };
      turn(add(new THREE.LatheGeometry(tyreProfile, 56), rubber, null, wheel));
      for (let i = 0; i < 20; i++) {
        for (const half of [1, -1]) {
          const a = ((i + (half > 0 ? 0.5 : 0)) / 20) * Math.PI * 2;
          const radial = V(Math.cos(a), Math.sin(a));
          const lug = add(tread, rubber, radial.clone().multiplyScalar(0.412).setZ(half * 0.066), wheel);
          // lug frame: x across the tyre, y around it, z outwards
          lug.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
            V(0, 0, half), V(-Math.sin(a) * half, Math.cos(a) * half), radial));
          const shoulder = add(shared('shoulder', () => new RoundedBoxGeometry(0.05, 0.075, 0.022, 1, 0.008)), rubber,
            radial.clone().multiplyScalar(0.375).setZ(half * 0.137), wheel);
          shoulder.rotation.z = a;
        }
      }
      for (const face of [1, -1]) {
        for (const r of [0.27, 0.335]) add(new THREE.TorusGeometry(r, 0.006, 6, 56), rubber, V(0, 0, 0.149 * face), wheel);
      }
      // valve stem
      turn(add(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8), steel, V(0, -0.19, 0.11 * s), wheel));
      turn(add(new THREE.CylinderGeometry(0.235, 0.235, 0.17, 40), rim, null, wheel));
      add(new THREE.TorusGeometry(0.215, 0.02, 12, 40), rim, V(0, 0, 0.09 * s), wheel);
      add(new THREE.TorusGeometry(0.13, 0.014, 10, 32), rim, V(0, 0, 0.09 * s), wheel);
      turn(add(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 6), blue, V(0, 0, 0.11 * s), wheel));
      turn(add(new THREE.CylinderGeometry(0.028, 0.028, 0.07, 16), steel, V(0, 0, 0.13 * s), wheel));
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        turn(add(new THREE.CylinderGeometry(0.013, 0.013, 0.04, 8), steel,
          V(Math.cos(a) * 0.088, Math.sin(a) * 0.088, 0.1 * s), wheel));
      }
      wheel.traverse(o => (o.userData.skin = true));
      // brake disc and caliper sit inboard of the wheel, so they stay when it fades
      turn(add(new THREE.CylinderGeometry(0.17, 0.17, 0.018, 36), steel, V(x, 0.43, 0.66 * s)));
      add(new RoundedBoxGeometry(0.08, 0.13, 0.07, 2, 0.02), red, V(x - 0.13, 0.49, 0.66 * s));

      const inner = x > 0 ? 0.85 : -0.85;
      for (const [dx, y, m] of [[0.22, 0.52, yellow], [-0.22, 0.52, yellow], [0.14, 0.72, frame], [-0.14, 0.72, frame]]) {
        tube(V(inner + dx, y, 0.3 * s), V(x, y < 0.6 ? 0.37 : 0.55, 0.65 * s), 0.024, m);
      }
      tube(V(x, 0.33, 0.66 * s), V(x, 0.58, 0.66 * s), 0.04, frame);
      if (x > 0) tube(V(0.78, 0.6, 0.18 * s), V(x - 0.08, 0.52, 0.64 * s), 0.013, steel);
      else {
        tube(V(-0.88, 0.52, 0.22 * s), V(x, 0.43, 0.62 * s), 0.022, steel);
        for (const t of [0.18, 0.82]) {
          const at = V(-0.88, 0.52, 0.22 * s).lerp(V(x, 0.43, 0.62 * s), t);
          add(new THREE.SphereGeometry(0.05, 16, 12), rubber, at);
        }
      }
      const low = V(x, 0.45, 0.58 * s);
      const high = V(x > 0 ? 0.82 : -0.92, 1.14, 0.36 * s);
      const mid = low.clone().lerp(high, 0.45);
      tube(low, mid, 0.027, steel);
      tube(mid, high, 0.05, bronze);
      tube(high.clone().lerp(mid, 0.05), high, 0.056, frame);
      const reservoir = V(-0.09 * Math.sign(x), 0, 0.02 * s);
      tube(mid.clone().add(reservoir), high.clone().add(reservoir), 0.032, bronze);
      for (const end of [low, high]) add(new THREE.TorusGeometry(0.035, 0.015, 8, 20), steel, end);
    }
  }

  // body and wheels get their own materials so they can fade and leave the frame
  const skins = new Map();
  car.traverse(o => {
    if (!o.isMesh || !o.userData.skin) return;
    if (!skins.has(o.material)) skins.set(o.material, Object.assign(o.material.clone(), { transparent: true }));
    o.material = skins.get(o.material);
  });
  // one mesh per material: far fewer draw calls for the shadow and occlusion passes
  car.updateMatrixWorld(true);
  const groups = new Map();
  const flat = new Map();
  car.traverse(o => {
    if (!o.isMesh) return;
    if (!flat.has(o.geometry)) flat.set(o.geometry, o.geometry.index ? o.geometry.toNonIndexed() : o.geometry);
    const g = flat.get(o.geometry).clone();
    g.applyMatrix4(o.matrixWorld);
    if (!groups.has(o.material)) groups.set(o.material, []);
    groups.get(o.material).push(g);
  });
  const merged = new THREE.Group();
  for (const [material, parts] of groups) {
    const mesh = new THREE.Mesh(mergeGeometries(parts), material);
    mesh.castShadow = mesh.receiveShadow = true;
    merged.add(mesh);
    parts.forEach(p => p.dispose());
  }
  merged.userData.ghost = k => skins.forEach(m => {
    m.opacity = 1 - 0.86 * k;
    m.depthWrite = k < 0.5;
  });

  return merged;
}
