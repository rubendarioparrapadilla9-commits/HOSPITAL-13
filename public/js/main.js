
import * as THREE from "three";

// ========================================
// INFINITE HOSPITAL
// 3D MAIN MENU
// ========================================

const container = document.getElementById("game-background");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050707);
scene.fog = new THREE.FogExp2(0x080b0b, 0.035);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  120
);

camera.position.set(0, 1.7, 9);
camera.lookAt(0, 1.7, -10);

let renderer;

try {
  renderer = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: "low-power"
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
  );

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  container.appendChild(renderer.domElement);

} catch (error) {
  container.innerHTML =
    "<p style='color:white;padding:30px'>Tu dispositivo no pudo iniciar los gráficos 3D.</p>";

  throw error;
}

// ========================================
// MATERIALS
// ========================================

const wallMaterial = new THREE.MeshStandardMaterial({
  color: 0x343a38,
  roughness: 0.95
});

const floorMaterial = new THREE.MeshStandardMaterial({
  color: 0x252b29,
  roughness: 0.9
});

const ceilingMaterial = new THREE.MeshStandardMaterial({
  color: 0x1a1e1d,
  roughness: 1
});

const doorMaterial = new THREE.MeshStandardMaterial({
  color: 0x151b19,
  roughness: 0.9
});

const lightMaterial = new THREE.MeshBasicMaterial({
  color: 0xd4d9c9
});

// ========================================
// HOSPITAL CORRIDOR
// ========================================

function createBox(
  width,
  height,
  depth,
  material,
  x,
  y,
  z
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  );

  mesh.position.set(x, y, z);
  scene.add(mesh);

  return mesh;
}

// Floor
createBox(
  10, 0.3, 110,
  floorMaterial,
  0, -0.2, -42
);

// Ceiling
createBox(
  10, 0.3, 110,
  ceilingMaterial,
  0, 4.5, -42
);

// Side walls
createBox(
  0.3, 4.5, 110,
  wallMaterial,
  -5, 2, -42
);

createBox(
  0.3, 4.5, 110,
  wallMaterial,
  5, 2, -42
);

// ========================================
// DOORS
// ========================================

for (let z = 0; z > -100; z -= 10) {

  for (const side of [-1, 1]) {

    const door = createBox(
      0.15,
      2.6,
      1.8,
      doorMaterial,
      side * 4.82,
      1.35,
      z
    );

    door.rotation.y = side === -1 ? 0 : 0;

    // Door handle
    createBox(
      0.08,
      0.08,
      0.08,
      lightMaterial,
      side * 4.7,
      1.2,
      z - 0.5
    );

    // Door frame
    const frameMaterial =
      new THREE.MeshStandardMaterial({
        color: 0x565b56,
        roughness: 1
      });

    createBox(
      0.18, 0.12, 2,
      frameMaterial,
      side * 4.78,
      2.7,
      z
    );
  }
}

// ========================================
// CEILING LIGHTS
// ========================================

const lights = [];

for (let z = 4; z > -100; z -= 8) {

  createBox(
    1.7,
    0.06,
    0.8,
    lightMaterial,
    0,
    4.31,
    z
  );

  const light = new THREE.PointLight(
    0xb9c7bd,
    3,
    13
  );

  light.position.set(0, 3.9, z);
  scene.add(light);

  lights.push(light);
}

// ========================================
// RED EMERGENCY LIGHTS
// ========================================

const redMaterial = new THREE.MeshBasicMaterial({
  color: 0x9c1717
});

for (let z = -5; z > -100; z -= 24) {

  createBox(
    0.5, 0.12, 0.2,
    redMaterial,
    4.7, 3.5, z
  );

  const redLight = new THREE.PointLight(
    0x8f0808,
    2,
    8
  );

  redLight.position.set(4, 3.4, z);
  scene.add(redLight);
}

// ========================================
// ATMOSPHERIC DUST
// ========================================

const dustCount = 350;

const dustPositions = new Float32Array(
  dustCount * 3
);

for (let i = 0; i < dustCount; i++) {

  dustPositions[i * 3] =
    (Math.random() - 0.5) * 9;

  dustPositions[i * 3 + 1] =
    Math.random() * 4;

  dustPositions[i * 3 + 2] =
    -Math.random() * 90;
}

const dustGeometry =
  new THREE.BufferGeometry();

dustGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(dustPositions, 3)
);

const dustMaterial =
  new THREE.PointsMaterial({
    color: 0xc1c9bd,
    size: 0.035,
    transparent: true,
    opacity: 0.4
  });

const dust = new THREE.Points(
  dustGeometry,
  dustMaterial
);

scene.add(dust);

// ========================================
// CAMERA MOVEMENT
// ========================================

let mouseX = 0;
let mouseY = 0;

window.addEventListener("pointermove", (event) => {

  mouseX =
    (event.clientX / window.innerWidth - 0.5) * 0.15;

  mouseY =
    (event.clientY / window.innerHeight - 0.5) * 0.06;

});

// ========================================
// LIGHT FLICKERING
// ========================================

let lastFlicker = 0;

function 
let gameActive = false;
let playerYaw = 0;
let playerPitch = 0;
let moveForward = 0;
let moveSide = 0;
let joystickPointer = null;
let lookPointer = null;
let lastLookX = 0;
let lastLookY = 0;
let previousFrame = 0;
const keysDown = new Set();

function animate(time) {
  requestAnimationFrame(animate);

  const seconds = time * 0.001;
  const delta = Math.min((time - (previousFrame || time)) / 1000, 0.05);
  previousFrame = time;

  if (!gameActive) {
    camera.position.x +=
      (mouseX - camera.position.x) * 0.025;

    camera.position.y +=
      (1.7 - mouseY - camera.position.y) * 0.025;

    camera.lookAt(0, 1.7, -10);
  } else {
    updatePlayer(delta, seconds);
  }

  if (time - lastFlicker > 100) {
    lastFlicker = time;

    lights.forEach((light, index) => {
      if (Math.random() < 0.035) {
        light.intensity = 0.2;
      } else {
        light.intensity =
          2.4 + Math.sin(seconds * 2 + index) * 0.3;
      }
    });
  }

  dust.rotation.y = seconds * 0.008;
  renderer.render(scene, camera);
}
(time) {

  requestAnimationFrame(animate);

  const seconds = time * 0.001;

  camera.position.x +=
    (mouseX - camera.position.x) * 0.025;

  camera.position.y +=
    (1.7 - mouseY - camera.position.y) * 0.025;

  camera.lookAt(0, 1.7, -10);

  // Random light flickering
  if (time - lastFlicker > 100) {

    lastFlicker = time;

    lights.forEach((light, index) => {

      if (Math.random() < 0.035) {
        light.intensity = 0.2;
      } else {
        light.intensity =
          2.4 + Math.sin(seconds * 2 + index) * 0.3;
      }

    });
  }

  // Floating dust
  dust.rotation.y = seconds * 0.008;

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

// ========================================
// RESIZE
// ========================================

window.addEventListener("resize", () => {

  camera.aspect =
    window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
  );
});

// ========================================
// MENU NAVIGATION
// ========================================

const panel = document.getElementById("panel");
const panelContent =
  document.getElementById("panel-content");

const panels = {

  play: {
    title: "BUSCAR PARTIDA",
    text: "El sistema de emparejamiento multijugador está en desarrollo. Pronto podrás entrar al hospital con otros supervivientes."
  },

  custom: {
    title: "PERSONALIZACIÓN",
    text: "Aquí podrás cambiar la ropa, apariencia y accesorios de tu personaje."
  },

  shop: {
    title: "TIENDA",
    text: "Próximamente podrás comprar ropa, linternas, botiquines y equipamiento de supervivencia."
  },

  profile: {
    title: "TU PERFIL",
    text: "Tu perfil de superviviente, ID, nivel, monedas y estadísticas estarán disponibles aquí."
  }

};

document.querySelectorAll("[data-panel]").forEach(  button.addEventListener("click", () => {

    const key = button.dataset.panel;

    if (key === "play") {
      startGame();
      return;
    }

    const content = panels[key];

    if (!content) return;

    panelContent.innerHTML = `
      <h2>${content.title}</h2>
      <p>${content.text}</p>
    `;

    panel.classList.remove("hidden");

  });

  button.addEventListener("click", () => {

    const key = button.dataset.panel;
    const content = panels[key];

    if (!content) return;

    panelContent.innerHTML = `
      <h2>${content.title}</h2>
      <p>${content.text}</p>
    `;

    panel.classList.remove("hidden");

  });

});

document.getElementById("close-panel")
  .addEventListener("click", () => {

    panel.classList.add("hidden");

  });

console.log("INFINITE HOSPITAL 3D MENU READY");
// ========================================
// PANTALLA COMPLETA Y ORIENTACIÓN
// ========================================

const fullscreenButton =
  document.getElementById("fullscreen-button");

const screenMessage =
  document.getElementById("screen-message");

function showScreenMessage(message) {
  screenMessage.textContent = message;
  screenMessage.classList.add("visible");

  setTimeout(() => {
    screenMessage.classList.remove("visible");
  }, 3500);
}

fullscreenButton.addEventListener("click", async () => {

  if (!document.fullscreenElement) {

    try {

      if (!document.documentElement.requestFullscreen) {
        showScreenMessage(
          "Tu navegador no permite pantalla completa. Gira el celular manualmente."
        );
        return;
      }

      await document.documentElement.requestFullscreen();

      if (screen.orientation &&
          screen.orientation.lock) {

        try {
          await screen.orientation.lock("landscape");
        } catch (error) {
          showScreenMessage(
            "Gira tu celular horizontalmente para jugar."
          );
        }

      } else {
        showScreenMessage(
          "Gira tu celular horizontalmente para jugar."
        );
      }

    } catch (error) {
      showScreenMessage(
        "No se pudo activar la pantalla completa."
      );
    }

  } else {

    try {
      await document.exitFullscreen();

      if (screen.orientation &&
          screen.orientation.unlock) {
        screen.orientation.unlock();
      }

    } catch (error) {
      showScreenMessage(
        "No se pudo salir de pantalla completa."
      );
    }

  }

});

document.addEventListener("fullscreenchange", () => {

  fullscreenButton.textContent =
    document.fullscreenElement
      ? "✕ SALIR DE PANTALLA COMPLETA"
      : "⛶ PANTALLA COMPLETA";

});
