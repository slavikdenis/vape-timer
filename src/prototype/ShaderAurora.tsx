import { useEffect, useRef } from 'react';
import { FRAGMENT, VERTEX } from './shader.ts';

const toColor = (css: string) => (css.match(/[\d.]+/g) ?? []).slice(0, 3).map((part) => Number(part) / 255);

const compile = (gl: WebGLRenderingContext) => {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return program;
};

export function ShaderAurora({ variant }: { variant: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl', { antialias: false });
    if (!canvas || !gl) return;
    const program = compile(gl);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const [size, time, kind, tone, tint] = ['size', 'time', 'kind', 'tone', 'tint'].map(uniform);
    const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const width = Math.round(canvas.clientWidth);
      const height = Math.round(canvas.clientHeight);
      if (!width || !height) return;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      gl.viewport(0, 0, width, height);
      const style = getComputedStyle(canvas);
      gl.uniform2f(size!, width, height);
      gl.uniform1f(time!, isStill ? 20 : now / 1000 + 20);
      gl.uniform1i(kind!, variant);
      gl.uniform3fv(tone!, toColor(style.getPropertyValue('--tone')));
      gl.uniform3fv(tint!, toColor(style.getPropertyValue('--tint')));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [variant]);

  return <canvas ref={ref} aria-hidden className="aurora" />;
}
