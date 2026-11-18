'use client';

import * as React from 'react';
import * as THREE from 'three';
import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

export interface ThozhilEmblem3DProps {
  className?: string;
  autoRotateSpeed?: number;
  showParticles?: boolean;
  interactive?: boolean;
}

export function ThozhilEmblem3D({
  className,
  autoRotateSpeed = 1,
  showParticles = true,
  interactive = true,
}: ThozhilEmblem3DProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [hasWebGL, setHasWebGL] = React.useState<boolean | null>(null);

  // Check WebGL availability
  React.useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      setHasWebGL(Boolean(gl));
    } catch {
      setHasWebGL(false);
    }
  }, []);

  React.useEffect(() => {
    if (hasWebGL === false) return;
    const container = containerRef.current;
    if (!container) return;

    let animationFrameId: number;

    // Dimensions
    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 11);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    // Mobile scaling (< 640px) function so emblem is framed gracefully without clipping
    const applyResponsiveScale = (w: number) => {
      const mobileScale = w < 640 ? Math.max(0.68, Math.min(1, (w / 500) * 0.92)) : 1;
      centerpieceGroup.scale.set(mobileScale, mobileScale, mobileScale);
      camera.position.set(0, 0, w < 640 ? 11.5 : 11);
    };

    // Clear previous children
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x1a9bd7, 3.0); // Brand primary blue
    dirLight1.position.set(6, 8, 8);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf5b700, 3.5); // Brand gold accent
    dirLight2.position.set(-8, -6, 6);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xffffff, 2.0, 30);
    pointLight.position.set(0, 0, 6);
    scene.add(pointLight);

    // Master Group for the centerpiece
    const centerpieceGroup = new THREE.Group();
    scene.add(centerpieceGroup);
    applyResponsiveScale(width);

    // 1. Refractive Translucent Lens Core
    // We create a double-convex lens using a flattened sphere
    const lensGeometry = new THREE.SphereGeometry(2.3, 64, 64);
    lensGeometry.scale(1, 1, 0.28);

    const lensMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xe6f4fb),
      transmission: 0.94,
      opacity: 1,
      transparent: true,
      roughness: 0.08,
      ior: 1.52,
      thickness: 1.4,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xffffff),
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      metalness: 0.05,
    });
    const lensMesh = new THREE.Mesh(lensGeometry, lensMaterial);
    centerpieceGroup.add(lensMesh);

    // 2. Magnifying Glass Outer Rim (Navy with gold accents)
    const rimGeometry = new THREE.TorusGeometry(2.38, 0.16, 32, 100);
    const rimMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x0b3c5d),
      metalness: 0.85,
      roughness: 0.25,
    });
    const rimMesh = new THREE.Mesh(rimGeometry, rimMaterial);
    centerpieceGroup.add(rimMesh);

    // Inner gold bevel rim
    const innerGoldGeometry = new THREE.TorusGeometry(2.2, 0.04, 16, 80);
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0xf5b700),
      metalness: 0.95,
      roughness: 0.18,
    });
    const innerGoldMesh = new THREE.Mesh(innerGoldGeometry, goldMaterial);
    centerpieceGroup.add(innerGoldMesh);

    // 3. Magnifying Glass Diagonal Handle
    const handleGroup = new THREE.Group();
    handleGroup.position.set(1.7, -1.7, 0);
    handleGroup.rotation.z = -Math.PI / 4;

    const handleStemGeom = new THREE.CylinderGeometry(0.14, 0.16, 2.2, 32);
    handleStemGeom.translate(0, -1.1, 0);
    const handleStem = new THREE.Mesh(handleStemGeom, rimMaterial);
    handleGroup.add(handleStem);

    // Handle gold bands
    const handleBandGeom = new THREE.CylinderGeometry(0.17, 0.17, 0.18, 32);
    handleBandGeom.translate(0, -0.3, 0);
    const handleBand = new THREE.Mesh(handleBandGeom, goldMaterial);
    handleGroup.add(handleBand);

    const handlePommelGeom = new THREE.SphereGeometry(0.2, 24, 24);
    handlePommelGeom.translate(0, -2.2, 0);
    const handlePommel = new THREE.Mesh(handlePommelGeom, goldMaterial);
    handleGroup.add(handlePommel);

    centerpieceGroup.add(handleGroup);

    // 4. Floating Executive Tie Emblem inside the Core
    const tieGroup = new THREE.Group();
    tieGroup.position.set(0, 0.1, 0);

    // Collar bar (Gold)
    const collarGeom = new THREE.BoxGeometry(1.2, 0.12, 0.12);
    collarGeom.translate(0, 0.9, 0.04);
    const collarMesh = new THREE.Mesh(collarGeom, goldMaterial);
    tieGroup.add(collarMesh);

    // Tie Knot (Navy & Primary)
    const knotShape = new THREE.Shape();
    knotShape.moveTo(-0.35, 0.85);
    knotShape.lineTo(0.35, 0.85);
    knotShape.lineTo(0.25, 0.45);
    knotShape.lineTo(-0.25, 0.45);
    knotShape.closePath();

    const knotExtrudeSettings = {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    };
    const knotGeom = new THREE.ExtrudeGeometry(knotShape, knotExtrudeSettings);
    knotGeom.center();
    knotGeom.translate(0, 0.65, 0.05);

    const navyTieMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x0b3c5d),
      metalness: 0.8,
      roughness: 0.25,
    });
    const knotMesh = new THREE.Mesh(knotGeom, navyTieMaterial);
    tieGroup.add(knotMesh);

    // Tie Blade Body (Brushed Primary Sky Blue & Gold Pin)
    const tieBladeShape = new THREE.Shape();
    tieBladeShape.moveTo(-0.24, 0.5);
    tieBladeShape.lineTo(0.24, 0.5);
    tieBladeShape.lineTo(0.42, -0.6);
    tieBladeShape.lineTo(0, -1.2); // Pointed Chevron Tip
    tieBladeShape.lineTo(-0.42, -0.6);
    tieBladeShape.closePath();

    const bladeExtrudeSettings = {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    };
    const bladeGeom = new THREE.ExtrudeGeometry(tieBladeShape, bladeExtrudeSettings);
    bladeGeom.center();
    bladeGeom.translate(0, -0.3, 0.05);

    const primaryTieMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x1a9bd7),
      metalness: 0.75,
      roughness: 0.2,
    });
    const bladeMesh = new THREE.Mesh(bladeGeom, primaryTieMaterial);
    tieGroup.add(bladeMesh);

    // Center Gold Accent Tie Pin
    const pinGeom = new THREE.CylinderGeometry(0.08, 0.08, 0.15, 24);
    pinGeom.rotateX(Math.PI / 2);
    pinGeom.translate(0, 0.05, 0.15);
    const pinMesh = new THREE.Mesh(pinGeom, goldMaterial);
    tieGroup.add(pinMesh);

    centerpieceGroup.add(tieGroup);

    // 5. Segmented Orbital Rings with Brand Colors
    // Ring configs: radius, tube, tiltX, tiltY, tiltZ, speed, color
    const orbitalRingsData = [
      { r: 3.3, tube: 0.04, rot: [0.4, 0.6, 0.2], speed: 0.012, color: 0x1a9bd7 }, // Primary
      { r: 3.7, tube: 0.045, rot: [-0.5, 0.4, -0.3], speed: -0.015, color: 0xf5b700 }, // Gold Accent
      { r: 4.1, tube: 0.04, rot: [0.8, -0.3, 0.5], speed: 0.01, color: 0x0b3c5d }, // Secondary Navy
      { r: 4.5, tube: 0.035, rot: [-0.2, -0.8, 0.4], speed: -0.018, color: 0x0d9488 }, // Teal
      { r: 4.9, tube: 0.03, rot: [0.6, 0.2, -0.7], speed: 0.014, color: 0xd946ef }, // Magenta
    ];

    const orbitalGroups: { group: THREE.Group; speed: number; rotX: number; rotY: number; rotZ: number }[] = [];

    orbitalRingsData.forEach((data) => {
      const ringGroup = new THREE.Group();
      ringGroup.rotation.set(data.rot[0], data.rot[1], data.rot[2]);

      const ringGeom = new THREE.TorusGeometry(data.r, data.tube, 16, 120);
      const ringMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(data.color),
        emissive: new THREE.Color(data.color),
        emissiveIntensity: 0.4,
        metalness: 0.9,
        roughness: 0.2,
      });
      const ringMesh = new THREE.Mesh(ringGeom, ringMat);
      ringGroup.add(ringMesh);

      // Add a shiny glowing satellite bead on the orbit
      const satelliteGeom = new THREE.SphereGeometry(data.tube * 2.4, 16, 16);
      const satelliteMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(data.color),
      });
      const satellite = new THREE.Mesh(satelliteGeom, satelliteMat);
      satellite.position.set(data.r, 0, 0);
      ringGroup.add(satellite);

      centerpieceGroup.add(ringGroup);
      orbitalGroups.push({
        group: ringGroup,
        speed: data.speed,
        rotX: data.rot[0],
        rotY: data.rot[1],
        rotZ: data.rot[2],
      });
    });

    // 6. Particle Field Backdrop
    let particlesMesh: THREE.Points | null = null;
    if (showParticles) {
      const particleCount = 450;
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);

      const colorPalette = [
        new THREE.Color(0x1a9bd7), // Sky Blue
        new THREE.Color(0xf5b700), // Gold
        new THREE.Color(0xe6f4fb), // Ice White
        new THREE.Color(0x0d9488), // Teal
      ];

      for (let i = 0; i < particleCount; i++) {
        const theta = THREE.MathUtils.randFloat(0, Math.PI * 2);
        const phi = THREE.MathUtils.randFloat(0, Math.PI);
        const radius = THREE.MathUtils.randFloat(6, 18);

        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);

        const chosenColor =
          colorPalette[Math.floor(Math.random() * colorPalette.length)];
        colors[i * 3] = chosenColor.r;
        colors[i * 3 + 1] = chosenColor.g;
        colors[i * 3 + 2] = chosenColor.b;
      }

      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3)
      );
      particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const particleMaterial = new THREE.PointsMaterial({
        size: 0.12,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      });

      particlesMesh = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particlesMesh);
    }

    // Interaction & Animation Logic
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;
    let currentRotationX = 0;
    let currentRotationY = 0;

    const onMouseDown = (e: MouseEvent) => {
      if (!interactive) return;
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging || !interactive) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      targetRotationY += deltaX * 0.008;
      targetRotationX += deltaY * 0.008;
      targetRotationX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotationX));
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    // Touch support
    const onTouchStart = (e: TouchEvent) => {
      if (!interactive || e.touches.length === 0) return;
      isDragging = true;
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || !interactive || e.touches.length === 0) return;
      const deltaX = e.touches[0].clientX - prevMouseX;
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;

      // With touch-action: 'pan-y', vertical page scrolling is never blocked when dragging,
      // while horizontal swipe rotates the 3D sculpture smoothly.
      targetRotationY += deltaX * 0.008;
    };

    const onTouchEnd = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    if (interactive) {
      domEl.style.cursor = 'grab';
      domEl.style.touchAction = 'pan-y';
      domEl.addEventListener('mousedown', onMouseDown);
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);

      domEl.addEventListener('touchstart', onTouchStart, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: true });
      window.addEventListener('touchend', onTouchEnd);
    }

    // Resize Handler
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const newWidth = entry.contentRect.width;
        const newHeight = entry.contentRect.height;
        if (newWidth > 0 && newHeight > 0) {
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          renderer.setSize(newWidth, newHeight);
          applyResponsiveScale(newWidth);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation Loop
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Idle auto-rotation
      if (!isDragging) {
        targetRotationY += 0.006 * autoRotateSpeed;
      }

      // Smooth damping interpolation
      currentRotationX += (targetRotationX - currentRotationX) * 0.06;
      currentRotationY += (targetRotationY - currentRotationY) * 0.06;

      centerpieceGroup.rotation.x = currentRotationX + Math.sin(time * 0.8) * 0.04;
      centerpieceGroup.rotation.y = currentRotationY;
      centerpieceGroup.rotation.z = Math.cos(time * 0.6) * 0.03;

      // Subtle float vibration on tie inside
      tieGroup.position.y = 0.1 + Math.sin(time * 2.0) * 0.05;

      // Rotate orbital rings
      orbitalGroups.forEach((item) => {
        item.group.rotation.z += item.speed * autoRotateSpeed;
        item.group.rotation.x = item.rotX + Math.sin(time * 1.2) * 0.06;
      });

      // Slowly rotate particle field
      if (particlesMesh) {
        particlesMesh.rotation.y = time * 0.02;
        particlesMesh.rotation.x = Math.sin(time * 0.015) * 0.05;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Clean up
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();

      if (interactive) {
        domEl.removeEventListener('mousedown', onMouseDown);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);

        domEl.removeEventListener('touchstart', onTouchStart);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('touchend', onTouchEnd);
      }

      // Geometries & materials disposal
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else if (mesh.material) {
            mesh.material.dispose();
          }
        }
      });

      renderer.dispose();
      if (domEl.parentNode) {
        domEl.parentNode.removeChild(domEl);
      }
    };
  }, [hasWebGL, autoRotateSpeed, showParticles, interactive]);

  // Graceful Fallback for non-WebGL devices or SSR
  if (hasWebGL === false) {
    return (
      <div
        className={cn(
          'relative flex items-center justify-center p-8 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B3C5D]/90 via-[#0A5C8F]/80 to-[#1A9BD7]/70 text-white shadow-xl',
          className
        )}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none" />
        {/* Animated Rings Illusion */}
        <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#F5B700]/70 animate-[spin_20s_linear_infinite]" />
          <div className="absolute inset-4 rounded-full border border-sky-300/40 animate-[spin_15s_linear_infinite_reverse]" />
          <div className="absolute inset-10 rounded-full border-2 border-[#1A9BD7]/60 animate-[spin_25s_linear_infinite]" />
          {/* Central Lens & Tie */}
          <div className="relative z-10 w-40 h-40 rounded-full bg-white/20 backdrop-blur-md border border-white/40 shadow-inner flex flex-col items-center justify-center">
            <div className="h-2 w-16 bg-[#F5B700] rounded-sm mb-1 shadow-sm" />
            <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[16px] border-t-[#0B3C5D] mb-1" />
            <div className="w-10 h-16 bg-[#1A9BD7] clip-tie shadow-md flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#F5B700] animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full h-[360px] sm:h-[460px] lg:h-[540px] select-none', className)}
      style={{ touchAction: 'pan-y' }}
      aria-label="Interactive 3D Thozhil Ambassador Emblem"
      role="figure"
    />
  );
}
