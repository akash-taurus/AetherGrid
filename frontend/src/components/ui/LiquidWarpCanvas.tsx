import React, { useEffect, useRef } from 'react';

export interface LineWavesProps {
  speed?: number;
  innerLineCount?: number;
  outerLineCount?: number;
  warpIntensity?: number;
  rotation?: number;
  edgeFadeWidth?: number;
  colorCycleSpeed?: number;
  brightness?: number;
  color1?: string;
  color2?: string;
  color3?: string;
  enableMouseInteraction?: boolean;
  mouseInfluence?: number;
  className?: string;
}

const vertexShaderSource = `
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShaderSource = `
precision highp float;
#define PI 3.14159265359
#define HALF_PI 1.57079632679

uniform vec3 uResolution;
uniform float uTime;
uniform float uSpeed;
uniform float uInnerLines;
uniform float uOuterLines;
uniform float uWarpIntensity;
uniform float uRotation;
uniform float uEdgeFadeWidth;
uniform float uColorCycleSpeed;
uniform float uBrightness;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform vec2 uMouse;
uniform float uMouseInfluence;
uniform bool uEnableMouse;

varying vec2 vUv;

float hash(float n) {
  return fract(sin(n) * 43758.5453123);
}

float smoothNoise(float x) {
  float i = floor(x);
  float f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash(i), hash(i + 1.0), f);
}

float displaceA(float v, float t) {
  return sin(v * 2.15 + t) * cos(v * 1.73 - t * 0.7);
}

float displaceB(float v, float t) {
  return cos(v * 2.84 - t * 1.1) * sin(v * 1.25 + t * 0.5);
}

void main() {
  vec2 coords = (gl_FragCoord.xy - uResolution.xy * 0.5) / min(uResolution.x, uResolution.y);
  
  float cosR = cos(uRotation);
  float sinR = sin(uRotation);
  coords = vec2(coords.x * cosR - coords.y * sinR, coords.x * sinR + coords.y * cosR);

  float fullT = uTime * uSpeed;
  float halfT = fullT * 0.5;

  vec2 mouseWarp = vec2(0.0);
  if (uEnableMouse) {
    vec2 m = (uMouse - 0.5) * 2.0;
    float d = length(coords - m);
    mouseWarp = (coords - m) * exp(-d * 3.0) * uMouseInfluence * 0.2;
  }

  float warpAx = coords.x + displaceA(coords.y * cos(fullT) * 1.15, halfT) * uWarpIntensity + mouseWarp.x;
  float warpAy = coords.y + displaceB(coords.x * sin(fullT) * 0.85, halfT) * uWarpIntensity + mouseWarp.y;
  vec2 fieldA = vec2(warpAx, warpAy);

  float warpBx = coords.x - displaceA(coords.y * cos(fullT * 0.9) * 0.95, halfT * 1.2) * uWarpIntensity + mouseWarp.x;
  float warpBy = coords.y - displaceB(coords.x * sin(fullT) * 1.235, halfT) * uWarpIntensity + mouseWarp.y;
  vec2 fieldB = vec2(warpBx, warpBy);

  vec2 blended = mix(fieldA, fieldB, mix(fieldA, fieldB, 0.5));

  float fadeTop = smoothstep(uEdgeFadeWidth, uEdgeFadeWidth + 0.4, blended.y);
  float fadeBottom = smoothstep(-uEdgeFadeWidth, -(uEdgeFadeWidth + 0.4), blended.y);
  float vMask = 1.0 - max(fadeTop, fadeBottom);

  float tileCount = mix(uOuterLines, uInnerLines, vMask);
  float scaledY = blended.y * tileCount;
  float nY = smoothNoise(abs(scaledY));

  float ridge = pow(
    step(abs(nY - blended.x) * 2.0, HALF_PI) * cos(2.0 * (nY - blended.x)),
    5.0
  );

  float lines = 0.0;
  for (float i = 1.0; i < 3.0; i += 1.0) {
    lines += pow(max(fract(scaledY), fract(-scaledY)), i * 2.0);
  }

  float pattern = vMask * lines;
  float cycleT = fullT * uColorCycleSpeed;

  float rChannel = (pattern + lines * ridge) * (cos(blended.y + cycleT * 0.234) * 0.5 + 1.0);
  float gChannel = (pattern + vMask * ridge) * (sin(blended.x + cycleT * 1.745) * 0.5 + 1.0);
  float bChannel = (pattern + lines * ridge) * (cos(blended.x + cycleT * 0.534) * 0.5 + 1.0);

  vec3 col = (rChannel * uColor1 + gChannel * uColor2 + bChannel * uColor3) * uBrightness;
  float alpha = clamp(length(col), 0.0, 1.0);

  gl_FragColor = vec4(col, alpha);
}
`;

function hexToVec3(hex: string): [number, number, number] {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;
  return [r, g, b];
}

export const LineWaves: React.FC<LineWavesProps> = ({
  speed = 0.25,
  innerLineCount = 32.0,
  outerLineCount = 36.0,
  warpIntensity = 0.9,
  rotation = -45,
  edgeFadeWidth = 0.0,
  colorCycleSpeed = 0.6,
  brightness = 0.25,
  color1 = '#ffffff',
  color2 = '#a1a1aa',
  color3 = '#52525b',
  enableMouseInteraction = true,
  mouseInfluence = 2.0,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const canvas = document.createElement('canvas');
    canvas.className = 'line-waves-canvas';
    container.appendChild(canvas);

    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    gl.clearColor(0, 0, 0, 0);

    const createShader = (type: number, src: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertShader = createShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragShader = createShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
    if (!vertShader || !fragShader) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      return;
    }

    gl.useProgram(program);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1.0, -1.0,
         1.0, -1.0,
        -1.0,  1.0,
        -1.0,  1.0,
         1.0, -1.0,
         1.0,  1.0,
      ]),
      gl.STATIC_DRAW
    );

    const positionLocation = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uTime = gl.getUniformLocation(program, 'uTime');
    const uSpeed = gl.getUniformLocation(program, 'uSpeed');
    const uInnerLines = gl.getUniformLocation(program, 'uInnerLines');
    const uOuterLines = gl.getUniformLocation(program, 'uOuterLines');
    const uWarpIntensity = gl.getUniformLocation(program, 'uWarpIntensity');
    const uRotation = gl.getUniformLocation(program, 'uRotation');
    const uEdgeFadeWidth = gl.getUniformLocation(program, 'uEdgeFadeWidth');
    const uColorCycleSpeed = gl.getUniformLocation(program, 'uColorCycleSpeed');
    const uBrightness = gl.getUniformLocation(program, 'uBrightness');
    const uColor1 = gl.getUniformLocation(program, 'uColor1');
    const uColor2 = gl.getUniformLocation(program, 'uColor2');
    const uColor3 = gl.getUniformLocation(program, 'uColor3');
    const uMouse = gl.getUniformLocation(program, 'uMouse');
    const uMouseInfluence = gl.getUniformLocation(program, 'uMouseInfluence');
    const uEnableMouse = gl.getUniformLocation(program, 'uEnableMouse');

    let currentMouse = [0.5, 0.5];
    let targetMouse = [0.5, 0.5];

    function handleMouseMove(e: MouseEvent) {
      const rect = canvas.getBoundingClientRect();
      targetMouse = [
        (e.clientX - rect.left) / rect.width,
        1.0 - (e.clientY - rect.top) / rect.height,
      ];
    }

    function handleMouseLeave() {
      targetMouse = [0.5, 0.5];
    }

    function resize() {
      if (!container || !canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      gl?.viewport(0, 0, canvas.width, canvas.height);
    }

    window.addEventListener('resize', resize);
    resize();

    if (enableMouseInteraction) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseleave', handleMouseLeave);
    }

    let animationFrameId: number;
    const startTime = performance.now();

    function update() {
      animationFrameId = requestAnimationFrame(update);
      const elapsed = (performance.now() - startTime) * 0.001;

      if (!gl || !program) return;

      gl.useProgram(program);
      gl.uniform3f(uResolution, canvas.width, canvas.height, canvas.width / canvas.height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uSpeed, speed);
      gl.uniform1f(uInnerLines, innerLineCount);
      gl.uniform1f(uOuterLines, outerLineCount);
      gl.uniform1f(uWarpIntensity, warpIntensity);
      gl.uniform1f(uRotation, (rotation * Math.PI) / 180);
      gl.uniform1f(uEdgeFadeWidth, edgeFadeWidth);
      gl.uniform1f(uColorCycleSpeed, colorCycleSpeed);
      gl.uniform1f(uBrightness, brightness);

      const [r1, g1, b1] = hexToVec3(color1);
      const [r2, g2, b2] = hexToVec3(color2);
      const [r3, g3, b3] = hexToVec3(color3);
      gl.uniform3f(uColor1, r1, g1, b1);
      gl.uniform3f(uColor2, r2, g2, b2);
      gl.uniform3f(uColor3, r3, g3, b3);

      if (enableMouseInteraction) {
        currentMouse[0] += 0.05 * (targetMouse[0] - currentMouse[0]);
        currentMouse[1] += 0.05 * (targetMouse[1] - currentMouse[1]);
        gl.uniform2f(uMouse, currentMouse[0], currentMouse[1]);
      } else {
        gl.uniform2f(uMouse, 0.5, 0.5);
      }

      gl.uniform1f(uMouseInfluence, mouseInfluence);
      gl.uniform1i(uEnableMouse, enableMouseInteraction ? 1 : 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    animationFrameId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      if (enableMouseInteraction) {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseleave', handleMouseLeave);
      }
      if (container.contains(canvas)) {
        container.removeChild(canvas);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [
    speed,
    innerLineCount,
    outerLineCount,
    warpIntensity,
    rotation,
    edgeFadeWidth,
    colorCycleSpeed,
    brightness,
    color1,
    color2,
    color3,
    enableMouseInteraction,
    mouseInfluence,
  ]);

  return <div ref={containerRef} className={`line-waves-container ${className}`} />;
};

export const LiquidWarpCanvas = LineWaves;
export default LineWaves;
