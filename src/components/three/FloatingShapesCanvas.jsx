import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Lightweight ambient Three.js floating geometric polyhedra canvas for
 * Auth pages, Student Join, and CTA banners.
 */
export const FloatingShapesCanvas = ({
  theme = 'light',
  className = '',
  shapeCount = 8,
}) => {
  const containerRef = useRef(null);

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
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 11;

    const isDark = theme === 'dark';
    scene.add(new THREE.AmbientLight(isDark ? 0x99d9dc : 0xffffff, isDark ? 0.55 : 0.85));

    const key = new THREE.DirectionalLight(isDark ? 0xff9b80 : 0xf7b267, isDark ? 1.8 : 1.1);
    key.position.set(5, 6, 8);
    scene.add(key);

    const rim = new THREE.DirectionalLight(isDark ? 0x2ec4b6 : 0x0f4c5c, isDark ? 1.4 : 0.65);
    rim.position.set(-6, -4, 4);
    scene.add(rim);

    const geometries = [
      new THREE.IcosahedronGeometry(0.9, 0),
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.TorusGeometry(0.68, 0.2, 12, 32),
      new THREE.DodecahedronGeometry(0.75, 0),
    ];

    const colors = isDark
      ? [0x2ec4b6, 0xff8266, 0xf2a541, 0x5dd9cf]
      : [0x0f4c5c, 0xe85d43, 0xf2a541, 0x20a39e];

    const shapes = Array.from({ length: shapeCount }, (_, i) => {
      const geo = geometries[i % geometries.length];
      const color = colors[i % colors.length];
      const mat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.35,
        metalness: 0.15,
        transparent: true,
        opacity: isDark ? 0.36 : 0.16,
      });
      const mesh = new THREE.Mesh(geo, mat);

      const wireMat = new THREE.MeshBasicMaterial({
        color,
        wireframe: true,
        transparent: true,
        opacity: isDark ? 0.42 : 0.18,
      });
      const wire = new THREE.Mesh(geo, wireMat);
      wire.scale.setScalar(1.06);
      mesh.add(wire);

      const side = i % 2 === 0 ? -1 : 1;
      const baseX = side * (3.2 + (i % 3) * 1.9 + Math.random() * 0.8);
      const baseY = ((i / shapeCount) * 2 - 1) * 3.8 + (Math.random() - 0.5) * 0.6;
      const baseZ = -2 - Math.random() * 4.5;
      mesh.position.set(baseX, baseY, baseZ);
      const scale = 0.65 + Math.random() * 0.75;
      mesh.scale.setScalar(scale);

      scene.add(mesh);
      return {
        mesh,
        baseY,
        baseX,
        speedX: (Math.random() - 0.5) * 0.45,
        speedY: (Math.random() - 0.5) * 0.55,
        floatSpeed: 0.6 + Math.random() * 0.7,
        floatAmp: 0.3 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
      };
    });

    // Subtle floating particles
    const pCount = isDark ? 90 : 50;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 18;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pPos[i * 3 + 2] = -1 - Math.random() * 6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: isDark ? 0xffe4d6 : 0x0f4c5c,
      size: isDark ? 0.065 : 0.055,
      transparent: true,
      opacity: isDark ? 0.55 : 0.22,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    let resizeRaf = null;
    const handleResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        if (!container) return;
        const w = container.clientWidth || 800;
        const h = container.clientHeight || 600;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    if (ro) ro.observe(container);

    const clock = new THREE.Clock();
    let frameId = null;

    const renderFrame = (t) => {
      shapes.forEach((s) => {
        s.mesh.rotation.x = t * s.speedX + s.phase;
        s.mesh.rotation.y = t * s.speedY + s.phase;
        s.mesh.position.y = s.baseY + Math.sin(t * s.floatSpeed + s.phase) * s.floatAmp;
      });
      points.rotation.y = t * 0.02;
      renderer.render(scene, camera);
    };

    if (prefersReduced) {
      renderFrame(0.8);
    } else {
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        renderFrame(clock.getElapsedTime());
      };
      animate();
    }

    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
      if (resizeRaf !== null) cancelAnimationFrame(resizeRaf);
      if (ro) ro.disconnect();
      geometries.forEach((g) => g.dispose());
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
  }, [theme, shapeCount]);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
};
