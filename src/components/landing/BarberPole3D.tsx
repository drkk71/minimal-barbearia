"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hero Barber Pole 3D — monochrome brushed chrome, ported 1:1 from the approved
 * preview (three r160, now bundled from node_modules: no CDN). Guards: DPR ≤ 2
 * (1.5 on mobile), render loop paused offscreen and on hidden tabs, static tilted
 * SVG fallback for prefers-reduced-motion, missing WebGL or any init error.
 */
export function BarberPole3D() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const status = (value: string) => {
      (window as Window & { __minimal3dStatus?: string }).__minimal3dStatus = value;
    };
    if (!stage || !canvas) {
      status("no-stage");
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      status("reduced-motion-fallback");
      return;
    }

    let disposed = false;
    const cleanups: Array<() => void> = [];

    (async () => {
      try {
        let supportsWebGL = false;
        try {
          const testCanvas = document.createElement("canvas");
          supportsWebGL = Boolean(testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"));
        } catch {
          supportsWebGL = false;
        }
        if (!supportsWebGL) {
          status("webgl-unavailable-fallback");
          return;
        }

        const THREE = await import("three");
        if (disposed) return;

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
        cleanups.push(() => renderer.dispose());
        renderer.setClearColor(0x000000, 0);

        let isMobile = window.innerWidth < 768;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 0.94;
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
        camera.position.set(0, 0, isMobile ? 8.4 : 8.1);

        // Studio environment reflections (RoomEnvironment, with a safe fallback to the lights only).
        try {
          const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
          if (disposed) {
            cleanups.splice(0).reverse().forEach((fn) => fn());
            return;
          }
          const pmrem = new THREE.PMREMGenerator(renderer);
          const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
          scene.environment = envTarget.texture;
          pmrem.dispose();
          cleanups.push(() => envTarget.dispose());
        } catch {
          // Studio lights alone still give clean chrome reflections.
        }

        // 3-point monochrome studio lighting
        scene.add(new THREE.AmbientLight(0xd4d4d8, 0.28));
        const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
        keyLight.position.set(4.2, 5.4, 5.5);
        scene.add(keyLight);
        const rimLight = new THREE.PointLight(0xf4f4f5, 22, 18);
        rimLight.position.set(-4.0, 2.4, 3.2);
        scene.add(rimLight);
        const bottomFill = new THREE.DirectionalLight(0xa1a1aa, 1.35);
        bottomFill.position.set(1.5, -4.5, 3.0);
        scene.add(bottomFill);

        // Procedural diagonal stripe texture. Integer wraps make phase(u=0,v) === phase(u=1,v)
        // for every v (seamless 360°), and the integer pitch closes the vertical tile while
        // its offset animates. No horizontal sheen: lighting belongs to the 3D material.
        const createStripeTexture = () => {
          const size = 1024;
          const c = document.createElement("canvas");
          c.width = size;
          c.height = size;
          const ctx = c.getContext("2d");
          if (!ctx) throw new Error("2d-context-unavailable");
          const numWraps = 2;
          const pitch = 2;
          const bands = [
            { end: 0.27, rgb: [10, 10, 10] },
            { end: 0.5, rgb: [255, 255, 255] },
            { end: 0.74, rgb: [126, 132, 142] },
            { end: 1.0, rgb: [255, 255, 255] },
          ];
          const pixels = ctx.createImageData(size, size);
          for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
              const rgb = [0, 0, 0];
              // Four subpixel samples soften band edges, including the tile boundary.
              for (let sample = 0; sample < 4; sample++) {
                const subpixel = (sample + 0.5) / 4;
                const phase = (((x + subpixel) * numWraps + (y + 0.5) * pitch) % size) / size;
                const band = bands.find((b) => phase < b.end) ?? bands[bands.length - 1];
                for (let channel = 0; channel < 3; channel++) rgb[channel] += band.rgb[channel] / 4;
              }
              const i = (y * size + x) * 4;
              pixels.data[i] = rgb[0];
              pixels.data[i + 1] = rgb[1];
              pixels.data[i + 2] = rgb[2];
              pixels.data[i + 3] = 255;
            }
          }
          ctx.putImageData(pixels, 0, 0);
          const tex = new THREE.CanvasTexture(c);
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(1, 1);
          tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
          tex.colorSpace = THREE.SRGBColorSpace;
          return tex;
        };

        const disposables: Array<{ dispose: () => void }> = [];
        const track = <T extends { dispose: () => void }>(item: T): T => {
          disposables.push(item);
          return item;
        };
        cleanups.push(() => disposables.forEach((d) => d.dispose()));

        // Barber pole assembly — iconic editorial tilt (rotation.z = -0.20)
        const poleRoot = new THREE.Group();
        poleRoot.rotation.set(0.08, 0.22, -0.2);
        scene.add(poleRoot);

        const chromeMat = track(new THREE.MeshStandardMaterial({ color: 0x7e848e, metalness: 0.94, roughness: 0.12 }));
        const darkSteelMat = track(new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.86, roughness: 0.28 }));

        // 1. Inner rotating striped core
        const stripeTex = track(createStripeTexture());
        const innerCylinder = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.66, 0.66, 2.78, 56, 1, true)),
          track(new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.26, metalness: 0.08 })),
        );
        poleRoot.add(innerCylinder);

        // 2. Outer transparent glass cylinder with clearcoat reflections
        const glassCylinder = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.73, 0.73, 2.86, 56, 1, true)),
          track(
            new THREE.MeshPhysicalMaterial({
              color: 0xffffff,
              transparent: true,
              opacity: 0.12,
              roughness: 0.05,
              metalness: 0.12,
              clearcoat: 1.0,
              clearcoatRoughness: 0.04,
              reflectivity: 1.0,
              depthWrite: false,
            }),
          ),
        );
        poleRoot.add(glassCylinder);

        // 3. Sculpted chrome caps, flanges and double torus collars
        const buildCap = (sign: 1 | -1) => {
          const cap = new THREE.Group();
          const yBase = sign * 1.43;
          const gasket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 48)), darkSteelMat);
          gasket.position.y = yBase;
          cap.add(gasket);
          const lip = new THREE.Mesh(track(new THREE.TorusGeometry(0.78, 0.095, 24, 64)), chromeMat);
          lip.rotation.x = Math.PI / 2;
          lip.position.y = yBase + sign * 0.09;
          cap.add(lip);
          const subLip = new THREE.Mesh(track(new THREE.TorusGeometry(0.74, 0.055, 20, 64)), chromeMat);
          subLip.rotation.x = Math.PI / 2;
          subLip.position.y = yBase + sign * 0.19;
          cap.add(subLip);
          const dome = new THREE.Mesh(
            track(new THREE.SphereGeometry(0.71, 48, 28, 0, Math.PI * 2, sign > 0 ? 0 : Math.PI / 2, Math.PI / 2)),
            chromeMat,
          );
          dome.position.y = yBase + sign * 0.19;
          cap.add(dome);
          const tip = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 24, 16)), chromeMat);
          tip.position.y = yBase + sign * 0.92;
          cap.add(tip);
          return cap;
        };
        poleRoot.add(buildCap(1));
        poleRoot.add(buildCap(-1));

        // 4. Subtle orbital silver particles
        const particleCount = isMobile ? 130 : 380;
        const pPositions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const radius = 1.45 + Math.random() * 2.15;
          pPositions[i * 3] = Math.cos(angle) * radius;
          pPositions[i * 3 + 1] = (Math.random() - 0.5) * 4.8;
          pPositions[i * 3 + 2] = Math.sin(angle) * radius - 0.3;
        }
        const spriteC = document.createElement("canvas");
        spriteC.width = 64;
        spriteC.height = 64;
        const sCtx = spriteC.getContext("2d");
        if (sCtx) {
          const grad = sCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.45, "rgba(212,212,216,0.45)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          sCtx.fillStyle = grad;
          sCtx.fillRect(0, 0, 64, 64);
        }
        const particleGeo = track(new THREE.BufferGeometry());
        particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
        const particles = new THREE.Points(
          particleGeo,
          track(
            new THREE.PointsMaterial({
              size: isMobile ? 0.075 : 0.068,
              map: track(new THREE.CanvasTexture(spriteC)),
              transparent: true,
              opacity: 0.48,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              color: 0xe4e4e7,
            }),
          ),
        );
        scene.add(particles);

        const resize = () => {
          isMobile = window.innerWidth < 768;
          camera.position.z = isMobile ? 8.4 : 8.1;
          poleRoot.rotation.z = -0.2;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
          const rect = stage.getBoundingClientRect();
          const w = Math.max(1, Math.floor(rect.width));
          const h = Math.max(1, Math.floor(rect.height));
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        };
        resize();
        const resizeObs = new ResizeObserver(resize);
        resizeObs.observe(stage);
        cleanups.push(() => resizeObs.disconnect());

        // Pointer, scroll and drag reactivity
        let targetPointerX = 0;
        let targetPointerY = 0;
        let curPointerX = 0;
        let curPointerY = 0;
        let scrollBoost = 0;
        let lastScrollY = window.scrollY;
        const on = <K extends keyof WindowEventMap>(
          target: Window,
          type: K,
          fn: (e: WindowEventMap[K]) => void,
          opts?: AddEventListenerOptions,
        ) => {
          target.addEventListener(type, fn, opts);
          cleanups.push(() => target.removeEventListener(type, fn, opts));
        };
        if (window.matchMedia("(pointer: fine)").matches) {
          on(window, "pointermove", (e) => {
            targetPointerX = (e.clientX / window.innerWidth) * 2 - 1;
            targetPointerY = (e.clientY / window.innerHeight) * 2 - 1;
          }, { passive: true });
        }
        on(window, "scroll", () => {
          const dy = Math.abs(window.scrollY - lastScrollY);
          lastScrollY = window.scrollY;
          scrollBoost = Math.min(2.2, scrollBoost + dy * 0.008);
        }, { passive: true });

        let dragStart: number | null = null;
        let dragRotation = 0;
        const onDown = (e: PointerEvent) => {
          dragStart = e.clientX;
        };
        const onDrag = (e: PointerEvent) => {
          if (dragStart === null) return;
          dragRotation += (e.clientX - dragStart) * 0.008;
          dragStart = e.clientX;
        };
        const stopDrag = () => {
          dragStart = null;
        };
        canvas.addEventListener("pointerdown", onDown);
        canvas.addEventListener("pointermove", onDrag, { passive: true });
        canvas.addEventListener("pointercancel", stopDrag);
        on(window, "pointerup", stopDrag);
        cleanups.push(() => {
          canvas.removeEventListener("pointerdown", onDown);
          canvas.removeEventListener("pointermove", onDrag);
          canvas.removeEventListener("pointercancel", stopDrag);
        });

        // Pause the loop offscreen and while the tab is hidden
        let isHeroVisible = true;
        let isDocVisible = !document.hidden;
        let rafId: number | null = null;
        const clock = new THREE.Clock();

        const renderFrame = () => {
          const dt = Math.min(clock.getDelta(), 0.05);
          const elapsed = clock.elapsedTime;
          scrollBoost *= 0.92;
          curPointerX += (targetPointerX - curPointerX) * 0.06;
          curPointerY += (targetPointerY - curPointerY) * 0.06;

          // Continuous barber pole spiral motion
          stripeTex.offset.y -= dt * (0.28 + scrollBoost * 0.45);
          innerCylinder.rotation.y += dt * (0.24 + scrollBoost * 0.35);

          // Subtle float + pointer-driven tilt
          poleRoot.position.y = Math.sin(elapsed * 1.15) * 0.08 - Math.min(window.scrollY, 400) * 0.00055;
          poleRoot.rotation.y = 0.22 + Math.sin(elapsed * 0.2) * 0.14 + curPointerX * 0.24 + dragRotation;
          poleRoot.rotation.x = 0.08 + curPointerY * 0.1;
          poleRoot.rotation.z = -0.2;

          rimLight.position.x = -3.8 + curPointerX * 2.4;
          rimLight.position.y = 2.4 - curPointerY * 1.6;

          particles.rotation.y = elapsed * 0.055 + curPointerX * 0.12;
          particles.rotation.x = curPointerY * 0.05;

          renderer.render(scene, camera);
        };
        const loop = () => {
          if (!isHeroVisible || !isDocVisible || disposed) {
            rafId = null;
            return;
          }
          renderFrame();
          rafId = requestAnimationFrame(loop);
        };
        const ensureLoop = () => {
          if (isHeroVisible && isDocVisible && rafId === null && !disposed) {
            clock.getDelta();
            rafId = requestAnimationFrame(loop);
          }
        };
        cleanups.push(() => {
          if (rafId !== null) cancelAnimationFrame(rafId);
        });

        const io = new IntersectionObserver(
          (entries) => {
            isHeroVisible = entries[0]?.isIntersecting ?? true;
            if (isHeroVisible) ensureLoop();
          },
          { threshold: 0.02 },
        );
        io.observe(stage);
        cleanups.push(() => io.disconnect());

        const onVisibility = () => {
          isDocVisible = !document.hidden;
          if (isDocVisible) ensureLoop();
        };
        document.addEventListener("visibilitychange", onVisibility);
        cleanups.push(() => document.removeEventListener("visibilitychange", onVisibility));

        // First crisp frame immediately, then reveal the WebGL canvas over the SVG fallback.
        renderFrame();
        setLive(true);
        status("webgl-active");
        ensureLoop();
      } catch (err) {
        // Graceful static chrome fallback stays visible; never an uncaught error.
        status(`webgl-fallback:${err instanceof Error ? err.message : "unknown"}`);
      }
    })();

    return () => {
      disposed = true;
      cleanups.splice(0).reverse().forEach((fn) => fn());
    };
  }, []);

  return (
    <div
      className={`hero-3d-stage${live ? " webgl-live" : ""}`}
      id="hero-3d-stage"
      ref={stageRef}
      aria-label="Barber Pole 3D cromado da Minimal Barbearia"
    >
      <canvas
        id="barber-pole-canvas"
        ref={canvasRef}
        role="img"
        aria-label="Barber Pole 3D monocromático cromado em rotação suave"
      />

      {/* Static high-craft chrome barber pole fallback (reduced motion / no WebGL), same tilt */}
      <div className="hero-3d-fallback" id="hero-3d-fallback" aria-hidden="true">
        <svg viewBox="0 0 260 440" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="chromeCap" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#18181B" />
              <stop offset="28%" stopColor="#FFFFFF" />
              <stop offset="56%" stopColor="#4A4A4F" />
              <stop offset="82%" stopColor="#F4F4F5" />
              <stop offset="100%" stopColor="#27272A" />
            </linearGradient>
            <linearGradient id="glassGlare" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
              <stop offset="18%" stopColor="#FFFFFF" stopOpacity="0.06" />
              <stop offset="72%" stopColor="#000000" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.24" />
            </linearGradient>
            <pattern id="monoStripes" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(-34)">
              <rect width="80" height="80" fill="#FFFFFF" />
              <rect y="0" width="80" height="22" fill="#050505" />
              <rect y="40" width="80" height="20" fill="#7E848E" />
            </pattern>
            <clipPath id="poleTube">
              <rect x="78" y="98" width="104" height="244" rx="8" />
            </clipPath>
          </defs>
          <g transform="rotate(11.46 130 220)">
            <path d="M84 96 C84 52, 176 52, 176 96 Z" fill="url(#chromeCap)" />
            <rect x="68" y="88" width="124" height="14" rx="7" fill="url(#chromeCap)" />
            <rect x="74" y="100" width="112" height="8" rx="4" fill="#27272A" />
            <rect x="78" y="104" width="104" height="232" fill="url(#monoStripes)" clipPath="url(#poleTube)" />
            <rect x="78" y="104" width="104" height="232" fill="url(#glassGlare)" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
            <rect x="92" y="110" width="10" height="220" rx="5" fill="#FFFFFF" fillOpacity="0.28" />
            <rect x="74" y="332" width="112" height="8" rx="4" fill="#27272A" />
            <rect x="68" y="338" width="124" height="14" rx="7" fill="url(#chromeCap)" />
            <path d="M84 352 C84 396, 176 396, 176 352 Z" fill="url(#chromeCap)" />
          </g>
        </svg>
      </div>
    </div>
  );
}
