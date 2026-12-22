import * as T from 'three';
import { makePlane, makeShadow } from './plane';

type Mode = 'log' | 'trv';
type City = [name: string, lat: number, lng: number, side?: string];
const RUH: City = ['Riyadh', 24.7, 46.7];
const routes: Record<Mode, City[]> = {
  log: [],
  trv: [['Maldives', 3.2, 73.2], ['Istanbul', 41, 28.97, 'up'], ['Santorini', 36.4, 25.4], ['Paris', 48.85, 2.35, 'high'], ['Bali', -8.4, 115.2], ['Tokyo', 35.7, 139.7]],
};
const views: Record<Mode, { lat: number; lng: number; fov: number; dist: number }> = {
  log: { lat: 15, lng: 47, fov: 17.5, dist: 3.4 },
  trv: { lat: 15, lng: 68, fov: 41, dist: 3.4 },
};
const tint: Record<Mode, T.Color> = { log: new T.Color('#1487ff'), trv: new T.Color('#ff7a35') };
const vec = (lat: number, lng: number, r = 1) => {
  const p = T.MathUtils.degToRad(90 - lat), t = T.MathUtils.degToRad(lng + 180);
  return new T.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
};

export function startGlobe(host: HTMLElement, labels: HTMLElement, calm: boolean) {
  const rtl = document.documentElement.dir === 'rtl', side = rtl ? -1 : 1, word = (s: string) => rtl ? ({ Riyadh: 'الرياض', Maldives: 'المالديف', Istanbul: 'إسطنبول', Santorini: 'سانتوريني', Paris: 'باريس', Bali: 'بالي', Tokyo: 'طوكيو' } as Record<string, string>)[s] ?? s : s;
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); host.append(gl.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
  let dirty = true;
  const base = host.dataset.tex ?? '/assets/globe/', aniso = gl.capabilities.getMaxAnisotropy();
  const blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const fades: { u: { value: number } }[] = [];
  /** Loads a map into a uniform; `fade` eases the finer maps in once they arrive. */
  const map = (name: string, color: boolean, slot: { value: T.Texture }, fade?: { value: number }) => new T.TextureLoader().load(base + name, x => { x.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace; x.anisotropy = aniso; if (!name.startsWith('region')) x.wrapS = T.RepeatWrapping; slot.value = x; if (fade) fades.push({ u: fade }); if (name === 'day.webp') host.dataset.ready = '1'; dirty = true; });
  const U = { day: { value: blank as T.Texture }, night: { value: blank as T.Texture }, fine: { value: blank as T.Texture }, fineNight: { value: blank as T.Texture }, cloud: { value: blank as T.Texture }, hasFine: { value: 0 }, hasFineNight: { value: 0 }, hasCloud: { value: 0 }, spin: { value: 0 }, haze: { value: .3 }, sun: { value: new T.Vector3(1, .3, 0) }, eye: { value: new T.Vector3() } };
  map('day.webp', true, U.day); map('night.webp', false, U.night);
  setTimeout(() => { map('region.webp', true, U.fine, U.hasFine); map('region-night.webp', false, U.fineNight, U.hasFineNight); map('clouds.webp', false, U.cloud, U.hasCloud); }, 60);

  // Satellite Earth: sunlit side, city lights on the dark side, cloud shadows, sun glint on water, blue air at the edge.
  // `fine` is a sharper map of the Middle East: 14 to 82 E, 0 to 46 N.
  const earth = new T.ShaderMaterial({
    uniforms: U,
    vertexShader: 'varying vec2 u;varying vec3 n;void main(){u=uv;n=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D day,night,fine,fineNight,cloud;uniform float hasFine,hasFineNight,hasCloud,spin,haze;uniform vec3 sun,eye;varying vec2 u;varying vec3 n;
      void main(){vec3 N=normalize(n),S=normalize(sun),V=normalize(eye-N);
      vec2 r=vec2((u.x*360.-194.)/68.,(u.y*180.-90.)/46.);vec2 e=smoothstep(vec2(0.),vec2(.08),r)*smoothstep(vec2(0.),vec2(.08),1.-r);float k=e.x*e.y;
      vec3 A=texture2D(day,u).rgb;float L=texture2D(night,u).r;
      if(k>0.){vec2 q=clamp(r,0.,1.);A=mix(A,texture2D(fine,q).rgb,k*hasFine);L=mix(L,texture2D(fineNight,q).r,k*hasFineNight);}
      float water=max(smoothstep(.002,.02,A.b-A.r),1.-smoothstep(.004,.014,A.r+A.g));
      float g=dot(A,vec3(.3,.59,.11));A=mix(vec3(g),A,1.12);
      float ndl=dot(N,S),lit=smoothstep(-.10,.30,ndl);
      float shade=1.-texture2D(cloud,u+vec2(spin-.0022,.0014)).r*.5*hasCloud*haze;
      A+=vec3(.004,.030,.085)*water;
      vec3 c=A*(1.62*pow(max(ndl,0.),.72)*shade+.03)*lit;
      c+=vec3(1.,.42,.16)*.05*exp(-pow((ndl-.04)*12.,2.))*(1.-water*.7);
      vec3 H=normalize(S+V);c+=vec3(1.,.93,.80)*water*(pow(max(dot(N,H),0.),160.)*.30+pow(max(dot(N,H),0.),22.)*.045)*lit;
      vec3 dark=A*vec3(.045,.07,.13)+vec3(.0015,.005,.013);
      float li=pow(L,1.35);c+=(1.-lit)*(dark+mix(vec3(1.,.55,.20),vec3(1.,.86,.62),L)*li*2.3);
      float f=pow(1.-max(dot(N,V),0.),3.);c=mix(c,vec3(.20,.48,1.)*(.10+.95*smoothstep(-.25,.7,ndl)),f*.72);
      c=c/(1.+max(c-.72,0.)*.55);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`,
  });
  scene.add(new T.Mesh(new T.SphereGeometry(1, 128, 96), earth));
  const sky = new T.Mesh(new T.SphereGeometry(1.007, 128, 96), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec2 u;varying vec3 n;void main(){u=uv;n=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D cloud;uniform float hasCloud,spin,haze;uniform vec3 sun,eye;varying vec2 u;varying vec3 n;void main(){vec3 N=normalize(n);float c=texture2D(cloud,u+vec2(spin,0.)).r,d=dot(N,normalize(sun)),lit=smoothstep(-.12,.35,d);c=smoothstep(.10,.95,c);gl_FragColor=vec4(mix(vec3(.04,.06,.11),mix(vec3(1.,.72,.52),vec3(1.),smoothstep(.05,.4,d)),lit),c*hasCloud*haze*(.25+.75*lit));
      #include <colorspace_fragment>
      }` }));
  scene.add(sky);
  const air = new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, uniforms: { eye: U.eye, sun: U.sun },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 eye,sun;varying vec3 p;void main(){vec3 r=normalize(p-eye);float b=length(cross(eye,r));vec3 q=normalize(eye-r*dot(eye,r));float a=smoothstep(1.17,.985,b),d=.30+.85*smoothstep(-.45,.55,dot(q,normalize(sun)));gl_FragColor=vec4(.25,.56,1.,pow(a,3.2)*d);}` });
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
  const paths: Record<string, T.CubicBezierCurve3> = {};
  const sets = {} as Record<Mode, { group: T.Group; mats: T.ShaderMaterial[]; pins: { el: HTMLElement; at: T.Vector3 }[]; dots: T.SpriteMaterial }>;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d')!, gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#fff'); gr.addColorStop(.36, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64); const dot = new T.CanvasTexture(cv);
  (['log', 'trv'] as Mode[]).forEach(m => {
    const group = new T.Group(), mats: T.ShaderMaterial[] = [], pins: { el: HTMLElement; at: T.Vector3 }[] = [], small = m === 'log';
    const dots = new T.SpriteMaterial({ map: dot, color: tint[m], transparent: true, depthWrite: false });
    const pin = (c: City) => { const at = vec(c[1], c[2], 1.004), s = new T.Sprite(dots); s.position.copy(at); s.scale.setScalar(small ? .035 : .06); group.add(s); const el = document.createElement('span'); el.textContent = word(c[0]); el.className = `pin ${m}${c === RUH ? ' home' : ''} ${c[3] ?? ''}`; labels.append(el); pins.push({ el, at }); return at; };
    if (m === 'log') { sets[m] = { group, mats, pins, dots }; return; }
    const from = pin(RUH);
    routes[m].forEach((c, i) => {
      const to = pin(c), len = from.distanceTo(to), up = 1 + len * (small ? .3 : .34);
      const q = new T.CubicBezierCurve3(from, from.clone().lerp(to, .25).normalize().multiplyScalar(up), from.clone().lerp(to, .75).normalize().multiplyScalar(up), to);
      paths[c[0]] = q;
      const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: tint[m] }, time: { value: i * .37 }, op: { value: small ? 1 : 0 } },
        vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform vec3 c;uniform float time,op;varying vec2 u;void main(){float h=fract(time*.32),d=h-u.x;d=d<0.?d+1.:d;float t=exp(-d*7.);gl_FragColor=vec4(mix(c,vec3(1.),t*t),op*(.7+t*.3));\n#include <colorspace_fragment>\n}' });
      mats.push(mat); group.add(new T.Mesh(new T.TubeGeometry(q, 48, small ? .0027 : .0052, 6), mat));
    });
    sets[m] = { group, mats, pins, dots }; scene.add(group);
  });

  // Passenger jets: each flies out along one orange route and back again, in its own time. `span` keeps it clear of the place names.
  const lamp = new T.DirectionalLight('#fff4e4', 3.1); scene.add(lamp, lamp.target, new T.HemisphereLight('#cfe2ff', '#5b6c8c', 1.7));
  const body = makePlane(), shade = makeShadow(body), jets = ([['Tokyo', 46, .42, .23, .85], ['Bali', 40, .5, .1, .74], ['Maldives', 30, .16, .12, .9], ['Paris', 34, .62, .4, .95]] as [string, number, number, number, number][]).map(([to, lap, start, a, b]) => {
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .08, transparent: true }), dark = new T.MeshBasicMaterial({ color: '#01060f', transparent: true, depthWrite: false, opacity: 0 }), mesh = new T.Mesh(body, mat), under = new T.Mesh(shade, dark);
    mesh.renderOrder = 3; under.renderOrder = 1; scene.add(mesh, under); return { to, path: paths[to], lap, start, a, b, mesh, under, mat, dark };
  });
  const F = new T.Vector3(), R = new T.Vector3(), Up = new T.Vector3(), P = new T.Vector3(), M = new T.Matrix4(); let air_ = 0;
  const fly = (dt: number, wide: boolean) => { if (!calm) air_ += dt; jets.forEach(j => {
    // One lap is out (0 to 1) then back (1 to 2); it fades out and in at each end while it turns round
    const k = (air_ / j.lap + j.start) % 2, back = k > 1, p = back ? k - 1 : k, e = p + Math.sin(p * Math.PI * 2) * -.035, t = back ? j.b + (j.a - j.b) * e : j.a + (j.b - j.a) * e;
    j.path.getPoint(t, P); j.path.getTangent(t, F); if (back) F.negate(); Up.copy(P).normalize(); R.crossVectors(F, Up).normalize(); Up.crossVectors(R, F).normalize();
    const o = Math.min(1, p / .08, (1 - p) / .08) * Math.max(0, cur.mix * 1.6 - .6), size = (wide ? .1 : .115); M.makeBasis(F, Up, R); j.mesh.quaternion.setFromRotationMatrix(M);
    j.mesh.position.copy(P).addScaledVector(Up, .012); j.mesh.scale.setScalar(size); j.mat.opacity = o; j.mesh.visible = j.under.visible = o > .01 && (wide || j.to !== 'Bali');
    // Shadow on the ground straight below, softer the higher it flies
    const high = P.length() - 1; Up.copy(P).normalize(); F.addScaledVector(Up, -F.dot(Up)).normalize(); R.crossVectors(F, Up); j.under.quaternion.setFromRotationMatrix(M.makeBasis(F, Up, R)); j.under.position.copy(Up).multiplyScalar(1.0095); j.under.scale.setScalar(size * (1 + high * .5)); j.dark.opacity = o * Math.max(.1, .42 - high * .6);
  }); };

  let mode: Mode = 'log', W = 1, H = 1; const cur = { ...views.log, mix: 0 }, ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const size = () => { W = host.clientWidth; H = host.clientHeight; gl.setSize(W, H); cam.aspect = W / H; dirty = true; };
  new ResizeObserver(size).observe(host); size();
  if (matchMedia('(pointer: fine)').matches && !calm) addEventListener('pointermove', e => { ptr.tx = e.clientX / innerWidth - .5; ptr.ty = e.clientY / innerHeight - .5; }, { passive: true });

  const v = new T.Vector3(); let t0 = performance.now(), last = t0, seen = true;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(host);
  const frame = (now: number) => {
    requestAnimationFrame(frame); if (!seen || document.hidden || (mode === 'log' && cur.mix < .02 && !dirty)) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000), age = (now - t0) / 1000; last = now;
    const to = views[mode], k = calm ? 1 : 1 - Math.exp(-dt * 2.6);
    const moving = Math.abs(cur.fov - to.fov) > .01; if (calm && !dirty && !moving) return; dirty = false;
    cur.lat += (to.lat - cur.lat) * k; cur.lng += (to.lng - cur.lng) * k; cur.fov += (to.fov - cur.fov) * k; cur.mix += ((mode === 'trv' ? 1 : 0) - cur.mix) * k;
    ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k;
    const wide = W > 900, drift = calm ? 0 : Math.sin(age * .12) * 3 * cur.mix;
    cam.position.copy(vec(cur.lat + ptr.y * 6, cur.lng + drift + ptr.x * -8, cur.dist)); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 0);
    cam.fov = cur.fov * (wide ? 1 : Math.min(1.5, Math.max(1, .95 / cam.aspect)));
    // Wide screens hold the Earth on the right; narrow ones in the lower half
    cam.setViewOffset(W, H, wide ? -W * .22 * side : 0, wide ? -H * .06 * (1 - cur.mix) : -H * (.215 + .15 * (1 - cur.mix)), W, H);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    U.eye.value.copy(cam.position); U.haze.value = .42 + .5 * cur.mix; if (!calm) U.spin.value = age * .00035;
    fades.forEach(f => { f.u.value += (1 - f.u.value) * (calm ? 1 : 1 - Math.exp(-dt * 2.2)); });
    // Sun to the right on wide screens, below on narrow ones, so the headline always sits over the night side
    if (wide) v.set(side, .3 + .1 * cur.mix, .72 - .32 * cur.mix); else v.set(.55, -.75, .62); U.sun.value.copy(v.applyQuaternion(cam.quaternion));
    orbit.quaternion.copy(cam.quaternion); orbit.rotateZ(.34); orbit.rotateX(.3);
    ribbons.forEach(r => { r.uniforms.time.value = age; if (!calm) { const p = Math.min(1, Math.max(0, (age - r.userData.delay) / 1.8)); r.uniforms.grow.value = 1 - Math.pow(1 - p, 4); } r.uniforms.op.value = .12 + .88 * cur.mix; });
    (['log', 'trv'] as Mode[]).forEach(m => { const s = sets[m], o = m === 'trv' ? cur.mix : 1 - cur.mix; s.group.visible = o > .02; s.dots.opacity = o; s.mats.forEach(x => { x.uniforms.op.value = o; if (!calm) x.uniforms.time.value += dt; });
      s.pins.forEach(p => { v.copy(p.at).project(cam); const front = p.at.dot(cam.position) > 1.08, x = (v.x * .5 + .5) * W, y = (-v.y * .5 + .5) * H; p.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; p.el.style.opacity = String(front && x < W - 70 && x > 0 ? Math.max(0, o * 2 - 1) : 0); }); });
    lamp.position.copy(U.sun.value).multiplyScalar(4).addScaledVector(cam.position, .45); fly(dt, wide);
    gl.render(scene, cam);
  };
  requestAnimationFrame(frame);
  return { set(m: Mode) { mode = m; dirty = true; } };
}
