(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,19675,(e,t,r)=>{(window.__NEXT_P=window.__NEXT_P||[]).push(["/",()=>e.r(43181)]),t.hot&&t.hot.dispose(function(){window.__NEXT_P.push(["/"])})},43181,e=>{"use strict";var t=e.i(91398),r=e.i(13299),i=e.i(34991),a=e.i(66706),n=e.i(23957),o=e.i(43770),l=e.i(83817),s=e.i(62251),c=e.i(15004),d=e.i(27035),u=e.i(91788),f=e.i(54097);let h=96,m=(e,t)=>(t+h)%h*h+(e+h)%h,x=h*h,p={full:0,background:1,ink:2},g=["gd","ant","ising","life","seigaiha","tropical"],v=e=>"gd-smooth"===e?0:g.indexOf(e),y=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0., 1.); }`,E=`#version 300 es
precision highp float;
uniform sampler2D uA, uB, uS, uT, uR, uLife, uAnt, uIs, uH, uGT;
uniform vec2 uRes, uLight, uPar;
uniform vec4 uRect;
uniform float uTime, uDpr, uFade;
uniform int uMode0, uMode1, uLayer;
out vec4 o;

const vec3 BG = vec3(.05, .05, .07);
const vec3 SHADOW = vec3(.20, .21, .26), LIT = vec3(1., 1., 1.02);
const vec3 LINE = vec3(.28, .78, 1.);
const vec3 SPARK = vec3(.55, .95, 1.);
const float TILT = 1.05;           // 背景面の傾き tan(θ)。θ≈46\xb0で上ほど遠い
const float SOFT_PAD = .4;
const float CYCLE = 22.;
const float GRID = ${h}.;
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
  // 背景だけを描くとき(uLayer == 1)は字が無いので、字の周りの明るさ・影もつけない
  float inkOn = uLayer == 1 ? 0. : 1.;
  nearInk = mix(.8, nearInk, inkOn);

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
  col += vec3(.05, .17, .27) * texture(uS, softUv).g * .8 * inkOn;
  // 光の軌跡は字から離れても見えるよう、近さによる減衰をかけずに足す
  col += pat * fog * nearInk * .55 + spark * mix(1., .35, smoothstep(.85, 2.6, t));
  // 遠い面に落ちる影。光と反対側へ大きくずれる
  vec2 castUv = (inkUv + uLight * vec2(.05, .035) + SOFT_PAD) / (1. + 2. * SOFT_PAD);
  col *= 1. - .78 * clamp(texture(uS, castUv).r * 1.5, 0., 1.) * inkOn;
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
  if (uLayer == 1) m = 0.;
  // 墨だけを描くとき(uLayer == 2)は背景を透明にして、ページの上に字だけを置く
  o = uLayer == 2 ? vec4(ink * m, m) : vec4(mix(color, ink, m), 1.);
}`,T=e=>new Promise((t,r)=>{let i=new Image;i.onload=()=>t(i),i.onerror=r,i.src=e}),A="/images/hero/ink_static.webp";function w({mode:e,onReady:r,layer:i}){let a=(0,u.useRef)(null),n=(0,u.useRef)(null),o=(0,u.useRef)(null),l=(0,u.useRef)(e),s=(0,u.useRef)(r),[c,d]=(0,u.useState)(!1);return(0,u.useEffect)(()=>{let e=a.current,t=n.current;if(!e||!t)return;let r=function({canvas:e,frame:t,textures:r,mode:i,onReady:a,layer:n="full"}){let o={setMode:()=>void 0,destroy:()=>void 0},l=e.getContext("webgl2",{antialias:!1,alpha:"ink"===n,powerPreference:"low-power"});if(!l)return o;let s=window.matchMedia("(prefers-reduced-motion: reduce)").matches,c=!1,d=0,u=null,f=!0,g=i,A=i,w=-1/0,R=(e,t)=>{let r=l.createShader(e);return l.shaderSource(r,t),l.compileShader(r),l.getShaderParameter(r,l.COMPILE_STATUS)||console.error(l.getShaderInfoLog(r)),r},b=l.createProgram();if(l.attachShader(b,R(l.VERTEX_SHADER,y)),l.attachShader(b,R(l.FRAGMENT_SHADER,E)),l.linkProgram(b),!l.getProgramParameter(b,l.LINK_STATUS))return o;l.useProgram(b),l.bindBuffer(l.ARRAY_BUFFER,l.createBuffer()),l.bufferData(l.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),l.STATIC_DRAW);let M=l.getAttribLocation(b,"a");l.enableVertexAttribArray(M),l.vertexAttribPointer(M,2,l.FLOAT,!1,0,0);let _=l.getExtension("EXT_texture_filter_anisotropic");l.pixelStorei(l.UNPACK_ALIGNMENT,1);let L=(e,t,r,i)=>{l.activeTexture(l.TEXTURE0+e),l.bindTexture(l.TEXTURE_2D,l.createTexture()),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,r),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,r===l.NEAREST?l.NEAREST:l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,i),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,i),l.uniform1i(l.getUniformLocation(b,t),e)},U=(e,t,r,i,a=!0)=>{L(e,i,a?l.LINEAR_MIPMAP_LINEAR:l.NEAREST,r),l.pixelStorei(l.UNPACK_COLORSPACE_CONVERSION_WEBGL,l.NONE),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,t),a&&l.generateMipmap(l.TEXTURE_2D),_&&a&&r===l.REPEAT&&l.texParameterf(l.TEXTURE_2D,_.TEXTURE_MAX_ANISOTROPY_EXT,8)},k=(e,t,r)=>{L(e,t,r,l.REPEAT),l.texImage2D(l.TEXTURE_2D,0,l.R8,1,1,0,l.RED,l.UNSIGNED_BYTE,new Uint8Array(1))};k(5,"uLife",l.NEAREST),k(6,"uAnt",l.NEAREST),k(7,"uIs",l.NEAREST),k(8,"uH",l.LINEAR),k(9,"uGT",l.LINEAR);let S=(e,t,r=h)=>{let i=!1;return a=>{let n=t(a);l.activeTexture(l.TEXTURE0+e),i?l.texSubImage2D(l.TEXTURE_2D,0,0,0,r,r,l.RG,l.UNSIGNED_BYTE,n):l.texImage2D(l.TEXTURE_2D,0,l.RG8,r,r,0,l.RG,l.UNSIGNED_BYTE,n),i=!0}},j=null,P=e=>{let t=function(e){let t=(e,t)=>{let r=t,i=Array.from({length:e*e},()=>{let e=(r=1664525*r+0x3c6ef35f>>>0)/0x100000000*Math.PI*2;return[Math.cos(e),Math.sin(e)]}),a=e=>e*e*e*(e*(6*e-15)+10);return(t,r)=>{let n=Math.floor(t),o=Math.floor(r),l=t-n,s=r-o,c=(t,r,a,n)=>{let o=i[(r%e+e)%e*e+(t%e+e)%e];return o[0]*a+o[1]*n},d=a(l),u=a(s),f=c(n,o,l,s)+d*(c(n+1,o,l-1,s)-c(n,o,l,s));return f+u*(c(n,o+1,l,s-1)+d*(c(n+1,o+1,l-1,s-1)-c(n,o+1,l,s-1))-f)}},r=[t(4,11),t(8,23),t(16,37)],i=new Float32Array(65536),a=1/0,n=-1/0;for(let e=0;e<256;e++)for(let t=0;t<256;t++){let o=t/256,l=e/256,s=r[0](4*o,4*l)+.45*r[1](8*o,8*l)+.15*r[2](16*o,16*l);i[256*e+t]=s,a=Math.min(a,s),n=Math.max(n,s)}for(let e=0;e<65536;e++)i[e]=(i[e]-a)/(n-a);let o=(e,t)=>{let r=(e%1+1)%1*256-.5,a=(t%1+1)%1*256-.5,n=Math.floor(r),o=Math.floor(a),l=r-n,s=a-o,c=(e,t)=>i[(t+256)%256*256+(e+256)%256];return(c(n,o)*(1-l)+c(n+1,o)*l)*(1-s)+(c(n,o+1)*(1-l)+c(n+1,o+1)*l)*s},l=1/256,s=(e,t)=>[(o(e+l,t)-o(e-l,t))/(2*l),(o(e,t+l)-o(e,t-l))/(2*l)],c=()=>({x:Math.random(),y:Math.random(),vx:0,vy:0,still:0,age:0,clock:0,target:null}),d=Array.from({length:"step"===e?14:18},c);return{height:i,update(t){let r=[];if("smooth"===e){let e=60*t;for(let i=0;i<d.length;i++){let a=d[i],[n,o]=s(a.x,a.y),l=Math.pow(.93,e);a.vx=a.vx*l-22e-6*n*e,a.vy=a.vy*l-22e-6*o*e,r.push(a.x,a.y,a.x+a.vx,a.y+a.vy,.6,.7),a.x+=a.vx,a.y+=a.vy,a.age+=t,a.still=4e-5>Math.hypot(a.vx,a.vy)?a.still+t:0,(a.still>1.6||a.age>22)&&(d[i]=c())}return{segments:r,decay:Math.pow(.992,e)}}for(let e=0;e<d.length;e++){let i=d[e];if(i.age+=t,!i.target){let[e,t]=s(i.x,i.y);i.vx=.55*i.vx-.0045*e,i.vy=.55*i.vy-.0045*t,i.target={x0:i.x,y0:i.y,x1:i.x+i.vx,y1:i.y+i.vy},i.clock=0}let a=i.target,n=e=>1-Math.pow(1-Math.min(1,e),3),o=n(i.clock/.3);i.clock+=t;let l=n(i.clock/.3);r.push(a.x0+(a.x1-a.x0)*o,a.y0+(a.y1-a.y0)*o,a.x0+(a.x1-a.x0)*l,a.y0+(a.y1-a.y0)*l,.6,.55),i.clock>=.3&&(i.x=a.x1,i.y=a.y1,r.push(i.x,i.y,i.x,i.y,1.4,.8),i.target=null,i.still=.0025>Math.hypot(i.vx,i.vy)?i.still+1:0,(i.still>4||i.age>30)&&(d[e]=c()))}return{segments:r,decay:Math.pow(.985,60*t)}}}}(e);return l.activeTexture(l.TEXTURE8),l.texImage2D(l.TEXTURE_2D,0,l.R16F,256,256,0,l.RED,l.FLOAT,t.height),j??=(()=>{let e=(e,t)=>{let r=l.createProgram();return l.attachShader(r,R(l.VERTEX_SHADER,e)),l.attachShader(r,R(l.FRAGMENT_SHADER,t)),l.linkProgram(r),r},t=e(y,`#version 300 es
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
}`),i=[0,1].map(()=>{let e=l.createTexture();return l.activeTexture(l.TEXTURE10),l.bindTexture(l.TEXTURE_2D,e),l.texImage2D(l.TEXTURE_2D,0,l.RGBA8,1024,1024,0,l.RGBA,l.UNSIGNED_BYTE,null),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.REPEAT),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.REPEAT),e}),a=i.map(e=>{let t=l.createFramebuffer();return l.bindFramebuffer(l.FRAMEBUFFER,t),l.framebufferTexture2D(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,e,0),l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT),t}),n=l.createVertexArray();l.bindVertexArray(n);let o=l.createBuffer();l.bindBuffer(l.ARRAY_BUFFER,o),l.bufferData(l.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),l.STATIC_DRAW);let s=l.getAttribLocation(t,"a");l.enableVertexAttribArray(s),l.vertexAttribPointer(s,2,l.FLOAT,!1,0,0);let c=l.createVertexArray();l.bindVertexArray(c);let d=l.createBuffer();for(let[e,t,i]of(l.bindBuffer(l.ARRAY_BUFFER,d),[["aPos",2,0],["aSeg",4,2],["aStyle",2,6]])){let a=l.getAttribLocation(r,e);l.enableVertexAttribArray(a),l.vertexAttribPointer(a,t,l.FLOAT,!1,32,4*i)}l.bindVertexArray(null);let u=0;return(e,o)=>{let s=1-u;l.bindFramebuffer(l.FRAMEBUFFER,a[s]),l.viewport(0,0,1024,1024),l.useProgram(t),l.bindVertexArray(n),l.activeTexture(l.TEXTURE10),l.bindTexture(l.TEXTURE_2D,i[u]),l.uniform1i(l.getUniformLocation(t,"uPrev"),10),l.uniform1f(l.getUniformLocation(t,"uDecay"),o),l.drawArrays(l.TRIANGLES,0,3);let f=[];for(let t=0;t<e.length;t+=6){let[r,i,a,n,o,l]=e.slice(t,t+6),s=Math.floor(r),c=Math.floor(i),d=(r-s)*1024,u=(i-c)*1024,h=(a-s)*1024,m=(n-c)*1024,x=o+2;for(let e of[-1024,0,1024])for(let t of[-1024,0,1024]){let r=Math.min(d,h)+e-x,i=Math.max(d,h)+e+x,a=Math.min(u,m)+t-x,n=Math.max(u,m)+t+x;if(i<0||r>1024||n<0||a>1024)continue;let s=[d+e,u+t,h+e,m+t,o,l];for(let[e,t]of[[r,a],[i,a],[r,n],[r,n],[i,a],[i,n]])f.push(e,t,...s)}}f.length&&(l.useProgram(r),l.bindVertexArray(c),l.bindBuffer(l.ARRAY_BUFFER,d),l.bufferData(l.ARRAY_BUFFER,new Float32Array(f),l.DYNAMIC_DRAW),l.enable(l.BLEND),l.blendEquation(l.MAX),l.drawArrays(l.TRIANGLES,0,f.length/8),l.disable(l.BLEND)),u=s,l.activeTexture(l.TEXTURE9),l.bindTexture(l.TEXTURE_2D,i[u])}})(),e=>{let{segments:r,decay:i}=t.update(e);j?.(r,i)}},F={life:()=>S(5,function(){let e=new Uint8Array(x),t=new Float32Array(x),r=new Float32Array(x),i=new Uint8Array(2*x),a=0,n=0;for(let r=0;r<x;r++)t[r]=e[r]=+(.2>Math.random());let o=()=>{let t=new Uint8Array(x),i=0;for(let a=0;a<h;a++)for(let n=0;n<h;n++){let o=0;for(let t=-1;t<=1;t++)for(let r=-1;r<=1;r++)(r||t)&&(o+=e[m(n+r,a+t)]);let l=a*h+n,s=3===o||2===o&&e[l]?1:0;s&&!e[l]&&(r[l]=1),t[l]=s,i+=s}e=t,n++,(i<.03*x||n%45==0)&&(t=>{let r=Math.floor(Math.random()*h),i=Math.floor(Math.random()*h);for(let[a,n]of t)e[m(r+a,i+n)]=1})(.5>Math.random()?[[1,0],[2,1],[0,2],[1,2],[2,2]]:[[1,0],[2,0],[0,1],[1,1],[1,2]])};return{update(n){a+=n;for(let e=0;a>=.9&&e<5;e++)a-=.9,o();let l=1-Math.exp(-(3*n)),s=Math.exp(-(1.5*n));for(let a=0;a<x;a++)t[a]+=(e[a]-t[a])*l,r[a]*=s,i[2*a]=255*t[a],i[2*a+1]=255*Math.min(1,.7*r[a]);return i}}}().update),ant:()=>{let e=performance.now()/1e3;return S(6,function(e=[0,0],t=0,r=!1){let i=[-1,1,1,1,1,1,-1,-1,-1,1,1,1,1,-1,1,-1,1,-1,1,-1,1,1,-1,1,-1,-1,1,1,-1,1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,1,-1,-1,1,1,-1,1,1,-1,-1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,-1,1,-1,-1,-1,1,-1,1,-1,1,-1,1,-1,1,1,1,1,1,-1,1,-1,-1,1,-1,-1,-1,1,1,-1,1,-1,-1,-1,-1,1,-1,1,1,1,-1,-1,1,1,1,-1,1,-1,1,1,-1,-1,1,1,-1,1,-1,-1,-1,-1,1,1,-1,-1],a=(e,t)=>(t+192)%192*192+(e+192)%192,n=e=>e?.1+.9*Math.min(1,Math.max(0,(e-2)/28)):0,o=new Uint8Array(36864),l=new Float32Array(36864),s=new Uint8Array(73728),c={x:0,y:0,d:0},d=0,u=0,f=0,h=0,m=()=>{o.fill(0),d=0,u=0,f=0;let t=e=>(Math.floor(e)%192+192)%192;Object.assign(c,{x:t(e[0]),y:t(e[1]),d:0})},x=()=>{let e=a(c.x,c.y);c.d=(c.d+i[o[e]]+4)%4,o[e]=(o[e]+1)%i.length,c.x=(c.x+[0,1,0,-1][c.d]+192)%192,c.y=(c.y+[-1,0,1,0][c.d]+192)%192,d++};return m(),{update(e){if(e>0)if((h+=e)<t);else if(d<23e4){u+=60*e;let t=Math.min(23e4-d,Math.ceil(16*u*e*60));for(let e=0;e<t;e++)x()}else(f+=e)>2.5&&m();else if(r)for(;d<23e4;)x();let i=e>0?1-Math.exp(-(12*e)):1;for(let e=0;e<36864;e++)l[e]+=(n(o[e])-l[e])*i,s[2*e]=255*l[e],s[2*e+1]=0;return s[2*a(c.x,c.y)+1]=255,s}}}([(-.19+.0035*e)*150,(.06+.0018*e)*150],.9,s).update,192)},ising:()=>S(7,function(){let e=new Int8Array(x),t=new Int8Array(x),r=new Float32Array(x),i=new Float32Array(x),a=new Uint8Array(2*x);e.fill(1),t.fill(-1);for(let r=0;r<7;r++){let r=Math.random()*h,i=Math.random()*h,a=6+12*Math.random();for(let n=0;n<h;n++)for(let o=0;o<h;o++){let l=Math.min(Math.abs(o-r),h-Math.abs(o-r)),s=Math.min(Math.abs(n-i),h-Math.abs(n-i));l*l+s*s<a*a&&(e[n*h+o]=-1,t[n*h+o]=1)}}for(let a=0;a<x;a++)r[a]=(1+e[a])/2,i[a]=(1+t[a])/2;let n=0;return{update(o){for(n+=9e3*o;n>=1;n--){let r=Math.floor(Math.random()*h),i=Math.floor(Math.random()*h),a=i*h+r;if(.5>Math.random()){let n=t[a]+t[m(r,i-1)]+t[m(r-1,i)],o=-2*e[a]*n;(o<=0||Math.random()<Math.exp(-o/1.05))&&(e[a]=-e[a])}else{let n=e[a]+e[m(r,i+1)]+e[m(r+1,i)],o=-2*t[a]*n;(o<=0||Math.random()<Math.exp(-o/1.05))&&(t[a]=-t[a])}}let l=1-Math.exp(-(2.5*o));for(let n=0;n<x;n++)r[n]+=((1+e[n])/2-r[n])*l,i[n]+=((1+t[n])/2-i[n])*l,a[2*n]=255*r[n],a[2*n+1]=255*i[n];return a}}}().update),gd:()=>P("step"),"gd-smooth":()=>P("smooth"),seigaiha:null,tropical:null},z={},D=(e,t)=>{let r=F[e];r&&(z[e]??=r())(t)},I={x:-.6,y:-.7,tx:-.6,ty:-.7},N={x:0,y:0,tx:0,ty:0},B=-1/0,X=e=>{if("mouse"!==e.pointerType)return;let r=t.getBoundingClientRect(),i=e=>Math.max(-1.8,Math.min(1.8,e));I.tx=i((e.clientX-(r.left+r.width/2))/(r.height/2)),I.ty=i((e.clientY-(r.top+r.height/2))/(r.height/2)),N.tx=e.clientX/window.innerWidth*2-1,N.ty=e.clientY/window.innerHeight*2-1,B=performance.now()},C={x:0,y:0,ready:!1},O=e=>{if(null===e.beta||null===e.gamma)return;let t=(window.screen.orientation?.angle??0)%360,[r,i]=90===t?[e.beta,-e.gamma]:270===t||-90===t?[-e.beta,e.gamma]:[e.gamma,e.beta];C.ready||Object.assign(C,{x:r,y:i,ready:!0}),C.x+=(r-C.x)*.004,C.y+=(i-C.y)*.004;let a=r-C.x,n=i-C.y,o=(e,t)=>Math.max(-t,Math.min(t,e));I.tx=o(-.6+a/22,1.8),I.ty=o(-.7+n/22,1.8),N.tx=o(a/30,1),N.ty=o(n/30,1),B=performance.now()},G=window.DeviceOrientationEvent,q=()=>window.addEventListener("deviceorientation",O,{passive:!0}),Y=()=>{document.removeEventListener("click",Y,!0),document.removeEventListener("touchend",Y,!0),G?.requestPermission?.().then(e=>"granted"===e&&q()).catch(()=>void 0)},H=()=>{l.useProgram(b);let r=Math.min(window.devicePixelRatio||1,2),i=e.getBoundingClientRect();e.width=Math.max(1,Math.round(i.width*r)),e.height=Math.max(1,Math.round(i.height*r)),l.viewport(0,0,e.width,e.height);let a=t.getBoundingClientRect();l.uniform2f(l.getUniformLocation(b,"uRes"),e.width,e.height),l.uniform1f(l.getUniformLocation(b,"uDpr"),r),l.uniform4f(l.getUniformLocation(b,"uRect"),(a.left-i.left)*r,(a.top-i.top)*r,a.width*r,a.height*r),u?.()},V=new ResizeObserver(H),W=e=>{let t=Math.min(1,Math.max(0,(e-w)/1e3/.9));return t*t*(3-2*t)},K=t=>{l.bindFramebuffer(l.FRAMEBUFFER,null),l.useProgram(b),l.bindVertexArray(null),l.viewport(0,0,e.width,e.height),l.uniform1f(l.getUniformLocation(b,"uTime"),t/1e3),l.uniform2f(l.getUniformLocation(b,"uLight"),I.x,I.y),l.uniform2f(l.getUniformLocation(b,"uPar"),N.x,N.y),l.uniform1i(l.getUniformLocation(b,"uMode0"),v(A)),l.uniform1i(l.getUniformLocation(b,"uMode1"),v(g)),l.uniform1f(l.getUniformLocation(b,"uFade"),W(t)),l.uniform1i(l.getUniformLocation(b,"uLayer"),p[n]),l.drawArrays(l.TRIANGLES,0,3)},Z=performance.now(),$=e=>{if(d=0,c||!f||document.hidden)return;let t=Math.min(.1,(e-Z)/1e3);if(Z=e,e-B>2500){let t=e/1e3;I.tx=-.55+.45*Math.sin(.23*t),I.ty=-.6+.35*Math.cos(.31*t),N.tx=0,N.ty=0}let r=1-Math.exp(-(5*t));I.x+=(I.tx-I.x)*r,I.y+=(I.ty-I.y)*r,N.x+=(N.tx-N.x)*r,N.y+=(N.ty-N.y)*r,"ink"!==n&&(D(g,t),A!==g&&1>W(e)&&D(A,t)),K(e),d=requestAnimationFrame($)},J=()=>{d||c||s||!u||(Z=performance.now(),d=requestAnimationFrame($))},Q=new IntersectionObserver(([e])=>{(f=e.isIntersecting)&&J()}),ee=()=>{document.hidden||J()},et=t=>{t.preventDefault(),c=!0,e.style.display="none"};return e.addEventListener("webglcontextlost",et),Promise.all([r.inkA,r.inkB,r.soft,r.tropical,r.trails].map(T)).then(([r,i,n,o,d])=>{c||(U(0,r,l.CLAMP_TO_EDGE,"uA"),U(1,i,l.CLAMP_TO_EDGE,"uB"),U(2,n,l.CLAMP_TO_EDGE,"uS"),U(3,o,l.REPEAT,"uT"),U(4,d,l.REPEAT,"uR",!1),u=()=>{D(g,0),K(s?0:performance.now())},H(),V.observe(e),V.observe(t),Q.observe(e),window.addEventListener("pointermove",X,{passive:!0}),document.addEventListener("visibilitychange",ee),G&&!s&&("function"==typeof G.requestPermission?(document.addEventListener("click",Y,!0),document.addEventListener("touchend",Y,!0)):q()),u(),J(),a())}).catch(()=>void 0),{setMode(e){if(e===g)return;"ant"===e&&delete z.ant;let t=performance.now();W(t)>=.5&&(A=g),g=e,w=s?-1/0:t,u?.()},destroy(){c=!0,d&&cancelAnimationFrame(d),V.disconnect(),Q.disconnect(),window.removeEventListener("pointermove",X),window.removeEventListener("deviceorientation",O),document.removeEventListener("click",Y,!0),document.removeEventListener("touchend",Y,!0),document.removeEventListener("visibilitychange",ee),e.removeEventListener("webglcontextlost",et)}}}({canvas:e,frame:t,mode:l.current,layer:i,textures:{inkA:(0,f.v)("/images/hero/ink_a.webp"),inkB:(0,f.v)("/images/hero/ink_b.webp"),soft:(0,f.v)("/images/hero/ink_soft.webp"),tropical:(0,f.v)("/images/hero/tropical.webp"),trails:(0,f.v)("/images/hero/trails.webp")},onReady:()=>{d(!0),s.current?.()}});return o.current=r,()=>r.destroy()},[]),(0,u.useEffect)(()=>{l.current=e,o.current?.setMode(e)},[e]),(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(R,{ref:a,"data-ready":c,"aria-hidden":"true"}),"ink"===i?(0,t.jsx)(b,{ref:n,src:(0,f.v)(A),alt:"応用数学研究部","data-ready":c}):(0,t.jsx)(M,{ref:n,src:(0,f.v)(A),alt:"","aria-hidden":"true"})]})}let R=(0,r.f)("canvas",{target:"e15rgzkp2"})({name:"n6t5nk",styles:"position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity 1.2s ease;&[data-ready='true']{opacity:1;}"}),b=(0,r.f)("img",{target:"e15rgzkp1"})({name:"1osy6u2",styles:"position:absolute;z-index:1;display:block;aspect-ratio:1214/1843;top:0;left:50%;transform:translateX(-50%);height:100%;transition:opacity 1.2s ease;&[data-ready='true']{opacity:0;}"}),M=(0,r.f)(b,{target:"e15rgzkp0"})({name:"6dhm9o",styles:"visibility:hidden"});var _=e.i(58678),L=e.i(48731);let U={"@context":"https://schema.org","@type":"Organization",name:"応用数学研究部",alternateName:["応数研","OSK","東京理科大学 応用数学研究部"],url:"https://oskt.us",logo:"https://oskt.us/images/og.jpg",foundingDate:"1958",description:"東京理科大学の部活動(Ⅰ部研究会)。数学・プログラミング・データサイエンス・統計・AIを扱い、機械学習、数理統計、競技プログラミング、コンピュータサイエンス、3DCG、Web・アプリ開発の班で活動する。",parentOrganization:{"@type":"CollegeOrUniversity",name:"東京理科大学",url:"https://www.tus.ac.jp/"},location:{"@type":"Place",name:`東京理科大学 ${L.f.clubroom}(部室)`},knowsAbout:["応用数学","機械学習","データサイエンス","統計学","統計検定","競技プログラミング","ICPC","AtCoder","コンピュータサイエンス","型理論","定理証明 Lean","3DCG","Unity","Blender","Webアプリ開発"],email:L.f.mail,sameAs:[`https://x.com/${L.f.twitterId}`,"https://github.com/TUS-OSK"]};function k(){return(0,t.jsx)(_.default,{children:(0,t.jsx)("script",{type:"application/ld+json",dangerouslySetInnerHTML:{__html:JSON.stringify(U)}})})}var S=e.i(24666);function j({photo:e,side:r}){if(!e)return null;let i=c.P.find(t=>t.id===e.team);return(0,t.jsx)(o.t,{children:(0,t.jsxs)(P,{"data-side":r,children:[(0,t.jsx)("img",{src:(0,f.v)(e.src),alt:e.alt,width:e.width,height:e.height,loading:"lazy",decoding:"async"}),i&&(0,t.jsx)("figcaption",{children:(0,t.jsxs)(S.f,{href:(0,c.L)(i),children:[i.name,"の活動 →"]})})]})})}let P=(0,r.f)("figure",{target:"eaie2or0"})("margin:",d.z.lg," 0;width:62%;&[data-side='right']{margin-left:auto;}",d.A.sp,"{width:100%;margin:",d.z.md," 0;}img{display:block;width:100%;height:auto;max-height:440px;object-fit:cover;}figcaption{margin-top:",d.z.xs,";font-size:",d.o.sm,";a{color:",d.B.inkMuted,";&:hover{color:",d.B.accent,";}}}");var F=e.i(75097),z=e.i(83958);let D=c.P.map(e=>({name:e.name,phrase:e.phrase,question:e.question,mode:e.hero.mode,motif:e.hero.motif})),I=[{...{name:"東京理科大学 応用数学研究部",phrase:"数学を、つかってみる",question:"授業で習った数学は、どこで役に立つのでしょう？"},mode:"seigaiha",href:(0,z.E)("about"),more:"応数研について"},...D.map((e,t)=>{let r=c.P[t],i=(0,F.z)(r.id)[0];return{name:e.name,phrase:e.phrase,question:e.question,mode:e.mode,href:(0,c.L)(r),more:`${e.name}について`,...i?{photo:{src:i.src,alt:i.alt}}:{}}})],N=F.q.filter(e=>!I.some(t=>t.photo?.src===e.src));function B(){let e=I.length,[r,i]=(0,u.useState)(0),[a,n]=(0,u.useState)(!1);(0,u.useEffect)(()=>{if(a||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;let t=window.setTimeout(()=>{document.hidden||i(t=>(t+1)%e)},7e3);return()=>window.clearTimeout(t)},[r,a,e]);let o=t=>i((t+e)%e);return(0,t.jsxs)(C,{children:[(0,t.jsx)(Q,{as:"h1",children:"東京理科大学 応用数学研究部"}),(0,t.jsxs)(O,{"aria-roledescription":"スライド","aria-label":"部と班の紹介",onMouseEnter:()=>n(!0),onMouseLeave:()=>n(!1),onFocus:()=>n(!0),onBlur:()=>n(!1),children:[(0,t.jsx)(w,{layer:"background",mode:I[r].mode}),I.map((e,i)=>{let a=i===r;return(0,t.jsxs)(G,{"data-active":a,"aria-hidden":!a,children:[(0,t.jsxs)(q,{children:[(0,t.jsx)(Y,{children:e.name}),(0,t.jsx)(H,{children:e.phrase}),(0,t.jsx)(V,{children:e.question}),(0,t.jsxs)(W,{href:e.href,tabIndex:a?void 0:-1,children:[e.more,"詳しくみる"]})]}),e.photo&&(0,t.jsx)(K,{children:(0,t.jsx)("img",{src:(0,f.v)(e.photo.src),alt:e.photo.alt,loading:"lazy",decoding:"async"})})]},e.name)}),(0,t.jsx)(Z,{type:"button","data-side":"prev","aria-label":"前へ",onClick:()=>o(r-1),children:"‹"}),(0,t.jsx)(Z,{type:"button","data-side":"next","aria-label":"次へ",onClick:()=>o(r+1),children:"›"})]}),(0,t.jsx)($,{children:I.map((e,i)=>(0,t.jsx)(J,{type:"button","aria-label":e.name,"aria-current":i===r,onClick:()=>o(i)},e.name))})]})}let X="rgba(255, 255, 255, 0.92)",C=(0,r.f)("div",{target:"ezz3w5z12"})("box-sizing:border-box;max-width:",d.h.page,";margin:0 auto;padding:24px 24px 0;",d.A.sp,"{padding:0;}"),O=(0,r.f)("div",{target:"ezz3w5z11"})("position:relative;height:clamp(280px, 24vw, 360px);overflow:hidden;background:#0d0d12;",d.A.sp,"{height:480px;}"),G=(0,r.f)("div",{target:"ezz3w5z10"})("position:absolute;z-index:2;inset:0;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:40px;padding:0 72px;opacity:0;visibility:hidden;transition:opacity 0.6s ",d.J,",visibility 0s linear 0.6s;&[data-active='true']{opacity:1;visibility:visible;transition:opacity 0.6s ",d.J,";}",d.A.sp,"{grid-template-columns:1fr;grid-template-rows:1fr auto;align-items:end;gap:20px;padding:20px 20px 28px;}"),q=(0,r.f)("div",{target:"ezz3w5z9"})("color:",X,";",d.A.sp,"{order:2;}"),Y=(0,r.f)("p",{target:"ezz3w5z8"})("margin:0 0 8px;font-size:",d.o.sm,";color:",d.B.accent,";"),H=(0,r.f)("p",{target:"ezz3w5z7"})({name:"m868px",styles:"margin:0 0 12px;font-size:clamp(24px, 2.6vw, 34px);font-weight:600;line-height:1.4"}),V=(0,r.f)("p",{target:"ezz3w5z6"})("margin:0 0 24px;font-size:15px;line-height:1.8;color:rgba(255, 255, 255, 0.78);",d.A.sp,"{font-size:14px;margin-bottom:16px;}"),W=(0,r.f)(S.f,{target:"ezz3w5z5"})("display:inline-block;padding:10px 24px;font-size:14px;color:#0d0d12;background:",X,";&:hover{background:",d.B.accent,";}"),K=(0,r.f)("div",{target:"ezz3w5z4"})("height:72%;",d.A.sp,"{order:1;height:100%;min-height:0;}img{display:block;width:100%;height:100%;object-fit:cover;}"),Z=(0,r.f)("button",{target:"ezz3w5z3"})("position:absolute;z-index:3;top:50%;transform:translateY(-50%);width:40px;height:56px;font-size:28px;line-height:1;color:rgba(255, 255, 255, 0.8);background:rgba(13, 13, 18, 0.4);border:none;cursor:pointer;&[data-side='prev']{left:0;}&[data-side='next']{right:0;}&:hover{background:rgba(13, 13, 18, 0.7);}",d.A.sp,"{top:30%;}"),$=(0,r.f)("div",{target:"ezz3w5z2"})({name:"eq7ap5",styles:"display:flex;justify-content:center;gap:8px;padding:12px 0 0"}),J=(0,r.f)("button",{target:"ezz3w5z1"})("width:8px;height:8px;padding:0;border:none;border-radius:50%;background:",d.B.lineStrong,";cursor:pointer;&[aria-current='true']{background:",d.B.ink,";}"),Q=(0,r.f)("span",{target:"ezz3w5z0"})({name:"14q40xi",styles:"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"});function ee({club:e,flow:r,news:d}){let u=[...d].sort((e,t)=>(0,i.f)(e.date,t.date)).slice(0,5);return(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(a.r,{}),(0,t.jsx)(k,{}),(0,t.jsxs)(s.f,{children:[(0,t.jsx)(B,{}),(0,t.jsx)(et,{"aria-labelledby":"intro-title",children:(0,t.jsxs)(er,{children:[(0,t.jsxs)("div",{children:[(0,t.jsxs)(ea,{id:"intro-title",children:["数学とコードを、",(0,t.jsx)("br",{}),"いっしょに楽しもう。"]}),(0,t.jsx)(en,{children:e.caption}),(0,t.jsxs)(l.A,{children:[(0,t.jsx)(l.U,{href:"/about",children:"応数研とは"}),(0,t.jsx)(l.U,{href:"/teams",variant:"secondary",children:"班とプロジェクト"})]})]}),(0,t.jsx)(ei,{children:(0,t.jsx)(w,{layer:"ink",mode:"seigaiha"})})]})}),(0,t.jsx)(j,{photo:N[0],side:"right"}),(0,t.jsx)(o.Z,{id:"facts",label:"Basics",title:"はじめての方へ",tone:"surface",children:(0,t.jsx)(n.L,{facts:e.facts,extra:{活動日:(0,t.jsx)(n.B,{})}})}),(0,t.jsx)(j,{photo:N[1],side:"left"}),(0,t.jsx)(o.Z,{id:"teams",label:"Teams",title:"班とプロジェクト",lead:"気になる班から、のぞいてみてくださいね。いくつ掛け持ちしても、新しく始めても大丈夫です！",children:(0,t.jsx)(n.K,{teams:c.P})}),(0,t.jsx)(j,{photo:N[2],side:"right"}),(0,t.jsxs)(o.Z,{id:"flow",label:"Every year",title:"1年の流れ",narrow:!0,children:[(0,t.jsx)(n.M,{items:r}),(0,t.jsx)(l.A,{style:{marginTop:24},children:(0,t.jsx)(l.U,{href:"/schedule",variant:"text",children:"年間スケジュール"})})]}),(0,t.jsx)(j,{photo:N[3],side:"left"}),(0,t.jsxs)(o.Z,{id:"news",label:"News",title:"お知らせ",narrow:!0,children:[(0,t.jsx)(n.d,{items:u}),(0,t.jsx)(l.A,{style:{marginTop:24},children:(0,t.jsx)(l.U,{href:"/news",variant:"text",children:"ニュースをすべて見る"})})]}),(0,t.jsx)(j,{photo:N[4],side:"right"}),N.slice(5).map((e,r)=>(0,t.jsx)(j,{photo:e,side:r%2?"right":"left"},e.src)),(0,t.jsx)(eo,{"aria-labelledby":"join-title",children:(0,t.jsxs)(o.t,{narrow:!0,children:[(0,t.jsxs)(el,{id:"join-title",children:["見学は、",(0,t.jsx)("br",{}),"いつでも気軽にどうぞ。"]}),(0,t.jsx)(es,{children:"Discord サーバーに入るだけで見学できます。勉強会の様子を見たり、気になることを部員に聞いたりできます。入部するかどうかは、そのあとゆっくり決めてくださいね。"}),(0,t.jsxs)(l.A,{children:[(0,t.jsx)(l.U,{href:"/pay",children:"入部・見学"}),(0,t.jsx)(l.U,{href:"/faq",variant:"secondary",children:"よくある質問"})]})]})})]})]})}let et=(0,r.f)("section",{target:"e1xgym187"})("padding:",d.z.sm," 0 ",d.z.xl,";",d.A.sp,"{padding:",d.z.md," 0 ",d.z.lg,";}"),er=(0,r.f)(o.t,{target:"e1xgym186"})("position:relative;display:grid;grid-template-columns:1fr 260px;align-items:center;gap:",d.z.lg,";",d.A.sp,"{grid-template-columns:1fr;gap:",d.z.md,";}"),ei=(0,r.f)("div",{target:"e1xgym185"})("position:relative;height:300px;",d.A.sp,"{position:absolute;top:-8px;right:12px;width:96px;height:140px;}"),ea=(0,r.f)("h2",{target:"e1xgym184"})("margin:0 0 ",d.z.md,";font-family:",d.e.serif,";font-weight:600;font-size:",d.o.xl,";",d.A.sp,"{padding-right:100px;min-height:140px;}line-height:1.4;"),en=(0,r.f)("p",{target:"e1xgym183"})("margin:0 0 ",d.z.lg,";max-width:40em;color:",d.B.inkMuted,";line-height:2.1;"),eo=(0,r.f)("section",{target:"e1xgym182"})("padding:",d.z.xxl," 0;text-align:left;border-top:solid 1px ",d.B.line,";"),el=(0,r.f)("h2",{target:"e1xgym181"})("margin:0 0 ",d.z.sm,";font-family:",d.e.serif,";font-weight:600;font-size:",d.o.xl,";"),es=(0,r.f)("p",{target:"e1xgym180"})("margin:0 0 ",d.z.lg,";color:",d.B.inkMuted,";line-height:2;");var ec=e.i(71949);e.s(["__N_SSG",0,!0,"default",0,function({club:e,flow:r,news:i}){return(0,t.jsx)(ee,{club:e,flow:r,news:(0,ec.toNewsItems)(i)})}],43181)}]);