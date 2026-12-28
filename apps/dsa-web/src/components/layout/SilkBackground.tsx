import type React from 'react';
import { useEffect, useRef } from 'react';
import { useTheme } from 'next-themes';

const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

/** Folds of lit cloth: a warped diagonal wave whose crests catch the light. */
const FRAGMENT = `
precision mediump float;
uniform vec2 uRes; uniform float uTime; uniform float uLight;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float aspect=uRes.x/uRes.y;
  vec2 q=vec2(uv.x*aspect,uv.y);
  float a=-.62; vec2 r=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));
  float t=uTime*.055;
  float warp=noise(r*vec2(.9,1.5)+vec2(t,-t*.6))*1.5+noise(r*vec2(1.9,2.6)-vec2(t*.8,t))*.55;
  float w=r.y*5.2+warp*2.3+sin(r.x*1.5+t*2.)*.55;
  float fold=.5+.5*sin(w+.75*sin(w));
  float crest=pow(fold,7.);
  float body=smoothstep(.12,1.,fold);
  float shade=.45+.55*noise(q*1.3+vec2(-t,t*.5));
  vec3 dark=mix(vec3(.004,.030,.043),vec3(.030,.205,.262),body*shade);
  dark+=vec3(.150,.400,.455)*crest*shade;
  dark*=1.-.28*smoothstep(.55,1.25,length(uv-vec2(.45,.55)));
  vec3 light=mix(vec3(.800,.880,.905),vec3(.930,.965,.975),body);
  light+=vec3(.07,.05,.045)*crest;
  vec3 c=mix(dark,light,uLight);
  c+=(hash(gl_FragCoord.xy+fract(uTime))-.5)*.014;
  gl_FragColor=vec4(c,1.);
}`;

const FRAME_MS = 1000 / 30;
const RENDER_SCALE = 0.4; // the cloth is soft by nature, so a small buffer is indistinguishable and cheap

export const SilkBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof WebGLRenderingContext === 'undefined') return undefined;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return undefined; // the CSS gradient underneath stays visible

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, 'uRes');
    const uTime = gl.getUniformLocation(program, 'uTime');
    gl.uniform1f(gl.getUniformLocation(program, 'uLight'), isLight ? 1 : 0);

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let frame = 0;
    let last = -Infinity;
    const draw = (now: number) => {
      gl.uniform1f(uTime, 40 + now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = () => {
      canvas.width = Math.max(1, Math.round(window.innerWidth * RENDER_SCALE));
      canvas.height = Math.max(1, Math.round(window.innerHeight * RENDER_SCALE));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      draw(performance.now());
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      last = now;
      draw(now);
    };
    resize();
    canvas.dataset.ready = 'true';
    window.addEventListener('resize', resize);
    if (!reducedMotion) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [isLight]);

  return (
    <div className="silk-background" aria-hidden="true">
      <canvas key={isLight ? 'light' : 'dark'} ref={canvasRef} />
    </div>
  );
};
