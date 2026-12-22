import * as T from 'three';

type Mode = 'log' | 'trv';
type City = [name: string, lat: number, lng: number, side?: string];
const RUH: City = ['Riyadh', 24.7, 46.7];
const routes: Record<Mode, City[]> = {
  log: [['Jeddah', 21.5, 39.2], ['Jubail', 27, 49.66, 'up'], ['Kuwait', 29.37, 47.98], ['Bahrain', 26.1, 50.55], ['Qatar', 25.2, 51.45, 'down'], ['UAE', 24.4, 54.6], ['Oman', 23.5, 58.3]],
  trv: [['Maldives', 3.2, 73.2], ['Istanbul', 41, 28.97], ['Santorini', 36.4, 25.4], ['Paris', 48.85, 2.35], ['Bali', -8.4, 115.2], ['Tokyo', 35.7, 139.7]],
};
const views: Record<Mode, { lat: number; lng: number; fov: number; dist: number }> = {
  log: { lat: 15, lng: 47, fov: 17.5, dist: 3.4 },
  trv: { lat: 15, lng: 68, fov: 41, dist: 3.4 },
};
const tint: Record<Mode, T.Color> = { log: new T.Color('#4fb4ff'), trv: new T.Color('#ff8a4a') };
const vec = (lat: number, lng: number, r = 1) => {
  const p = T.MathUtils.degToRad(90 - lat), t = T.MathUtils.degToRad(lng + 180);
  return new T.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
};

export function startGlobe(host: HTMLElement, labels: HTMLElement, calm: boolean) {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(devicePixelRatio, 1.75)); host.append(gl.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
  const load = new T.TextureLoader(), tex = (u: string) => { const t = load.load(u, () => { host.dataset.ready = '1'; dirty = true; }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  let dirty = true;

  const earth = new T.ShaderMaterial({
    uniforms: { night: { value: tex(host.dataset.night!) }, day: { value: tex(host.dataset.day!) }, sun: { value: new T.Vector3(1, .3, 0) }, eye: { value: new T.Vector3() } },
    vertexShader: 'varying vec2 u;varying vec3 n;void main(){u=uv;n=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D night,day;uniform vec3 sun,eye;varying vec2 u;varying vec3 n;
      void main(){vec3 N=normalize(n);float d=dot(N,normalize(sun));vec3 D=texture2D(day,u).rgb,L=texture2D(night,u).rgb;
      float land=smoothstep(.0,.16,D.r-D.b*.55);
      vec3 dark=mix(vec3(.006,.03,.085),vec3(.022,.058,.125),land)+D*vec3(.026,.058,.12);
      float glow=max(0.,max(L.r,L.g)-.045);
      vec3 c=dark+vec3(1.,.62,.26)*glow*7.5;
      c=mix(c,D*1.15+vec3(.0,.02,.05),smoothstep(-.05,.55,d)*.9);
      float f=pow(1.-max(dot(N,normalize(eye-N)),0.),3.2);c+=vec3(.12,.45,1.)*f*(.75+.5*smoothstep(-.4,.6,d));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`,
  });
  scene.add(new T.Mesh(new T.SphereGeometry(1, 96, 96), earth));
  const air = new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, uniforms: { eye: { value: new T.Vector3() } },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 eye;varying vec3 p;void main(){vec3 r=normalize(p-eye);float b=length(cross(eye,r));float a=smoothstep(1.17,.985,b);gl_FragColor=vec4(.18,.52,1.,pow(a,2.8)*.9);}` });
  scene.add(new T.Mesh(new T.SphereGeometry(1.17, 64, 64), air));

  // Stars
  const sp = new Float32Array(1500 * 3); for (let i = 0; i < 1500; i++) new T.Vector3().randomDirection().multiplyScalar(25).toArray(sp, i * 3);
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  scene.add(new T.Points(sg, new T.PointsMaterial({ size: 1.4, sizeAttenuation: false, color: '#9fc2ff', transparent: true, opacity: .55 })));

  // The logo's two swooshes, as tapered ribbons around the Earth
  const orbit = new T.Group(), ribbon = (r: number, w: number, from: number, to: number, a: string, b: string, tilt: number, delay: number) => {
    const N = 220, pos: number[] = [], uv: number[] = [], ix: number[] = [];
    for (let i = 0; i <= N; i++) { const k = i / N, t = T.MathUtils.degToRad(from + (to - from) * k), h = w * Math.pow(Math.sin(Math.PI * k), .8); for (const s of [-1, 1]) { pos.push(Math.cos(t) * (r + s * h), 0, Math.sin(t) * (r + s * h)); uv.push(k, s); } if (i < N) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { a: { value: new T.Color(a) }, b: { value: new T.Color(b) }, grow: { value: calm ? 1 : 0 }, time: { value: 0 }, op: { value: 1 } }, userData: { delay },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 a,b;uniform float grow,time,op;varying vec2 u;void main(){if(u.x>grow)discard;float s=exp(-pow((fract(time*.09)*1.4-.2-u.x)*14.,2.));vec3 c=mix(a,b,u.x)*(.72+.35*u.y)+s*.55;gl_FragColor=vec4(c,op*smoothstep(1.,.86,abs(u.y))*(.9));
      #include <colorspace_fragment>
      }` });
    const o = new T.Mesh(g, m); o.rotation.x = tilt; orbit.add(o); return m;
  };
  const ribbons = [ribbon(1.42, .055, 150, 395, '#0a5be0', '#2fb2ff', 0, .2), ribbon(1.36, .05, -20, 200, '#8fdc2a', '#1f9a2b', .07, .5), ribbon(1.53, .018, 100, 330, '#2fb2ff', '#8fdc2a', -.05, .8)];
  scene.add(orbit);

  // Routes
  const sets = {} as Record<Mode, { group: T.Group; mats: T.ShaderMaterial[]; pins: { el: HTMLElement; at: T.Vector3 }[]; dots: T.SpriteMaterial }>;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d')!, gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.22, '#fff'); gr.addColorStop(.3, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64); const dot = new T.CanvasTexture(cv);
  (['log', 'trv'] as Mode[]).forEach(m => {
    const group = new T.Group(), mats: T.ShaderMaterial[] = [], pins: { el: HTMLElement; at: T.Vector3 }[] = [], small = m === 'log';
    const dots = new T.SpriteMaterial({ map: dot, color: tint[m], transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    const pin = (c: City) => { const at = vec(c[1], c[2], 1.004), s = new T.Sprite(dots); s.position.copy(at); s.scale.setScalar(small ? .035 : .06); group.add(s); const el = document.createElement('span'); el.textContent = c[0]; el.className = `pin ${m}${c === RUH ? ' home' : ''} ${c[3] ?? ''}`; labels.append(el); pins.push({ el, at }); return at; };
    const from = pin(RUH);
    routes[m].forEach((c, i) => {
      const to = pin(c), len = from.distanceTo(to), up = 1 + len * (small ? .3 : .34);
      const q = new T.CubicBezierCurve3(from, from.clone().lerp(to, .25).normalize().multiplyScalar(up), from.clone().lerp(to, .75).normalize().multiplyScalar(up), to);
      const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: tint[m] }, time: { value: i * .37 }, op: { value: small ? 1 : 0 } },
        vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform vec3 c;uniform float time,op;varying vec2 u;void main(){float h=fract(time*.32),d=h-u.x;d=d<0.?d+1.:d;float t=exp(-d*7.);gl_FragColor=vec4(c*(.42+t*1.5)+t*t*.9,op*(.5+t*.5));}' });
      mats.push(mat); group.add(new T.Mesh(new T.TubeGeometry(q, 48, small ? .0024 : .0048, 6), mat));
    });
    sets[m] = { group, mats, pins, dots }; scene.add(group);
  });

  let mode: Mode = 'log', W = 1, H = 1; const cur = { ...views.log, mix: 0 }, ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const size = () => { W = host.clientWidth; H = host.clientHeight; gl.setSize(W, H); cam.aspect = W / H; dirty = true; };
  new ResizeObserver(size).observe(host); size();
  if (matchMedia('(pointer: fine)').matches && !calm) addEventListener('pointermove', e => { ptr.tx = e.clientX / innerWidth - .5; ptr.ty = e.clientY / innerHeight - .5; }, { passive: true });

  const v = new T.Vector3(); let t0 = performance.now(), last = t0, seen = true;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(host);
  const frame = (now: number) => {
    requestAnimationFrame(frame); if (!seen || document.hidden) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000), age = (now - t0) / 1000; last = now;
    const to = views[mode], k = calm ? 1 : 1 - Math.exp(-dt * 2.6);
    const moving = Math.abs(cur.fov - to.fov) > .01; if (calm && !dirty && !moving) return; dirty = false;
    cur.lat += (to.lat - cur.lat) * k; cur.lng += (to.lng - cur.lng) * k; cur.fov += (to.fov - cur.fov) * k; cur.mix += ((mode === 'trv' ? 1 : 0) - cur.mix) * k;
    ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k;
    const wide = W > 900, drift = calm ? 0 : Math.sin(age * .12) * 3 * cur.mix;
    cam.position.copy(vec(cur.lat + ptr.y * 6, cur.lng + drift + ptr.x * -8, cur.dist)); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0);
    cam.fov = cur.fov * (wide ? 1 : Math.min(1.5, Math.max(1, .95 / cam.aspect)));
    // Wide screens hold the Earth on the right; narrow ones in the lower half
    cam.setViewOffset(W, H, wide ? -W * .22 : 0, wide ? -H * .06 * (1 - cur.mix) : -H * (.2 + .15 * (1 - cur.mix)), W, H);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    earth.uniforms.eye.value.copy(cam.position); air.uniforms.eye.value.copy(cam.position);
    v.set(1.5, .75, -.75).applyQuaternion(cam.quaternion); earth.uniforms.sun.value.copy(v);
    orbit.quaternion.copy(cam.quaternion); orbit.rotateZ(.34); orbit.rotateX(.3);
    ribbons.forEach(r => { r.uniforms.time.value = age; if (!calm) { const p = Math.min(1, Math.max(0, (age - r.userData.delay) / 1.8)); r.uniforms.grow.value = 1 - Math.pow(1 - p, 4); } r.uniforms.op.value = .12 + .88 * cur.mix; });
    (['log', 'trv'] as Mode[]).forEach(m => { const s = sets[m], o = m === 'trv' ? cur.mix : 1 - cur.mix; s.group.visible = o > .02; s.dots.opacity = o; s.mats.forEach(x => { x.uniforms.op.value = o; if (!calm) x.uniforms.time.value += dt; });
      s.pins.forEach(p => { v.copy(p.at).project(cam); const front = p.at.dot(cam.position) > 1.08, x = (v.x * .5 + .5) * W, y = (-v.y * .5 + .5) * H; p.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; p.el.style.opacity = String(front && x < W - 70 && x > 0 ? Math.max(0, o * 2 - 1) : 0); }); });
    gl.render(scene, cam);
  };
  requestAnimationFrame(frame);
  return { set(m: Mode) { mode = m; dirty = true; } };
}
