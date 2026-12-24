// Scène 3D : les captures forment une sphère, un mur incliné, puis se placent autour de chaque projet.
// Sans WebGL ou avec « réduire les animations », la page garde ses images fixes.
const $ = (s) => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);

/* Règle de défilement */
const ruler = $("#ruler");
ruler.innerHTML = "<i></i>".repeat(70);
const ticks = [...ruler.children];
function drawRuler() {
  const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * (ticks.length - 1);
  ticks.forEach((t, i) => { const k = Math.exp(-((i - p) ** 2) / 14); t.style.transform = `scaleX(${0.18 + 0.82 * k})`; t.style.opacity = 0.4 + 0.6 * k; });
}
addEventListener("scroll", drawRuler, { passive: true });
drawRuler();

/* Mot qui change */
if (!calm) {
  const words = ["applis", "robots", "sites", "outils"], w = $("#word");
  let n = 0;
  setInterval(() => {
    if (document.hidden || scrollY > innerHeight) return;
    w.classList.add("out");
    setTimeout(() => { w.textContent = words[++n % words.length]; w.classList.remove("out"); }, 220);
  }, 2400);
}

/* Liste des projets : le survol met ses captures en avant */
let picked = 0;
const links = [...document.querySelectorAll("#index a")];
const pick = (i) => { picked = i; links.forEach((a, k) => a.classList.toggle("on", k === i)); };
links.forEach((a, i) => { a.onpointerenter = () => pick(i); a.onfocus = () => pick(i); });
pick(0);

if (!calm) start().catch((e) => { document.documentElement.classList.remove("gl"); console.warn("Scène 3D indisponible", e); });

async function start() {
  const T = await import("./lib/three.module.min.js");
  const canvas = $("#scene");
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  gl.setPixelRatio(Math.min(devicePixelRatio, 2));
  gl.outputColorSpace = T.LinearSRGBColorSpace;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, 0.1, 60);
  cam.position.z = 10;
  const H = 2 * 10 * Math.tan((35 * Math.PI) / 360);
  let W = H, phone = false;

  const loader = new T.TextureLoader();
  const shots = PROJECTS.flatMap((p, k) => p.kind.map((kind, j) => ({ k, j, a: kind === "wide" ? 1.6 : 0.5, src: `img/${p.id}-${j + 1}.webp` })));
  await Promise.all(shots.map(async (s) => { s.tex = await loader.loadAsync(s.src); s.tex.generateMipmaps = true; s.tex.anisotropy = 4; }));

  const geo = new T.PlaneGeometry(1, 1, 20, 20);
  const vertexShader = `uniform vec2 size; uniform float bend; varying vec2 v;
    void main(){ v=uv; vec3 p=vec3(position.xy*size,0.);
      if(bend>.001){ float R=1./bend; vec2 a=p.xy*bend; p=vec3(R*sin(a.x)*cos(a.y),R*sin(a.y),R*cos(a.x)*cos(a.y)-R); }
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
  const fragmentShader = `uniform sampler2D map; uniform vec2 size; uniform float alpha; varying vec2 v;
    void main(){ float r=.055*min(max(size.x,size.y),2.*min(size.x,size.y)); vec2 q=abs(v-.5)*size-size*.5+r;
      float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r, w=fwidth(d);
      float m=1.-smoothstep(-w,w,d); vec3 c=texture2D(map,gl_FrontFacing?v:vec2(1.-v.x,v.y)).rgb;
      if(!gl_FrontFacing) c=mix(c,vec3(.957,.957,.965),.72);
      c=mix(c,vec3(.1),.16*smoothstep(-3.*w,-w,d));
      gl_FragColor=vec4(c,m*alpha); }`;

  // 30 cartes : les 18 captures, puis 12 doublons qui n'existent que dans la sphère et le mur.
  const order = [0, 3, 6, 9, 12, 15, 1, 4, 7, 10, 13, 16, 2, 5, 8, 11, 14, 17];
  const N = 30;
  const cards = Array.from({ length: N }, (_, i) => {
    const s = shots[order[i % 18]];
    const mat = new T.ShaderMaterial({ vertexShader, fragmentShader, transparent: true, depthWrite: false, side: T.DoubleSide,
      uniforms: { map: { value: s.tex }, size: { value: new T.Vector2(1, 1) }, bend: { value: 0 }, alpha: { value: 1 } } });
    const mesh = new T.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
    return { i, s, extra: i >= 18, mesh, u: mat.uniforms, glow: 1 };
  });

  const make = () => ({ p: new T.Vector3(), q: new T.Quaternion(), h: 1, b: 0, o: 1 });
  const A = make(), B = make(), e = new T.Euler(), v = new T.Vector3(), O = new T.Object3D(), spin = new T.Quaternion(), tilt = new T.Quaternion();

  const LAY = {
    sphere(c, o, t) {
      const R = phone ? Math.min(W * 0.52, 1.75) : Math.min(W * 0.25, 2.12), y = 1 - (2 * (c.i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = c.i * 2.39996;
      v.set(Math.cos(a) * r, y, Math.sin(a) * r);
      O.position.set(0, 0, 0); O.lookAt(v);
      spin.setFromEuler(e.set(0.28, t * 0.16, 0.2, "ZXY"));
      o.q.copy(spin).multiply(O.quaternion);
      o.p.copy(v).applyQuaternion(spin).multiplyScalar(R); o.p.y -= phone ? 0.25 : 0.42;
      o.h = (c.s.a > 1 ? 0.42 : 0.72) * R * 0.92; o.b = 1 / R; o.o = 1;
    },
    wall(c, o, t) {
      const col = c.i % 5, row = Math.floor(c.i / 5), k = phone ? 0.62 : 1;
      tilt.setFromEuler(e.set(-0.62, 0.34, 0.42));
      const drift = ((row * 1.45 + t * 0.09 * (col % 2 ? 1 : 0.7) + (col % 2) * 0.7) % 8.7) - 4.35;
      o.p.set((col - 2) * 1.5 * k, drift * k, 0).applyQuaternion(tilt);
      o.p.x -= phone ? 0 : W * 0.25; o.p.y += phone ? H * 0.23 : 0; o.p.z -= 1;
      o.q.copy(tilt); o.h = (c.s.a > 1 ? 0.84 : 1.32) * k; o.b = 0;
      o.o = c.glow * clamp((4.35 - Math.abs(drift)) / 0.8);
      o.o *= phone ? clamp((o.p.y + 0.1) / 0.9) : clamp((-0.15 - o.p.x) / 1.1);
    },
    none(c, o) { LAY.away(c, o); },
    away(c, o) {
      const a = c.i * 2.39996;
      // Sur grand écran, les cartes entrent et sortent par la droite pour ne pas passer derrière le texte.
      o.p.set(phone ? Math.cos(a) * W * 0.75 : W * (0.3 + 0.3 * Math.abs(Math.cos(a))), Math.sin(a) * H * 0.75, 2); o.q.setFromEuler(e.set(0, 0, a % 1 - 0.5)); o.h = 0.8; o.b = 0; o.o = 0;
    },
    project(k, c, o) {
      if (c.extra || c.s.k !== k) return LAY.away(c, o);
      const kinds = PROJECTS[k].kind, j = c.s.j, w = phone ? W * 0.9 : W * 0.5, cx = phone ? 0 : W * 0.205, cy = phone ? H * 0.235 : -0.1;
      o.b = 0; o.o = 1;
      if (kinds[0] === "phone") {
        const h = phone ? Math.min(H * 0.36, w / 1.36) : Math.min(H * 0.66, w / 1.72);
        const x = [0, 1, -1][j];
        o.h = h * (j ? 0.86 : 1); o.p.set(cx + x * h * 0.54, cy + (x ? -0.03 * h : 0), j ? -0.5 : 0.3); o.q.setFromEuler(e.set(0, -x * 0.3, -x * 0.035));
      } else {
        const big = Math.min(w * 0.8, H * (phone ? 0.36 : 0.85)) / 1.6;
        if (j === 0) { o.h = big; o.p.set(cx - w * 0.04, cy + big * 0.12, 0.2); o.q.setFromEuler(e.set(0, -0.12, 0)); }
        else if (j === 1) { o.h = big * 0.66; o.p.set(cx + w * 0.23, cy + big * 0.66, -0.9); o.q.setFromEuler(e.set(0, -0.22, 0.05)); }
        else { const ph = c.s.a < 1; o.h = big * (ph ? 0.98 : 0.6); o.p.set(cx + w * (ph ? 0.36 : 0.24), cy - big * (ph ? 0.2 : 0.5), 0.8); o.q.setFromEuler(e.set(0, -0.2, -0.04)); }
      }
    },
  };
  const place = (name, c, o, t) => (LAY[name] ? LAY[name](c, o, t) : LAY.project(+name, c, o));

  const secs = [...document.querySelectorAll("[data-scene]")];
  let boxes = [];
  function resize() {
    const w = document.documentElement.clientWidth, h = canvas.clientHeight || innerHeight;
    gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); W = H * cam.aspect; phone = w <= 760;
    boxes = secs.map((s) => ({ name: s.dataset.scene, top: s.offsetTop || s.getBoundingClientRect().top + scrollY, h: s.offsetHeight }));
  }
  document.documentElement.classList.add("gl");
  new ResizeObserver(resize).observe(document.body);
  addEventListener("resize", resize); resize();

  let y = scrollY, mx = 0, my = 0, last = 0, time = 0;
  addEventListener("pointermove", (ev) => { mx = ev.clientX / innerWidth - 0.5; my = ev.clientY / innerHeight - 0.5; }, { passive: true });
  const foot = $("footer");

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (document.hidden || foot.getBoundingClientRect().top < 0) return;
    time += dt; y += (scrollY - y) * (1 - Math.exp(-dt * 11));
    let i = 0; while (i < boxes.length - 1 && y >= boxes[i + 1].top) i++;
    // Une section reste posée tant que son texte est épinglé, puis passe à la suivante pendant qu'il sort.
    const vh = innerHeight, t = clamp((y - (boxes[i].top + boxes[i].h - vh)) / vh), next = boxes[i + 1];
    for (const c of cards) {
      c.glow += ((c.s.k === picked ? 1 : 0.3) - c.glow) * (1 - Math.exp(-dt * 8));
      place(boxes[i].name, c, A, time);
      if (next && t > 0) {
        place(next.name, c, B, time);
        const k = ease(clamp(t * 1.25 - (c.i % 6) * 0.05));
        A.p.lerp(B.p, k); A.q.slerp(B.q, k); A.h += (B.h - A.h) * k; A.b += (B.b - A.b) * k; A.o += (B.o - A.o) * k;
      }
      c.mesh.visible = A.o > 0.01;
      c.mesh.position.copy(A.p); c.mesh.quaternion.copy(A.q);
      c.u.size.value.set(A.h * c.s.a, A.h); c.u.bend.value = A.b; c.u.alpha.value = A.o;
    }
    cam.position.x += (mx * 0.5 - cam.position.x) * 0.06; cam.position.y += (-my * 0.35 - cam.position.y) * 0.06; cam.lookAt(0, 0, 0);
    gl.render(scene, cam);
  }
  requestAnimationFrame(frame);
}
