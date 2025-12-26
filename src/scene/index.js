/**
 * Three.js Scene Module - Interactive Cards
 */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { getResponsive, onResponsiveChange } from "../utils/responsive.js";

// ─────────────────────────────────────────
// MODULE STATE
// ─────────────────────────────────────────

let scene = null;
let camera = null;
let renderer = null;
let controls = null;
let animationId = null;
let isRunning = false;
let clock = null;
let currentModel = null;
let container = null;
let isDragging = false;
let unsubscribeResponsive = null;
let baseModelScale = 1;

// ─────────────────────────────────────────
// INITIALIZATION
// ─────────────────────────────────────────

export async function initScene(options = {}) {
  const {
    container: containerEl,
    reducedMotion = false,
    maxDpr = 2,
    onProgress = () => {},
  } = options;

  if (!containerEl) {
    throw new Error("Container element is required");
  }

  container = containerEl;
  clock = new THREE.Clock();

  // Get responsive state
  const responsive = getResponsive();

  // Create scene
  scene = new THREE.Scene();
  scene.background = null;

  // Calcular câmera baseado no tamanho REAL do container
  const containerWidth = container.clientWidth;
  const containerHeight = container.clientHeight;
  const aspect = containerWidth / containerHeight;

  // FOV dinâmico baseado no aspect ratio
  // Telas mais estreitas (mobile portrait) = FOV maior para caber
  // Telas mais largas (desktop) = FOV menor para carta maior
  let fov = 50;
  if (aspect < 0.8) {
    fov = 60; // Mobile portrait - FOV bem aberto
  } else if (aspect < 1.2) {
    fov = 55; // Quadrado/tablet
  } else {
    fov = 45; // Desktop landscape
  }

  camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 100);

  // Distância da câmera baseada no container
  // Quanto menor a tela, mais perto a câmera
  const baseDistance = 5;
  const minDimension = Math.min(containerWidth, containerHeight);
  let cameraZ = baseDistance;

  if (minDimension < 300) {
    cameraZ = 4.5;
  } else if (minDimension < 400) {
    cameraZ = 4.8;
  } else if (minDimension < 600) {
    cameraZ = 5;
  } else {
    cameraZ = 5.2;
  }

  camera.position.set(0, 0, cameraZ);

  // Create renderer
  renderer = new THREE.WebGLRenderer({
    antialias: window.devicePixelRatio < 2,
    alpha: true,
    powerPreference: "high-performance",
  });

  const dpr = Math.min(window.devicePixelRatio, maxDpr);
  renderer.setPixelRatio(dpr);
  renderer.setSize(containerWidth, containerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cursor = "grab";

  container.appendChild(renderer.domElement);

  // Setup OrbitControls - rotação suave, funciona com touch
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minPolarAngle = Math.PI / 4;
  controls.maxPolarAngle = Math.PI / 1.4;
  controls.autoRotate = true;
  controls.autoRotateSpeed = responsive.isMobile ? 0.6 : 0.8;
  controls.rotateSpeed = responsive.isMobile ? 1.0 : 0.7;

  // Touch support
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.NONE,
  };

  controls.addEventListener("start", () => {
    isDragging = true;
    controls.autoRotate = false;
    renderer.domElement.style.cursor = "grabbing";
  });

  controls.addEventListener("end", () => {
    isDragging = false;
    renderer.domElement.style.cursor = "grab";
    setTimeout(() => {
      if (!isDragging) controls.autoRotate = true;
    }, 2500);
  });

  // Setup lights
  setupLights();

  // Load model
  onProgress(0.2);

  try {
    await loadMainModel();
    onProgress(1);
    showInteractionHint();
  } catch (e) {
    console.warn("[Scene] Model failed to load:", e);
    onProgress(1);
  }

  window.addEventListener("resize", handleResize);

  // Subscribe to responsive changes
  unsubscribeResponsive = onResponsiveChange(handleResponsiveChange);

  if (!reducedMotion) {
    startRenderLoop();
  } else {
    renderer.render(scene, camera);
  }

  return { scene, camera, renderer };
}

// ─────────────────────────────────────────
// LIGHTS
// ─────────────────────────────────────────

function setupLights() {
  // Ambiente suave
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);

  // Luz principal - mais forte e definida
  const mainLight = new THREE.DirectionalLight(0xffffff, 1.8);
  mainLight.position.set(4, 6, 8);
  scene.add(mainLight);

  // Luz dourada de destaque
  const accentLight = new THREE.DirectionalLight(0xba9f6c, 0.8);
  accentLight.position.set(-5, 3, 2);
  scene.add(accentLight);

  // Rim light para separar do fundo
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.4);
  rimLight.position.set(0, -2, -5);
  scene.add(rimLight);
}

// ─────────────────────────────────────────
// INTERACTION HINT
// ─────────────────────────────────────────

function showInteractionHint() {
  const isTouchDevice =
    "ontouchstart" in window || navigator.maxTouchPoints > 0;
  const hint = document.createElement("div");

  // Ícone diferente para touch vs mouse
  const icon = isTouchDevice
    ? `<svg viewBox="0 0 24 24" width="20" height="20">
        <path d="M9 11.24V7.5a2.5 2.5 0 0 1 5 0v3.74" stroke="currentColor" stroke-width="1.5" fill="none"/>
        <path d="M12 2.5v2M17.5 5.5l-1.5 1.5M6.5 5.5l1.5 1.5" stroke="currentColor" stroke-width="1.5" fill="none"/>
        <path d="M5.5 12.5a6.5 6.5 0 1 0 13 0v-1a2 2 0 0 0-2-2h-1v-2a2.5 2.5 0 0 0-5 0v4h-3a2 2 0 0 0-2 2v-1z" stroke="currentColor" stroke-width="1.5" fill="none"/>
      </svg>`
    : `<svg viewBox="0 0 24 24" width="18" height="18">
        <path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z" fill="currentColor"/>
      </svg>`;

  const text = isTouchDevice ? "Gire com o dedo" : "Arraste para girar";

  hint.innerHTML = `${icon}<span>${text}</span>`;

  Object.assign(hint.style, {
    position: "absolute",
    bottom: "20px",
    left: "50%",
    transform: "translateX(-50%) translateY(20px)",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 18px",
    background: "rgba(49, 55, 59, 0.85)",
    color: "#fff",
    borderRadius: "20px",
    fontSize: "13px",
    fontFamily: "Inter, -apple-system, sans-serif",
    fontWeight: "500",
    letterSpacing: "0.02em",
    backdropFilter: "blur(12px)",
    boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
    opacity: "0",
    transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
    zIndex: "10",
    pointerEvents: "none",
  });

  container.appendChild(hint);

  setTimeout(() => {
    hint.style.opacity = "1";
    hint.style.transform = "translateX(-50%) translateY(0)";
  }, 100);

  setTimeout(() => {
    hint.style.opacity = "0";
    hint.style.transform = "translateX(-50%) translateY(-10px)";
    setTimeout(() => hint.remove(), 600);
  }, 3500);
}

// ─────────────────────────────────────────
// MODEL LOADING
// ─────────────────────────────────────────

async function loadMainModel() {
  const loader = new GLTFLoader();

  return new Promise((resolve, reject) => {
    loader.load(
      "/models/cartas3.glb",
      (gltf) => {
        currentModel = gltf.scene;

        const box = new THREE.Box3().setFromObject(currentModel);
        const center = box.getCenter(new THREE.Vector3());
        currentModel.position.sub(center);

        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);

        // Calcular escala baseado no tamanho do container
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        const minDimension = Math.min(containerWidth, containerHeight);
        const aspect = containerWidth / containerHeight;

        // Escala proporcional ao tamanho do container
        // Quanto menor o container, menor a escala para caber
        let targetSize = 2.0; // Tamanho alvo em unidades 3D

        if (aspect < 0.8) {
          // Mobile portrait - carta menor para caber na altura
          targetSize = 1.6;
        } else if (aspect < 1.2) {
          // Tablet/quadrado
          targetSize = 1.8;
        } else {
          // Desktop landscape - pode ser maior
          targetSize = 2.2;
        }

        baseModelScale = targetSize / maxDim;
        currentModel.scale.setScalar(baseModelScale);

        currentModel.position.x = 0;
        currentModel.position.y = 0;
        currentModel.rotation.x = 0.15;
        currentModel.rotation.y = -0.3;

        scene.add(currentModel);
        console.log(
          "[Scene] Model loaded, scale:",
          baseModelScale,
          "aspect:",
          aspect
        );
        resolve(currentModel);
      },
      undefined,
      reject
    );
  });
}

// ─────────────────────────────────────────
// ANIMATION LOOP
// ─────────────────────────────────────────

function startRenderLoop() {
  if (isRunning) return;
  isRunning = true;
  clock.start();
  animate();
}

function stopRenderLoop() {
  isRunning = false;
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}

function animate() {
  if (!isRunning) return;
  animationId = requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  if (currentModel && !isDragging) {
    // Floating suave - respiração
    currentModel.position.y = Math.sin(time * 0.5) * 0.08;

    // Micro-rotações orgânicas
    currentModel.rotation.z = Math.sin(time * 0.3) * 0.015;
  }

  if (controls) controls.update();
  renderer.render(scene, camera);
}

// ─────────────────────────────────────────
// EVENT HANDLERS
// ─────────────────────────────────────────

function handleResize() {
  if (!container || !camera || !renderer) return;

  const width = container.clientWidth;
  const height = container.clientHeight;
  const aspect = width / height;

  // Recalcular FOV baseado no novo aspect ratio
  let fov = 50;
  if (aspect < 0.8) {
    fov = 60;
  } else if (aspect < 1.2) {
    fov = 55;
  } else {
    fov = 45;
  }

  camera.fov = fov;
  camera.aspect = aspect;

  // Recalcular distância da câmera
  const minDimension = Math.min(width, height);
  let cameraZ = 5;
  if (minDimension < 300) {
    cameraZ = 4.5;
  } else if (minDimension < 400) {
    cameraZ = 4.8;
  } else if (minDimension < 600) {
    cameraZ = 5;
  } else {
    cameraZ = 5.2;
  }
  camera.position.z = cameraZ;

  camera.updateProjectionMatrix();
  renderer.setSize(width, height);

  // Recalcular escala do modelo
  if (currentModel) {
    let targetSize = 2.0;
    if (aspect < 0.8) {
      targetSize = 1.6;
    } else if (aspect < 1.2) {
      targetSize = 1.8;
    } else {
      targetSize = 2.2;
    }

    // Pegar o maxDim original do modelo
    const box = new THREE.Box3().setFromObject(currentModel);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) / currentModel.scale.x;

    baseModelScale = targetSize / maxDim;
    currentModel.scale.setScalar(baseModelScale);
  }
}

/**
 * Handle responsive state changes (device type changed)
 */
function handleResponsiveChange(state) {
  // Apenas chamar handleResize que já faz tudo
  handleResize();

  // Update controls speed
  if (controls) {
    controls.autoRotateSpeed = state.isMobile ? 0.6 : 0.8;
    controls.rotateSpeed = state.isMobile ? 1.0 : 0.7;
  }

  console.log(
    "[Scene] Responsive update:",
    state.isMobile ? "mobile" : state.isTablet ? "tablet" : "desktop"
  );
}

// ─────────────────────────────────────────
// CLEANUP
// ─────────────────────────────────────────

export function disposeScene() {
  stopRenderLoop();
  window.removeEventListener("resize", handleResize);

  // Unsubscribe from responsive changes
  if (unsubscribeResponsive) {
    unsubscribeResponsive();
    unsubscribeResponsive = null;
  }

  if (controls) {
    controls.dispose();
    controls = null;
  }

  if (currentModel) {
    currentModel.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }

  if (renderer) {
    renderer.dispose();
    renderer.domElement?.remove();
  }

  scene = null;
  camera = null;
  renderer = null;
  currentModel = null;
  baseModelScale = 1;
}

export function getScene() {
  return scene;
}
export function getCamera() {
  return camera;
}
export function getRenderer() {
  return renderer;
}
