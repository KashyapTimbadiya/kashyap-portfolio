export const vertexShader = /* glsl */ `
  attribute vec3 aTarget;
  attribute vec4 aFromColor, aToColor;
  attribute float aRand;
  uniform float uMix, uTime, uSize, uRatio, uBurst, uBeat, uSpeed;
  uniform vec2 uMouse;
  varying vec4 vColor;
  void main() {
    float m = smoothstep(0.0, 1.0, clamp(uMix * 1.5 - aRand * 0.5, 0.0, 1.0));
    vec3 p = mix(position, aTarget, m);
    vec3 chaos = vec3(sin(aRand * 40.0), cos(aRand * 70.0), sin(aRand * 90.0));
    p += chaos * (sin(m * 3.14159) * 1.5 + uBurst);
    p.x += sin(uTime * 0.9 + aRand * 30.0) * 0.012;
    p.y += cos(uTime * 0.7 + aRand * 50.0) * 0.012;
    // Music: a few points jump outward on every beat.
    p += chaos * uBeat * step(0.82, aRand) * 0.16;
    p.z += sin(length(p.xy) * 3.0 - uTime * 7.0) * uBeat * 0.09;
    // Scrolling: the cloud ripples and smears in the direction of travel.
    p.x += sin(p.y * 4.0 + uTime * 9.0) * abs(uSpeed) * 0.14;
    p.y += uSpeed * (aRand - 0.2) * 0.8;
    // Cursor: points part around it and lift toward the viewer.
    vec2 away = p.xy - uMouse;
    float push = smoothstep(0.95, 0.0, length(away));
    p.xy += normalize(away + 0.0001) * push * 0.42;
    p.z += push * 0.7;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uRatio * (0.62 + aRand * 0.7) * (1.0 + uBeat * 0.18) / -mv.z;
    vColor = mix(aFromColor, aToColor, m);
  }
`;

export const fragmentShader = /* glsl */ `
  uniform float uOpacity;
  varying vec4 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor.rgb, smoothstep(0.5, 0.28, d) * vColor.a * uOpacity);
  }
`;
