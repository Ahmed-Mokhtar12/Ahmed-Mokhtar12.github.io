/* =========================================================
   Ahmed Mokhtar — 3D city scene
   A night city around one hotel tower, drawn with plain WebGL2
   (no library). The camera flies around the hotel as the page
   scrolls, guest requests arrive as gold sparks, and windows
   light up near the cursor.
   Sets data-scene="on" on <html> when it runs. Without WebGL2
   fx.js keeps the older 2D particle background instead.
   ========================================================= */
(function () {
  'use strict';

  var canvas = document.getElementById('scene3d');
  var root = document.documentElement;
  if (!canvas) return;
  var gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia('(max-width: 980px)');

  /* ---------- Camera stops, one per section ----------
     az: angle around the hotel, r: distance, h: height, ly: look-at height,
     sx: horizontal shift of the picture, veil: how far the scene fades back,
     side: extra fade behind the hero text on the left */
  var STOPS = [
    { id: 'hero',       az: 24,  r: 50, h: 11, ly: 15, sx: .50, veil: .04, side: .80 },
    { id: 'stats',      az: 52,  r: 44, h: 17, ly: 13, sx: .25, veil: .42, side: .25 },
    { id: 'about',      az: 88,  r: 36, h: 27, ly: 12, sx: .30, veil: .62, side: .22 },
    { id: 'expertise',  az: 142, r: 58, h: 40, ly: 6,  sx: 0,   veil: .45, side: 0 },
    { id: 'experience', az: 205, r: 38, h: 6,  ly: 17, sx: .40, veil: .55, side: .22 },
    { id: 'projects',   az: 292, r: 46, h: 30, ly: 9,  sx: 0,   veil: .58, side: 0 },
    { id: 'toolbox',    az: 335, r: 40, h: 36, ly: 8,  sx: 0,   veil: .55, side: 0 },
    { id: 'contact',    az: 392, r: 60, h: 13, ly: 14, sx: 0,   veil: .22, side: 0 }
  ];
  STOPS.forEach(function (s) { s.el = document.getElementById(s.id); });
  STOPS = STOPS.filter(function (s) { return s.el; });
  if (!STOPS.length) return;
  var KEYS = ['az', 'r', 'h', 'ly', 'sx', 'veil', 'side'];

  /* ---------- Shaders ---------- */
  var COMMON = 'precision highp float;' +
    'uniform vec3 uBg,uBase,uGold;uniform float uTime,uVeil,uSide;uniform vec2 uRes,uCursor;' +
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float veil(){return clamp(uVeil+uSide*smoothstep(.72,.30,gl_FragCoord.x/uRes.x),0.,.94);}' +
    'float fog(float d){return 1.-exp(-pow(d*.0098,2.));}';

  var BOX_VS = '#version 300 es\nprecision highp float;' +
    'in vec3 aPos;in vec3 aNor;in vec4 iPos;in vec4 iSize;' + // iPos: x, base y, z, seed — iSize: w, h, d, hotel flag
    'uniform mat4 uVP;uniform vec3 uEye;uniform float uIntro;' +
    'out vec2 vUV;flat out vec2 vDim;flat out vec3 vNor;out vec3 vW;flat out float vSeed;flat out float vHotel;out float vDist;' +
    'void main(){float d=length(iPos.xz);float g=smoothstep(0.,1.,clamp(uIntro*2.2-d*.016,0.,1.));' +
    'vec3 s=iSize.xyz;vec3 p=vec3(iPos.x+aPos.x*s.x,(iPos.y+aPos.y*s.y)*g,iPos.z+aPos.z*s.z);' +
    'if(abs(aNor.y)>.5){vUV=(aPos.xz+.5)*s.xz;vDim=s.xz;}' +
    'else if(abs(aNor.x)>.5){vUV=vec2((aPos.z+.5)*s.z,aPos.y*s.y);vDim=s.zy;}' +
    'else{vUV=vec2((aPos.x+.5)*s.x,aPos.y*s.y);vDim=s.xy;}' +
    'vNor=aNor;vW=p;vSeed=iPos.w;vHotel=iSize.w;vDist=distance(p,uEye);gl_Position=uVP*vec4(p,1.);}';

  var BOX_FS = '#version 300 es\n' + COMMON +
    'in vec2 vUV;flat in vec2 vDim;flat in vec3 vNor;in vec3 vW;flat in float vSeed;flat in float vHotel;in float vDist;out vec4 o;' +
    'void main(){' +
    'float lit=.62+.38*max(dot(vNor,normalize(vec3(.5,.6,.7))),0.);' +
    'vec3 c=uBase*lit;vec2 fw=max(fwidth(vUV),vec2(1e-4));' +
    'float near=exp(-pow(distance(vW.xz,uCursor)/10.,2.));' +
    'if(abs(vNor.y)<.5){' +
      'vec2 n=max(floor(vDim/vec2(.95,1.15)),vec2(1.));vec2 q=vUV/vDim*n;vec2 id=floor(q),f=fract(q);vec2 a=fw/vDim*n;' +
      'vec2 m=smoothstep(vec2(.2,.26)-a,vec2(.2,.26)+a,f)*smoothstep(vec2(.2,.2)-a,vec2(.2,.2)+a,1.-f);' +
      'float sharp=1.-smoothstep(.35,.9,max(a.x,a.y));float win=mix(.34,m.x*m.y,sharp);' +
      'float face=floor(vSeed*8.)*.5+vNor.x*3.1+vNor.z*7.7;' +
      'float h=hash(id+face);float slot=floor(uTime*.22+h*9.);' +
      'float dens=mix(.30,.62,vHotel)+near*.45;' +
      'float on=step(hash(id*1.7+face+slot*.37),dens)*(.35+.65*h);on=mix(dens*.6,on,sharp);' +
      'float wave=vHotel*exp(-pow((vW.y-mod(uTime*7.,58.))/2.2,2.));' +
      'c+=uGold*win*(on*mix(.50,.88,vHotel)*(1.+near*.7)+wave*.55);' +
      'c+=uGold*.10*exp(-vW.y*.45);' +
    '}' +
    'vec2 e=min(vUV,vDim-vUV);vec2 w=max(vec2(.045),fw*.9);' +
    'float edge=max(1.-smoothstep(w.x*.5,w.x*1.6,e.x),1.-smoothstep(w.y*.5,w.y*1.6,e.y));' +
    'c=mix(c,uGold,edge*clamp(mix(.34,.95,vHotel)+near*.5,0.,1.));' +
    'c=mix(c,uBg,fog(vDist));o=vec4(mix(c,uBg,veil()),1.);}';

  var GROUND_VS = '#version 300 es\nprecision highp float;in vec2 aPos;uniform mat4 uVP;uniform vec3 uEye;out vec3 vW;out float vDist;' +
    'void main(){vW=vec3(aPos.x*260.,0.,aPos.y*260.);vDist=distance(vW,uEye);gl_Position=uVP*vec4(vW,1.);}';

  var GROUND_FS = '#version 300 es\n' + COMMON +
    'in vec3 vW;in float vDist;out vec4 o;' +
    'float street(float across,float along){' + // hairline plus running lights
      'float id=floor(across/7.+.5);float d=abs(across-id*7.);float w=fwidth(across);' +
      'float line=(1.-smoothstep(.03,.03+w*1.5,d))*.30*min(1.,.12/max(w,.001)+.25);' +
      'float dir=mod(id,2.)<.5?1.:-1.;float run=fract(along*dir/46.-uTime*(.10+.08*hash(vec2(id,3.)))+hash(vec2(id,9.)));' +
      'return line+(1.-smoothstep(.05,.16+w,d))*pow(run,14.)*.95;}' +
    'void main(){float g=max(street(vW.x,vW.z),street(vW.z,vW.x+17.));' +
    'float r=length(vW.xz);float rr=mod(uTime*11.,120.);g+=exp(-pow((r-rr)/1.1,2.))*.35*exp(-r*.02);' +
    'g+=exp(-pow(distance(vW.xz,uCursor)/6.,2.))*.22;g+=.22*exp(-r*.09);' +
    'vec3 c=mix(uBg,uGold,clamp(g,0.,1.));c=mix(c,uBg,fog(vDist));o=vec4(mix(c,uBg,veil()),1.);}';

  // aMisc: trail position 0..1, seed, kind (0 arc, 1 dust, 2 orbit), size
  var PT_VS = '#version 300 es\nprecision highp float;in vec3 aA;in vec3 aB;in vec4 aMisc;' +
    'uniform mat4 uVP;uniform vec3 uEye;uniform float uTime,uIntro,uPx;out float vA;out float vDist;' +
    'void main(){vec3 p;float a=1.;' +
    'if(aMisc.z<.5){float t=fract(uTime*(.10+.07*aMisc.y)+aMisc.y*7.)*1.25-aMisc.x*.16;' +
      'a=step(0.,t)*step(t,1.)*pow(1.-aMisc.x,1.6);t=clamp(t,0.,1.);p=mix(aA,aB,t);p.y+=distance(aA.xz,aB.xz)*1.5*t*(1.-t);}' +
    'else if(aMisc.z<1.5){p=aA+vec3(sin(uTime*.2+aMisc.y*40.),sin(uTime*.27+aMisc.y*60.),cos(uTime*.17+aMisc.y*50.))*1.6;a=.3+.4*sin(uTime*1.3+aMisc.y*90.);}' +
    'else{float t=aMisc.x*4.2+uTime*aB.z+aMisc.y*6.3;vec3 q=vec3(cos(t),0.,sin(t))*aB.x;float s=sin(aB.y),c=cos(aB.y);' +
      'p=aA+vec3(q.x*c,q.x*s,q.z);a=pow(aMisc.x,2.);}' +
    'vDist=distance(p,uEye);vA=a*smoothstep(.45,1.,uIntro);gl_Position=uVP*vec4(p,1.);gl_PointSize=clamp(aMisc.w*uPx/vDist,1.,uPx*.03);}';

  var PT_FS = '#version 300 es\n' + COMMON + 'uniform float uHot;in float vA;in float vDist;out vec4 o;' +
    'void main(){float d=length(gl_PointCoord-.5)*2.;float g=exp(-d*d*4.5)*smoothstep(1.,.7,d);' +
    'vec3 c=mix(uGold,vec3(1.,.95,.86),uHot*smoothstep(.55,1.,g));o=vec4(c,g*vA*(1.-fog(vDist))*(1.-veil()));}';

  /* ---------- Small matrix helpers ---------- */
  function perspective(fov, asp, n, f, sx) {
    var t = 1 / Math.tan(fov / 2), d = 1 / (n - f);
    return [t / asp, 0, 0, 0, 0, t, 0, 0, -sx, 0, (f + n) * d, -1, 0, 0, 2 * f * n * d, 0];
  }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
    return o;
  }
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  function eyeAt(s) {
    var a = s.az * Math.PI / 180;
    return [Math.sin(a) * s.r, s.h, Math.cos(a) * s.r];
  }
  function mixStops(f) {
    var i = Math.min(Math.floor(f), STOPS.length - 1), n = Math.min(i + 1, STOPS.length - 1), t = f - i, o = {};
    t = t * t * (3 - 2 * t);
    KEYS.forEach(function (k) { o[k] = STOPS[i][k] + (STOPS[n][k] - STOPS[i][k]) * t; });
    return o;
  }

  /* ---------- City data ---------- */
  function buildCity() {
    seed = 7;
    var path = [], boxes = [], roofs = [], i, j;
    for (i = 0; i <= 140; i++) path.push(eyeAt(mixStops(i / 140 * (STOPS.length - 1))));
    // the hotel: podium, two wings, main slab, crown, mast
    [[0, 0, 0, 17, 2.4, 12], [-5.6, 2.4, 0, 4.2, 15, 7], [5.6, 2.4, 0, 4.2, 19, 7], [0, 2.4, 0, 7.4, 26, 5.4],
      [0, 28.4, 0, 5, 2.6, 3.8], [0, 31, 0, .35, 8, .35]].forEach(function (b, k) {
      boxes.push(b[0], b[1], b[2], k * 3.3 + 1, b[3], b[4], b[5], 1);
    });
    for (i = -11; i < 11; i++) for (j = -11; j < 11; j++) {
      var x = (i + .5) * 7, z = (j + .5) * 7, d = Math.hypot(x, z);
      if (d < 15 || d > 78 || rnd() < .1) continue;
      var h = 2.5 + Math.pow(rnd(), 2.2) * (d < 26 ? 7 : 17), ceil = 1e9;
      path.forEach(function (p) {
        var q = Math.hypot(p[0] - x, p[2] - z);
        if (q < 9) ceil = Math.min(ceil, p[1] - 4);
      });
      h = Math.min(h, ceil);
      if (h < 1.2) continue;
      var w = 3 + rnd() * 2, dp = 3 + rnd() * 2, sd = rnd() * 50;
      boxes.push(x, 0, z, sd, w, h, dp, 0);
      if (h > 8 && rnd() < .6) boxes.push(x, h, z, sd + 5, w * .55, h * .28, dp * .55, 0);
      if (h > 3 && d < 60) roofs.push([x, h, z]);
    }
    return { boxes: new Float32Array(boxes), roofs: roofs };
  }

  function buildPoints(roofs) {
    var out = [], i, k, n = small.matches ? 22 : 38, trail = 22;
    for (i = 0; i < n; i++) {
      var a = roofs[Math.floor(rnd() * roofs.length)], s = rnd(), top = [(rnd() - .5) * 5, 14 + rnd() * 15, (rnd() - .5) * 4];
      var from = i % 3 ? a : top, to = i % 3 ? top : a; // most sparks arrive, some replies go out
      for (k = 0; k < trail; k++) out.push(from[0], from[1], from[2], to[0], to[1], to[2], k / trail, s, 0, k ? .34 : .75);
    }
    for (i = 0; i < 320; i++) out.push((rnd() - .5) * 120, 2 + rnd() * 46, (rnd() - .5) * 120, 0, 0, 0, 0, rnd(), 1, .16 + rnd() * .16);
    [[9, .35, .5], [11.5, -.5, -.36], [14, .16, .26]].forEach(function (o, r) {
      for (i = 0; i < 150; i++) out.push(0, 24, 0, o[0], o[1], o[2], o[2] > 0 ? i / 150 : 1 - i / 150, r * .3, 2, i > 146 && o[2] > 0 ? .6 : .2);
    });
    return new Float32Array(out);
  }

  /* ---------- GL set-up ---------- */
  var P, counts;
  function program(vs, fs, attribs) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
      var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    });
    attribs.forEach(function (a, i) { gl.bindAttribLocation(p, i, a); });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return { p: p, u: u, vao: gl.createVertexArray() };
  }
  function attribs(data, sizes, first, divisor) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    var stride = sizes.reduce(function (a, b) { return a + b; }, 0) * 4, off = 0;
    sizes.forEach(function (s, i) {
      gl.enableVertexAttribArray(first + i);
      gl.vertexAttribPointer(first + i, s, gl.FLOAT, false, stride, off);
      if (divisor) gl.vertexAttribDivisor(first + i, 1);
      off += s * 4;
    });
  }
  function cube() {
    var v = [];
    [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]].forEach(function (n) {
      var u = n[1] ? [1, 0, 0] : [0, 1, 0], w = cross(n, u);
      [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (c) {
        for (var k = 0; k < 3; k++) v.push((n[k] + u[k] * c[0] + w[k] * c[1]) / 2 + (k === 1 ? .5 : 0));
        v.push(n[0], n[1], n[2]);
      });
    });
    return new Float32Array(v);
  }
  function init() {
    P = {
      box: program(BOX_VS, BOX_FS, ['aPos', 'aNor', 'iPos', 'iSize']),
      ground: program(GROUND_VS, GROUND_FS, ['aPos']),
      pt: program(PT_VS, PT_FS, ['aA', 'aB', 'aMisc'])
    };
    var city = buildCity(), pts = buildPoints(city.roofs);
    counts = { box: city.boxes.length / 8, pt: pts.length / 10 };
    gl.bindVertexArray(P.box.vao); attribs(cube(), [3, 3], 0); attribs(city.boxes, [4, 4], 2, true);
    gl.bindVertexArray(P.ground.vao); attribs(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [2], 0);
    gl.bindVertexArray(P.pt.vao); attribs(pts, [3, 3, 4], 0);
    gl.enable(gl.DEPTH_TEST);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }
  try { init(); } catch (e) { console.warn('3D scene off:', e.message); return; }
  root.setAttribute('data-scene', 'on');

  /* ---------- State ---------- */
  var THEMES = {
    dark:  { bg: [.039, .039, .039], base: [.062, .054, .044], gold: [.851, .643, .388], hot: 1 },
    light: { bg: [.980, .980, .976], base: [.945, .925, .890], gold: [.640, .440, .122], hot: 0 }
  };
  var W = 0, H = 0, scale = 1, tops = [];
  var fpos = 0, intro = reduce ? 1 : 0, time = reduce ? 14 : 0, kick = 0;
  var ptr = { x: 0, y: 0, sx: 0, sy: 0, on: false }, cursor = [999, 999];

  function measure() {
    tops = STOPS.map(function (s) { var r = s.el.getBoundingClientRect(); return r.top + window.scrollY; });
  }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, small.matches ? 1.25 : 1.5) * scale;
    canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
    measure();
  }
  function scrollStop() {
    var y = window.scrollY + window.innerHeight * .35, i = 0;
    if (window.scrollY + window.innerHeight >= root.scrollHeight - 4) return STOPS.length - 1;
    while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    if (i === tops.length - 1) return i;
    // the hero holds its own view until the reader starts to scroll
    var from = i ? tops[i] : window.innerHeight * .35;
    return i + Math.max(0, Math.min(1, (y - from) / (tops[i + 1] - from)));
  }

  function render() {
    var th = THEMES[root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'];
    var s = mixStops(fpos), mob = small.matches;
    s.az += Math.sin(time * .12) * 3 + ptr.sx * 5;
    s.h = Math.max(3, s.h - ptr.sy * 3);
    if (mob) { s.sx = 0; s.side = 0; s.r *= 1.18; s.veil = Math.min(.8, s.veil + (fpos < .5 ? .44 : .18)); }
    var eye = eyeAt(s), at = [0, s.ly, 0];
    var z = norm(sub(eye, at)), x = norm(cross([0, 1, 0], z)), y = cross(z, x);
    var view = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
    var fov = (46 + kick * 10) * Math.PI / 180, asp = canvas.width / canvas.height, tn = Math.tan(fov / 2);
    var vp = mul(perspective(fov, asp, .5, 320, s.sx), view);

    // where the pointer meets the ground
    if (ptr.on) {
      var dx = (ptr.sx - s.sx) * tn * asp, dy = -ptr.sy * tn;
      var ray = [x[0] * dx + y[0] * dy - z[0], x[1] * dx + y[1] * dy - z[1], x[2] * dx + y[2] * dy - z[2]];
      var t = ray[1] < -.02 ? Math.min(-eye[1] / ray[1], 90) : 60;
      cursor = [eye[0] + ray[0] * t, eye[2] + ray[2] * t];
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(th.bg[0], th.bg[1], th.bg[2], 1);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    [['ground', gl.TRIANGLE_STRIP, 4], ['box', gl.TRIANGLES, 30], ['pt', gl.POINTS, 0]].forEach(function (d) {
      var pr = P[d[0]], u = pr.u;
      gl.useProgram(pr.p); gl.bindVertexArray(pr.vao);
      gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uEye, eye);
      gl.uniform3fv(u.uBg, th.bg); gl.uniform3fv(u.uGold, th.gold);
      gl.uniform1f(u.uVeil, s.veil); gl.uniform1f(u.uSide, s.side);
      gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uTime, time);
      gl.uniform2f(u.uCursor || null, cursor[0], cursor[1]);
      gl.uniform3fv(u.uBase || null, th.base);
      gl.uniform1f(u.uIntro || null, intro); gl.uniform1f(u.uPx || null, canvas.height); gl.uniform1f(u.uHot || null, th.hot);
      if (d[0] === 'box') gl.drawArraysInstanced(d[1], 0, d[2], counts.box);
      else if (d[0] === 'pt') { gl.enable(gl.BLEND); gl.depthMask(false); gl.drawArrays(d[1], 0, counts.pt); gl.disable(gl.BLEND); }
      else gl.drawArrays(d[1], 0, d[2]);
    });
  }

  /* ---------- Loop: follows scroll smoothly, lowers resolution on slow devices ---------- */
  var last = 0, raf = 0, slow = 0, seen = 0, lost = false;
  function frame(now) {
    raf = 0;
    var ms = last ? now - last : 16, dt = Math.min(ms, 60) / 1000;
    last = now;
    time += dt;
    intro = Math.min(1, intro + dt / 2.4);
    var target = scrollStop(), k = 1 - Math.exp(-dt * 4.5), before = fpos;
    fpos += (target - fpos) * k;
    kick += (Math.min(1, Math.abs(fpos - before) / dt * .5) - kick) * (1 - Math.exp(-dt * 6));
    ptr.sx += (ptr.x - ptr.sx) * k; ptr.sy += (ptr.y - ptr.sy) * k;
    render();
    // every 45 frames: if they came slowly, draw fewer pixels
    if (ms < 250) { slow += ms; seen++; }
    if (seen === 45) {
      if (slow / seen > 24 && scale > .45) { scale *= .75; resize(); }
      slow = seen = 0;
    }
    play();
  }
  function play() { if (!raf && !lost && !document.hidden) raf = requestAnimationFrame(frame); }
  function still() { measure(); fpos = Math.round(scrollStop()); if (!lost) render(); }

  resize();
  window.addEventListener('resize', function () { resize(); if (reduce) still(); });
  window.addEventListener('load', function () { measure(); if (reduce) still(); });
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);

  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', function () { lost = false; init(); if (reduce) still(); else { last = 0; play(); } });

  if (reduce) {
    // one still picture per section, no movement
    still();
    window.addEventListener('scroll', function () {
      if (Math.round(scrollStop()) !== fpos) still();
    }, { passive: true });
    new MutationObserver(still).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  } else {
    fpos = scrollStop();
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      ptr.on = true; ptr.x = e.clientX / window.innerWidth * 2 - 1; ptr.y = e.clientY / window.innerHeight * 2 - 1;
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { last = 0; play(); });
    play();
  }
})();
