/* Sera · cover hero, 3.64 "A manchete vira o logo". An ES module; Three.js is vendored in assets/js/lib/three.
   Two rests (A: headline + the bust as a black and white photo · B: logo + the bust in ASCII) and a flight between
   them. At rest the headline and the logo are vectors in the HTML. In the air each one is a grid of grains: a square
   when it has landed, a letter while it flies. The grains go round the head and land on the other shape; on scroll
   the same grains build the small logo in the header. The layout comes from cover-pre.js (window.seraCover). */
import * as THREE from './lib/three/three.module.min.js';

const sec = document.getElementById('cover'), API = window.seraCover;
if (!sec || !API) throw new Error('no cover');
document.documentElement.classList.add('cv-on');

const inn = sec.querySelector('.cv-in'), cv = inn.querySelector('canvas.bust'), pre = inn.querySelector('canvas.bust-pre');
const mast = inn.querySelector('.mast'), sub = inn.querySelector('.cv-sub'), words = API.words, CAP = API.CAP;
const hdr = document.querySelector('.site-header') || document.createElement('header');
const hl = hdr.querySelector('.brand svg') || mast.querySelector('svg');
const cl = x => Math.min(1, Math.max(0, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const show = (e, o) => { o = String(o); if (e.style.opacity !== o) e.style.opacity = o; };

/* ---------- home header: compact and centred at the top, it opens out to the normal bar on scroll ---------- */
(function headerTop() {
  // the top menu belongs to the page: it stays put, compact and centred, and scrolls away with the cover.
  // The sticky bar (normal layout, background, logo) slides in once the brands strip reaches the top.
  const strip = document.querySelector('.hero-logos-only, .logos');
  const adminBar = document.getElementById('wpadminbar');
  const adm = () => (adminBar && getComputedStyle(adminBar).position === 'fixed' ? adminBar.offsetHeight : 0);
  // the logo is the sticky bar's logo from the start: while the menu scrolls away it waits fixed on the spot it has
  // in the bar (measured from the bar's own layout), so the particles always fly to where the logo will be
  const brand = hdr.querySelector('.brand');
  const place = () => {
    if (!brand) return;
    const hadTop = hdr.classList.contains('cv-top');
    hdr.classList.add('cv-meas'); hdr.classList.remove('cv-top');
    const b = brand.getBoundingClientRect(), h = hdr.getBoundingClientRect();
    hdr.classList.remove('cv-meas'); if (hadTop) hdr.classList.add('cv-top');
    hdr.style.setProperty('--cv-bl', b.left.toFixed(1) + 'px');
    hdr.style.setProperty('--cv-bt', (adm() + b.top - h.top).toFixed(1) + 'px');
  };
  place(); window.addEventListener('resize', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  const bar = () => {
    const at = adm() + hdr.offsetHeight + 2;
    const on = !strip || strip.getBoundingClientRect().top <= at;
    if (on === hdr.classList.contains('cv-bar')) return;
    hdr.classList.toggle('cv-bar', on); hdr.classList.toggle('cv-top', !on);
  };
  hdr.classList.add('cv-top'); bar();
  window.addEventListener('scroll', bar, { passive: true }); window.addEventListener('resize', bar);
  document.documentElement.classList.remove('cv-pre'); // cv-top is on before the next paint, so the menu fades in already compact
})();

/* ---------- if the live bust can't run, the still one stays: headline, ASCII portrait and the header logo on scroll ---------- */
let failed = false;
function fail(why) {
  if (failed) return;
  failed = true;
  cv.hidden = true;
  if (pre) { pre.hidden = false; API.still(); }
  words.forEach(w => show(w.el, 1)); show(mast, 0); sub.classList.remove('on');
  hdr.classList.remove('cv-flying');
  const logo = () => hdr.classList.toggle('logo-on', calm || window.scrollY > innerHeight * .4);
  logo(); window.addEventListener('scroll', logo, { passive: true });
  console.warn('[cover]', why);
}

function start(buf) {
/* ---------- the bust: one binary file (assets/models/busto.bin): header, geometry, textures ---------- */
const hLen = new DataView(buf).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hLen))), base = 4 + hLen;
const R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: 'high-performance' });
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fail('webgl context lost'); });
R.setClearColor(0, 0); R.autoClear = false;
let dpr = 1;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .01, 20), rig = new THREE.Group(), piv = new THREE.Group();
scene.add(rig); rig.add(piv); piv.position.set(0, .215, .005);
const INK = new THREE.Vector3(17, 17, 16).divideScalar(255), PAPER = new THREE.Vector3(245, 244, 239).divideScalar(255);

/* the clock, in seconds: a scan announces the flight, out, landed, rest B, back, landed, end */
const K = { pulse: 5.1, f1: 6.4, land1: 8.5, b: 10.9, f2: 16, land2: 18.1, end: 20.5 };

const uW = { value: -1 }, uNose = { value: new THREE.Vector3(0, .25, .115) }, home = [];
const VS=`varying vec2 vU;varying vec3 vP;varying vec3 vN;uniform vec3 uO;void main(){vU=uv;vP=position+uO;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
/* the scan: a thin line runs over the skin and shows the measured mesh under it */
const FS=`uniform sampler2D tM;uniform float uHas;uniform float uW;uniform vec3 uNose;varying vec2 vU;varying vec3 vP;varying vec3 vN;
float hair(float v){float a=fwidth(v),d=.5-abs(fract(v)-.5);return 1.-smoothstep(a*.4,a*1.4,d);}
void main(){float g=uHas>.5?texture2D(tM,vU).r:.72;
 if(uW>0.){vec3 q=vP*95.,w=pow(abs(normalize(vN)),vec3(6.));w/=(w.x+w.y+w.z);
  float gr=max(hair(q.y),hair(q.z))*w.x+max(hair(q.x),hair(q.z))*w.y+max(hair(q.x),hair(q.y))*w.z,x=distance(vP,uNose)-uW,a=length(fwidth(vP))+1e-5;
  float wake=smoothstep(-.12,-.004,x)*step(x,0.);g=mix(g,1.,gr*wake*.5);g=mix(g,1.,1.-smoothstep(a*.7,a*2.,abs(x)));}
 gl_FragColor=vec4(vec3(g),1.);}`;
const tex = meta.tex.map(([o, n, type]) => {
  const t = new THREE.Texture(), i = new Image();
  t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  t.userData.ready = new Promise((ok, no) => { i.onload = () => { t.image = i; t.needsUpdate = true; URL.revokeObjectURL(i.src); ok(); }; i.onerror = () => no(new Error('texture')); });
  i.src = URL.createObjectURL(new Blob([new Uint8Array(buf, base + o, n)], { type }));
  return t;
});
meta.parts.forEach(p => {
  const n = p.n * 3, q = new Uint16Array(buf, base + p.p, n), P = new Float32Array(n), off = p.h ? [0, .215, .005] : [0, 0, 0];
  for (let i = 0; i < n; i++) P[i] = p.lo[i % 3] + q[i] / 65535 * p.s[i % 3] - off[i % 3];
  const uq = new Uint16Array(buf, base + p.u, p.n * 2), uv = new Float32Array(p.n * 2);
  for (let i = 0; i < uv.length; i++) uv[i] = p.ul[i % 2] + uq[i] / 65535 * p.us[i % 2];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, base + p.o, n), 3, true));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(new (p.w > 2 ? Uint32Array : Uint16Array)(buf, base + p.i, p.ic), 1));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { tM: { value: p.t < 0 ? null : tex[p.t] }, uHas: { value: p.t < 0 ? 0 : 1 }, uW, uNose, uO: { value: new THREE.Vector3(...off) } }, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide }));
  (p.h ? piv : rig).add(m);
  if (p.skin) for (let i = 0; i < n; i += 3) home.push([P[i], P[i + 1], P[i + 2], p.h]);
});
const BH = .393, CY = .1965;

/* ---------- glyph atlases ---------- */
const RAMP = ' .:-=+*#%@', FLY = 'IDESGNMOYPRUCTL$€£%+=';
function atlas(s) {
  const w = 64, h = 110, c = document.createElement('canvas'); c.width = w * s.length; c.height = h;
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, h);
  x.fillStyle = '#fff'; x.font = '500 86px "Geist Mono",ui-monospace,Menlo,monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
  [...s].forEach((k, i) => x.fillText(k, i * w + w / 2, h / 2 + 4));
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t;
}

/* ---------- the bust on screen: photo or ASCII, cell by cell ---------- */
const BLEND = { transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false };
const rt = new THREE.WebGLRenderTarget(2, 2, { samples: 4 });
const Q = { tS: { value: rt.texture }, tG: { value: null }, uRes: { value: new THREE.Vector2() }, uD: { value: 1 }, uT: { value: 0 }, uRev: { value: 0 }, uScr: { value: 0 }, uVis: { value: 1 }, uF: { value: new THREE.Vector2() }, uInk: { value: INK }, uPaper: { value: PAPER } };
const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: Q, ...BLEND,
  vertexShader: `void main(){gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `uniform sampler2D tS,tG;uniform vec2 uRes,uF;uniform float uD,uT,uRev,uScr,uVis;uniform vec3 uInk,uPaper;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 fc=gl_FragCoord.xy,cell=vec2(5.2,8.9)*uD,ci=floor(fc/cell),ctr=(ci+.5)*cell;float r=.004+.996*h2(ci*.73+5.);
 float veil=smoothstep(uF.x,uF.y,fc.y);
 vec4 s=texture2D(tS,ctr/uRes);float L=s.a>.01?s.r/s.a:1.;
 float k=pow(clamp((L-.17)/.72,0.,1.),1.6),n=${RAMP.length}.,ix=floor((1.-k)*(n-1.)+.5);
 if(h2(ci+floor(uT*2.3))>.992)ix=1.+floor(h2(ci*1.7+floor(uT))*(n-1.));
 if(h2(ci+floor(uT*15.))<uScr)ix=1.+floor(h2(ci*3.1+floor(uT*15.))*(n-1.));
 vec2 q=fract(fc/cell);float g=textureLod(tG,vec2((ix+clamp(q.x,.02,.98))/n,clamp(q.y,.02,.98)),max(0.,log2(64./cell.x)-.35)).r;
 float in1=step(.5,s.a);vec4 asc=vec4(mix(uPaper,uInk,g)*in1,in1);
 // the paper behind the characters goes first at the base, the ink after: the bust dissolves into characters
 float vA=smoothstep(uF.x,uF.y,ctr.y+(r-.5)*uD*60.);asc*=vA;
 vec4 ph=texture2D(tS,fc/uRes);float G=ph.a>.01?ph.r/ph.a:0.;G=mix(G,G*G*(3.-2.*G),.35)*.95;
 vec4 fo=vec4(mix(uInk,uPaper,G),1.)*ph.a*veil;
 vec4 o=mix(asc,fo,step(r,uRev));
 o*=step(r,uVis);gl_FragColor=o;}` }));
quad.frustumCulled = false; qs.add(quad);

/* ---------- the grains: N build the headline and the logo, ND are dust from the skin that joins the flight ---------- */
const MOB = innerWidth < 761, N = MOB ? 11000 : 22000, ND = MOB ? 3500 : 8000, TOT = N + ND;
const G = new THREE.BufferGeometry(), aH = new Float32Array(TOT * 4), aL = new Float32Array(TOT * 3), aF = new Float32Array(TOT * 4), aR = new Float32Array(TOT * 4);
for (let i = 0; i < TOT; i++) {
  aF.set(home[Math.random() * home.length | 0], i * 4);
  for (let k = 0; k < 4; k++) aR[i * 4 + k] = Math.random();
  if (i >= N) aH[i * 4 + 3] = -1;
}
G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TOT * 3), 3));
[['aH', aH, 4], ['aL', aL, 3], ['aF', aF, 4], ['aR', aR, 4]].forEach(([n, a, s]) => G.setAttribute(n, new THREE.BufferAttribute(a, s)));
const U = { uRes: Q.uRes, uD: Q.uD, uT: Q.uT, tG: { value: null }, uInk: { value: INK }, uPaper: { value: PAPER }, uA: { value: 0 }, uB: { value: 0 }, uDir: { value: 0 }, uSpin: { value: 0 }, uC: { value: new THREE.Vector2() }, uR: { value: 300 }, uL: { value: new THREE.Vector4() }, uLp: { value: 4 }, uHL: { value: new THREE.Vector4() }, uTH: { value: 0 }, uBox: { value: new THREE.Vector4() }, uPtr: { value: new THREE.Vector3(-1e4, -1e4, 0) }, uLay: { value: 0 }, uPV: { value: new THREE.Matrix4() }, uRig: { value: new THREE.Matrix4() }, uPiv: { value: new THREE.Matrix4() }, uKeep: { value: .6 }, uGs: { value: 1 } };
const pts = new THREE.Points(G, new THREE.ShaderMaterial({ uniforms: U, ...BLEND,
  vertexShader: `attribute vec4 aH;attribute vec3 aL;attribute vec4 aF;attribute vec4 aR;
uniform vec2 uRes,uC;uniform float uD,uT,uA,uB,uDir,uSpin,uR,uLp,uTH,uLay,uKeep,uGs;uniform vec4 uL,uHL,uBox;uniform vec3 uPtr;uniform mat4 uPV,uRig,uPiv;
varying float vS,vTone,vG,vA;
float e3(float t){return t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.;}
vec2 arc(vec2 a,vec2 b,float t,float k){vec2 d=b-a,c=mix(a,b,.5)+vec2(-d.y,d.x)*k;return mix(mix(a,c,t),mix(c,b,t),t);}
void main(){
 float dust=step(aH.w,-.5);
 vec2 H=aH.xy,Lg=uL.xy+aL.xy*uL.zw;
 vec4 w=uRig*(aF.w>.5?uPiv*vec4(aF.xyz,1.):vec4(aF.xyz,1.));vec4 c=uPV*w;vec2 fp=c.xy/c.w*.5+.5;fp=vec2(fp.x,1.-fp.y)*uRes/uD;
 vec2 a=mix(H,Lg,uDir),b=mix(Lg,H,uDir);float la=mix(aH.z,-1.,uDir),lb=mix(-1.,aH.z,uDir);
 float pa=mix(aH.w,uLp,uDir),pb=mix(uLp,aH.w,uDir);
 if(dust>.5){a=b=fp;la=lb=w.z>-.02?1.:-1.;pa=pb=0.;}
 // leaving: from the bust outwards · landing: the logo grows from its centre, the headline arrives in reading order
 float dA=clamp(abs(a.x-uC.x)/(uRes.x/uD*.5),0.,1.)*.45+aR.y*.25;
 float read=clamp((b.y-uBox.y)/uBox.w,0.,1.)*.45+clamp((b.x-uBox.x)/uBox.z,0.,1.)*.25;
 float dB=(dust>.5?aR.y*.5:mix(aL.z*.45,read,uDir))+aR.z*.2;
 float t1=clamp(uA*1.7-dA,0.,1.),t2=clamp(uB*1.7-dB,0.,1.);
 float e1=t1*t1*(3.-2.*t1),e2=e3(t2);
 // the orbit: two tilted ribbons around the head, plus a few strays
 float two=step(.46,aR.x),stray=step(.86,aR.w),g=(aR.y+aR.z+fract(aR.x*17.3)-1.5)*.9;
 float x0=clamp((a.x-uC.x)/(uR*1.6),-1.,1.),sg=step(.5,fract(aR.z*7.1))*2.-1.;
 float th=acos(x0*.86)*sg+(aR.w-.5)*1.5+uSpin*(1.05+.35*aR.y+two*.25);
 float rad=uR*(1.+two*.24+(fract(aR.z*9.1)+fract(aR.w*5.3)+fract(aR.y*13.7)-1.5)*.16+stray*(aR.y-.3)*.9);
 vec3 o=vec3(cos(th)*rad,0.,sin(th)*rad);
 o.y=(two>.5?-1.:1.)*cos(th+.5)*uR*.36+g*uR*(.085+stray*.7)+sin(th*2.+uT*.7)*uR*.05;
 float f=1./(1.-o.z/(uR*4.2));vec2 orb=uC+o.xy*f;
 vec2 p=arc(a,orb,e1,(aR.x-.5)*.5);
 p=arc(p,b,e2,(aR.z-.5)*.55);
 float fl=e1*(1.-e2);
 float land=max(1.-smoothstep(0.,.03,e1),smoothstep(.975,1.,e2));
 float z=land>.5?(e1<.5?la:lb):o.z;
 if(land<.5&&fl<.35)z=mix(e2>.5?lb:la,sign(o.z),.5);
 float sz=mix((6.5+6.*aR.w*aR.w)*uD*uGs*mix(1.,f,fl),mix(pa,pb,step(.5,e2))*1.07*uD,land);
 // the cursor opens a clearing and the squares turn into letters
 vec2 dv=p-uPtr.xy;float d=length(dv)+.01,k=uPtr.z>1.?smoothstep(uPtr.z,0.,d):0.;k*=k;
 p+=dv/d*k*uPtr.z*(.35+.75*aR.x)+vec2(-dv.y,dv.x)/d*k*uPtr.z*(aR.y-.5)*.7;
 if(k>.02){land=0.;sz=mix(sz,(7.+5.*aR.w)*uD*uGs,smoothstep(.02,.12,k));}
 // scrolling: everything heads to the header logo
 float h=clamp(uTH*1.6-aR.x*.6,0.,1.);h=h*h*(3.-2.*h);
 if(h>0.){vec2 q=uHL.xy+aL.xy*uHL.zw;p=arc(p,q,h,(aR.x-.5)*.6);float hl=smoothstep(.93,1.,h);sz=mix(sz,mix(6.5*uD*uGs,max(1.3*uD,uHL.z/305.55*1.2*uD),hl),smoothstep(0.,.08,h));land=max(land*(1.-smoothstep(0.,.05,h)),step(.93,h));z=1.;}
 vS=land;vG=floor(fract(aR.x*31.7+floor(uT*(1.5+3.*aR.y))*.37)*${FLY.length}.);
 float back=clamp(.5-o.z/(uR*2.),0.,1.);
 vTone=land>.5?0.:mix(.08+.5*aR.z*aR.z,.35+.4*aR.z,back)*smoothstep(0.,.4,max(fl,h*.6)+k*.4);
 float keep=mix(1.,uKeep,smoothstep(.15,.7,fl));keep=mix(keep,1.,step(.5,land));
 vA=step(fract(aR.w*7.77),keep);
 // in the air, no letters over the menu
 if(land<.5&&h<=0.)vA*=step(74.+aR.y*22.,p.y);
 if(dust>.5){vA*=step(.03,e1)*step(e2,.93)*(1.-step(.02,uTH));sz*=.8;}
 bool front=z>0.;if((uLay>.5)!=front||vA<.5){gl_Position=vec4(9.,9.,0.,1.);gl_PointSize=0.;return;}
 vec2 n=p*uD/uRes;gl_Position=vec4(n.x*2.-1.,1.-n.y*2.,0.,1.);gl_PointSize=sz;}`,
  fragmentShader: `uniform sampler2D tG;uniform vec3 uInk,uPaper;varying float vS,vTone,vG,vA;
void main(){vec3 c=mix(uInk,uPaper,vTone);if(vS>.5){gl_FragColor=vec4(c,1.);return;}
 vec2 q=gl_PointCoord;q.x=(q.x-.5)*1.72+.5;if(q.x<0.||q.x>1.)discard;float g=texture2D(tG,vec2((vG+q.x)/${FLY.length}.,1.-q.y)).r;g=smoothstep(.12,.62,g);if(g<.03)discard;gl_FragColor=vec4(c*g,g);}` }));
pts.frustumCulled = false; const ps = new THREE.Scene(); ps.add(pts);

/* ---------- sizes: the text's grid follows the height of the letters, the logo's fits 8 times in its stroke ---------- */
let L = API.L, W = 1, H = 1;
const LP = [...mast.querySelectorAll('path')].map(e => new Path2D(e.getAttribute('d')));
const WP = words.map(w => ({ x: w.el.viewBox.baseVal.x, p: new Path2D(w.el.querySelector('path').getAttribute('d')) }));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const q = 8.99 / 8, LC = [];
{
  const S = 4, o = document.createElement('canvas'); o.width = 306 * S; o.height = 99 * S;
  const y = o.getContext('2d', { willReadFrequently: true }); y.setTransform(S, 0, 0, S, -9.45 * S, -13.36 * S); LP.forEach(p => y.fill(p));
  const e = y.getImageData(0, 0, o.width, o.height).data;
  for (let j = q / 2; j < 98.86; j += q) for (let i = q / 2; i < 305.55; i += q) if (e[((j * S | 0) * o.width + (i * S | 0)) * 4 + 3] > 127) LC.push([i / 305.55, j / 98.86, Math.min(1, Math.hypot((i - 152.8) / 152.8, (j - 49.4) / 110))]);
  shuffle(LC);
}
function size() {
  L = API.layout(); W = L.W; H = L.H;
  // very large screens: a little less than 2x, so each frame stays light
  dpr = Math.min(2, window.devicePixelRatio || 1, Math.max(1, Math.sqrt(6.5e6 / (W * H))));
  R.setPixelRatio(dpr); R.setSize(W, H, false); Q.uD.value = dpr;
  Q.uRes.value.set(cv.width, cv.height); rt.setSize(cv.width, cv.height);
  // each word is drawn on its own (accents included) and read back as cells
  const masks = L.rs.map((r, i) => {
    const pad = Math.ceil(r.h * .3), w = Math.ceil(r.w) + 2, h = Math.ceil(r.h) + 2 * pad, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(r.s, 0, 0, r.s, -WP[i].x * r.s, pad); x.fill(WP[i].p);
    const d = x.getImageData(0, 0, w, h).data; let ink = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 127) ink++;
    return { r, pad, w, h, d, ink };
  });
  const ink = masks.reduce((s, m) => s + m.ink, 0), step = Math.max(1.6, Math.sqrt(ink / N) * 1.03), cells = [];
  masks.forEach((m, k) => {
    const p = m.r.h / Math.round(m.r.h / step), lay = k === 4 && L.stack ? 1 : -1;   // on phones the last word sits in front of the shirt
    for (let j = m.pad - Math.floor(m.pad / p) * p + p / 2; j < m.h; j += p) for (let i = p / 2; i < m.w; i += p) if (m.d[((j | 0) * m.w + (i | 0)) * 4 + 3] > 127) cells.push([m.r.x + i, m.r.y + j - m.pad, lay, p]);
  });
  shuffle(cells);
  for (let i = 0; i < TOT; i++) { if (i < N) aH.set(cells[i % cells.length], i * 4); aL.set(LC[i % LC.length], i * 3); }
  G.attributes.aH.needsUpdate = G.attributes.aL.needsUpdate = true;
  U.uBox.value.set(L.head.x, L.head.y, L.head.w, L.head.h); U.uL.value.set(L.logo.x, L.logo.y, L.logo.w, L.logo.h);
  U.uLp.value = L.logo.w / 305.55 * q; U.uGs.value = L.stack ? .86 : 1; U.uKeep.value = L.stack ? .5 : .55;
}

/* ---------- camera and pose ---------- */
const v = new THREE.Vector3(), look = { x: 0, y: 0, cx: 0, cy: 0, last: -1e5 }, ptr = { x: -1e4, y: -1e4, on: false, k: 0 };
window.addEventListener('pointermove', e => {
  look.x = e.clientX / innerWidth * 2 - 1; look.y = e.clientY / innerHeight * 2 - 1; look.last = performance.now();
  if (e.pointerType === 'mouse') { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; }
}, { passive: true });
document.addEventListener('pointerleave', () => { ptr.on = false; });
function pose(t, b, spin, fly) {
  const idle = performance.now() - look.last > 2600, tx = idle ? Math.sin(t / 2.6) * .45 : look.x, ty = idle ? Math.sin(t / 3.7) * .25 : look.y;
  look.cx += (tx - look.cx) * .07; look.cy += (ty - look.cy) * .07;
  // how far the head turns: about 7° as a photo (the sides of the model don't hold a wider angle), 12° in ASCII
  const yaw = look.cx * mix(.12, .2, b);
  rig.rotation.set(0, yaw * .25 + spin, Math.sin(t * 1.7) * .05 * fly);
  piv.rotation.set(look.cy * mix(.06, .1, b) - fly * .05, yaw * .8, -look.cx * .035 + Math.sin(t * 2.3) * .06 * fly);
  const A = L.box.A, B = L.box.B, h = mix(A.h, B.h, b), tp = mix(A.t, B.t, b) + (calm ? 0 : Math.sin(t * 1.15) * h * .006) - fly * h * .035, w = h * 1.3, l = (W - w) / 2 + L.box.dx * (1 - b);
  cam.aspect = 1.3; cam.setViewOffset(w, h, -l, -tp, W, H);
  const D = (BH / .95) / (2 * Math.tan(THREE.MathUtils.degToRad(12)));
  cam.position.set(0, CY + .01, D); cam.lookAt(0, CY + .02, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); scene.updateMatrixWorld(true);
  const bot = Math.min(H, tp + h * .985); Q.uF.value.set((H - bot) * dpr, (H - bot + h * (L.stack ? .2 : .15)) * dpr);
  v.set(0, .29, 0).project(cam); U.uC.value.set((v.x * .5 + .5) * W, (.5 - v.y * .5) * H); U.uR.value = L.stack ? W * .47 : Math.min(h * .5, W * .34);
  U.uPV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); U.uRig.value.copy(rig.matrix); U.uPiv.value.copy(piv.matrix);
}

/* ---------- a frame ---------- */
const st = { t0: 0, p: 0, born: 0, last: 0 };
function draw(T, now, P, rect) {
  const t = now / 1000; Q.uT.value = t % 1000;
  const d = T >= K.f2 ? 1 : 0, s0 = d ? K.f2 : K.f1, l0 = d ? K.land2 : K.land1, e0 = d ? K.end : K.b, air = T > s0 && (d || T < K.b);
  U.uDir.value = air ? d : (T >= K.b ? 1 : 0); U.uA.value = air ? cl((T - s0) / 2) : 0; U.uB.value = air ? cl((T - l0) / (e0 - l0)) : 0; U.uSpin.value = air ? (T - s0) * 1.55 : 0;
  const k = T < K.f1 ? 0 : T < K.b ? sm(K.f1, K.b, T) : T < K.f2 ? 1 : 1 - sm(K.f2, K.end, T);
  const fly = air ? sm(s0, s0 + 1.4, T) * (1 - sm(l0 + .5, e0, T)) : 0;
  // on the way back the turn ends before the photo shows up again, so it only ever appears facing front
  const u = air ? cl((T - s0 - .2) / (e0 - s0 - (d ? 1.3 : .5))) : 0, spin = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  pose(t, k, -spin * Math.PI * 2, fly);
  uW.value = T > K.pulse && T < K.f1 + .5 ? (T - K.pulse) * .2 : -1;
  const birth = cl((now - st.born) / 1300);
  Q.uRev.value = (T < K.f1 ? 1 : T < K.b ? 1 - sm(K.f1 - .1, K.f1 + 1, T) : T < K.f2 ? 0 : sm(K.land2 + .8, K.end - .2, T)) * 1.02 * (T < K.f1 ? sm(.15, 1, birth) : 1);
  Q.uScr.value = air ? .9 * (1 - sm(0, 1.6, Math.abs(T - (s0 + 1)))) * (d ? .5 : 1) : (1 - birth) * .35;
  Q.uVis.value = (1 - sm(.02, .4, P)) * 1.02;
  // vectors at rest; grains in the air, on scroll, or when the cursor goes over the letters
  const ty = T < K.f1 ? L.head : L.logo, px = ptr.x - rect.left, py = ptr.y - rect.top, low = ty === L.head ? ty.h * .5 : 0;
  const hov = ptr.on && !air && P < .02 && px > ty.x - 60 && px < ty.x + ty.w + 60 && py > ty.y - 60 && py < ty.y + ty.h + low + 60;
  ptr.k += ((hov ? 1 : 0) - ptr.k) * .12; if (ptr.k < .01) ptr.k = 0;
  U.uPtr.value.set(px, py, ptr.k * (L.stack ? 60 : 120));
  const grains = air || P > .004 || ptr.k > 0; U.uTH.value = P;
  words.forEach(w => show(w.el, !grains && T < K.f1 ? 1 : 0)); show(mast, !grains && T >= K.b && T < K.f2 ? 1 : 0);
  sub.classList.toggle('on', T > K.land1 + 1.2 && T < K.f2 + .3 && P < .1);
  R.setRenderTarget(rt); R.clear(); if (Q.uVis.value > 0) R.render(scene, cam); R.setRenderTarget(null); R.clear();
  if (grains) { U.uLay.value = 0; R.render(ps, qc); }
  R.render(qs, qc);
  if (grains) { U.uLay.value = 1; R.render(ps, qc); }
}

/* the loop only draws while the cover is on screen, at most 60 times a second (also on 120 Hz screens) */
const vis = { on: true, running: false };
let hold = null;
function formed(on) { hdr.classList.toggle('logo-on', on); if (on) { hdr.classList.remove('cv-flying'); words.forEach(w => show(w.el, 0)); show(mast, 0); sub.classList.remove('on'); R.setRenderTarget(null); R.clear(); } }
function frame() {
  if (failed) return;
  if (!vis.on) { vis.running = false; st.p = 1; formed(true); return; }
  requestAnimationFrame(frame);
  const now = performance.now(); if (now - st.last < 13) return;
  const dt = Math.min(60, now - st.last); st.last = now;
  const r = hl.getBoundingClientRect(), o = inn.getBoundingClientRect(), y = Math.max(0, -o.top);
  U.uHL.value.set(r.left - o.left, r.top - o.top, r.width, r.height);
  st.p += (cl((y - H * .06) / (H * .46)) - st.p) * (1 - Math.exp(-dt / 110)); if (st.p < .002) st.p = 0;
  if (st.p > .985) { formed(true); return; }
  hdr.classList.remove('logo-on'); hdr.classList.toggle('cv-flying', st.p > .02);
  if (st.p > .004) st.t0 += dt;   // the choreography waits while the page scrolls
  try { draw(hold != null ? hold : ((now - st.t0) / 1000) % K.end, now, st.p, o); } catch (e) { fail('frame: ' + e.message); }
}
// a click on the cover calls the next flight
sec.addEventListener('click', e => {
  if (e.target.closest('a,button') || calm) return;
  const n = performance.now(), T = ((n - st.t0) / 1000) % K.end;
  if (T < K.pulse) st.t0 = n - K.pulse * 1000; else if (T > K.b && T < K.f2) st.t0 = n - K.f2 * 1000;
});
// ?cvdebug: window.__cvAt( seconds ) holds the loop at that moment
if (/[?&]cvdebug/.test(location.search)) window.__cvAt = t => { hold = t; st.born = -1e5; };

return Promise.all(tex.map(t => t.userData.ready).concat(document.fonts && document.fonts.load ? document.fonts.load('500 86px "Geist Mono"').catch(() => {}) : [])).then(() => {
  if (failed) return;
  Q.tG.value = atlas(RAMP); U.tG.value = atlas(FLY); size();
  const n = performance.now(); st.t0 = st.born = n;
  const still = () => { st.born = -1e5; draw(1, n, 0, inn.getBoundingClientRect()); };
  let to;
  new ResizeObserver(() => { clearTimeout(to); to = setTimeout(() => { if (failed || (W === inn.clientWidth && H === inn.clientHeight)) return; size(); if (calm) still(); }, 80); }).observe(inn);
  if (calm) { still(); hdr.classList.add('logo-on'); } else {
    new IntersectionObserver(es => {
      vis.on = es[es.length - 1].isIntersecting;
      if (vis.on && !vis.running) { vis.running = true; requestAnimationFrame(frame); }
    }, { rootMargin: '80px 0px' }).observe(inn);
  }
  requestAnimationFrame(() => { if (pre && !failed) pre.hidden = true; });
});
}

fetch(sec.dataset.model).then(r => { if (!r.ok) throw new Error('bust ' + r.status); return r.arrayBuffer(); }).then(start).catch(e => fail(e && e.message || e));
