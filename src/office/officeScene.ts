import * as T from 'three';
import { assetUrl } from '../lib/assetUrl';
import { zones, type OfficeZone } from './zones';

type Bounds = [minX: number, maxX: number, minZ: number, maxZ: number];
const clamp = T.MathUtils.clamp;
const bounds: Bounds[] = [
  [-5.1, -2.05, -11.8, -9.45],
  [2.4, 5.25, -10.55, -8.35],
  [-6.4, -4.7, -7, -5.2],
  [4.7, 6.4, -7, -5.25],
  [-1.54, .23, -4.18, -3.05],
  [-7.2, -5.7, -12.9, -11.6],
  [5.86, 7.3, -12.9, -11.6],
];

function texture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function createOfficeScene(surface: HTMLDivElement, markers: HTMLButtonElement[]) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  surface.prepend(canvas);
  const scene = new T.Scene();
  scene.background = new T.Color('#243e60');
  scene.fog = new T.FogExp2('#405b80', .012);
  const camera = new T.PerspectiveCamera(63, 1, .06, 170);
  camera.rotation.order = 'YXZ';
  camera.position.set(0, 1.68, -1.35);
  let yaw = 0;
  let pitch = -.06;
  let walking = 0;
  let sidestep = 0;
  let frame = 0;
  let previous = 0;
  let width = 1;
  let height = 1;
  let disposed = false;
  let needsRender = true;
  let lastView = "";
  let personVideo: HTMLVideoElement | undefined;
  let motionFrame = -1;
  let personGroup: T.Group | undefined;
  let avatarCleanup = () => {};
  const point = new T.Vector3();
  const relative = new T.Vector3();
  const keys = new Set<string>();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const forward = new T.Vector3();
  const ray = new T.Raycaster();
  const pickables: { id: OfficeZone; mesh: T.Mesh }[] = [];
  const metal = new T.MeshStandardMaterial({ color: '#28313c', metalness: .48, roughness: .31 });
  const graphite = new T.MeshStandardMaterial({ color: '#25313d', roughness: .85 });
  const carpet = new T.MeshStandardMaterial({ color: '#414758', roughness: 1 });
  const leather = new T.MeshStandardMaterial({ color: '#383e49', roughness: .9 });
  const amber = new T.MeshBasicMaterial({ color: '#ffd094' });
  const silver = new T.MeshBasicMaterial({ color: '#afd9fb' });
  const glass = new T.MeshPhysicalMaterial({
    color: '#8dbce6', transparent: true, opacity: .21, metalness: .24,
    roughness: .18, clearcoat: 1, depthWrite: false, side: T.DoubleSide,
  });
  const boxGeo = new T.BoxGeometry(1, 1, 1);
  function box(
    parent: T.Object3D, material: T.Material, x: number, y: number, z: number,
    w: number, h: number, d: number,
  ) {
    const mesh = new T.Mesh(boxGeo, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }

  let seed = 391;
  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const stoneMap = texture(512, 512, ctx => {
    ctx.fillStyle = '#37434f';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 10500; i++) {
      ctx.fillStyle = random() > .5 ? '#99b1c113' : '#030f1619';
      ctx.fillRect(random() * 512, random() * 512, 1 + random() * 6, 1 + random() * 3);
    }
    ctx.strokeStyle = '#a4bddf32';
    ctx.strokeRect(1, 1, 510, 510);
  });
  stoneMap.wrapS = stoneMap.wrapT = T.RepeatWrapping;
  stoneMap.repeat.set(10, 10);
  stoneMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const floor = new T.Mesh(new T.PlaneGeometry(16.6, 16.7),
    new T.MeshStandardMaterial({ map: stoneMap, roughness: .52, metalness: .25 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -6.65;
  scene.add(floor);
  const timberMap = texture(384, 128, ctx => {
    ctx.fillStyle = '#5c4a3f';
    ctx.fillRect(0, 0, 384, 128);
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = random() > .54 ? '#dba98719' : '#16141e19';
      ctx.fillRect(random() * 384, random() * 128, 40 + random() * 180, 1);
    }
  });
  const wood = new T.MeshStandardMaterial({ map: timberMap, roughness: .46 });
  box(scene, graphite, 0, 3.65, -6.6, 16.6, .2, 16.7);
  box(scene, graphite, 0, 1.8, 1.55, 16.6, 3.6, .22);
  box(scene, graphite, -8.25, 1.8, -6.6, .22, 3.6, 16.7);
  box(scene, graphite, 8.25, 1.8, -6.6, .22, 3.6, 16.7);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      box(scene, wood, side * 8.09, 1.8, -12.85 + i * .29, .13, 3.55, .08);
    }
    box(scene, amber, side * 7.98, 1.83, -13.1, .027, 3.4, .024);
    box(scene, carpet, side * 3.76, .007, -9.97, 3.66, .014, 3.7);
    box(scene, metal, side * 7.55, 1.55, -3.2, .35, 3.1, .26);
    box(scene, amber, side * 7.36, 1.55, -3.2, .02, 2.4, .026);
  }
  box(scene, carpet, 0, .008, -.65, 3.65, .015, 3.85);

  // The reference composition is a photographic arrival layer. It gives way
  // to the actual room geometry as the visitor moves away from the entrance.
  const arrivalUniforms = {
    picture: { value: null as T.Texture | null },
    strength: { value: 0 },
    viewport: { value: 1.78 },
    imageAspect: { value: 1.78 },
  };
  const arrivalMaterial = new T.ShaderMaterial({
    uniforms: arrivalUniforms, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      varying vec2 v;
      uniform sampler2D picture;
      uniform float strength, viewport, imageAspect;
      void main() {
        vec2 face = v - .5;
        if (viewport < imageAspect) {
          face.x *= viewport / imageAspect;
          face.x -= .11 * (1. - viewport / imageAspect);
        } else {
          face.y *= imageAspect / viewport;
        }
        vec4 photo = texture2D(picture,face + .5);
        gl_FragColor = vec4(photo.rgb, strength);
        #include <colorspace_fragment>
      }`,
  });
  const arrival = new T.Mesh(new T.PlaneGeometry(2, 2), arrivalMaterial);
  arrival.renderOrder = 20;
  arrival.frustumCulled = false;
  arrival.visible = false;
  scene.add(arrival);
  new T.TextureLoader().load(assetUrl('/images/office-interior.webp'), map => {
    if (disposed) { map.dispose(); return; }
    map.colorSpace = T.SRGBColorSpace;
    arrivalUniforms.picture.value = map;
    arrivalUniforms.imageAspect.value = map.image.width / map.image.height;
    needsRender = true;
  });

  const sky = new T.Mesh(new T.SphereGeometry(130, 24, 16),
    new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false,
      vertexShader: `varying vec3 v; void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v; void main(){float y=clamp(v.y*2.+.16,0.,1.);vec3 c=mix(vec3(.33,.51,.72),vec3(.055,.105,.23),y);gl_FragColor=vec4(c,1.);}`,
    }));
  scene.add(sky);
  const facade = texture(128, 256, ctx => {
    ctx.fillStyle = '#172942';
    ctx.fillRect(0, 0, 128, 256);
    for (let y = 8; y < 250; y += 12) {
      for (let x = 7; x < 122; x += 16) {
        ctx.fillStyle = random() > .68 ? '#e2b275' : random() > .4 ? '#526c91' : '#314765';
        ctx.fillRect(x, y, 8, 5);
      }
    }
  });
  const skyline = new T.MeshBasicMaterial({ map: facade, fog: true });
  const cityFallback = new T.Group();
  scene.add(cityFallback);
  const city = new T.Mesh(new T.PlaneGeometry(86, 48.375),
    new T.MeshBasicMaterial({ toneMapped: false, fog: false }));
  city.position.set(0, -2.4, -44);
  city.visible = false;
  scene.add(city);
  new T.TextureLoader().load(assetUrl('/images/office-skyline.webp'), map => {
    if (disposed) { map.dispose(); return; }
    map.colorSpace = T.SRGBColorSpace;
    city.material.map = map;
    city.material.needsUpdate = true;
    cityFallback.visible = false;
    city.visible = true;
    needsRender = true;
  });
  for (let i = 0; i < 62; i++) {
    const x = (random() - .5) * 114;
    const z = -23 - random() * 73;
    const h = 3 + random() * 18;
    box(cityFallback, skyline, x, -12 + h / 2, z, 1.5 + random() * 3.1, h, 2.8);
  }
  for (let x = -8.25; x < 8.4; x += 2.75) {
    box(scene, metal, x, 1.8, -14.85, .075, 3.6, .14);
    if (x < 7) box(scene, glass, x + 1.375, 1.8, -14.89, 2.71, 3.52, .025);
  }
  box(scene, metal, 0, .08, -14.85, 16.5, .15, .16);
  box(scene, metal, 0, 3.48, -14.85, 16.5, .14, .16);
  for (const x of [-7.7, 7.7]) {
    box(scene, amber, x, 3.49, -6.6, .06, .02, 16.1);
    box(scene, amber, x, .13, -6.6, .055, .025, 16.1);
  }
  for (const z of [-3, -8.5, -12.2]) {
    box(scene, metal, 0, 3.49, z, 7, .07, .19);
    box(scene, amber, 0, 3.444, z, 6.8, .013, .055);
    const lamp = new T.PointLight('#ffd29f', 18, 12);
    lamp.position.set(0, 3.24, z);
    scene.add(lamp);
  }

  function table(x: number, z: number, length: number, depth: number) {
    box(scene, wood, x, .81, z, length, .105, depth);
    for (const dx of [-length / 2 + .14, length / 2 - .14]) {
      box(scene, metal, x + dx, .39, z, .1, .78, depth * .88);
    }
  }
  function chair(x: number, z: number) {
    box(scene, leather, x, .46, z, .52, .12, .5);
    box(scene, leather, x, .79, z - .24, .52, .63, .11);
    box(scene, metal, x, .22, z, .08, .42, .08);
    box(scene, metal, x, .06, z, .53, .05, .36);
  }
  table(-3.55, -10.4, 2.55, 1.04);
  chair(-3.64, -11.52);
  table(3.84, -9.52, 2.27, 1.15);
  for (const x of [3.24, 4.41]) chair(x, -10.54);
  box(scene, metal, -3.55, .91, -10.33, .85, .055, .52);
  box(scene, leather, -5.86, .36, -2.42, 2.2, .5, .85);
  box(scene, leather, -5.86, .66, -2.84, 2.2, .64, .18);
  box(scene, metal, -5.1, .43, -1.02, 1.06, .065, .58);
  for (const x of [-5.54, -4.66]) box(scene, metal, x, .21, -1.02, .055, .42, .48);
  for (const side of [-1, 1]) {
    const x = side * 6.5;
    box(scene, metal, x, .26, -12.36, .55, .52, .55);
    for (let i = 0; i < 17; i++) {
      const leaf = new T.Mesh(new T.SphereGeometry(1, 7, 4),
        new T.MeshStandardMaterial({ color: i % 2 ? '#496953' : '#375647', roughness: 1 }));
      leaf.scale.set(.12, .26 + random() * .21, .075);
      leaf.position.set(x + (random() - .5) * .67, .72 + random() * .94, -12.36 + (random() - .5) * .6);
      leaf.rotation.set(random(), random() * 4, (random() - .5) * 1.7);
      scene.add(leaf);
    }
  }

  for (const zone of zones) {
    const group = new T.Group();
    group.position.fromArray(zone.position);
    group.rotation.y = zone.angle;
    scene.add(group);
    if (zone.id === 'contact') {
      personGroup = group;
      const personStill = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, alphaTest: .14 });
      const motionMaterial = new T.ShaderMaterial({
        uniforms: { frame: { value: null as T.VideoTexture | null } },
        transparent: true, depthWrite: false,
        vertexShader: `varying vec2 tex; void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 tex;
          uniform sampler2D frame;
          void main(){
            float a = smoothstep(.08,.94,texture2D(frame,vec2(.5+tex.x*.5,tex.y)).r);
            if(a<.05) discard;
            gl_FragColor=vec4(texture2D(frame,vec2(tex.x*.5,tex.y)).rgb,a);
          }`,
      });
      const display = new T.Mesh(new T.PlaneGeometry(.96, 1.35), [personStill, motionMaterial]);
      display.geometry.clearGroups();
      display.geometry.addGroup(0, 6, 0);
      display.position.y = -.34;
      display.renderOrder = 21;
      group.add(display);
      pickables.push({ id: zone.id, mesh: display });

      new T.TextureLoader().load(assetUrl('/images/office-person.webp'), map => {
        if (disposed) { map.dispose(); return; }
        map.colorSpace = T.SRGBColorSpace;
        personStill.map = map;
        personStill.needsUpdate = true;
        needsRender = true;
      });

      const video = document.createElement('video');
      personVideo = video;
      video.muted = true;
      video.playsInline = true;
      video.loop = true;
      video.preload = 'none';
      video.src = assetUrl('/videos/office-person.mp4');
      const motionSync = () => {
        if (motion.matches || document.hidden) video.pause();
        else video.play().catch(() => {});
        display.geometry.groups[0].materialIndex = video.paused || video.readyState < 2 ? 0 : 1;
        needsRender = true;
      };
      const tickVideo = () => {
        display.geometry.groups[0].materialIndex = !video.paused && video.readyState >= 2 ? 1 : 0;
        needsRender = true;
      };
      motionMaterial.uniforms.frame.value = new T.VideoTexture(video);
      video.addEventListener('playing', tickVideo);
      video.addEventListener('pause', tickVideo);
      video.addEventListener('loadeddata', tickVideo);
      motion.addEventListener('change', motionSync);
      document.addEventListener('visibilitychange', motionSync);
      avatarCleanup = () => {
        motion.removeEventListener('change', motionSync);
        document.removeEventListener('visibilitychange', motionSync);
        video.removeEventListener('playing', tickVideo);
        video.removeEventListener('pause', tickVideo);
        video.removeEventListener('loadeddata', tickVideo);
        video.pause();
        video.removeAttribute('src');
        video.load();
        motionMaterial.uniforms.frame.value?.dispose();
      };
      motionSync();
      // The footage is a medium shot. A slim reception counter hides the
      // lower edge naturally as visitors approach from around the room.
      box(scene, wood, -.85, .42, -3.32, 1.45, .84, .25);
      box(scene, metal, -.85, .855, -3.32, 1.49, .04, .29);
      box(scene, amber, -.85, .782, -3.18, 1.37, .012, .012);
      continue;
    }
    const w = zone.id === 'skills' ? 1.33 : 2.92;
    const h = zone.id === 'skills' ? .74 : 1.55;
    const exhibit = box(group, glass, 0, 0, 0, w, h, .046);
    pickables.push({ id: zone.id, mesh: exhibit });
    for (const y of [-h / 2, h / 2]) box(group, silver, 0, y, 0, w, .016, .058);
    for (const x of [-w / 2, w / 2]) box(group, metal, x, 0, 0, .025, h, .06);
    if (zone.id !== 'skills') {
      box(group, metal, -w * .34, -.94, 0, .05, .45, .05);
      box(group, metal, w * .34, -.94, 0, .05, .45, .05);
      box(group, metal, 0, -1.21, 0, w, .1, .46);
    }
    const print = texture(768, 384, ctx => {
      const gradient = ctx.createLinearGradient(0, 0, 768, 384);
      gradient.addColorStop(0, '#9fd4f82a');
      gradient.addColorStop(.52, '#4865850b');
      gradient.addColorStop(1, '#162836a8');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 768, 384);
      ctx.strokeStyle = '#b7dcf247';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(70, 235);
      ctx.lineTo(695, 235);
      ctx.stroke();
      ctx.fillStyle = '#e2f2ff';
      ctx.font = 'bold 43px sans-serif';
      ctx.fillText(zone.label, 70, 139);
      ctx.fillStyle = '#bddcf4';
      ctx.font = '26px sans-serif';
      ctx.fillText(zone.description, 70, 294);
    });
    const pane = new T.Mesh(new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: print, transparent: true, depthWrite: false }));
    pane.position.z = .039;
    group.add(pane);
  }

  scene.add(new T.HemisphereLight('#cfebff', '#685048', 2.0));
  const dusk = new T.DirectionalLight('#b7d9ff', 2.9);
  dusk.position.set(-4, 4, -15);
  scene.add(dusk);
  function resize() {
    width = Math.max(1, surface.clientWidth);
    height = Math.max(1, surface.clientHeight);
    camera.aspect = width / height;
    arrivalUniforms.viewport.value = camera.aspect;
    camera.fov = width < height ? 60 : 62;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.45, 1220 / Math.max(width, height)));
    renderer.setSize(width, height, false);
    needsRender = true;
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(surface);
  resize();

  function walkable(x: number, z: number) {
    const r = .22;
    return x > -7.91 && x < 7.91 && z > -14.48 && z < 1.16 &&
      !bounds.some(([left, right, back, front]) => x > left-r && x < right+r && z > back-r && z < front+r);
  }
  let paused = false;
  function render(now: number) {
    frame = requestAnimationFrame(render);
    if (document.hidden) { previous = 0; return; }
    const dt = Math.min((now - previous) / 1000, .04);
    previous = now;
    if (!paused) {
      const fb = walking + Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown'));
      const lr = sidestep + Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
      yaw += (Number(keys.has('ArrowLeft')) - Number(keys.has('ArrowRight'))) * dt * 1.8;
      const speed = 3.4 * dt / Math.max(1, Math.hypot(fb, lr));
      const x = camera.position.x + (lr * Math.cos(yaw) - fb * Math.sin(yaw)) * speed;
      const z = camera.position.z + (-fb * Math.cos(yaw) - lr * Math.sin(yaw)) * speed;
      if (walkable(x, camera.position.z)) camera.position.x = x;
      if (walkable(camera.position.x, z)) camera.position.z = z;
      camera.position.y = 1.68 + (!motion.matches && (fb || lr) ? Math.sin(now * .011) * .018 : 0);
    }
    const view = `${camera.position.x}:${camera.position.y}:${camera.position.z}:${pitch}:${yaw}`;
    const clipFrame = personVideo && !personVideo.paused ? Math.floor(personVideo.currentTime * 15) : -1;
    if (!needsRender && view === lastView && motionFrame === clipFrame) return;
    motionFrame = clipFrame ?? -1;
    needsRender = false;
    lastView = view;
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    const distanceFromDoor = Math.hypot(camera.position.x, camera.position.z + 1.35);
    const turnFromDoor = Math.abs(Math.atan2(Math.sin(yaw), Math.cos(yaw)));
    const photoWeight = 1 - T.MathUtils.smoothstep(distanceFromDoor + turnFromDoor * 3 + Math.abs(pitch + .06) * 2, .14, 1.45);
    arrival.visible = Boolean(arrivalUniforms.picture.value) && photoWeight > .003;
    arrivalUniforms.strength.value = photoWeight;
    if (personGroup) {
      personGroup.rotation.y = Math.atan2(camera.position.x - personGroup.position.x, camera.position.z - personGroup.position.z);
      const person = personGroup.children[0] as T.Mesh;
      personGroup.position.x = width < height ? T.MathUtils.lerp(-.85, -.2, photoWeight) : -.85;
      person.position.y = T.MathUtils.lerp(-.34, -.63, photoWeight);
      person.scale.setScalar(T.MathUtils.lerp(1, 1.83, photoWeight));
      for (const material of person.material as T.Material[]) material.depthTest = photoWeight < .65;
    }
    renderer.render(scene, camera);
    camera.getWorldDirection(forward);
    markers.forEach((element, index) => {
      point.fromArray(zones[index].position);
      if (zones[index].id === 'contact') {
        point.x = (personGroup?.position.x ?? point.x) + (width < height ? .14 : -.31);
        point.y -= .27;
      }
      const distance = point.distanceTo(camera.position);
      const front = relative.copy(point).sub(camera.position).dot(forward);
      point.project(camera);
      const onScreen = front > .65 && point.z < 1 && Math.abs(point.x) < .91 && Math.abs(point.y) < .84;
      element.hidden = !onScreen || (photoWeight > .7 && zones[index].id !== 'contact');
      if (onScreen) {
        element.style.left = `${(point.x + 1) * width / 2}px`;
        element.style.top = `${(1 - point.y) * height / 2}px`;
        element.style.setProperty('--pin-scale', String(clamp(1.13 - distance * .029, .79, 1.04)));
        element.style.zIndex = String(Math.round(100 - distance));
      }
    });
  }
  frame = requestAnimationFrame(render);
  const stop = () => { keys.clear(); walking = 0; sidestep = 0; };
  return {
    pick(clientX: number, clientY: number) {
      const area = surface.getBoundingClientRect();
      ray.setFromCamera(new T.Vector2(
        (clientX - area.left) / area.width * 2 - 1,
        1 - (clientY - area.top) / area.height * 2,
      ), camera);
      const hit = ray.intersectObjects(pickables.map(item => item.mesh), false)[0];
      return hit && pickables.find(item => item.mesh === hit.object)?.id;
    },
    key(code: string, down: boolean) { if (down) keys.add(code); else keys.delete(code); },
    look(x: number, y: number) {
      if (!paused) {
        const sensitivity = matchMedia('(pointer:coarse)').matches ? .003 : .004;
        yaw = (yaw - x * sensitivity) % (2 * Math.PI);
        pitch = clamp(pitch - y * sensitivity, -.72, .46);
      }
    },
    move(x: number, y: number) { sidestep = x; walking = -y; },
    stop,
    pause(value: boolean) { paused = value; stop(); },
    resetView() {
      stop();
      camera.position.set(0, 1.68, -1.35);
      yaw = 0;
      pitch = -.06;
    },
    visit(id: OfficeZone) {
      if (id === 'contact') {
        stop();
        camera.position.set(0, 1.68, -1.35);
        yaw = 0;
        pitch = -.06;
        return;
      }
      const zone = zones.find(item => item.id === id)!;
      const [x, , z] = zone.position;
      const offsetX = id === 'skills' ? 2.2 : id === 'projects' ? -2.75 : id === 'career' ? 2.75 : 0;
      const offsetZ = id === 'skills' ? 2.8 : id === 'results' ? 4.6 : 3.1;
      camera.position.set(x + offsetX, 1.68, z + offsetZ);
      yaw = Math.atan2(camera.position.x - x, camera.position.z - z);
      pitch = -.03;
    },
    dispose() {
      disposed = true;
      avatarCleanup();
      arrivalUniforms.picture.value?.dispose();
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      const geometries = new Set<T.BufferGeometry>();
      const materials = new Set<T.Material>();
      const maps = new Set<T.Texture>();
      scene.traverse(object => {
        if (!(object instanceof T.Mesh)) return;
        geometries.add(object.geometry);
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
          materials.add(material);
          if (material.map) maps.add(material.map);
        }
      });
      maps.forEach(map => map.dispose());
      materials.forEach(material => material.dispose());
      geometries.forEach(geometry => geometry.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
