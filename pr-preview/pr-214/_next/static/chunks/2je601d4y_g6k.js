(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,19675,(e,t,r)=>{(window.__NEXT_P=window.__NEXT_P||[]).push(["/",()=>e.r(43181)]),t.hot&&t.hot.dispose(function(){window.__NEXT_P.push(["/"])})},43181,e=>{"use strict";var t=e.i(91398),r=e.i(13299),a=e.i(34991),i=e.i(66706),n=e.i(23957),o=e.i(43770),l=e.i(83817),s=e.i(62251),c=e.i(75097),d=e.i(15004),f=e.i(27035),u=e.i(49804),h=e.i(24666),m=e.i(83958),p=e.i(91788),x=e.i(54097),g=e.i(7065);g.q`
  0% {
    opacity: 0;
    transform: translateY(100%);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
`;let v=g.q`
  0% {
    opacity: 0;
    transform: translateY(16px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
`,y=96,E=(e,t)=>(t+y)%y*y+(e+y)%y,w=y*y,b=["gd","ant","ising","life","seigaiha","tropical"],T=e=>"gd-smooth"===e?0:b.indexOf(e),A=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`,R=`#version 300 es
precision highp float;
uniform sampler2D uA, uB, uS, uT, uR, uLife, uAnt, uIs, uH, uGT;
uniform vec2 uRes, uLight, uPar;
uniform vec4 uRect;
uniform float uTime, uDpr, uFade;
uniform int uMode0, uMode1;
out vec4 o;

const vec3 BG = vec3(.05, .05, .07);
const vec3 SHADOW = vec3(.20, .21, .26), LIT = vec3(1., 1., 1.02);
const vec3 LINE = vec3(.28, .78, 1.);
const vec3 SPARK = vec3(.55, .95, 1.);
const float TILT = 1.05;           // 背景面の傾き tan(θ)。θ≈46\xb0で上ほど遠い
const float SOFT_PAD = .4;
const float CYCLE = 22.;
const float GRID = ${y}.;
const float ANT_SCALE = 150.;

// 距離dの線を、画面上でほぼ1pxの太さになるようにアンチエイリアスする
float hair(float d, float w) {
  float fw = max(fwidth(d), 1e-5);
  return (1. - smoothstep(w, w + 1.5 * fw, d)) * clamp(2.2 * w / fw, .25, 1.);
}

// 青海波: 半径1の円を横2間隔・縦0.5間隔で互い違いに並べ、下の段ほど手前に重ねる
float seigaihaD(vec2 p) {
  float j0 = floor(p.y / .5);
  for (int k = -2; k <= 2; k++) {
    float j = j0 + float(k);
    float off = mod(j, 2.);
    vec2 c = vec2(2. * floor((p.x - off) / 2. + .5) + off, j * .5);
    float r = length(p - c);
    if (r < 1.) {
      float x = r * 4.;
      return min(fract(x), 1. - fract(x)) * .25;
    }
  }
  return 1.;
}

vec3 trailGlow = vec3(0.);

// 0: 機械学習 / 勾配降下法
// 曲面は高さに比例して画面上方へ持ち上がって見える。画素ごとに、手前(画面下)側から
// 奥へ向かって高さ場をレイマーチし、最初にぶつかった点を見えている点とする(手前の山が奥を隠す)
const float RELIEF = .26;
vec3 gradientDescent(vec2 uv) {
  // 粗く進めて交差を見つけ、前後の区間を二分探索で詰める(段々の縞を消す)
  float lo = 0., hi = 1.;
  for (int i = 1; i <= 32; i++) {
    float k = float(i) / 32.;
    vec2 c = uv - vec2(0., RELIEF * (1. - k));
    if (c.y + texture(uH, c).r * RELIEF >= uv.y) { hi = k; break; }
    lo = k;
  }
  for (int i = 0; i < 6; i++) {
    float k = .5 * (lo + hi);
    vec2 c = uv - vec2(0., RELIEF * (1. - k));
    if (c.y + texture(uH, c).r * RELIEF >= uv.y) hi = k; else lo = k;
  }
  vec2 q = uv - vec2(0., RELIEF * (1. - hi));
  float h = texture(uH, q).r;
  // 方眼が起伏に沿って曲がり、高いところほど明るい
  vec2 f = abs(fract(q * 40.) - .5);
  float mesh = max(hair(.5 - f.x, .025), hair(.5 - f.y, .025));
  trailGlow = SPARK * texture(uGT, q).r * .9;
  return LINE * mesh * (.04 + .9 * h * h);
}

// 1: 競技プログラミング / ラングトンのアリ, 3: コンピュータサイエンス / ライフゲーム
vec3 cells(vec2 uv, sampler2D grid, bool ant) {
  // アリは正方形の領域が育つ様子を丸ごと見せたいので、マスを細かくする
  vec2 g = uv * (ant ? ANT_SCALE : 40.);
  vec2 v = texelFetch(grid, ivec2(mod(floor(g), ant ? 192. : GRID)), 0).rg;
  vec2 f = abs(fract(g) - .5);
  float sq = 1. - smoothstep(.30, .30 + 1.5 * fwidth(g.x), max(f.x, f.y));
  float frame = hair(.5 - max(f.x, f.y), .02) * .10;
  if (ant) {
    // 4状態を階調に。アリ自身は白く光る
    return LINE * (frame + sq * v.r * .8) + vec3(.8, .98, 1.) * sq * v.g * 1.2;
  }
  return LINE * (frame + sq * (v.r * .55 + v.g * .9)) + vec3(.7, .97, 1.) * sq * v.g * .35;
}

// 2: 数理統計 / 反強磁性イジング模型の鱗文。格子周期で歪ませ、エッシャー風に噛み合う形にする
vec3 ising(vec2 uv) {
  const float S3 = 1.7320508;
  vec2 p = uv * 26.;
  vec2 s = vec2(p.x - p.y / S3, p.y * 2. / S3);
  s += .085 * vec2(sin(6.2831853 * s.y), sin(6.2831853 * s.x));
  vec2 f = fract(s);
  bool upper = f.x + f.y > 1.;
  vec2 v = texelFetch(uIs, ivec2(mod(floor(s), GRID)), 0).rg;
  float shade = upper ? v.g : v.r;
  float d = upper ? min(min(1. - f.x, 1. - f.y), f.x + f.y - 1.) : min(min(f.x, f.y), 1. - f.x - f.y);
  float edge = hair(d, .02);
  float inner = hair(abs(d - .16), .012);
  vec3 tone = mix(vec3(.025, .05, .09), vec3(.10, .24, .38), shade);
  return tone * 1.5 + LINE * (edge * .30 + inner * .10 * shade);
}

// 4: 3DCG / 青海波。光の帯がゆっくり掃く
vec3 seigaiha(vec2 uv) {
  float l = hair(seigaihaD(uv * 22.), .035);
  float sweep = pow(.5 + .5 * sin(dot(uv, vec2(1., .55)) * 4. - uTime * .5), 6.);
  return LINE * l * (.22 + .55 * sweep) + vec3(.02, .05, .09) * .6;
}

// 5: Web・アプリ開発 / トロピカル曲線の網目と、その上を走るパケットの光
vec3 tropical(vec2 uv) {
  float d = texture(uT, uv).r * 24.;
  float core = hair(d, .55);
  float glow = exp(-d * d / 90.) * .7;
  float reveal = .05 + smoothstep(.42, .72, texture(uT, uv * .5 + uTime * vec2(-.005, .0035)).b);
  vec4 tr = texelFetch(uR, ivec2(mod(floor(uv * 2048.), 2048.)), 0);
  if (tr.b > 0.) {
    float ph = (tr.r * 65280. + tr.g * 255.) / 65535.;
    float age = fract(uTime / CYCLE - ph) * CYCLE;
    trailGlow = SPARK * tr.b * (exp(-age * 1.4) * 1.6 + exp(-age * 12.) * 2.5) * step(age, 3.);
  }
  return LINE * (core * .62 + glow * .34) * reveal;
}

vec3 pattern(int mode, vec2 uv) {
  trailGlow = vec3(0.);
  if (mode == 0) return gradientDescent(uv);
  if (mode == 1) return cells(uv, uAnt, true);
  if (mode == 2) return ising(uv);
  if (mode == 3) return cells(uv, uLife, false);
  if (mode == 4) return seigaiha(uv);
  return tropical(uv);
}

vec3 backdrop(vec2 px, vec2 inkUv) {
  vec2 p = (px - .5 * uRes) / uRes.y;
  p.y = -p.y;
  p -= uPar * vec2(.018, -.018);
  // 奥へ倒れた平面への透視投影。t は奥行き(上へ行くほど大きい)
  float t = 1. / max(1. - p.y * TILT, .18);
  vec2 plane = vec2(p.x, p.y * 1.45) * t;
  vec2 uv = plane * .75 + uTime * vec2(.0035, .0018);
  float fog = mix(1., .10, smoothstep(.85, 2.6, t));

  vec2 inkCenter = uRect.xy + .5 * uRect.zw;
  float r = length((px - inkCenter) / uRect.w);
  float nearInk = .3 + .7 * exp(-r * r * 2.);

  // 切り替え中は前後2つのモチーフを重ねる(uMode0 → uMode1)
  vec3 pat = vec3(0.), spark = vec3(0.);
  if (uFade < 1.) {
    pat = pattern(uMode0, uv) * (1. - uFade);
    spark = trailGlow * (1. - uFade);
  }
  if (uFade > 0.) {
    pat += pattern(uMode1, uv) * uFade;
    spark += trailGlow * uFade;
  }

  vec3 col = BG * mix(1., .55, smoothstep(.45, 1.05, length(p)));
  vec2 softUv = (inkUv + SOFT_PAD) / (1. + 2. * SOFT_PAD);
  col += vec3(.05, .17, .27) * texture(uS, softUv).g * .8;
  // 光の軌跡は字から離れても見えるよう、近さによる減衰をかけずに足す
  col += pat * fog * nearInk * .55 + spark * mix(1., .35, smoothstep(.85, 2.6, t));
  // 遠い面に落ちる影。光と反対側へ大きくずれる
  vec2 castUv = (inkUv + uLight * vec2(.05, .035) + SOFT_PAD) / (1. + 2. * SOFT_PAD);
  col *= 1. - .78 * clamp(texture(uS, castUv).r * 1.5, 0., 1.);
  return col;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 inkUv = (px - uRect.xy - uPar * vec2(9., 7.) * uDpr) / uRect.zw;
  vec3 color = backdrop(px, inkUv);

  // 分岐の外で常にサンプルする(分岐内だと2x2画素の微分が未定義になり、矩形の縁でミップが乱れる)
  vec4 A = texture(uA, inkUv), B_ = texture(uB, inkUv);
  vec2 inside = step(vec2(0.), inkUv) * step(inkUv, vec2(1.));
  float m = A.b * inside.x * inside.y;
  vec2 c = (A.rg * 255. - 127.) / 127.;
  vec3 N = normalize(vec3(sign(c) * c * c * 4., 1.));
  vec3 L = normalize(vec3(uLight.x, -uLight.y, .55)), V = vec3(0., 0., 1.), Hv = normalize(L + V);
  float d = pow(clamp(dot(N, L) * .5 + .5, 0., 1.), 1.6), sp = pow(max(dot(N, Hv), 0.), 60.);
  vec3 ink = (mix(SHADOW, LIT, d) + (LIT - SHADOW) * sp * .9) * B_.g * 1.2;
  float th = B_.b * 6.2831853;
  vec3 nf = normalize(N + vec3(cos(th), sin(th), 0.) * .55);
  float s = pow(max(dot(nf, Hv), 0.), 70.);
  ink = mix(ink, mix(vec3(.10, .72, .92), vec3(.78, 1., 1.), clamp(s * 1.5, 0., 1.)), B_.r * .95);
  o = vec4(mix(color, ink, m), 1.);
}`,M=e=>new Promise((t,r)=>{let a=new Image;a.onload=()=>t(a),a.onerror=r,a.src=e});function _({mode:e,onReady:r}){let a=(0,p.useRef)(null),i=(0,p.useRef)(null),n=(0,p.useRef)(null),o=(0,p.useRef)(e),l=(0,p.useRef)(r),[s,c]=(0,p.useState)(!1);return(0,p.useEffect)(()=>{let e=a.current,t=i.current;if(!e||!t)return;let r=function({canvas:e,frame:t,textures:r,mode:a,onReady:i}){let n={setMode:()=>void 0,destroy:()=>void 0},o=e.getContext("webgl2",{antialias:!1,alpha:!1,powerPreference:"low-power"});if(!o)return n;let l=window.matchMedia("(prefers-reduced-motion: reduce)").matches,s=!1,c=0,d=null,f=!0,u=a,h=a,m=-1/0,p=(e,t)=>{let r=o.createShader(e);return o.shaderSource(r,t),o.compileShader(r),o.getShaderParameter(r,o.COMPILE_STATUS)||console.error(o.getShaderInfoLog(r)),r},x=o.createProgram();if(o.attachShader(x,p(o.VERTEX_SHADER,A)),o.attachShader(x,p(o.FRAGMENT_SHADER,R)),o.linkProgram(x),!o.getProgramParameter(x,o.LINK_STATUS))return n;o.useProgram(x),o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW);let g=o.getAttribLocation(x,"a");o.enableVertexAttribArray(g),o.vertexAttribPointer(g,2,o.FLOAT,!1,0,0);let v=o.getExtension("EXT_texture_filter_anisotropic");o.pixelStorei(o.UNPACK_ALIGNMENT,1);let b=(e,t,r,a)=>{o.activeTexture(o.TEXTURE0+e),o.bindTexture(o.TEXTURE_2D,o.createTexture()),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,r),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,r===o.NEAREST?o.NEAREST:o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,a),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,a),o.uniform1i(o.getUniformLocation(x,t),e)},_=(e,t,r,a,i=!0)=>{b(e,a,i?o.LINEAR_MIPMAP_LINEAR:o.NEAREST,r),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.NONE),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,t),i&&o.generateMipmap(o.TEXTURE_2D),v&&i&&r===o.REPEAT&&o.texParameterf(o.TEXTURE_2D,v.TEXTURE_MAX_ANISOTROPY_EXT,8)},L=(e,t,r)=>{b(e,t,r,o.REPEAT),o.texImage2D(o.TEXTURE_2D,0,o.R8,1,1,0,o.RED,o.UNSIGNED_BYTE,new Uint8Array(1))};L(5,"uLife",o.NEAREST),L(6,"uAnt",o.NEAREST),L(7,"uIs",o.NEAREST),L(8,"uH",o.LINEAR),L(9,"uGT",o.LINEAR);let U=(e,t,r=y)=>{let a=!1;return i=>{let n=t(i);o.activeTexture(o.TEXTURE0+e),a?o.texSubImage2D(o.TEXTURE_2D,0,0,0,r,r,o.RG,o.UNSIGNED_BYTE,n):o.texImage2D(o.TEXTURE_2D,0,o.RG8,r,r,0,o.RG,o.UNSIGNED_BYTE,n),a=!0}},S=null,P=e=>{let t=function(e){let t=(e,t)=>{let r=t,a=Array.from({length:e*e},()=>{let e=(r=1664525*r+0x3c6ef35f>>>0)/0x100000000*Math.PI*2;return[Math.cos(e),Math.sin(e)]}),i=e=>e*e*e*(e*(6*e-15)+10);return(t,r)=>{let n=Math.floor(t),o=Math.floor(r),l=t-n,s=r-o,c=(t,r,i,n)=>{let o=a[(r%e+e)%e*e+(t%e+e)%e];return o[0]*i+o[1]*n},d=i(l),f=i(s),u=c(n,o,l,s)+d*(c(n+1,o,l-1,s)-c(n,o,l,s));return u+f*(c(n,o+1,l,s-1)+d*(c(n+1,o+1,l-1,s-1)-c(n,o+1,l,s-1))-u)}},r=[t(4,11),t(8,23),t(16,37)],a=new Float32Array(65536),i=1/0,n=-1/0;for(let e=0;e<256;e++)for(let t=0;t<256;t++){let o=t/256,l=e/256,s=r[0](4*o,4*l)+.45*r[1](8*o,8*l)+.15*r[2](16*o,16*l);a[256*e+t]=s,i=Math.min(i,s),n=Math.max(n,s)}for(let e=0;e<65536;e++)a[e]=(a[e]-i)/(n-i);let o=(e,t)=>{let r=(e%1+1)%1*256-.5,i=(t%1+1)%1*256-.5,n=Math.floor(r),o=Math.floor(i),l=r-n,s=i-o,c=(e,t)=>a[(t+256)%256*256+(e+256)%256];return(c(n,o)*(1-l)+c(n+1,o)*l)*(1-s)+(c(n,o+1)*(1-l)+c(n+1,o+1)*l)*s},l=1/256,s=(e,t)=>[(o(e+l,t)-o(e-l,t))/(2*l),(o(e,t+l)-o(e,t-l))/(2*l)],c=()=>({x:Math.random(),y:Math.random(),vx:0,vy:0,still:0,age:0,clock:0,target:null}),d=Array.from({length:"step"===e?14:18},c);return{height:a,update(t){let r=[];if("smooth"===e){let e=60*t;for(let a=0;a<d.length;a++){let i=d[a],[n,o]=s(i.x,i.y),l=Math.pow(.93,e);i.vx=i.vx*l-22e-6*n*e,i.vy=i.vy*l-22e-6*o*e,r.push(i.x,i.y,i.x+i.vx,i.y+i.vy,.6,.7),i.x+=i.vx,i.y+=i.vy,i.age+=t,i.still=4e-5>Math.hypot(i.vx,i.vy)?i.still+t:0,(i.still>1.6||i.age>22)&&(d[a]=c())}return{segments:r,decay:Math.pow(.992,e)}}for(let e=0;e<d.length;e++){let a=d[e];if(a.age+=t,!a.target){let[e,t]=s(a.x,a.y);a.vx=.55*a.vx-.0045*e,a.vy=.55*a.vy-.0045*t,a.target={x0:a.x,y0:a.y,x1:a.x+a.vx,y1:a.y+a.vy},a.clock=0}let i=a.target,n=e=>1-Math.pow(1-Math.min(1,e),3),o=n(a.clock/.3);a.clock+=t;let l=n(a.clock/.3);r.push(i.x0+(i.x1-i.x0)*o,i.y0+(i.y1-i.y0)*o,i.x0+(i.x1-i.x0)*l,i.y0+(i.y1-i.y0)*l,.6,.55),a.clock>=.3&&(a.x=i.x1,a.y=i.y1,r.push(a.x,a.y,a.x,a.y,1.4,.8),a.target=null,a.still=.0025>Math.hypot(a.vx,a.vy)?a.still+1:0,(a.still>4||a.age>30)&&(d[e]=c()))}return{segments:r,decay:Math.pow(.985,60*t)}}}}(e);return o.activeTexture(o.TEXTURE8),o.texImage2D(o.TEXTURE_2D,0,o.R16F,256,256,0,o.RED,o.FLOAT,t.height),S??=(()=>{let e=(e,t)=>{let r=o.createProgram();return o.attachShader(r,p(o.VERTEX_SHADER,e)),o.attachShader(r,p(o.FRAGMENT_SHADER,t)),o.linkProgram(r),r},t=e(A,`#version 300 es
precision highp float;
uniform sampler2D uPrev; uniform float uDecay; out vec4 o;
// 掛け算だけだと8bitの丸めで薄い跡が永久に残るので、毎フレーム一定量も引いて必ず消す
void main() { o = max(texture(uPrev, gl_FragCoord.xy / 1024.) * uDecay - 1.2 / 255., 0.); }`),r=e(`#version 300 es
in vec2 aPos; in vec4 aSeg; in vec2 aStyle;
flat out vec4 vSeg; flat out vec2 vStyle; out vec2 vPx;
void main() { vSeg = aSeg; vStyle = aStyle; vPx = aPos; gl_Position = vec4(aPos / 1024. * 2. - 1., 0., 1.); }`,`#version 300 es
precision highp float;
flat in vec4 vSeg; flat in vec2 vStyle; in vec2 vPx; out vec4 o;
void main() {
  vec2 pa = vPx - vSeg.xy, ba = vSeg.zw - vSeg.xy;
  float d = length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0., 1.));
  o = vec4(vStyle.y * (1. - smoothstep(vStyle.x - .75, vStyle.x + .75, d)));
}`),a=[0,1].map(()=>{let e=o.createTexture();return o.activeTexture(o.TEXTURE10),o.bindTexture(o.TEXTURE_2D,e),o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,1024,1024,0,o.RGBA,o.UNSIGNED_BYTE,null),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.REPEAT),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.REPEAT),e}),i=a.map(e=>{let t=o.createFramebuffer();return o.bindFramebuffer(o.FRAMEBUFFER,t),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,e,0),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),t}),n=o.createVertexArray();o.bindVertexArray(n);let l=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,l),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW);let s=o.getAttribLocation(t,"a");o.enableVertexAttribArray(s),o.vertexAttribPointer(s,2,o.FLOAT,!1,0,0);let c=o.createVertexArray();o.bindVertexArray(c);let d=o.createBuffer();for(let[e,t,a]of(o.bindBuffer(o.ARRAY_BUFFER,d),[["aPos",2,0],["aSeg",4,2],["aStyle",2,6]])){let i=o.getAttribLocation(r,e);o.enableVertexAttribArray(i),o.vertexAttribPointer(i,t,o.FLOAT,!1,32,4*a)}o.bindVertexArray(null);let f=0;return(e,l)=>{let s=1-f;o.bindFramebuffer(o.FRAMEBUFFER,i[s]),o.viewport(0,0,1024,1024),o.useProgram(t),o.bindVertexArray(n),o.activeTexture(o.TEXTURE10),o.bindTexture(o.TEXTURE_2D,a[f]),o.uniform1i(o.getUniformLocation(t,"uPrev"),10),o.uniform1f(o.getUniformLocation(t,"uDecay"),l),o.drawArrays(o.TRIANGLES,0,3);let u=[];for(let t=0;t<e.length;t+=6){let[r,a,i,n,o,l]=e.slice(t,t+6),s=Math.floor(r),c=Math.floor(a),d=(r-s)*1024,f=(a-c)*1024,h=(i-s)*1024,m=(n-c)*1024,p=o+2;for(let e of[-1024,0,1024])for(let t of[-1024,0,1024]){let r=Math.min(d,h)+e-p,a=Math.max(d,h)+e+p,i=Math.min(f,m)+t-p,n=Math.max(f,m)+t+p;if(a<0||r>1024||n<0||i>1024)continue;let s=[d+e,f+t,h+e,m+t,o,l];for(let[e,t]of[[r,i],[a,i],[r,n],[r,n],[a,i],[a,n]])u.push(e,t,...s)}}u.length&&(o.useProgram(r),o.bindVertexArray(c),o.bindBuffer(o.ARRAY_BUFFER,d),o.bufferData(o.ARRAY_BUFFER,new Float32Array(u),o.DYNAMIC_DRAW),o.enable(o.BLEND),o.blendEquation(o.MAX),o.drawArrays(o.TRIANGLES,0,u.length/8),o.disable(o.BLEND)),f=s,o.activeTexture(o.TEXTURE9),o.bindTexture(o.TEXTURE_2D,a[f])}})(),e=>{let{segments:r,decay:a}=t.update(e);S?.(r,a)}},j={life:()=>U(5,function(){let e=new Uint8Array(w),t=new Float32Array(w),r=new Float32Array(w),a=new Uint8Array(2*w),i=0,n=0;for(let r=0;r<w;r++)t[r]=e[r]=+(.2>Math.random());let o=()=>{let t=new Uint8Array(w),a=0;for(let i=0;i<y;i++)for(let n=0;n<y;n++){let o=0;for(let t=-1;t<=1;t++)for(let r=-1;r<=1;r++)(r||t)&&(o+=e[E(n+r,i+t)]);let l=i*y+n,s=3===o||2===o&&e[l]?1:0;s&&!e[l]&&(r[l]=1),t[l]=s,a+=s}e=t,n++,(a<.03*w||n%45==0)&&(t=>{let r=Math.floor(Math.random()*y),a=Math.floor(Math.random()*y);for(let[i,n]of t)e[E(r+i,a+n)]=1})(.5>Math.random()?[[1,0],[2,1],[0,2],[1,2],[2,2]]:[[1,0],[2,0],[0,1],[1,1],[1,2]])};return{update(n){i+=n;for(let e=0;i>=.9&&e<5;e++)i-=.9,o();let l=1-Math.exp(-(3*n)),s=Math.exp(-(1.5*n));for(let i=0;i<w;i++)t[i]+=(e[i]-t[i])*l,r[i]*=s,a[2*i]=255*t[i],a[2*i+1]=255*Math.min(1,.7*r[i]);return a}}}().update),ant:()=>{let e=performance.now()/1e3;return U(6,function(e=[0,0],t=0,r=!1){let a=[-1,1,1,1,1,1,-1,-1,-1,1,1,1,1,-1,1,-1,1,-1,1,-1,1,1,-1,1,-1,-1,1,1,-1,1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,1,-1,-1,1,1,-1,1,1,-1,-1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,-1,1,-1,-1,-1,1,-1,1,-1,1,-1,1,-1,1,1,1,1,1,-1,1,-1,-1,1,-1,-1,-1,1,1,-1,1,-1,-1,-1,-1,1,-1,1,1,1,-1,-1,1,1,1,-1,1,-1,1,1,-1,-1,1,1,-1,1,-1,-1,-1,-1,1,1,-1,-1],i=(e,t)=>(t+192)%192*192+(e+192)%192,n=e=>e?.1+.9*Math.min(1,Math.max(0,(e-2)/28)):0,o=new Uint8Array(36864),l=new Float32Array(36864),s=new Uint8Array(73728),c={x:0,y:0,d:0},d=0,f=0,u=0,h=0,m=()=>{o.fill(0),d=0,f=0,u=0;let t=e=>(Math.floor(e)%192+192)%192;Object.assign(c,{x:t(e[0]),y:t(e[1]),d:0})},p=()=>{let e=i(c.x,c.y);c.d=(c.d+a[o[e]]+4)%4,o[e]=(o[e]+1)%a.length,c.x=(c.x+[0,1,0,-1][c.d]+192)%192,c.y=(c.y+[-1,0,1,0][c.d]+192)%192,d++};return m(),{update(e){if(e>0)if((h+=e)<t);else if(d<23e4){f+=60*e;let t=Math.min(23e4-d,Math.ceil(16*f*e*60));for(let e=0;e<t;e++)p()}else(u+=e)>2.5&&m();else if(r)for(;d<23e4;)p();let a=e>0?1-Math.exp(-(12*e)):1;for(let e=0;e<36864;e++)l[e]+=(n(o[e])-l[e])*a,s[2*e]=255*l[e],s[2*e+1]=0;return s[2*i(c.x,c.y)+1]=255,s}}}([(-.19+.0035*e)*150,(.06+.0018*e)*150],.9,l).update,192)},ising:()=>U(7,function(){let e=new Int8Array(w),t=new Int8Array(w),r=new Float32Array(w),a=new Float32Array(w),i=new Uint8Array(2*w);e.fill(1),t.fill(-1);for(let r=0;r<7;r++){let r=Math.random()*y,a=Math.random()*y,i=6+12*Math.random();for(let n=0;n<y;n++)for(let o=0;o<y;o++){let l=Math.min(Math.abs(o-r),y-Math.abs(o-r)),s=Math.min(Math.abs(n-a),y-Math.abs(n-a));l*l+s*s<i*i&&(e[n*y+o]=-1,t[n*y+o]=1)}}for(let i=0;i<w;i++)r[i]=(1+e[i])/2,a[i]=(1+t[i])/2;let n=0;return{update(o){for(n+=9e3*o;n>=1;n--){let r=Math.floor(Math.random()*y),a=Math.floor(Math.random()*y),i=a*y+r;if(.5>Math.random()){let n=t[i]+t[E(r,a-1)]+t[E(r-1,a)],o=-2*e[i]*n;(o<=0||Math.random()<Math.exp(-o/1.05))&&(e[i]=-e[i])}else{let n=e[i]+e[E(r,a+1)]+e[E(r+1,a)],o=-2*t[i]*n;(o<=0||Math.random()<Math.exp(-o/1.05))&&(t[i]=-t[i])}}let l=1-Math.exp(-(2.5*o));for(let n=0;n<w;n++)r[n]+=((1+e[n])/2-r[n])*l,a[n]+=((1+t[n])/2-a[n])*l,i[2*n]=255*r[n],i[2*n+1]=255*a[n];return i}}}().update),gd:()=>P("step"),"gd-smooth":()=>P("smooth"),seigaiha:null,tropical:null},k={},F=(e,t)=>{let r=j[e];r&&(k[e]??=r())(t)},D={x:-.6,y:-.7,tx:-.6,ty:-.7},I={x:0,y:0,tx:0,ty:0},z=-1/0,N=e=>{if("mouse"!==e.pointerType)return;let r=t.getBoundingClientRect(),a=e=>Math.max(-1.8,Math.min(1.8,e));D.tx=a((e.clientX-(r.left+r.width/2))/(r.height/2)),D.ty=a((e.clientY-(r.top+r.height/2))/(r.height/2)),I.tx=e.clientX/window.innerWidth*2-1,I.ty=e.clientY/window.innerHeight*2-1,z=performance.now()},B={x:0,y:0,ready:!1},C=e=>{if(null===e.beta||null===e.gamma)return;let t=(window.screen.orientation?.angle??0)%360,[r,a]=90===t?[e.beta,-e.gamma]:270===t||-90===t?[-e.beta,e.gamma]:[e.gamma,e.beta];B.ready||Object.assign(B,{x:r,y:a,ready:!0}),B.x+=(r-B.x)*.004,B.y+=(a-B.y)*.004;let i=r-B.x,n=a-B.y,o=(e,t)=>Math.max(-t,Math.min(t,e));D.tx=o(-.6+i/22,1.8),D.ty=o(-.7+n/22,1.8),I.tx=o(i/30,1),I.ty=o(n/30,1),z=performance.now()},X=window.DeviceOrientationEvent,G=()=>window.addEventListener("deviceorientation",C,{passive:!0}),O=()=>{document.removeEventListener("click",O,!0),document.removeEventListener("touchend",O,!0),X?.requestPermission?.().then(e=>"granted"===e&&G()).catch(()=>void 0)},q=()=>{o.useProgram(x);let r=Math.min(window.devicePixelRatio||1,2),a=e.getBoundingClientRect();e.width=Math.max(1,Math.round(a.width*r)),e.height=Math.max(1,Math.round(a.height*r)),o.viewport(0,0,e.width,e.height);let i=t.getBoundingClientRect();o.uniform2f(o.getUniformLocation(x,"uRes"),e.width,e.height),o.uniform1f(o.getUniformLocation(x,"uDpr"),r),o.uniform4f(o.getUniformLocation(x,"uRect"),(i.left-a.left)*r,(i.top-a.top)*r,i.width*r,i.height*r),d?.()},Y=new ResizeObserver(q),H=e=>{let t=Math.min(1,Math.max(0,(e-m)/1e3/.9));return t*t*(3-2*t)},W=t=>{o.bindFramebuffer(o.FRAMEBUFFER,null),o.useProgram(x),o.bindVertexArray(null),o.viewport(0,0,e.width,e.height),o.uniform1f(o.getUniformLocation(x,"uTime"),t/1e3),o.uniform2f(o.getUniformLocation(x,"uLight"),D.x,D.y),o.uniform2f(o.getUniformLocation(x,"uPar"),I.x,I.y),o.uniform1i(o.getUniformLocation(x,"uMode0"),T(h)),o.uniform1i(o.getUniformLocation(x,"uMode1"),T(u)),o.uniform1f(o.getUniformLocation(x,"uFade"),H(t)),o.drawArrays(o.TRIANGLES,0,3)},V=performance.now(),K=e=>{if(c=0,s||!f||document.hidden)return;let t=Math.min(.1,(e-V)/1e3);if(V=e,e-z>2500){let t=e/1e3;D.tx=-.55+.45*Math.sin(.23*t),D.ty=-.6+.35*Math.cos(.31*t),I.tx=0,I.ty=0}let r=1-Math.exp(-(5*t));D.x+=(D.tx-D.x)*r,D.y+=(D.ty-D.y)*r,I.x+=(I.tx-I.x)*r,I.y+=(I.ty-I.y)*r,F(u,t),h!==u&&1>H(e)&&F(h,t),W(e),c=requestAnimationFrame(K)},$=()=>{c||s||l||!d||(V=performance.now(),c=requestAnimationFrame(K))},Z=new IntersectionObserver(([e])=>{(f=e.isIntersecting)&&$()}),J=()=>{document.hidden||$()},Q=t=>{t.preventDefault(),s=!0,e.style.display="none"};return e.addEventListener("webglcontextlost",Q),Promise.all([r.inkA,r.inkB,r.soft,r.tropical,r.trails].map(M)).then(([r,a,n,c,f])=>{s||(_(0,r,o.CLAMP_TO_EDGE,"uA"),_(1,a,o.CLAMP_TO_EDGE,"uB"),_(2,n,o.CLAMP_TO_EDGE,"uS"),_(3,c,o.REPEAT,"uT"),_(4,f,o.REPEAT,"uR",!1),d=()=>{F(u,0),W(l?0:performance.now())},q(),Y.observe(e),Y.observe(t),Z.observe(e),window.addEventListener("pointermove",N,{passive:!0}),document.addEventListener("visibilitychange",J),X&&!l&&("function"==typeof X.requestPermission?(document.addEventListener("click",O,!0),document.addEventListener("touchend",O,!0)):G()),d(),$(),i())}).catch(()=>void 0),{setMode(e){if(e===u)return;"ant"===e&&delete k.ant;let t=performance.now();H(t)>=.5&&(h=u),u=e,m=l?-1/0:t,d?.()},destroy(){s=!0,c&&cancelAnimationFrame(c),Y.disconnect(),Z.disconnect(),window.removeEventListener("pointermove",N),window.removeEventListener("deviceorientation",C),document.removeEventListener("click",O,!0),document.removeEventListener("touchend",O,!0),document.removeEventListener("visibilitychange",J),e.removeEventListener("webglcontextlost",Q)}}}({canvas:e,frame:t,mode:o.current,textures:{inkA:(0,x.v)("/images/hero/ink_a.webp"),inkB:(0,x.v)("/images/hero/ink_b.webp"),soft:(0,x.v)("/images/hero/ink_soft.webp"),tropical:(0,x.v)("/images/hero/tropical.webp"),trails:(0,x.v)("/images/hero/trails.webp")},onReady:()=>{c(!0),l.current?.()}});return n.current=r,()=>r.destroy()},[]),(0,p.useEffect)(()=>{o.current=e,n.current?.setMode(e)},[e]),(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(L,{ref:a,"data-ready":s,"aria-hidden":"true"}),(0,t.jsx)(U,{children:(0,t.jsx)(S,{ref:i,src:(0,x.v)("/images/hero/ink_static.webp"),alt:"応用数学研究部","data-ready":s})})]})}let L=(0,r.f)("canvas",{target:"e15rgzkp2"})({name:"n6t5nk",styles:"position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity 1.2s ease;&[data-ready='true']{opacity:1;}"}),U=(0,r.f)("h1",{target:"e15rgzkp1"})({name:"1q6amu3",styles:"margin:0;font-size:inherit"}),S=(0,r.f)("img",{target:"e15rgzkp0"})({name:"1hnumh1",styles:"position:absolute;z-index:1;display:block;aspect-ratio:1214/1843;top:16px;left:50%;transform:translateX(-50%);height:48%;transition:opacity 1.2s ease;&[data-ready='true']{opacity:0;}@media (min-width: 860px){top:50%;left:auto;right:3%;transform:translateY(-50%);height:80%;}"}),P="∇∂∑∫λπθ≈≠01ｱｲｳｴｵｶｷｸｹｺ#%&$";function j({word:e}){let[r,a]=(0,p.useState)(e),[i,n]=(0,p.useState)(!1),o=(0,p.useRef)(e);return(0,p.useEffect)(()=>{if(e===o.current)return;let t=window.matchMedia("(prefers-reduced-motion: reduce)").matches,r=o.current;if(o.current=e,t)return void a(e);let i=performance.now(),l=0;n(!0);let s=t=>{let o=Math.min(1,(t-i)/520),c=Math.round(r.length+(e.length-r.length)*Math.min(1,1.6*o)),d=Math.floor(Math.max(0,1.25*o-.25)*e.length),f="";for(let t=0;t<c;t++)f+=t<d?e[t]:P[Math.floor(Math.random()*P.length)];a(o>=1?e:f),o<1?l=requestAnimationFrame(s):n(!1)};return l=requestAnimationFrame(s),()=>cancelAnimationFrame(l)},[e]),(0,t.jsx)(F,{"data-text":r,"data-glitching":i,children:r})}let k=g.q`
  0% { clip-path: inset(10% 0 60% 0); transform: translate(-3px, 0); }
  20% { clip-path: inset(70% 0 5% 0); transform: translate(3px, 0); }
  40% { clip-path: inset(30% 0 40% 0); transform: translate(-2px, 0); }
  60% { clip-path: inset(85% 0 2% 0); transform: translate(2px, 0); }
  80% { clip-path: inset(5% 0 80% 0); transform: translate(-1px, 0); }
  100% { clip-path: inset(45% 0 35% 0); transform: translate(1px, 0); }
`,F=(0,r.f)("span",{target:"e1p8yz6q0"})("position:relative;display:inline-block;color:#fff;&[data-glitching='true']::before,&[data-glitching='true']::after{content:attr(data-text);position:absolute;inset:0;pointer-events:none;}&[data-glitching='true']::before{color:#7fd6ff;animation:",k," 0.18s steps(2) infinite;}&[data-glitching='true']::after{color:#ff5d8f;mix-blend-mode:screen;animation:",k," 0.23s steps(2) infinite reverse;}"),D=d.P.map(e=>({name:e.name,phrase:e.phrase,question:e.question,mode:e.hero.mode,motif:e.hero.motif})),I={name:"東京理科大学 応用数学研究部",phrase:"数学を、つかってみる",question:"授業で習った数学は、どこで役に立つのでしょう？"},z=[{team:0,mode:"gd-smooth",motif:"勾配降下法(なめらか)"}];function N(){let[e,r]=(0,p.useState)(-1),[a,i]=(0,p.useState)(null),[n,o]=(0,p.useState)(!1),[l,s]=(0,p.useState)(!1);(0,p.useEffect)(()=>{let e=(()=>{let e=new URLSearchParams(window.location.search).get("bg"),t=D.findIndex(t=>t.mode===e);if(t>=0)return{team:t,mode:D[t].mode};let r=z.find(t=>t.mode===e);return r?{team:r.team,mode:r.mode}:null})();e&&(i(e.mode),r(e.team)),s(!!x.z||new URLSearchParams(window.location.search).has("bg"))},[]),(0,p.useEffect)(()=>{if(!n||null!==a||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;let e=window.setInterval(()=>{document.hidden||r(e=>(e+1)%D.length)},6e3);return()=>window.clearInterval(e)},[n,a]);let c=(e,t)=>{i(t),null!==e&&r(e);let a=new URL(window.location.href);a.searchParams.set("bg",t??"cycle"),window.history.replaceState(null,"",a)},f=e>=0?D[e]:null,u=a??f?.mode??"seigaiha",h=f??I,g=f?{href:(0,d.L)(d.P[e]),subject:f.name}:{href:(0,m.E)("about"),subject:"応数研"};return(0,t.jsxs)(J,{children:[(0,t.jsx)(_,{mode:u,onReady:()=>o(!0)}),(0,t.jsxs)(C,{children:[(0,t.jsx)(q,{as:"p",children:"東京理科大学 応用数学研究部(応数研・OSK)は、数学・プログラミング・データサイエンス・統計・AIに取り組む部活(サークル)です。"}),(0,t.jsxs)("div",{"aria-hidden":"true",children:[(0,t.jsx)(X,{children:h.name}),(0,t.jsx)(G,{children:(0,t.jsx)(j,{word:h.phrase})}),(0,t.jsx)(O,{children:h.question},h.question),(0,t.jsx)(Y,{children:D.map((r,a)=>(0,t.jsx)(H,{"data-active":a===e,children:r.name.replace(/班$/,"")},r.mode))})]}),(0,t.jsxs)(K,{children:[(0,t.jsxs)($,{href:g.href,children:[(0,t.jsxs)("span",{className:"pc",children:[g.subject,"について"]}),"詳しくみる"]}),(0,t.jsx)(Z,{href:(0,m.E)("contact"),children:"ご連絡"})]})]}),l&&n&&(0,t.jsxs)(W,{"aria-label":"背景の比較用",children:[(0,t.jsx)(V,{type:"button","aria-pressed":null===a,onClick:()=>c(null,null),children:"巡回"}),D.map((e,r)=>(0,t.jsx)(V,{type:"button","aria-pressed":a===e.mode,onClick:()=>c(r,e.mode),children:e.motif},e.mode)),z.map(e=>(0,t.jsx)(V,{type:"button","aria-pressed":a===e.mode,onClick:()=>c(e.team,e.mode),children:e.motif},e.mode))]})]})}let B="rgba(255, 255, 255, 0.92)",C=(0,r.f)("div",{target:"e1p42bwd12"})("position:absolute;z-index:2;left:20px;right:20px;bottom:28px;color:",B,";animation:",v," ",1,"s ",u.W," ",0+1.5*.8,"s 1 normal both running;@media (min-width: 860px){left:48px;right:auto;bottom:48px;max-width:440px;}"),X=(0,r.f)("p",{target:"e1p42bwd11"})({name:"12r0o4m",styles:"margin:0 0 10px;font-size:14px;letter-spacing:0.2em;color:#7fd6ff"}),G=(0,r.f)("p",{target:"e1p42bwd10"})({name:"6gqpyc",styles:"margin:0 0 12px;font-family:'Hiragino Mincho ProN','Yu Mincho','YuMincho',serif;font-size:clamp(22px, 2.4vw, 32px);line-height:1.5;letter-spacing:0.08em;white-space:nowrap"}),O=(0,r.f)("p",{target:"e1p42bwd9"})("margin:0 0 20px;min-height:3.6em;font-size:15px;line-height:1.8;color:rgba(255, 255, 255, 0.78);animation:",v," 0.6s ",u.W," both;@media (max-width: 859px){font-size:14px;}@media (prefers-reduced-motion: reduce){animation:none;}"),q=(0,r.f)("span",{target:"e1p42bwd8"})({name:"14q40xi",styles:"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"}),Y=(0,r.f)("p",{target:"e1p42bwd7"})({name:"p21y2z",styles:"display:flex;flex-wrap:wrap;margin:0 0 24px;font-size:13px;line-height:1.9;color:rgba(255, 255, 255, 0.5);@media (max-width: 859px){display:none;}"}),H=(0,r.f)("span",{target:"e1p42bwd6"})({name:"1t8zctq",styles:"white-space:nowrap;transition:color 0.4s ease;&:not(:last-child)::after{content:'/';margin:0 0.5em;color:rgba(255, 255, 255, 0.3);}&[data-active='true']{color:#7fd6ff;}"}),W=(0,r.f)("div",{target:"e1p42bwd5"})({name:"13zzruo",styles:"position:absolute;z-index:3;top:12px;left:12px;display:flex;flex-wrap:wrap;gap:4px;max-width:calc(100% - 24px)"}),V=(0,r.f)("button",{target:"e1p42bwd4"})({name:"1ysr8wj",styles:"padding:4px 10px;font-size:12px;color:rgba(255, 255, 255, 0.7);background:rgba(10, 14, 22, 0.6);border:solid 1px rgba(127, 214, 255, 0.25);border-radius:999px;cursor:pointer;&[aria-pressed='true']{color:#0d0d12;background:#7fd6ff;border-color:#7fd6ff;}"}),K=(0,r.f)("div",{target:"e1p42bwd3"})({name:"1e7u0q3",styles:"display:flex;flex-wrap:wrap;gap:12px;a{white-space:nowrap;}"}),$=(0,r.f)(h.f,{target:"e1p42bwd2"})("white-space:nowrap;@media (max-width: 859px){.pc{display:none;}}padding:10px 28px;font-size:14px;letter-spacing:0.1em;color:#0d0d12;background:",B,";transition:background 0.2s ease;&:hover{background:#7fd6ff;}"),Z=(0,r.f)(h.f,{target:"e1p42bwd1"})("padding:9px 27px;font-size:14px;letter-spacing:0.1em;color:",B,";border:solid 1px rgba(255, 255, 255, 0.4);transition:border-color 0.2s ease,color 0.2s ease;&:hover{color:#7fd6ff;border-color:#7fd6ff;}@media (max-width: 859px){display:none;}"),J=(0,r.f)("div",{target:"e1p42bwd0"})({name:"ssw7v5",styles:"width:100%;height:100%;overflow:hidden;position:relative;box-sizing:border-box;background:#0d0d12"});var Q=e.i(58678),ee=e.i(48731);let et={"@context":"https://schema.org","@type":"Organization",name:"応用数学研究部",alternateName:["応数研","OSK","東京理科大学 応用数学研究部"],url:"https://oskt.us",logo:"https://oskt.us/images/og.jpg",foundingDate:"1958",description:"東京理科大学の部活動(Ⅰ部研究会)。数学・プログラミング・データサイエンス・統計・AIを扱い、機械学習、数理統計、競技プログラミング、コンピュータサイエンス、3DCG、Web・アプリ開発の班で活動する。",parentOrganization:{"@type":"CollegeOrUniversity",name:"東京理科大学",url:"https://www.tus.ac.jp/"},location:{"@type":"Place",name:`東京理科大学 ${ee.f.clubroom}(部室)`},knowsAbout:["応用数学","機械学習","データサイエンス","統計学","統計検定","競技プログラミング","ICPC","AtCoder","コンピュータサイエンス","型理論","定理証明 Lean","3DCG","Unity","Blender","Webアプリ開発"],email:ee.f.mail,sameAs:[`https://x.com/${ee.f.twitterId}`,"https://github.com/TUS-OSK"]};function er(){return(0,t.jsx)(Q.default,{children:(0,t.jsx)("script",{type:"application/ld+json",dangerouslySetInnerHTML:{__html:JSON.stringify(et)}})})}function ea({first:e,photos:r}){let a=r.length+1,[i,n]=(0,p.useState)(0),[o,l]=(0,p.useState)(!1);(0,p.useEffect)(()=>{if(o||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;let e=window.setTimeout(()=>{document.hidden||n(e=>(e+1)%a)},0===i?2e4:6e3);return()=>window.clearTimeout(e)},[i,o,a]);let s=e=>n((e+a)%a);return(0,t.jsxs)(ei,{children:[(0,t.jsxs)(en,{"aria-roledescription":"スライド","aria-label":"応用数学研究部の紹介と活動の様子",onMouseEnter:()=>l(!0),onMouseLeave:()=>l(!1),onFocus:()=>l(!0),onBlur:()=>l(!1),children:[(0,t.jsx)(eo,{"data-active":0===i,"aria-hidden":0!==i,children:e}),r.map((e,r)=>{let a,n=(a=e.team,d.P.find(e=>e.id===a)),o=i===r+1;return(0,t.jsxs)(eo,{"data-active":o,"aria-hidden":!o,children:[(0,t.jsx)("img",{src:(0,x.v)(e.src),alt:e.alt,loading:"lazy",decoding:"async"}),n&&(0,t.jsxs)(el,{href:(0,d.L)(n),tabIndex:o?void 0:-1,children:[n.name," →"]})]},e.src)}),(0,t.jsx)(es,{type:"button","data-side":"prev","aria-label":"前へ",onClick:()=>s(i-1),children:"‹"}),(0,t.jsx)(es,{type:"button","data-side":"next","aria-label":"次へ",onClick:()=>s(i+1),children:"›"})]}),(0,t.jsx)(ec,{children:Array.from({length:a},(e,r)=>(0,t.jsx)(ed,{type:"button","aria-label":`${r+1}枚目`,"aria-current":r===i,onClick:()=>s(r)},r))})]})}let ei=(0,r.f)("div",{target:"ezz3w5z6"})("box-sizing:border-box;max-width:",f.h.page,";margin:0 auto;padding:24px 24px 0;",f.A.sp,"{padding:0;}"),en=(0,r.f)("div",{target:"ezz3w5z5"})("position:relative;height:clamp(440px, 52vw, 600px);overflow:hidden;background:#0d0d12;",f.A.sp,"{height:560px;}"),eo=(0,r.f)("div",{target:"ezz3w5z4"})("position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity 0.6s ",f.J,",visibility 0s linear 0.6s;&[data-active='true']{opacity:1;visibility:visible;transition:opacity 0.6s ",f.J,";}&>img{width:100%;height:100%;object-fit:cover;display:block;}"),el=(0,r.f)(h.f,{target:"ezz3w5z3"})("position:absolute;left:16px;bottom:16px;padding:6px 12px;font-size:",f.o.sm,";color:",f.B.ink,";background:rgba(13, 13, 18, 0.75);&:hover{color:",f.B.accent,";}"),es=(0,r.f)("button",{target:"ezz3w5z2"})({name:"1uz3xd5",styles:"position:absolute;z-index:3;top:50%;transform:translateY(-50%);width:40px;height:56px;font-size:28px;line-height:1;color:rgba(255, 255, 255, 0.8);background:rgba(13, 13, 18, 0.4);border:none;cursor:pointer;&[data-side='prev']{left:0;}&[data-side='next']{right:0;}&:hover{background:rgba(13, 13, 18, 0.7);}"}),ec=(0,r.f)("div",{target:"ezz3w5z1"})({name:"eq7ap5",styles:"display:flex;justify-content:center;gap:8px;padding:12px 0 0"}),ed=(0,r.f)("button",{target:"ezz3w5z0"})("width:8px;height:8px;padding:0;border:none;border-radius:50%;background:",f.B.lineStrong,";cursor:pointer;&[aria-current='true']{background:",f.B.ink,";}");function ef({club:e,flow:r,news:f}){let u=[...f].sort((e,t)=>(0,a.f)(e.date,t.date)).slice(0,5);return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(i.r,{}),(0,t.jsx)(er,{}),(0,t.jsxs)(s.f,{children:[(0,t.jsx)(ea,{first:(0,t.jsx)(N,{}),photos:c.q}),(0,t.jsx)(eu,{"aria-labelledby":"intro-title",children:(0,t.jsxs)(o.t,{children:[(0,t.jsx)(eh,{id:"intro-title",children:"数学とプログラミングの部活です"}),(0,t.jsx)(em,{children:e.caption}),(0,t.jsxs)(l.A,{children:[(0,t.jsx)(l.U,{href:"/about",children:"応数研とは"}),(0,t.jsx)(l.U,{href:"/teams",variant:"secondary",children:"班とプロジェクト"})]})]})}),(0,t.jsx)(o.Z,{id:"facts",label:"Basics",title:"はじめての方へ",tone:"surface",children:(0,t.jsx)(n.L,{facts:e.facts,extra:{活動日:(0,t.jsx)(n.B,{})}})}),(0,t.jsx)(o.Z,{id:"teams",label:"Teams",title:"班とプロジェクト",lead:"気になる班から、のぞいてみてくださいね。いくつ掛け持ちしても、新しく始めても大丈夫です！",children:(0,t.jsx)(n.K,{teams:d.P})}),(0,t.jsxs)(o.Z,{id:"flow",label:"Every year",title:"1年の流れ",narrow:!0,children:[(0,t.jsx)(n.M,{items:r}),(0,t.jsx)(l.A,{style:{marginTop:24},children:(0,t.jsx)(l.U,{href:"/schedule",variant:"text",children:"年間スケジュール"})})]}),(0,t.jsxs)(o.Z,{id:"news",label:"News",title:"お知らせ",narrow:!0,children:[(0,t.jsx)(n.d,{items:u}),(0,t.jsx)(l.A,{style:{marginTop:24},children:(0,t.jsx)(l.U,{href:"/news",variant:"text",children:"ニュースをすべて見る"})})]}),(0,t.jsx)(ep,{"aria-labelledby":"join-title",children:(0,t.jsxs)(o.t,{narrow:!0,children:[(0,t.jsx)(ex,{id:"join-title",children:"見学はいつでもどうぞ"}),(0,t.jsx)(eg,{children:"Discord サーバーに入るだけで見学できます。勉強会の様子を見たり、気になることを部員に聞いたりできます。入部するかどうかは、そのあとゆっくり決めてくださいね。"}),(0,t.jsxs)(l.A,{children:[(0,t.jsx)(l.U,{href:"/pay",children:"入部・見学"}),(0,t.jsx)(l.U,{href:"/faq",variant:"secondary",children:"よくある質問"})]})]})})]})]})}let eu=(0,r.f)("section",{target:"e1xgym185"})("padding:",f.z.xxl," 0 ",f.z.xl,";",f.A.sp,"{padding:",f.z.xl," 0 ",f.z.lg,";}"),eh=(0,r.f)("h2",{target:"e1xgym184"})("margin:0 0 ",f.z.md,";font-family:",f.e.serif,";font-weight:600;font-size:",f.o.xxl,";line-height:1.4;"),em=(0,r.f)("p",{target:"e1xgym183"})("margin:0 0 ",f.z.lg,";max-width:40em;color:",f.B.inkMuted,";line-height:2.1;"),ep=(0,r.f)("section",{target:"e1xgym182"})("padding:",f.z.xxl," 0;text-align:left;border-top:solid 1px ",f.B.line,";"),ex=(0,r.f)("h2",{target:"e1xgym181"})("margin:0 0 ",f.z.sm,";font-family:",f.e.serif,";font-weight:600;font-size:",f.o.xl,";"),eg=(0,r.f)("p",{target:"e1xgym180"})("margin:0 0 ",f.z.lg,";color:",f.B.inkMuted,";line-height:2;");var ev=e.i(71949);e.s(["__N_SSG",0,!0,"default",0,function({club:e,flow:r,news:a}){return(0,t.jsx)(ef,{club:e,flow:r,news:(0,ev.toNewsItems)(a)})}],43181)}]);