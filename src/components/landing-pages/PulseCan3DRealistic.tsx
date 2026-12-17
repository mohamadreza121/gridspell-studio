"use client";

import { useEffect, useRef } from "react";

import type { PulseFlavor } from "@/components/landing-pages/PulseFlavorData";

type Vec3 = [number, number, number];
type Mat4 = Float32Array;

type MeshData = {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  indices: Uint16Array;
};

type GpuMesh = {
  position: WebGLBuffer;
  normal: WebGLBuffer;
  uv: WebGLBuffer;
  index: WebGLBuffer;
  count: number;
};

const VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  attribute vec2 aUv;
  uniform mat4 uProjection;
  uniform mat4 uModel;
  varying vec3 vNormal;
  varying float vAcross;
  varying vec2 vUv;

  void main() {
    // Light the rotating can in studio space, before the camera tilt.
    vNormal = mat3(uModel) * aNormal;
    vUv = aUv;
    vec4 point = uModel * vec4(aPosition, 1.0);
    vAcross = point.x;
    gl_Position = uProjection * point;
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform sampler2D uTexture;
  uniform float uMetal;
  varying vec3 vNormal;
  varying float vAcross;
  varying vec2 vUv;

  float softbox(float d) {
    return exp(-d * d);
  }

  void main() {
    vec3 n = normalize(vNormal);
    if (uMetal > 0.0) {
      // Alternating dark and light studio panels reflected in the rolled rims.
      float band = sin(n.x * 17.0 + n.y * 2.3) * 0.24 + sin(n.x * 32.0) * 0.13;
      float silver = 0.61 + band + 0.17 * n.y + 0.28 * softbox((n.y - 0.45) * 6.0);
      if (n.y > 0.998) {
        silver = 0.7 + 0.15 * sin(10.0 * vAcross) + 0.14 * sin(21.0 * vAcross);
      }
      gl_FragColor = vec4(vec3(0.97, 0.98, 1.0) * silver * uMetal, 1.0);
      return;
    }

    vec2 radial = normalize(n.xz);
    float x = radial.x;
    float y = (1.0 - vUv.y) * 2250.0;
    float light = 0.61 + 0.415 * radial.y - 0.11 * x
      - 0.106 * softbox((x - 0.63) * 7.0) + 0.39 * n.y
      - 0.215 * softbox((y - 87.0) / 14.0) - 0.18 * softbox((y - 2179.0) / 12.0);
    float reflection = 0.38 * softbox((x + 0.68) * 7.0)
      + 0.15 * softbox((x + 0.72) * 23.0) + 0.14 * softbox((x - 0.84) * 13.0)
      + 0.25 * softbox((x - 0.95) * 47.0) + 0.11 * softbox((x + 0.96) * 37.0)
      + 0.053 * softbox((x + 0.24) * 5.0)
      + 0.34 * softbox((y - 141.0) / 34.0) * softbox((x + 0.47) * 2.0)
      + 0.34 * softbox((y - 2135.0) / 9.0) * softbox((x - 0.61) * 5.0);
    vec3 ink = texture2D(uTexture, vUv).rgb;
    gl_FragColor = vec4(mix(ink * light, vec3(1.0), reflection), 1.0);
  }
`;

function identity(): Mat4 {
  return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

function multiply(a: Mat4, b: Mat4): Mat4 {
  const output = new Float32Array(16);
  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      output[column * 4 + row] =
        a[row] * b[column * 4] +
        a[4 + row] * b[column * 4 + 1] +
        a[8 + row] * b[column * 4 + 2] +
        a[12 + row] * b[column * 4 + 3];
    }
  }
  return output;
}

function translation(x: number, y: number, z: number): Mat4 {
  const output = identity();
  output[12] = x;
  output[13] = y;
  output[14] = z;
  return output;
}

function scaling(x: number, y: number, z: number): Mat4 {
  const output = identity();
  output[0] = x;
  output[5] = y;
  output[10] = z;
  return output;
}

function rotationX(angle: number): Mat4 {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return new Float32Array([
    1,
    0,
    0,
    0,
    0,
    cosine,
    sine,
    0,
    0,
    -sine,
    cosine,
    0,
    0,
    0,
    0,
    1
  ]);
}

function rotationY(angle: number): Mat4 {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return new Float32Array([
    cosine,
    0,
    -sine,
    0,
    0,
    1,
    0,
    0,
    sine,
    0,
    cosine,
    0,
    0,
    0,
    0,
    1
  ]);
}

function rotationZ(angle: number): Mat4 {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return new Float32Array([
    cosine,
    sine,
    0,
    0,
    -sine,
    cosine,
    0,
    0,
    0,
    0,
    1,
    0,
    0,
    0,
    0,
    1
  ]);
}

function normalize(vector: Vec3): Vec3 {
  const length = Math.hypot(vector[0], vector[1], vector[2]) || 1;
  return [vector[0] / length, vector[1] / length, vector[2] / length];
}

function composeModel({
  x = 0,
  y = 0,
  z = 0,
  rotateXValue = 0,
  rotateYValue = 0,
  rotateZValue = 0,
  scaleX = 1,
  scaleY = 1,
  scaleZ = 1
}: {
  x?: number;
  y?: number;
  z?: number;
  rotateXValue?: number;
  rotateYValue?: number;
  rotateZValue?: number;
  scaleX?: number;
  scaleY?: number;
  scaleZ?: number;
}): Mat4 {
  return multiply(
    translation(x, y, z),
    multiply(
      rotationZ(rotateZValue),
      multiply(
        rotationY(rotateYValue),
        multiply(rotationX(rotateXValue), scaling(scaleX, scaleY, scaleZ))
      )
    )
  );
}

function smoothStep(progress: number) {
  return progress * progress * (3 - 2 * progress);
}

// Work in the same print coordinates as scripts/render-pulse-cans.mjs.
// One model unit is the radius. The full 2250px art includes the lid and base.
const radius = 448;
const top = 78;
const bottom = 2174;
const halfHeight = (bottom - top) / (2 * radius);

function canRadius(y: number) {
  const shoulder = smoothStep(Math.min(1, Math.max(0, (y - 84) / 143)));
  const heel = smoothStep(Math.min(1, Math.max(0, (y - 2108) / 75)));
  return 0.856 + 0.144 * shoulder - 0.132 * heel;
}

function createProfiledCanSide(radialSegments: number): MeshData {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  // Concentrate the rings where the diameter changes.
  const rings = [
    bottom,
    ...Array.from({ length: 12 }, (_, i) => 2174 - (i + 1) * 5.5),
    ...Array.from({ length: 14 }, (_, i) => 227 - i * 11),
    top
  ];
  for (const row of rings) {
    const y = (bottom - row) / radius - halfHeight;
    const r = canRadius(row);
    const slope = ((canRadius(row + 1) - canRadius(row - 1)) * radius) / 2;
    for (let i = 0; i <= radialSegments; i++) {
      const progress = i / radialSegments;
      const angle = progress * Math.PI * 2;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      positions.push(r * cosine, y, r * sine);
      normals.push(...normalize([cosine, slope, sine]));
      // Front at U=.75, back at U=.25, seam at the side.
      uvs.push(1 - progress, 1 - row / 2250);
    }
  }

  const heightSegments = rings.length - 1;
  const row = radialSegments + 1;
  for (let yIndex = 0; yIndex < heightSegments; yIndex += 1) {
    for (let xIndex = 0; xIndex < radialSegments; xIndex += 1) {
      const a = yIndex * row + xIndex;
      const b = a + row;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices)
  };
}

function createDisc(radius: number, segments: number, upward: boolean): MeshData {
  const positions: number[] = [0, 0, 0];
  const normals: number[] = [0, upward ? 1 : -1, 0];
  const uvs: number[] = [0.5, 0.5];
  const indices: number[] = [];

  for (let index = 0; index <= segments; index += 1) {
    const angle = (index / segments) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    positions.push(x, 0, z);
    normals.push(0, upward ? 1 : -1, 0);
    uvs.push(0.5 + x / (radius * 2), 0.5 + z / (radius * 2));
  }

  for (let index = 1; index <= segments; index += 1) {
    if (upward) indices.push(0, index + 1, index);
    else indices.push(0, index, index + 1);
  }

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices)
  };
}

function createTorus(
  majorRadius: number,
  minorRadius: number,
  majorSegments: number,
  minorSegments: number
): MeshData {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let major = 0; major <= majorSegments; major += 1) {
    const u = (major / majorSegments) * Math.PI * 2;
    for (let minor = 0; minor <= minorSegments; minor += 1) {
      const v = (minor / minorSegments) * Math.PI * 2;
      const radial = majorRadius + minorRadius * Math.cos(v);
      positions.push(
        radial * Math.cos(u),
        minorRadius * Math.sin(v),
        radial * Math.sin(u)
      );
      normals.push(Math.cos(u) * Math.cos(v), Math.sin(v), Math.sin(u) * Math.cos(v));
      uvs.push(major / majorSegments, minor / minorSegments);
    }
  }

  const row = minorSegments + 1;
  for (let major = 0; major < majorSegments; major += 1) {
    for (let minor = 0; minor < minorSegments; minor += 1) {
      const a = major * row + minor;
      const b = (major + 1) * row + minor;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b, b, d, c);
    }
  }

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices)
  };
}

function createShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to create WebGL shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? "Unknown shader compilation error.";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext) {
  const vertex = createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to create WebGL program.");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) ?? "Unknown WebGL program error.";
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

function uploadMesh(gl: WebGLRenderingContext, mesh: MeshData): GpuMesh {
  const position = gl.createBuffer();
  const normal = gl.createBuffer();
  const uv = gl.createBuffer();
  const index = gl.createBuffer();
  if (!position || !normal || !uv || !index)
    throw new Error("Unable to allocate WebGL buffers.");

  gl.bindBuffer(gl.ARRAY_BUFFER, position);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, normal);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, uv);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.uvs, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

  return { position, normal, uv, index, count: mesh.indices.length };
}

function createCan(gl: WebGLRenderingContext, compact: boolean) {
  let scale = 0.27;
  let aspect = 1;
  const program = createProgram(gl);
  gl.useProgram(program);
  const segments = compact ? 96 : 160;
  const body = uploadMesh(gl, createProfiledCanSide(segments));
  const disc = uploadMesh(gl, createDisc(1, segments, true));
  const bottomDisc = uploadMesh(gl, createDisc(0.85, segments, false));
  const rim = uploadMesh(gl, createTorus(0.86, 0.036, segments, 14));
  const bead = uploadMesh(gl, createTorus(0.85, 0.012, segments, 8));
  const score = uploadMesh(gl, createTorus(0.27, 0.013, 60, 8));
  const tab = uploadMesh(gl, createTorus(0.19, 0.055, 60, 12));

  const position = gl.getAttribLocation(program, "aPosition");
  const normal = gl.getAttribLocation(program, "aNormal");
  const uv = gl.getAttribLocation(program, "aUv");
  const model = gl.getUniformLocation(program, "uModel");
  const projection = gl.getUniformLocation(program, "uProjection");
  const metal = gl.getUniformLocation(program, "uMetal");

  const texture = gl.createTexture();
  if (!texture) throw new Error("Could not allocate Pulse Drip texture");
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.uniform1i(gl.getUniformLocation(program, "uTexture"), 0);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);

  function attribute(location: number, buffer: WebGLBuffer, size: number) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  }
  const parts: { mesh: GpuMesh; brightness: number; transform: Mat4 }[] = [];
  function part(
    mesh: GpuMesh,
    brightness: number,
    transform: Parameters<typeof composeModel>[0]
  ) {
    parts.push({ mesh, brightness, transform: composeModel(transform) });
  }
  const lid = halfHeight + 0.018;
  part(body, 0, {});
  part(bottomDisc, 0.75, { y: -halfHeight });
  part(rim, 1, { y: -halfHeight + 0.002, scaleX: 0.98, scaleZ: 0.98 });
  part(bead, 1.18, { y: -halfHeight - 0.029 });
  part(disc, 0.37, { y: lid, scaleX: 0.86, scaleZ: 0.86 });
  part(disc, 0.9, { y: lid + 0.003, scaleX: 0.8, scaleZ: 0.8 });
  part(rim, 1, { y: lid });
  part(bead, 1.13, { y: lid + 0.034 });
  part(score, 0.48, { x: 0.31, y: lid + 0.011, scaleZ: 1.16 });
  part(disc, 0.4, { x: -0.16, y: lid + 0.016, scaleX: 0.27, scaleZ: 0.16 });
  part(tab, 1.16, { x: -0.16, y: lid + 0.043, scaleX: 1.21, scaleZ: 0.78, scaleY: 0.45 });
  part(disc, 1.3, { y: lid + 0.064, scaleX: 0.058, scaleZ: 0.058 });

  return {
    resize(width: number, height: number) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      aspect = width / Math.max(1, height);
      scale = Math.min(aspect * 0.69, width < 600 ? 0.27 : 0.31);
    },
    apply(image: HTMLImageElement) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    draw(elapsed: number, x: number, y: number) {
      // Match the long-lens card view. Tilt the camera independently of the
      // 36-second axial spin so the lid stays visible the whole way round.

      const tilt = 0.125 + Math.sin(elapsed * 0.62) * 0.008 + y * 0.05;
      const lean = -0.093 + Math.sin(elapsed * 0.48) * 0.012 + x * 0.025;
      const camera = composeModel({
        y: Math.sin(elapsed * 0.88) * 0.055,
        rotateXValue: tilt,
        rotateZValue: lean
      });
      const spin = rotationY((elapsed * Math.PI) / 18 + x * 0.095);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(
        projection,
        false,
        multiply(scaling(scale / aspect, scale, -0.2), camera)
      );
      for (const { mesh, brightness, transform } of parts) {
        attribute(position, mesh.position, 3);
        attribute(normal, mesh.normal, 3);
        attribute(uv, mesh.uv, 2);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.index);
        gl.uniformMatrix4fv(model, false, multiply(spin, transform));
        gl.uniform1f(metal, brightness);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      }
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      for (const mesh of new Set(parts.map((part) => part.mesh))) {
        gl.deleteBuffer(mesh.position);
        gl.deleteBuffer(mesh.normal);
        gl.deleteBuffer(mesh.uv);
        gl.deleteBuffer(mesh.index);
      }
    }
  };
}

export function PulseCan3DRealistic({
  flavor,
  className = ""
}: {
  flavor: PulseFlavor;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadFlavor = useRef<((key: PulseFlavor["key"]) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;
    const compact = matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let can: ReturnType<typeof createCan>;
    try {
      can = createCan(gl, compact);
    } catch {
      // The card render remains visible when the GPU cannot compile the model.
      return;
    }
    let frame = 0;
    let visible = false;
    let elapsed = 0;
    let lastTime = 0;
    let current: HTMLImageElement | undefined;
    let ready = false;
    const target = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };

    function draw(now: number) {
      if (!ready || !visible || document.hidden || reduced.matches) return;
      // Cap phone rendering at 30fps without changing the rotation speed.
      if (!lastTime || !compact || now - lastTime >= 32) {
        if (lastTime) elapsed += (now - lastTime) / 1000;
        lastTime = now;
        pointer.x += (target.x - pointer.x) * 0.052;
        pointer.y += (target.y - pointer.y) * 0.052;
        can.draw(elapsed, pointer.x, pointer.y);
      }
      frame = requestAnimationFrame(draw);
    }
    const resume = () => {
      cancelAnimationFrame(frame);
      lastTime = 0;
      if (reduced.matches) {
        elapsed = 0;
        pointer.x = pointer.y = 0;
        if (ready) can.draw(0, 0, 0);
      } else if (ready && visible && !document.hidden) {
        frame = requestAnimationFrame(draw);
      }
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio, compact ? 1.5 : 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      can.resize(canvas.clientWidth, canvas.clientHeight);
      resume();
    });
    resize.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    intersection.observe(canvas);
    const move = (event: PointerEvent) => {
      target.x = (event.offsetX / canvas.clientWidth) * 2 - 1;
      target.y = (event.offsetY / canvas.clientHeight) * 2 - 1;
    };
    const leave = () => {
      target.x = target.y = 0;
    };
    const fallback = () => {
      ready = false;
      current = undefined;
      delete canvas.dataset.ready;
      cancelAnimationFrame(frame);
    };
    canvas.addEventListener("webglcontextlost", fallback);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    reduced.addEventListener("change", resume);
    document.addEventListener("visibilitychange", resume);
    loadFlavor.current = (key) => {
      fallback();
      if (gl.isContextLost()) return;
      const image = new Image();
      current = image;
      image.onload = () => {
        if (current !== image) return;
        can.apply(image);
        elapsed = 0;
        can.draw(0, 0, 0);
        ready = true;
        canvas.dataset.ready = key;
        resume();
      };
      image.src = `/images/pulse-drip/${key}-wrap.webp`;
    };
    return () => {
      fallback();
      loadFlavor.current = null;
      resize.disconnect();
      intersection.disconnect();
      canvas.removeEventListener("webglcontextlost", fallback);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", resume);
      document.removeEventListener("visibilitychange", resume);
      can.dispose();
    };
  }, []);

  useEffect(() => {
    loadFlavor.current?.(flavor.key);
  }, [flavor.key]);

  return (
    <div className={`pulse-can-realistic-root h-full w-full ${className}`}>
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[48%] h-[70%] w-[66%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-[86px] transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${flavor.glow}78 0%, ${flavor.glow}20 42%, transparent 73%)`
        }}
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[7.5%] left-1/2 h-[8%] w-[42%] -translate-x-1/2 rounded-full bg-black/65 blur-[22px]"
      />
      <canvas
        ref={canvasRef}
        className="relative z-10 block h-full w-full opacity-0 data-[ready]:opacity-100 drop-shadow-[0_34px_30px_rgba(0,0,0,.32)]"
        aria-label={`Interactive 3D can of Pulse Drip ${flavor.name}`}
      />
    </div>
  );
}
