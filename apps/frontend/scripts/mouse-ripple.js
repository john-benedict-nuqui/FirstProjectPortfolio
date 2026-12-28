const imageSelector =
  ".img1, #journey .img_s3, .p4, #work img.work-slide-image";
const images = [...document.querySelectorAll(imageSelector)].filter(
  (image) => image instanceof HTMLImageElement,
);
const isLowPowerDevice =
  navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2;

if (
  images.length > 0 &&
  !isLowPowerDevice &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  initializeRipple(images).catch((error) => {
    console.error("Could not initialize the mouse ripple effect.", error);
  });
}

async function initializeRipple(targetImages) {
  const firstLoadedImage = targetImages.find(
    (image) => image.complete && image.naturalWidth > 0,
  );
  await (firstLoadedImage ?? targetImages[0]).decode();

  const THREE = await import(
    "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js"
  );
  const resolution = 512;
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    display: "none",
    height: "100vh",
    left: "0",
    pointerEvents: "none",
    position: "fixed",
    top: "0",
    width: "100vw",
    zIndex: "8",
  });
  document.body.append(canvas);

  const style = document.createElement("style");
  const rippleImageSelector = imageSelector
    .split(",")
    .map((selector) => `.mouse-ripple-active ${selector.trim()}`)
    .join(", ");
  style.textContent = `
    ${rippleImageSelector} {
      opacity: 0 !important;
    }

    .mouse-ripple-active #journey .img_div:fullscreen .img_s3 {
      opacity: 1 !important;
    }
  `;
  document.head.append(style);

  const mouse = new THREE.Vector2(0.5, 0.5);
  const previousMouse = new THREE.Vector2(0.5, 0.5);
  const renderTargets = Array.from(
    { length: 3 },
    () => {
      const target = new THREE.WebGLRenderTarget(resolution, resolution, {
        depthBuffer: false,
        format: THREE.RGBAFormat,
        generateMipmaps: false,
        magFilter: THREE.LinearFilter,
        minFilter: THREE.LinearFilter,
        type: THREE.HalfFloatType,
      });
      target.texture.generateMipmaps = false;
      return target;
    },
  );
  renderTargets.forEach((target) => {
    renderer.setRenderTarget(target);
    renderer.clear();
  });
  renderer.setRenderTarget(null);
  const fluidScene = new THREE.Scene();
  const fluidCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fluidMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uCurrentState: { value: null },
      uDecay: { value: 0.96 },
      uMouse: { value: mouse },
      uMouseVelocity: { value: 0 },
      uPrevMouse: { value: previousMouse },
      uPrevState: { value: null },
      uRadius: { value: 0.03 },
      uResolution: { value: new THREE.Vector2(resolution, resolution) },
      uViscosity: { value: 0.89 },
      uIntensity: { value: 0.24 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uPrevState;
      uniform sampler2D uCurrentState;
      uniform vec2 uResolution;
      uniform float uViscosity;
      uniform float uDecay;
      uniform vec2 uMouse;
      uniform vec2 uPrevMouse;
      uniform float uRadius;
      uniform float uIntensity;
      uniform float uMouseVelocity;
      varying vec2 vUv;

      float rippleAt(vec2 point, vec2 center, float radius) {
        return pow(1.0 - smoothstep(0.0, radius, distance(point, center)), 2.0);
      }

      void main() {
        vec2 texel = 1.0 / uResolution;
        float current = texture2D(uCurrentState, vUv).r;
        float previous = texture2D(uPrevState, vUv).r;
        float neighbors = (
          texture2D(uCurrentState, vUv + vec2(-texel.x, 0.0)).r +
          texture2D(uCurrentState, vUv + vec2(texel.x, 0.0)).r +
          texture2D(uCurrentState, vUv + vec2(0.0, texel.y)).r +
          texture2D(uCurrentState, vUv + vec2(0.0, -texel.y)).r
        ) * 0.25;
        float wave = mix(current, neighbors * 2.0 - previous, uViscosity) * uDecay;

        if (uMouseVelocity > 0.0001) {
          float ripple = rippleAt(vUv, uMouse, uRadius);
          for (int i = 0; i < 8; i++) {
            float t = float(i) / 8.0;
            ripple = max(ripple, rippleAt(vUv, mix(uPrevMouse, uMouse, t), uRadius * 0.7));
          }
          wave += ripple * uIntensity * min(uMouseVelocity * 10.0, 1.0);
        }

        gl_FragColor = vec4(wave, wave, wave, 1.0);
      }
    `,
  });
  const fluidQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fluidMaterial);
  fluidScene.add(fluidQuad);

  const imageScene = new THREE.Scene();
  const imageCamera = new THREE.OrthographicCamera(
    0,
    window.innerWidth,
    window.innerHeight,
    0,
    0.1,
    20,
  );
  imageCamera.position.z = 10;
  const imageMeshes = [];
  const addImageMesh = (image) => {
    if (imageMeshes.some((item) => item.image === image)) {
      return;
    }

    const index = imageMeshes.length;
    const createImageTexture = () => {
      const texture = new THREE.Texture(image);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.needsUpdate = true;
      return texture;
    };
    let texture = createImageTexture();

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uAberration: { value: 0.02 },
        uClipRect: { value: new THREE.Vector4(0, 0, 1, 1) },
        uDisplacement: { value: renderTargets[0].texture },
        uDistortionStrength: { value: 0.04 },
        uImageAspect: { value: image.naturalWidth / image.naturalHeight },
        uLightIntensity: { value: 0.09 },
        uPlaneAspect: { value: 1 },
        uCornerRadius: { value: new THREE.Vector2() },
        uResolution: { value: new THREE.Vector2(resolution, resolution) },
        uScreenRect: { value: new THREE.Vector4() },
        uSpecularPower: { value: 8.1 },
        uTexture: { value: texture },
      },
      transparent: true,
      vertexShader: `
        varying vec2 vUv;
        varying vec2 vScreenUv;
        uniform vec4 uScreenRect;
        void main() {
          vUv = uv;
          vScreenUv = vec2(
            uScreenRect.x + uv.x * uScreenRect.z,
            1.0 - (uScreenRect.y + (1.0 - uv.y) * uScreenRect.w)
          );
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        uniform sampler2D uDisplacement;
        uniform float uDistortionStrength;
        uniform float uAberration;
        uniform float uLightIntensity;
        uniform float uSpecularPower;
        uniform vec2 uResolution;
        uniform float uImageAspect;
        uniform float uPlaneAspect;
        uniform vec2 uCornerRadius;
        uniform vec4 uClipRect;
        varying vec2 vUv;
        varying vec2 vScreenUv;

        vec2 coverUv(vec2 uv, float imageAspect, float planeAspect) {
          vec2 ratio = vec2(
            min(planeAspect / imageAspect, 1.0),
            min(imageAspect / planeAspect, 1.0)
          );
          return uv * ratio + (1.0 - ratio) * 0.5;
        }

        void main() {
          if (
            vScreenUv.x < uClipRect.x ||
            vScreenUv.y < uClipRect.y ||
            vScreenUv.x > uClipRect.x + uClipRect.z ||
            vScreenUv.y > uClipRect.y + uClipRect.w
          ) {
            discard;
          }
          vec2 coveredUv = coverUv(vUv, uImageAspect, uPlaneAspect);
          vec2 texel = 1.0 / uResolution;
          float left = texture2D(uDisplacement, vScreenUv - vec2(texel.x, 0.0)).r;
          float right = texture2D(uDisplacement, vScreenUv + vec2(texel.x, 0.0)).r;
          float top = texture2D(uDisplacement, vScreenUv + vec2(0.0, texel.y)).r;
          float bottom = texture2D(uDisplacement, vScreenUv - vec2(0.0, texel.y)).r;
          vec3 normal = normalize(vec3((left - right) * 50.0, (bottom - top) * 50.0, 1.0));
          float deviation = length(normal.xy);
          vec2 distortedUv = clamp(coveredUv + normal.xy * uDistortionStrength, 0.001, 0.999);
          float aberration = uAberration * (abs(normal.x) + abs(normal.y));
          vec3 color = vec3(
            texture2D(uTexture, distortedUv + vec2(aberration, 0.0)).r,
            texture2D(uTexture, distortedUv).g,
            texture2D(uTexture, distortedUv - vec2(aberration, 0.0)).b
          );
          float mask = smoothstep(0.01, 0.1, deviation);
          vec3 halfDirection = normalize(normalize(vec3(0.5, 0.5, 1.0)) + vec3(0.0, 0.0, 1.0));
          float specular = pow(max(dot(normal, halfDirection), 0.0), uSpecularPower);
          float fresnel = pow(1.0 - max(normal.z, 0.0), 2.0);
          color += vec3(specular * uLightIntensity * mask + fresnel * uLightIntensity * 0.1 * mask);
          vec2 cornerDistance = max(
            uCornerRadius - min(vUv, 1.0 - vUv),
            vec2(0.0)
          );
          float roundedCorner = 1.0;
          if (uCornerRadius.x > 0.0 && uCornerRadius.y > 0.0) {
            roundedCorner = 1.0 - smoothstep(
              0.99,
              1.01,
              length(cornerDistance / uCornerRadius)
            );
          }
          gl_FragColor = vec4(color, texture2D(uTexture, coveredUv).a * roundedCorner);
          #include <colorspace_fragment>
        }
      `,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.renderOrder = index;
    imageScene.add(mesh);
    image.addEventListener("load", () => {
      if (!image.isConnected) {
        return;
      }

      const previousTexture = texture;
      texture = createImageTexture();
      material.uniforms.uTexture.value = texture;
      previousTexture.dispose();
      material.uniforms.uImageAspect.value =
        image.naturalWidth / image.naturalHeight;
      image
        .closest(".work-image-frame")
        ?.style.setProperty(
          "--work-aspect",
          String(image.naturalWidth / image.naturalHeight),
        );
      scheduleRender();
    });
    image
      .closest(".work-image-frame")
      ?.style.setProperty(
        "--work-aspect",
        String(image.naturalWidth / image.naturalHeight),
      );
    imageMeshes.push({ image, mesh });
  };
  targetImages.forEach(addImageMesh);

  let currentTargetIndex = 0;
  let animationFrame = 0;
  let rippleAnimationUntil = 0;
  const updatePointer = (event) => {
    mouse.set(
      event.clientX / window.innerWidth,
      1 - event.clientY / window.innerHeight,
    );
    rippleAnimationUntil = performance.now() + 1200;
    scheduleRender();
  };
  const updateTouch = (event) => {
    if (event.touches.length > 0) updatePointer(event.touches[0]);
  };
  const workImageTrack = document.querySelector("#work .work-image-track");
  let isWorkImageTrackTransitioning = false;
  if (workImageTrack instanceof HTMLElement) {
    const trackObserver = new MutationObserver(() => {
      for (let index = imageMeshes.length - 1; index >= 0; index -= 1) {
        const { image, mesh } = imageMeshes[index];
        if (image.isConnected) {
          continue;
        }

        imageScene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.uniforms.uTexture.value.dispose();
        mesh.material.dispose();
        imageMeshes.splice(index, 1);
      }

      workImageTrack
        .querySelectorAll("img.work-slide-image")
        .forEach(addImageMesh);
      scheduleRender();
    });
    trackObserver.observe(workImageTrack, { childList: true });

    const finishTrackTransition = (event) => {
      if (event.propertyName === "transform") {
        isWorkImageTrackTransitioning = false;
        scheduleRender();
      }
    };
    workImageTrack.addEventListener("transitionrun", (event) => {
      if (event.propertyName === "transform") {
        isWorkImageTrackTransitioning = true;
        scheduleRender();
      }
    });
    workImageTrack.addEventListener("transitionend", finishTrackTransition);
    workImageTrack.addEventListener("transitioncancel", finishTrackTransition);
  }
  window.addEventListener("pointermove", updatePointer, { passive: true });
  window.addEventListener("touchmove", updateTouch, { passive: true });

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height);
    imageCamera.right = width;
    imageCamera.top = height;
    imageCamera.updateProjectionMatrix();
    scheduleRender();
  }
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", scheduleRender, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    } else {
      scheduleRender();
    }
  });

  function renderFrame() {
    animationFrame = 0;
    if (document.hidden) return;
    const velocity = mouse.distanceTo(previousMouse);
    const current = currentTargetIndex;
    const previous = (current + 2) % 3;
    const next = (current + 1) % 3;

    fluidMaterial.uniforms.uPrevState.value = renderTargets[previous].texture;
    fluidMaterial.uniforms.uCurrentState.value = renderTargets[current].texture;
    fluidMaterial.uniforms.uMouseVelocity.value = velocity;
    renderer.setRenderTarget(renderTargets[next]);
    renderer.render(fluidScene, fluidCamera);

    imageMeshes.forEach(({ image, mesh }) => {
      const rect = image.getBoundingClientRect();
      const material = mesh.material;
      const imageFrame = image.closest(".work-image-frame");
      if (imageFrame) {
        material.opacity = Number.parseFloat(
          getComputedStyle(imageFrame).opacity,
        );
      }
      material.uniforms.uDisplacement.value = renderTargets[next].texture;
      material.uniforms.uScreenRect.value.set(
        rect.left / window.innerWidth,
        rect.top / window.innerHeight,
        rect.width / window.innerWidth,
        rect.height / window.innerHeight,
      );
      const viewport = image.closest("#work .work-image-viewport");
      if (viewport) {
        const viewportRect = viewport.getBoundingClientRect();
        material.uniforms.uClipRect.value.set(
          viewportRect.left / window.innerWidth,
          1 - viewportRect.bottom / window.innerHeight,
          viewportRect.width / window.innerWidth,
          viewportRect.height / window.innerHeight,
        );
      } else {
        material.uniforms.uClipRect.value.set(0, 0, 1, 1);
      }
      material.uniforms.uPlaneAspect.value = rect.width / Math.max(rect.height, 1);
      const radius = Number.parseFloat(
        getComputedStyle(image).borderTopLeftRadius,
      ) || 0;
      material.uniforms.uCornerRadius.value.set(
        radius / Math.max(rect.width, 1),
        radius / Math.max(rect.height, 1),
      );
      mesh.position.set(
        rect.left + rect.width / 2,
        window.innerHeight - rect.top - rect.height / 2,
        0,
      );
      mesh.scale.set(rect.width, rect.height, 1);
      mesh.visible = rect.width > 0 && rect.height > 0;
    });

    renderer.setRenderTarget(null);
    renderer.render(imageScene, imageCamera);
    currentTargetIndex = next;
    previousMouse.copy(mouse);
    if (
      isWorkImageTrackTransitioning ||
      performance.now() < rippleAnimationUntil
    ) {
      scheduleRender();
    }
  }

  function scheduleRender() {
    if (!document.hidden && animationFrame === 0) {
      animationFrame = requestAnimationFrame(renderFrame);
    }
  }

  document.body.classList.add("mouse-ripple-active");
  canvas.style.display = "block";
  scheduleRender();
}
