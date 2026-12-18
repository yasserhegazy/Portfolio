import { N } from './shapes';
import { STRIDE, type Palette, type Renderer, type Scene } from './points';

/**
 * The cable on the graphics card, without a 3D library. Each frame is four small
 * passes: depth from the light, two blurs for the shadow on the wall, the picture.
 */
const TUBE = `
layout(location=0) in vec3 side;
layout(location=1) in vec4 a0;layout(location=2) in vec4 a1;layout(location=3) in vec4 a2;layout(location=4) in vec4 a3;
layout(location=5) in vec4 b0;layout(location=6) in vec4 b1;layout(location=7) in vec4 b2;layout(location=8) in vec4 b3;
uniform vec2 size;
void ring(out vec3 P,out vec3 n,out vec3 T,out vec4 Q){
  float e=side.z;vec4 c=mix(a0,b0,e),f=mix(a1,b1,e),t=mix(a2,b2,e),m=mix(a3,b3,e);
  vec3 B=cross(t.xyz,f.xyz);float w=side.x*6.2831853;
  vec3 o=f.xyz*cos(w)+B*sin(w);P=c.xyz+o*c.w;n=normalize(o-t.xyz*t.w);T=t.xyz;Q=vec4(f.w,side.x,m.x,m.y);
}`;

const SHADOW_VS = `#version 300 es
precision highp float;${TUBE}
uniform vec2 shear;
void main(){vec3 P,n,T;vec4 Q;ring(P,n,T,Q);vec2 s=(P.xy-P.z*shear)/size;gl_Position=vec4(s.x*2.-1.,s.y*2.-1.,-P.z/1000.,1.);}`;
const SHADOW_FS = `#version 300 es
precision lowp float;void main(){}`;

const QUAD_VS = `#version 300 es
precision highp float;layout(location=0) in vec3 side;out vec2 uv;
void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,.9999,1.);}`;

const BLUR_FS = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform highp sampler2D tex;uniform vec2 dir;uniform float first;
void main(){float s=0.,k=0.;for(int i=-7;i<=7;i++){float f=float(i)/7.,w=exp(-f*f*2.6);vec4 t=texture(tex,uv+dir*f);s+=w*(first>.5?step(t.r,.9999):t.r);k+=w;}o=vec4(s/k);}`;

const WALL_FS = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D tex;uniform vec2 off;uniform float shade;uniform float low;uniform vec3 tint;
void main(){vec2 p=vec2(uv.x,1.-uv.y)-off;float a=texture(tex,p).r;a*=step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);a=min(1.,a*1.25)*shade*min(1.,uv.y*low);o=vec4(tint*a,a);}`;

const CABLE_VS = `#version 300 es
precision highp float;${TUBE}
out vec3 vN;out vec3 vT;out vec3 vP;out vec4 vQ;
void main(){vec3 P,n,T;vec4 Q;ring(P,n,T,Q);vN=n;vT=T;vP=P;vQ=Q;gl_Position=vec4(P.x/size.x*2.-1.,1.-P.y/size.y*2.,-P.z/1200.,1.);}`;

const CABLE_FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vN;in vec3 vT;in vec3 vP;in vec4 vQ;out vec4 o;
uniform vec2 size;uniform vec2 shear;uniform vec3 light;uniform vec3 c0;uniform vec3 c1;uniform vec3 c2;uniform vec3 metal;uniform vec3 bg;uniform vec3 ice;
uniform float lit;uniform float depth;uniform sampler2DShadow map;
float shadow(vec3 P,vec3 n){
  P+=n*3.5;vec2 c=(P.xy-P.z*shear)/size;float z=.5-P.z/2000.,s=0.;vec2 t=3.2/size;
  s+=texture(map,vec3(c,z))*2.;
  s+=texture(map,vec3(c+t*vec2(-.9,-.4),z))+texture(map,vec3(c+t*vec2(.9,.4),z))+texture(map,vec3(c+t*vec2(-.4,.9),z))+texture(map,vec3(c+t*vec2(.4,-.9),z));
  s+=texture(map,vec3(c+t*vec2(-1.7,.6),z))*.6+texture(map,vec3(c+t*vec2(1.7,-.6),z))*.6+texture(map,vec3(c+t*vec2(.6,1.7),z))*.6+texture(map,vec3(c+t*vec2(-.6,-1.7),z))*.6;
  return s/8.4;
}
void main(){
  vec3 n=normalize(vN),T=normalize(vT-n*dot(vT,n)),W=cross(n,T);
  float tone=vQ.z,m=smoothstep(1.2,1.5,tone);
  // woven sleeve: two sets of yarn going over and under each other
  float u=vQ.x*2.865,v=vQ.y*9.;vec2 w=vec2(u+v,u-v),c=fract(w),id=floor(w);
  float over=mod(id.x+id.y,2.),cell=.7071/max(length(vec2(dFdx(u),dFdy(u))),1e-4),amp=(1.-m)*smoothstep(2.,4.2,cell)*smoothstep(0.,.3,n.z);
  float across=over<.5?c.x:c.y,along=over<.5?c.y:c.x;
  vec3 D=over<.5?normalize(T+W):normalize(T-W);
  vec3 b=normalize(n-D*cos(across*3.14159)*.62*amp);
  float groove=mix(1.,.6+.4*pow(sin(across*3.14159),.6)*(.72+.28*sin(along*3.14159)),amp);
  // one lighter yarn runs through the weave
  float tracer=(over<.5&&mod(id.x,9.)<.5?1.:0.)*amp;
  vec3 base=tone<.5?mix(c0,c1,clamp(tone*2.,0.,1.)):mix(c1,c2,clamp(tone*2.-1.,0.,1.));
  base=mix(base,mix(c2,ice,.55),tracer*.6);base=mix(base,metal,m);
  float s=shadow(vP,n),nl=dot(b,light),dif=max(0.,(nl+.28)/1.28);dif*=dif*.55+.45;
  float form=mix(.5,1.,smoothstep(0.,.62,n.z));
  vec3 h=normalize(light+vec3(0.,0.,1.));float nh=max(dot(b,h),0.);
  float spec=pow(nh,mix(22.,60.,m))*mix(.34,.9,m),broad=pow(max(dot(n,h),0.),7.)*.16;
  float rim=pow(max(dot(n,normalize(vec3(.72,.5,.12))),0.),2.6);
  float amb=mix(.2,.5,lit)+mix(.1,.14,lit)*(1.-n.y*.6);
  vec3 col=base*groove*form*(amb+dif*mix(1.22,.86,lit)*mix(.12,1.,s));
  col+=ice*(spec+broad)*s*mix(1.,.55,lit)*groove;
  col+=mix(c1,c2,.55)*rim*mix(.42,.1,lit)*groove;
  col=mix(col,ice*1.04,clamp(vQ.w,0.,1.)*(.55+.45*n.z));
  col=mix(col,bg,clamp(-vP.z/depth,0.,1.)*mix(.34,.42,lit)*(1.-m));
  o=vec4(col,1.);
}`;

export function createGL(stage: HTMLElement): Renderer | null {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
  if (!gl) return null;
  stage.prepend(canvas);

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      if (process.env.NODE_ENV !== 'production' && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    }
    gl.linkProgram(p);
    const cache: Record<string, WebGLUniformLocation | null> = {};
    return { p, u: (n: string) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))) };
  };
  const pShadow = program(SHADOW_VS, SHADOW_FS);
  const pBlur = program(QUAD_VS, BLUR_FS);
  const pWall = program(QUAD_VS, WALL_FS);
  const pCable = program(CABLE_VS, CABLE_FS);
  if (!gl.getProgramParameter(pCable.p, gl.LINK_STATUS)) {
    canvas.remove();
    return null;
  }

  const SIDES = 14;
  const ring = new Float32Array((SIDES + 1) * 6);
  for (let j = 0; j <= SIDES; j++) ring.set([j / SIDES, 0, 0, j / SIDES, 0, 1], j * 6);
  const ringBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, ringBuf);
  gl.bufferData(gl.ARRAY_BUFFER, ring, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const pts = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, pts);
  gl.bufferData(gl.ARRAY_BUFFER, N * STRIDE * 4, gl.DYNAMIC_DRAW);
  for (let a = 0; a < 8; a++) {
    gl.enableVertexAttribArray(a + 1);
    gl.vertexAttribPointer(a + 1, 4, gl.FLOAT, false, STRIDE * 4, a * 16);
    gl.vertexAttribDivisor(a + 1, 1);
  }

  const tex = (filter: number) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const depthTex = tex(gl.NEAREST);
  const blurA = tex(gl.LINEAR);
  const blurB = tex(gl.LINEAR);
  const compare = gl.createSampler()!;
  gl.samplerParameteri(compare, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.samplerParameteri(compare, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  gl.samplerParameteri(compare, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.samplerParameteri(compare, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.samplerParameteri(compare, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.samplerParameteri(compare, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fbDepth = gl.createFramebuffer();
  const fbA = gl.createFramebuffer();
  const fbB = gl.createFramebuffer();

  let W = 1;
  let H = 1;
  let sw = 1;
  let sh = 1;
  let bw = 1;
  let bh = 1;
  let pal: Palette;

  return {
    size(w, h, small, dpr) {
      W = w;
      H = h;
      const d = Math.min(dpr, 2, Math.sqrt(4.6e6 / (w * h)));
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      const k = small ? 1.1 : Math.min(1, 1500 / w);
      sw = Math.round(w * k);
      sh = Math.round(h * k);
      bw = Math.ceil(w / 4);
      bh = Math.ceil(h / 4);
      gl.bindTexture(gl.TEXTURE_2D, depthTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, sw, sh, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      for (const t of [blurA, blurB]) {
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, bw, bh, 0, gl.RED, gl.UNSIGNED_BYTE, null);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbDepth);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0);
      gl.drawBuffers([gl.NONE]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbA);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, blurA, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbB);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, blurB, 0);
    },
    theme(p) {
      pal = p;
    },
    draw(data, s: Scene) {
      const tube = () => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SIDES + 1) * 2, N - 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, pts);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);

      // 1. what the light can see
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbDepth);
      gl.viewport(0, 0, sw, sh);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pShadow.p);
      gl.uniform2f(pShadow.u('size'), W, H);
      gl.uniform2f(pShadow.u('shear'), s.shear[0], s.shear[1]);
      tube();

      // 2. blur it for the wall
      gl.disable(gl.DEPTH_TEST);
      gl.viewport(0, 0, bw, bh);
      gl.useProgram(pBlur.p);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindSampler(0, null);
      gl.uniform1i(pBlur.u('tex'), 0);
      for (const [fb, src, dx, dy, first] of [[fbA, depthTex, s.soft / W, 0, 1], [fbB, blurA, 0, s.soft / H, 0]] as const) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.bindTexture(gl.TEXTURE_2D, src);
        gl.uniform2f(pBlur.u('dir'), dx, dy);
        gl.uniform1f(pBlur.u('first'), first);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      // 3. shadow on the wall
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pWall.p);
      gl.bindTexture(gl.TEXTURE_2D, blurB);
      gl.uniform1i(pWall.u('tex'), 0);
      gl.uniform2f(pWall.u('off'), (s.wall * s.shear[0]) / W, (s.wall * s.shear[1]) / H);
      gl.uniform1f(pWall.u('shade'), s.shade);
      // the shadow dies out at the bottom edge, where the page takes over
      gl.uniform1f(pWall.u('low'), H / 130);
      gl.uniform3fv(pWall.u('tint'), pal.lit ? [0.1, 0.17, 0.36] : [0.008, 0.014, 0.03]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 4. the cable
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(pCable.p);
      gl.bindTexture(gl.TEXTURE_2D, depthTex);
      gl.bindSampler(0, compare);
      const u = pCable.u;
      gl.uniform1i(u('map'), 0);
      gl.uniform2f(u('size'), W, H);
      gl.uniform2f(u('shear'), s.shear[0], s.shear[1]);
      gl.uniform3fv(u('light'), s.light);
      gl.uniform3fv(u('c0'), pal.ramp[0]);
      gl.uniform3fv(u('c1'), pal.ramp[1]);
      gl.uniform3fv(u('c2'), pal.ramp[2]);
      gl.uniform3fv(u('metal'), pal.metal);
      gl.uniform3fv(u('bg'), pal.bg);
      gl.uniform3fv(u('ice'), pal.ice);
      gl.uniform1f(u('lit'), pal.lit);
      gl.uniform1f(u('depth'), s.depth);
      tube();
      gl.bindSampler(0, null);
      return true;
    },
    destroy() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
    },
  };
}
