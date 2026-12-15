import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { buildLoopDevice, LoopDeviceHandle } from '../three/buildLoopDevice';
import { TransportSymbol } from '../three/proceduralTextures';
import { interpolateDevicePose } from '../utils/scrollChoreography';

interface LoopCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  knobA: number;
  knobB: number;
  isPlaying: boolean;
  isRecording: boolean;
  onTransportAction: (symbol: TransportSymbol) => void;
  onKnobChange: (which: 'left' | 'right', nextValue: number) => void;
  onScrollPoseChange?: (warmMix: number) => void;
  triggerRenderRef: React.MutableRefObject<(() => void) | null>;
}

// Module-scope scratch variables (zero per-frame GC allocation)
const _ndc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function LoopCanvas({
  scrollProgressRef,
  knobA,
  knobB,
  isPlaying,
  isRecording,
  onTransportAction,
  onKnobChange,
  onScrollPoseChange,
  triggerRenderRef,
}: LoopCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const propsRef = useRef({
    knobA,
    knobB,
    isPlaying,
    isRecording,
    onTransportAction,
    onKnobChange,
    onScrollPoseChange,
  });
  propsRef.current = {
    knobA,
    knobB,
    isPlaying,
    isRecording,
    onTransportAction,
    onKnobChange,
    onScrollPoseChange,
  };

  const deviceRef = useRef<LoopDeviceHandle | null>(null);

  // Sync knob / recording visual state to existing Three.js meshes without re-mounting
  useEffect(() => {
    const dev = deviceRef.current;
    if (!dev) return;
    dev.setKnobValues(knobA, knobB);
    dev.setRecordingActive(isRecording);
    dev.setButtonPressed('play', isPlaying);
    dev.setButtonPressed('rec', isRecording);
    triggerRenderRef.current?.();
  }, [knobA, knobB, isPlaying, isRecording, triggerRenderRef]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    // Studio environment reflection map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3-Point Studio Lighting Rig (warm key + cool fill + rim)
    const hemiLight = new THREE.HemisphereLight(0xf3f6ff, 0x7c7670, 0.62);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 2.35);
    keyLight.position.set(-4.5, 5.2, 6.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -3.5;
      keyLight.shadow.camera.right = 3.5;
      keyLight.shadow.camera.top = 3.5;
      keyLight.shadow.camera.bottom = -3.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdce6f7, 0.85);
    fillLight.position.set(5.5, 1.2, 4.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.55);
    rimLight.position.set(2.5, 5.5, -5.0);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xfff9f0, 3.2, 5.0, 3.0);
      softbox.position.set(-3.2, 3.8, 5.0);
      softbox.lookAt(0, 0, 0);
      scene.add(softbox);
    }

    // Build LOOP 3D Hardware Device
    const maxAniso = isSoftwareGl ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const loopDevice = buildLoopDevice(maxAniso);
    deviceRef.current = loopDevice;

    const pivotGroup = new THREE.Group();
    pivotGroup.add(loopDevice.group);
    scene.add(pivotGroup);

    // Apply initial pose immediately
    const initialPose = interpolateDevicePose(scrollProgressRef.current, width);
    pivotGroup.position.set(initialPose.position.x, initialPose.position.y, initialPose.position.z);
    pivotGroup.rotation.set(initialPose.rotation.x, initialPose.rotation.y, initialPose.rotation.z);
    pivotGroup.scale.setScalar(initialPose.scale);
    loopDevice.setKnobValues(propsRef.current.knobA, propsRef.current.knobB);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Mutable animation state
    let pointerX = 0;
    let pointerY = 0;
    let curHoverX = 0;
    let curHoverY = 0;
    let curPosX = initialPose.position.x;
    let curPosY = initialPose.position.y;
    let curPosZ = initialPose.position.z;
    let curRotX = initialPose.rotation.x;
    let curRotY = initialPose.rotation.y;
    let curRotZ = initialPose.rotation.z;
    let curScale = initialPose.scale;
    let lastWarmMix = -1;
    let lastTime = performance.now();

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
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
    };

    const stepAndDraw = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const target = interpolateDevicePose(scrollProgressRef.current, container.clientWidth || window.innerWidth);
      const dampLambda = isSoftwareGl ? 18 : 10;

      curPosX = THREE.MathUtils.damp(curPosX, target.position.x, dampLambda, dt);
      curPosY = THREE.MathUtils.damp(curPosY, target.position.y, dampLambda, dt);
      curPosZ = THREE.MathUtils.damp(curPosZ, target.position.z, dampLambda, dt);
      curRotX = THREE.MathUtils.damp(curRotX, target.rotation.x, dampLambda, dt);
      curRotY = THREE.MathUtils.damp(curRotY, target.rotation.y, dampLambda, dt);
      curRotZ = THREE.MathUtils.damp(curRotZ, target.rotation.z, dampLambda, dt);
      curScale = THREE.MathUtils.damp(curScale, target.scale, dampLambda, dt);

      // Subtle pointer parallax matching video cursor-tracking
      curHoverX = THREE.MathUtils.damp(curHoverX, pointerY * 0.11, 8, dt);
      curHoverY = THREE.MathUtils.damp(curHoverY, pointerX * 0.14, 8, dt);

      pivotGroup.position.set(curPosX, curPosY, curPosZ);
      pivotGroup.rotation.set(curRotX + curHoverX, curRotY + curHoverY, curRotZ);
      pivotGroup.scale.setScalar(curScale);

      if (Math.abs(target.warmMix - lastWarmMix) > 0.005) {
        lastWarmMix = target.warmMix;
        propsRef.current.onScrollPoseChange?.(target.warmMix);
      }

      renderer.render(scene, camera);

      // Continue rendering until damped targets settle
      const deltaRemaining =
        Math.abs(curPosX - target.position.x) +
        Math.abs(curPosY - target.position.y) +
        Math.abs(curPosZ - target.position.z) +
        Math.abs(curRotX - target.rotation.x) +
        Math.abs(curRotY - target.rotation.y) +
        Math.abs(curRotZ - target.rotation.z) +
        Math.abs(curHoverX - pointerY * 0.11) +
        Math.abs(curHoverY - pointerX * 0.14);

      if (deltaRemaining > 0.0012) {
        renderDirty = true;
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        stepAndDraw();
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    triggerRenderRef.current = requestRender;

    // Initial render
    requestRender();

    // Pointer hover + raycast click interactions
    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      requestRender();

      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;

      _ndc.set(pointerX, pointerY);
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(loopDevice.interactables, true);
      canvas.style.cursor = hits.length > 0 ? 'pointer' : 'default';
    };

    const onPointerClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(loopDevice.interactables, true);
      if (hits.length === 0) return;

      const hit = hits[0].object;
      const symbol = hit.userData.transportSymbol as TransportSymbol | undefined;
      if (symbol) {
        propsRef.current.onTransportAction(symbol);
        return;
      }
      const knobName = hit.userData.knobName as string | undefined;
      if (knobName === 'leftKnob' || knobName === 'crownKnob') {
        const next = (propsRef.current.knobA + 0.2) % 1.01;
        propsRef.current.onKnobChange('left', Number(next.toFixed(2)));
      } else if (knobName === 'rightKnob') {
        const next = (propsRef.current.knobB + 0.2) % 1.01;
        propsRef.current.onKnobChange('right', Number(next.toFixed(2)));
      }
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };

    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('click', onPointerClick);
    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      triggerRenderRef.current = null;
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('click', onPointerClick);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      loopDevice.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [scrollProgressRef, triggerRenderRef]);

  return (
    <div
      ref={mountRef}
      data-testid="loop-canvas"
      className="fixed inset-0 z-10 pointer-events-auto"
      aria-label="Interactive 3D LOOP portable music recorder"
    >
      {contextLost && (
        <div className="flex h-full w-full items-center justify-center bg-[#DCDCE0]/90 text-sm text-[#121214]">
          Restoring 3D hardware view...
        </div>
      )}
    </div>
  );
}
