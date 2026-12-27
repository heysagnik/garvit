'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildBuggy } from './buggy';

// One camera shot per chapter: angle around the car, height angle, distance, and how see-through the body is.
const SHOTS = [
  { yaw: 0.85, pitch: 0.17, dist: 7.6, ghost: 0 },
  { yaw: 0.28, pitch: 0.11, dist: 7.8, ghost: 0 },
  { yaw: 0.72, pitch: 0.3, dist: 7.8, ghost: 1 },
  { yaw: 2.45, pitch: 0.24, dist: 7.8, ghost: 0 },
  { yaw: 1.5708, pitch: 0.07, dist: 8, ghost: 0 },
];

export default function Stage() {
  const host = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    // nothing that casts a shadow ever moves (only the camera does), so draw the shadow map once
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    el.append(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
    const key = new THREE.DirectionalLight(0xfff0e0, 2.6);
    key.position.set(3, 6, 4);
    key.castShadow = true;
    const shadowSize = el.clientWidth < 900 ? 1024 : 2048;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 14 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.015;
    key.shadow.radius = 4;
    const rim = new THREE.DirectionalLight(0xdfe6ff, 1.8);
    rim.position.set(-4, 2.5, -4);
    scene.add(key, rim);
    const car = buildBuggy();
    scene.add(car);

    // soft contact shadow painted once on a canvas
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const fade = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    fade.addColorStop(0, 'rgba(45,20,70,.6)');
    fade.addColorStop(0.55, 'rgba(45,20,70,.25)');
    fade.addColorStop(1, 'rgba(45,20,70,0)');
    g.fillStyle = fade;
    g.fillRect(0, 0, 256, 256);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 3),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    scene.add(shadow);
    // darker patches where each tyre meets the ground
    for (const [x, z] of [[1, 0.8], [1, -0.8], [-0.98, 0.8], [-0.98, -0.8]]) {
      const patch = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.5), shadow.material);
      patch.rotation.x = -Math.PI / 2;
      patch.position.set(x, 0.006, z);
      scene.add(patch);
    }
    // the sharp shadow of the frame and tyres on the ground
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ color: 0x2d1446, opacity: 0.32 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0.004;
    ground.receiveShadow = true;
    scene.add(ground);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const now = { ...SHOTS[0] };
    let drag = 0;
    let dragFrom = null;
    let chapter = 0;

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      camera.aspect = w / h;
    };
    // Where the car goes for one chapter: below that chapter's text and above the bottom bar.
    const frame = i => {
      const { clientWidth: w, clientHeight: h } = el;
      const narrow = w < 900;
      // phones: fill the width. Wide screens: leave room for the text columns.
      let zoom = narrow ? Math.min(0.92, camera.aspect * 1.15) : 0.92 * Math.min(1, camera.aspect / 1.25);
      let centre = h * 0.59;
      const panel = document.querySelector('.track').children[i];
      // on wide screens only the intro has text in the middle
      if (narrow || i === 0) {
        const text = Math.max(...[...panel.children].map(child => child.getBoundingClientRect().bottom));
        const top = text + 12;
        const bottom = document.querySelector('.hud').getBoundingClientRect().top - 4;
        const tall = 0.66; // height of the car on screen, as a share of h at zoom 1
        zoom = Math.max(0.3, Math.min(zoom, (bottom - top) / (tall * h)));
        const half = (tall * zoom * h) / 2;
        centre = narrow ? (top + bottom) / 2 : Math.max(top + half, Math.min(centre, bottom - half));
      }
      return { zoom, shift: centre - h / 2 };
    };

    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    let last = 0;
    let alive = true;
    const tick = time => {
      const dt = Math.min((time - last) / 1000, 0.1);
      last = time;
      const rail = document.querySelector('.rail');
      const progress = window.scrollY / ((rail.offsetHeight - rail.firstElementChild.offsetHeight) / SHOTS.length);
      // the photo chapter comes after the last shot, so fade the car away there
      const opacity = Math.max(0, Math.min(1, SHOTS.length - progress * 1.0));
      el.style.opacity = opacity;
      if (!opacity) return;
      const nearest = Math.round(progress);
      if (nearest !== chapter) {
        chapter = nearest;
        drag = 0;
      }
      // blend neighbouring shots so the car turns in step with the sideways slide
      const at = Math.max(0, Math.min(SHOTS.length - 1, still ? nearest : progress));
      const a = SHOTS[Math.floor(at)];
      const b = SHOTS[Math.ceil(at)];
      const t = at - Math.floor(at);
      const goal = Object.fromEntries(Object.keys(a).map(n => [n, a[n] + (b[n] - a[n]) * t]));
      const k = still ? 1 : 1 - Math.exp(-10 * dt);
      for (const name of Object.keys(now)) now[name] += (goal[name] - now[name]) * k;
      const yaw = now.yaw + drag + (still ? 0 : Math.sin(time / 2600) * 0.05);
      camera.position.set(
        Math.cos(yaw) * Math.cos(now.pitch) * now.dist,
        Math.sin(now.pitch) * now.dist + 0.75,
        Math.sin(yaw) * Math.cos(now.pitch) * now.dist,
      );
      camera.lookAt(0, 0.8, 0);
      const from = frame(Math.floor(at));
      const to = frame(Math.ceil(at));
      const { clientWidth: w, clientHeight: h } = el;
      camera.zoom = from.zoom + (to.zoom - from.zoom) * t;
      camera.setViewOffset(w, h, 0, -(from.shift + (to.shift - from.shift) * t), w, h);
      camera.updateProjectionMatrix();
      car.userData.ghost(now.ghost);
      renderer.render(scene, camera);
    };
    // compile shaders in the background so the page stays responsive meanwhile
    const start = () => alive && renderer.setAnimationLoop(tick);
    renderer.compileAsync(scene, camera).then(start, start);

    const down = e => {
      if (e.target.closest('a, button, [popover], img')) return;
      dragFrom = e.clientX;
    };
    const move = e => {
      if (dragFrom === null) return;
      drag += (e.clientX - dragFrom) * 0.008;
      dragFrom = e.clientX;
    };
    const up = () => (dragFrom = null);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);

    return () => {
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      observer.disconnect();
      alive = false;
      renderer.setAnimationLoop(null);
      scene.traverse(o => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (failed) return <img className="stage-fallback" src="/photos/campus.jpg" alt="Team GarVIT ATV parked on campus" />;
  return <div ref={host} className="stage" role="img" aria-label="3D illustration of a yellow and black tube-frame ATV, number E42" />;
}
