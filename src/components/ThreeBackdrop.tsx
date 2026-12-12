import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface ThreeBackdropProps {
  mode: 'landing' | 'quiz' | 'result';
  questionIndex: number;
}

const _vec3 = new THREE.Vector3();

export function ThreeBackdrop({ mode, questionIndex }: ThreeBackdropProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ mode, questionIndex });

  useEffect(() => {
    stateRef.current = { mode, questionIndex };
  }, [mode, questionIndex]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xfff4e2, 0.028);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      60
    );
    camera.position.set(0, 0.2, 13.5);

    const hemiLight = new THREE.HemisphereLight(0xfff4e2, 0xffb3c4, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.0);
    keyLight.position.set(7, 9, 9);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf28c1b, 1.4);
    rimLight.position.set(-8, -4, 5);
    scene.add(rimLight);

    // Official Jammie palette materials
    const strawberryMat = new THREE.MeshStandardMaterial({
      color: 0xd7192f,
      roughness: 0.3,
      metalness: 0.22,
    });
    const marmaladeMat = new THREE.MeshStandardMaterial({
      color: 0xf28c1b,
      roughness: 0.25,
      metalness: 0.35,
    });
    const berryCreamMat = new THREE.MeshStandardMaterial({
      color: 0xffb3c4,
      roughness: 0.45,
      metalness: 0.1,
    });
    const blackcurrantMat = new THREE.MeshStandardMaterial({
      color: 0x3a1b4a,
      roughness: 0.4,
      metalness: 0.3,
    });

    const disposables: Array<{ dispose: () => void }> = [
      strawberryMat,
      marmaladeMat,
      berryCreamMat,
      blackcurrantMat,
      envTexture,
    ];

    // Sculpture 1: Top-left margin composite Brand DNA ring cluster
    const dnaCluster = new THREE.Group();
    const outerTorusGeo = new THREE.TorusGeometry(1.4, 0.16, 18, 54);
    const innerKnotGeo = new THREE.TorusKnotGeometry(0.65, 0.18, 72, 14, 2, 3);
    const coreOctaGeo = new THREE.OctahedronGeometry(0.4, 0);
    disposables.push(outerTorusGeo, innerKnotGeo, coreOctaGeo);

    const ringA = new THREE.Mesh(outerTorusGeo, strawberryMat);
    const ringB = new THREE.Mesh(outerTorusGeo, marmaladeMat);
    ringB.rotation.x = Math.PI * 0.38;
    ringB.rotation.y = Math.PI * 0.25;
    ringB.scale.setScalar(0.84);

    const knotMesh = new THREE.Mesh(innerKnotGeo, berryCreamMat);
    const coreMesh = new THREE.Mesh(coreOctaGeo, blackcurrantMat);

    dnaCluster.add(ringA, ringB, knotMesh, coreMesh);
    dnaCluster.scale.setScalar(0.72);
    dnaCluster.position.set(-10.8, 4.5, -6.0);
    scene.add(dnaCluster);

    // Sculpture 2: Bottom-right margin composite faceted totem
    const totemCluster = new THREE.Group();
    const icosaGeo = new THREE.IcosahedronGeometry(1.1, 0);
    const haloGeo = new THREE.TorusGeometry(1.7, 0.08, 14, 52);
    const beadGeo = new THREE.SphereGeometry(0.22, 16, 16);
    disposables.push(icosaGeo, haloGeo, beadGeo);

    const mainCrystal = new THREE.Mesh(icosaGeo, blackcurrantMat);
    const haloRing = new THREE.Mesh(haloGeo, marmaladeMat);
    haloRing.rotation.x = Math.PI * 0.42;

    const satelliteA = new THREE.Mesh(beadGeo, strawberryMat);
    satelliteA.position.set(1.7, 0, 0);
    const satelliteB = new THREE.Mesh(beadGeo, berryCreamMat);
    satelliteB.position.set(-1.7, 0, 0);
    haloRing.add(satelliteA, satelliteB);

    totemCluster.add(mainCrystal, haloRing);
    totemCluster.scale.setScalar(0.78);
    totemCluster.position.set(8.2, -3.1, -5.2);
    scene.add(totemCluster);

    // Sculpture 3: Perimeter floating polyhedral confetti
    const accentGeo = new THREE.OctahedronGeometry(0.26, 0);
    disposables.push(accentGeo);
    const accentCount = 16;
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.35,
      metalness: 0.25,
    });
    disposables.push(accentMat);

    const accentInstanced = new THREE.InstancedMesh(accentGeo, accentMat, accentCount);
    const dummy = new THREE.Object3D();
    const accentSeeds: Array<{
      x: number;
      y: number;
      z: number;
      scale: number;
      speed: number;
      phase: number;
    }> = [];

    const paletteColors = [
      new THREE.Color(0xd7192f),
      new THREE.Color(0xf28c1b),
      new THREE.Color(0xffb3c4),
      new THREE.Color(0x3a1b4a),
    ];

    for (let i = 0; i < accentCount; i++) {
      const angle = (i / accentCount) * Math.PI * 2;
      const radius = 6.8 + (i % 3) * 2.1;
      const x = Math.cos(angle) * radius * 1.35;
      const y = Math.sin(angle * 2) * 4.5;
      const z = -7.4 + (i % 4) * 1.0;
      const scale = 0.62 + (i % 4) * 0.16;

      accentSeeds.push({
        x,
        y,
        z,
        scale,
        speed: 0.32 + (i % 5) * 0.1,
        phase: i * 0.9,
      });

      dummy.position.set(x, y, z);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      accentInstanced.setMatrixAt(i, dummy.matrix);
      accentInstanced.setColorAt(i, paletteColors[i % paletteColors.length]);
    }
    accentInstanced.instanceMatrix.needsUpdate = true;
    if (accentInstanced.instanceColor) {
      accentInstanced.instanceColor.needsUpdate = true;
    }
    accentInstanced.frustumCulled = false;
    scene.add(accentInstanced);

    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function updateScene(delta: number, elapsed: number) {
      const { mode: activeMode, questionIndex: qIdx } = stateRef.current;
      const scrollRatio =
        typeof window !== 'undefined' ? Math.min(window.scrollY / 900, 1.5) : 0;

      const targetCamX = pointer.x * 0.65 + (activeMode === 'quiz' ? 0.45 : 0);
      const targetCamY = pointer.y * 0.45 - scrollRatio * 0.8;
      const targetCamZ = activeMode === 'result' ? 12.8 : 13.5;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.5, delta);
      _vec3.set(0, -scrollRatio * 0.35, -2);
      camera.lookAt(_vec3);

      const modeBoost = activeMode === 'quiz' ? 0.42 * qIdx : 0;
      dnaCluster.rotation.y = elapsed * 0.22 + modeBoost;
      dnaCluster.rotation.x = Math.sin(elapsed * 0.32) * 0.24 + pointer.y * 0.15;
      dnaCluster.position.y = THREE.MathUtils.damp(
        dnaCluster.position.y,
        4.5 + Math.sin(elapsed * 0.65) * 0.22 - scrollRatio * 0.8,
        4,
        delta
      );

      totemCluster.rotation.y = -elapsed * 0.18 - modeBoost * 0.65;
      totemCluster.rotation.z = Math.cos(elapsed * 0.28) * 0.2 + pointer.x * 0.14;
      totemCluster.position.y = THREE.MathUtils.damp(
        totemCluster.position.y,
        -3.1 + Math.cos(elapsed * 0.6) * 0.26 + scrollRatio * 0.6,
        4,
        delta
      );

      for (let i = 0; i < accentCount; i++) {
        const seed = accentSeeds[i];
        dummy.position.set(
          seed.x + Math.sin(elapsed * seed.speed + seed.phase) * 0.32,
          seed.y + Math.cos(elapsed * seed.speed + seed.phase) * 0.36,
          seed.z
        );
        dummy.rotation.set(
          elapsed * seed.speed + seed.phase,
          elapsed * seed.speed * 0.8,
          seed.phase
        );
        dummy.scale.setScalar(seed.scale);
        dummy.updateMatrix();
        accentInstanced.setMatrixAt(i, dummy.matrix);
      }
      accentInstanced.instanceMatrix.needsUpdate = true;
    }

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      updateScene(delta, elapsed);
      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);

      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="three-backdrop"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-45"
    />
  );
}
