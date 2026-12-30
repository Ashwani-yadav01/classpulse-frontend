import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js 3D centerpiece depicting a live classroom constellation:
 * a glowing central pulse hub, orbiting geometric student nodes connected by
 * neural dialogue arcs, tilted orbital rings, expanding response ripples, and
 * gentle bokeh particles with smooth pointer parallax.
 */
export const ClassroomPulseScene = ({
  className = '',
  offsetX = 0,
  nodeCount = 26,
  particleCount = 220,
}) => {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 8.6);

    // Lighting — warm coral key, seafoam rim, amber fill
    const ambient = new THREE.AmbientLight(0xd9f0f2, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0xff8c6b, 4.2, 24);
    keyLight.position.set(4, 3.5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x28c7be, 3.8, 24);
    rimLight.position.set(-4.5, -2.5, 3);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xf6b956, 2.6, 20);
    fillLight.position.set(0.5, 4.5, -3);
    scene.add(fillLight);

    // Root interactive group
    const root = new THREE.Group();
    root.position.x = offsetX;
    scene.add(root);

    // Central Core Hub (inner crystal + outer faceted wireframe)
    const coreGeo = new THREE.IcosahedronGeometry(1.05, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xe85d43,
      emissive: 0x7d2312,
      emissiveIntensity: 0.75,
      roughness: 0.22,
      metalness: 0.18,
      transparent: true,
      opacity: 0.9,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    root.add(coreMesh);

    const shellGeo = new THREE.IcosahedronGeometry(1.38, 1);
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0xffb39e,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    });
    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    root.add(shellMesh);

    // Tilted glowing orbital rings
    const ringConfigs = [
      { radius: 2.15, tube: 0.018, color: 0x2ec4b6, rx: Math.PI / 2.6, ry: 0.3, rz: 0.1, speed: 0.18, opacity: 0.55 },
      { radius: 2.75, tube: 0.015, color: 0xf2a541, rx: Math.PI / 3.4, ry: -0.55, rz: 0.4, speed: -0.13, opacity: 0.42 },
      { radius: 3.35, tube: 0.012, color: 0xff8266, rx: Math.PI / 2.1, ry: 0.95, rz: -0.25, speed: 0.09, opacity: 0.28 },
    ];
    const rings = ringConfigs.map((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96);
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.rx, cfg.ry, cfg.rz);
      root.add(mesh);
      return { mesh, speed: cfg.speed, baseRx: cfg.rx, baseRy: cfg.ry };
    });

    // Expanding pulse ripple waves radiating from the core
    const pulseWaves = [0, 1, 2].map((idx) => {
      const geo = new THREE.RingGeometry(0.95, 1.01, 64);
      const mat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0xff8f73 : 0x3ed6cb,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = Math.PI * 0.18;
      root.add(mesh);
      return { mesh, mat, phase: idx / 3 };
    });

    // Orbiting student nodes
    const palette = [0x2ec4b6, 0xff8266, 0xf2a541, 0xfef5e7, 0x6ce5d8];
    const nodeGeo = new THREE.SphereGeometry(0.085, 14, 14);
    const haloGeo = new THREE.SphereGeometry(0.16, 12, 12);

    const nodes = Array.from({ length: nodeCount }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.0 + (i % 4) * 0.42 + (Math.random() - 0.5) * 0.25;
      const color = palette[i % palette.length];

      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.75,
        roughness: 0.3,
        metalness: 0.2,
      });
      const mesh = new THREE.Mesh(nodeGeo, mat);

      const haloMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.18,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      mesh.add(halo);

      root.add(mesh);
      return {
        mesh,
        phi,
        theta,
        radius,
        speed: (0.14 + Math.random() * 0.2) * (i % 2 === 0 ? 1 : -1),
        bobSpeed: 0.8 + Math.random() * 0.9,
        bobAmp: 0.12 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
        scaleBase: 0.75 + Math.random() * 0.65,
      };
    });

    // Dynamic connecting lines (nodes <-> core and close node pairs)
    const maxSegments = nodeCount + nodeCount * 2;
    const linePositions = new Float32Array(maxSegments * 2 * 3);
    const lineColors = new Float32Array(maxSegments * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));
    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lineSegments = new THREE.LineSegments(lineGeo, lineMat);
    root.add(lineSegments);

    // Ambient background bokeh particles
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const cTeal = new THREE.Color(0x3ed6cb);
    const cCoral = new THREE.Color(0xff9678);
    const cAmber = new THREE.Color(0xf6c16c);
    const cWhite = new THREE.Color(0xfffaf2);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 18;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 11;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
      const pick = i % 4 === 0 ? cCoral : i % 4 === 1 ? cTeal : i % 4 === 2 ? cAmber : cWhite;
      pColors[i * 3] = pick.r;
      pColors[i * 3 + 1] = pick.g;
      pColors[i * 3 + 2] = pick.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Pointer parallax state
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.ty = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let resizeRaf = null;
    const handleResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        if (!container) return;
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 520;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
    };
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    if (resizeObserver) resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    // Pre-allocated colors for connecting lines
    const lineColorA = new THREE.Color(0x3ed6cb);
    const lineColorB = new THREE.Color(0xff9173);

    const updatePositions = (t) => {
      // Smooth parallax easing
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      root.rotation.y = t * 0.08 + pointer.x * 0.38;
      root.rotation.x = Math.sin(t * 0.14) * 0.1 + pointer.y * 0.24;

      // Core breathing & rotation
      const pulse = 1 + Math.sin(t * 2.2) * 0.045;
      coreMesh.scale.setScalar(pulse);
      coreMesh.rotation.y = -t * 0.28;
      coreMesh.rotation.x = t * 0.18;

      shellMesh.rotation.y = t * 0.22;
      shellMesh.rotation.z = -t * 0.14;
      shellMesh.scale.setScalar(1 + Math.cos(t * 1.8) * 0.035);

      // Rings
      rings.forEach((r, idx) => {
        r.mesh.rotation.z += r.speed * (prefersReduced ? 0 : 0.008);
        r.mesh.rotation.x = r.baseRx + Math.sin(t * 0.4 + idx) * 0.09;
      });

      // Expanding pulse ripples
      pulseWaves.forEach((w) => {
        const cycle = (w.phase + t * 0.26) % 1;
        const s = 1 + cycle * 3.1;
        w.mesh.scale.setScalar(s);
        w.mat.opacity = Math.sin(cycle * Math.PI) * 0.28;
        w.mesh.lookAt(camera.position);
      });

      // Orbiting student nodes
      nodes.forEach((n) => {
        const angle = n.theta + t * n.speed;
        const r = n.radius + Math.sin(t * n.bobSpeed + n.phase) * n.bobAmp;
        n.mesh.position.set(
          r * Math.sin(n.phi) * Math.cos(angle),
          r * Math.cos(n.phi) * 0.86 + Math.sin(t * 0.9 + n.phase) * 0.12,
          r * Math.sin(n.phi) * Math.sin(angle)
        );
        const s = n.scaleBase * (0.9 + Math.sin(t * 2.4 + n.phase) * 0.14);
        n.mesh.scale.setScalar(s);
      });

      // Dynamic line connections
      let segIdx = 0;
      const posArr = lineGeo.attributes.position.array;
      const colArr = lineGeo.attributes.color.array;

      const pushSeg = (ax, ay, az, bx, by, bz, c1, c2) => {
        if (segIdx >= maxSegments) return;
        const o = segIdx * 6;
        posArr[o] = ax;
        posArr[o + 1] = ay;
        posArr[o + 2] = az;
        posArr[o + 3] = bx;
        posArr[o + 4] = by;
        posArr[o + 5] = bz;
        colArr[o] = c1.r;
        colArr[o + 1] = c1.g;
        colArr[o + 2] = c1.b;
        colArr[o + 3] = c2.r;
        colArr[o + 4] = c2.g;
        colArr[o + 5] = c2.b;
        segIdx++;
      };

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i].mesh.position;
        if (i % 2 === 0) {
          pushSeg(0, 0, 0, a.x, a.y, a.z, lineColorB, lineColorA);
        }
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j].mesh.position;
          const dSq = a.distanceToSquared(b);
          if (dSq < 3.6) {
            pushSeg(a.x, a.y, a.z, b.x, b.y, b.z, lineColorA, lineColorA);
          }
        }
      }
      lineGeo.setDrawRange(0, segIdx * 2);
      lineGeo.attributes.position.needsUpdate = true;
      lineGeo.attributes.color.needsUpdate = true;

      // Ambient drift
      particles.rotation.y = t * 0.025 + pointer.x * 0.08;
      particles.rotation.x = pointer.y * 0.06;
    };

    const clock = new THREE.Clock();
    let frameId = null;

    if (prefersReduced) {
      updatePositions(1.2);
      renderer.render(scene, camera);
    } else {
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        updatePositions(t);
        renderer.render(scene, camera);
      };
      animate();
    }

    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      if (resizeObserver) resizeObserver.disconnect();

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [offsetX, nodeCount, particleCount]);

  if (webglFailed) {
    return (
      <div
        className={`pointer-events-none ${className}`}
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 65% 45%, rgba(232,93,67,0.28), transparent 45%), radial-gradient(circle at 40% 60%, rgba(46,196,182,0.24), transparent 50%)',
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
};
