import type { PulseFlavorKey } from "./PulseFlavorData";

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
  varying vec2 vShadowDir;
  varying vec2 vUv;

  void main() {
    // Light the rotating can in studio space, before the camera tilt.
    vNormal = mat3(uModel) * aNormal;
    vUv = aUv;
    vec4 point = uModel * vec4(aPosition, 1.0);
    vAcross = point.x;
    vShadowDir = (vec3(0.57,0.0,0.68)*mat3(uModel)).xz;
    gl_Position = uProjection * point;
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform sampler2D uTexture;
  uniform sampler2D uLid;
  uniform float uMetal;
  varying vec3 vNormal;
  varying float vAcross;
  varying vec2 vShadowDir;
  varying vec2 vUv;

  float softbox(float d) {
    return exp(-d * d);
  }

  void main() {
    vec3 n = normalize(vNormal);
    if (uMetal < 0.0) {
      vec2 p = (vUv - 0.5)*1.7;
      float r = length(p);
      float gleam = softbox((vAcross+0.36)*6.0);
      float panel = 0.26*gleam + 0.23*softbox((vAcross-0.54)*10.0);
      float band = 0.21*sin(n.x*13.0) + 0.12*sin(n.x*32.0) + 0.08*cos(n.x*51.0);
      float flash = softbox((n.y-0.62)*6.0);
      if (uMetal < -2.5 || (uMetal > -1.5 && r > 0.754)) {
        // Reflections in the vertical walls of the groove, rim and rivet.
        float silver = 0.51 + 0.26*n.y + band + panel + 0.36*flash;
        // The inside wall receives less light below the rolled edge.
        if (uMetal > -1.5 && r < 0.85) silver *= mix(0.68,1.0,smoothstep(0.81,0.845,r));
        if (uMetal > -1.5) silver *= mix(0.39,1.0,smoothstep(0.78,0.838,r));
        gl_FragColor = vec4(vec3(0.94,0.965,1.0)*silver,1.0);
        return;
      }
      bool tab = uMetal < -1.5;
      vec2 uv = vec2(vUv.x, 1.0 - (vUv.y + (tab ? 1.0 : 0.0)) * 0.5);
      vec3 surface = texture2D(uLid, uv).rgb;
      if (tab) {
        float polish = max(0.0,0.52+0.48*n.y+band+panel);
        float edge = flash * (0.34+panel+0.3*n.z);
        gl_FragColor = vec4(surface*polish + vec3(0.54,0.74,1.0)*edge,1.0);
        return;
      }
      // Soft, displaced shadow. The penumbra widens under the lifted handle.
      float lift = max(0.0,(-p.x-0.08)/0.535);
      float gap = 0.012 + 0.082*lift*(0.65+0.35*lift);
      vec2 q = p - gap*vShadowDir;
      vec2 side = (q+vec2(0.165,0.0))/vec2(0.45,0.377);
      float outside = (pow(dot(side*side,side*side),0.25)-1.0)*0.4;
      float hole = (1.0-length((q+vec2(0.299,0.0))/vec2(0.178,0.268)))*0.2;
      float penumbra = 0.016+gap*0.65;
      float shadow = smoothstep(-penumbra,penumbra,max(outside,hole));
      vec3 metal = surface*(0.88+panel+0.22*flash)+vec3(0.08*gleam);
      gl_FragColor = vec4(metal*mix(0.26+gap*1.5,1.0,shadow),1.0);
      return;
    }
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

// A single batch of tight billboards. Each fragment intersects a rounded cap
// in the local tangent frame. Unlike a normal map this also covers the silhouette.
const DROP_VERTEX = `
  attribute vec3 aPosition; // center on the aluminum
  attribute vec3 aNormal;   // radius, elongation and shear
  attribute vec2 aUv;       // corner of the bounding quad
  uniform mat4 uProjection;
  uniform mat4 uModel;
  uniform vec3 uEye;
  uniform float uPixel;
  varying vec3 vFrame;
  varying vec3 vShape;
  varying vec2 vOffset;
  varying vec2 vPrint;

  void main() {
    vec3 point = aPosition;
    vec3 center = mat3(uModel) * point;
    vec2 radial = normalize(center.xz);
    float row = 1126.0 - point.y * 448.0;
    float shoulder = clamp((row - 84.0) / 143.0, 0.0, 1.0);
    float heel = clamp((row - 2108.0) / 75.0, 0.0, 1.0);
    float slope = 2.707 * shoulder * (1.0 - shoulder) - 4.731 * heel * (1.0 - heel);
    vFrame = vec3(radial, slope);
    vShape = aNormal;
    vPrint = vec2(0.75 + atan(point.x, point.z) / 6.2831853, 1.0 - row / 2250.0);
    float r = aNormal.x;
    vec2 size = vec2(1.65 + abs(aNormal.z), 1.55*aNormal.y + 0.35);
    vOffset = aUv * (size + 0.5 * uPixel / r);
    vec3 screenUp = vec3(0.0, uEye.z, -uEye.y);
    vec3 offset = vec3(vOffset.x, 0.0, 0.0) + screenUp * vOffset.y;
    // Only fragments on the near side or peeking around the edge can be visible.
    gl_Position = uProjection * vec4(center + r*(offset + 2.0*uEye), 1.0);
    if (radial.y < -0.34) gl_Position = vec4(2.0,2.0,2.0,1.0);
  }
`;

const DROP_FRAGMENT = `
  precision highp float;
  uniform sampler2D uTexture;
  uniform vec3 uEye;
  uniform float uPixel;
  varying vec3 vFrame;
  varying vec3 vShape;
  varying vec2 vOffset;
  varying vec2 vPrint;

  float bell(float x) { return exp(-x*x); }

  void main() {
    float r = vShape.x;
    float aa = min(1.4, uPixel/r);
    vec3 across = vec3(vFrame.y, 0.0, -vFrame.x);
    vec3 base = normalize(vec3(vFrame.x, vFrame.z, vFrame.y));
    mat3 frame = mat3(across, cross(base, across), base);
    vec3 eye = uEye * frame;
    vec3 p = vec3(vOffset.x, vOffset.y*uEye.z, -vOffset.y*uEye.y) * frame;

    // Ellipsoidal cap partly embedded in the metal. Longer beads taper at
    // the top under gravity. Distances in this frame are in drop radii.
    float stretch = vShape.y;
    float shear = vShape.z;
    float taper = min(0.26, 0.32*(stretch-1.0));
    float width = 1.0 - taper*clamp(p.y/stretch,-1.0,1.0);
    float depth = 0.88 + 0.09*sin(vPrint.y*420.0);
    vec3 radii = vec3(width, stretch, depth);
    vec3 o = vec3(p.x - p.y*shear, p.y, p.z + 0.24) / radii;
    vec3 d = vec3(eye.x - eye.y*shear, eye.yz) / radii;
    float t = -dot(o,d)/dot(d,d);
    vec3 closest = o + d*t;
    float disc = 1.0 - dot(closest,closest);
    float hit = t + sqrt(max(0.0,disc)/dot(d,d));
    vec3 q = p + eye*hit;
    float mask = smoothstep(-aa, aa, disc) * smoothstep(-0.45*aa,0.45*aa,q.z);
    // The cylinder occludes the far half of a bead crossing the horizon.
    if (eye.z < 0.0 && q.z < 0.5*eye.z*eye.z/r) discard;
    vec2 foot = p.xy - p.z * eye.xy / max(0.035,eye.z);
    foot.x -= shear*foot.y;
    vec2 pad = foot/radii.xy;
    float contact = length(pad);
    float shade = 0.34*bell((contact-0.94)/(0.14+aa*0.45))
                + 0.29*bell((length(pad-vec2(0.14,-0.29))-0.78)/0.34);
    shade *= smoothstep(0.0,0.27,eye.z) / (1.0+aa*0.8);
    if (mask < 0.005) {
      if (shade < 0.01) discard;
      gl_FragColor = vec4(0.015,0.02,0.04,shade);
      return;
    }

    vec3 surface = o + hit*d;
    vec3 n = surface/radii;
    n.y += n.x*(taper*surface.x/stretch-shear);
    n = normalize(n);
    // Follow the refracted ray down to the label (air to water, IOR 1.333).
    vec3 ray = refract(-eye,n,0.75);
    vec2 inkPoint = q.xy + ray.xy * max(q.z,0.0)/max(0.24,-ray.z);
    vec2 uv = vPrint + inkPoint*r/vec2(6.2831853,5.02232);
    vec3 ink = texture2D(uTexture,uv).rgb;
    vec3 reflection = frame * reflect(-eye,n);
    float facing = clamp(dot(n,eye),0.0,1.0);
    float fresnel = 0.02 + 0.98*pow(1.0-facing, 5.0);
    float light = 0.62 + 0.40*base.z - 0.13*base.x + 0.25*base.y;
    float rim = smoothstep(0.68,1.0,abs(base.x));
    // Dark upper meniscus, concentrated pool of light opposite the key.
    float pool = bell((surface.y+0.66)*3.6) * bell((surface.x-0.22)*1.6);
    float arc = bell((length(surface.xy)-0.89)*10.0)*max(0.0,-surface.y);
    float transmission = 0.81 - 0.31*surface.y - 0.29*pow(length(surface.xy),3.0);
    vec3 water = ink * light * (transmission + 0.56*pool);
    water += vec3(0.86,0.95,1.0)*(0.37*pool + 0.49*arc + 0.08*rim);
    // Rectangular studio lights stay fixed while the lenses rotate.
    vec3 key = reflection - vec3(-0.54,0.78,0.32);
    float glint = exp(-dot(key,key)*22.0);
    float strip = bell((reflection.x-0.86)*10.0)*smoothstep(-0.1,0.5,reflection.y);
    float edge = smoothstep(0.65,1.0,abs(reflection.x));
    vec3 sky = vec3(0.78,0.91,1.0)*(0.1 + edge + 0.55*rim);
    water = mix(water, sky, fresnel) + vec3(0.93,0.98,1.0) *
      (1.6*glint + 0.63*strip + 0.12*edge + rim*0.43*edge);
    mask *= 1.0 - 0.37*smoothstep(0.26,1.32,aa);
    float alpha = mask + (1.0-mask)*shade;
    gl_FragColor = vec4(water*mask/alpha,alpha);
  }
`;

// The droplet layout belongs to the flavor, independent of its display order.
const dewSeeds: Record<PulseFlavorKey, number> = {
  berry: 57528,
  citrus: 49271,
  arctic: 65785,
  mango: 74042
};

function createCondensation(flavor: PulseFlavorKey): MeshData {
  const positions: number[] = [],
    normals: number[] = [],
    uvs: number[] = [],
    indices: number[] = [];
  let seed = dewSeeds[flavor];
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const occupied = new Uint8Array(1408 * 1125);
  // Place the heavy drops first, then fill gaps with tiny satellite beads.
  for (const [count, min, max] of [
    [240, 14, 31],
    [1350, 5, 13],
    [6000, 1.6, 5]
  ]) {
    for (let i = 0; i < count; i++) {
      const x = random() * 2816,
        y = 126 + random() * 1980;
      const dx = Math.abs(x - 2112);
      const back = Math.abs(x - 704) < 394 && y > 195 && y < 2025;
      const finePrint =
        (dx < 360 && y > 1090 && y < 1235) ||
        (dx < 217 && y > 1270 && y < 1390) ||
        (dx < 148 && y > 1440 && y < 1730) ||
        (dx < 270 && y > 1780 && y < 1930);
      const copy = (dx < 365 && y > 425 && y < 1090) || (dx < 150 && y > 200 && y < 420);
      const r = min + (max - min) * random() ** 2;
      if (
        ((back || finePrint) && r > 3.2) ||
        (copy && r > 8 && random() < 0.83) ||
        (y < 230 && r > 11)
      )
        continue;
      if (occupied[Math.floor(y / 2) * 1408 + Math.floor(x / 2)]) continue;
      const stretch = 1.0 + random() ** 3 * Math.min(0.97, r / 21);
      const shear = (random() - 0.5) * 0.32;
      const gap = r * (r > 13 ? 1.52 : 1.32);
      for (
        let j = Math.floor((y - gap * stretch) / 2);
        j <= (y + gap * stretch) / 2;
        j++
      ) {
        const v = (2 * j - y) / stretch;
        const w = Math.sqrt(Math.max(0, gap * gap - v * v));
        for (let k = Math.floor((x - w) / 2); k <= (x + w) / 2; k++)
          occupied[j * 1408 + ((k + 1408) % 1408)] = 1;
      }
      const phi = (x / 2816 - 0.75) * Math.PI * 2;
      const rad = canRadius(y);
      const start = positions.length / 3;
      for (let k = 0; k < 4; k++) {
        positions.push(rad * Math.sin(phi), (1126 - y) / radius, rad * Math.cos(phi));
        normals.push(r / radius, stretch, shear);
      }
      uvs.push(-1, -1, 1, -1, 1, 1, -1, 1);
      indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
  }
  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices)
  };
}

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

// Sweep a section through closed rings around the vertical axis. Ring order
// goes from the center out across the top, then back along the underside.
function sweepRings(
  segments: number,
  rows: number,
  point: (row: number, c: number, s: number) => Vec3
): MeshData {
  const vertices: Vec3[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let row = 0; row < rows; row++) {
    for (let i = 0; i < segments; i++) {
      const angle = (i * Math.PI * 2) / segments;
      const p = point(row, Math.cos(angle), Math.sin(angle));
      vertices.push(p);
      uvs.push(0.5 + p[0] / 1.7, 0.5 + p[2] / 1.7);
    }
  }
  for (let k = 0; k < vertices.length; k++) {
    const next = k % segments === segments - 1 ? k - segments + 1 : k + 1;
    const prev = k % segments === 0 ? k + segments - 1 : k - 1;
    const a = vertices[prev],
      b = vertices[next];
    const inner = vertices[k - segments] ?? vertices[k];
    const outer = vertices[k + segments] ?? vertices[k];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2];
    const dr = outer[0] - inner[0],
      dh = outer[1] - inner[1],
      ds = outer[2] - inner[2];
    // A lathed center ring collapses to a point with an upward normal.
    if (dx === 0 && dz === 0) normals.push(0, 1, 0);
    else
      normals.push(
        ...normalize([dy * ds - dz * dh, dz * dr - dx * ds, dx * dh - dy * dr])
      );
    if (k + segments < vertices.length)
      indices.push(k, next, k + segments, next, next + segments, k + segments);
  }
  return {
    positions: new Float32Array(vertices.flat()),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices)
  };
}

function turnedMetal(segments: number, profile: [number, number][]) {
  return sweepRings(segments, profile.length, (row, c, s) => {
    const [r, h] = profile[row];
    return [r * c, h, r * s];
  });
}

function createLid(segments: number) {
  // Recessed panel, raised bead, countersink and the folded double seam.
  return turnedMetal(segments, [
    [0, 0],
    [0.68, 0],
    [0.718, 0],
    [0.731, 0.005],
    [0.746, 0.008],
    [0.757, 0.002],
    [0.769, -0.024],
    [0.777, -0.039],
    [0.79, -0.043],
    [0.802, -0.036],
    [0.81, -0.018],
    [0.831, 0.072],
    [0.835, 0.086],
    [0.845, 0.096],
    [0.86, 0.1],
    [0.875, 0.097],
    [0.886, 0.087],
    [0.89, 0.076],
    [0.89, 0.03],
    [0.888, 0.021],
    [0.878, 0.013],
    [0.85, 0.01]
  ]);
}

function createPullTab() {
  // A rolled blue ring with an open finger hole and a solid nose at the rivet.
  // Each pair describes the fraction from hole to outside, and sheet height.
  const section = [
    [0, 0.021],
    [0, 0.034],
    [0.016, 0.043],
    [0.047, 0.046],
    [0.09, 0.037],
    [0.19, 0.033],
    [0.38, 0.033],
    [0.58, 0.033],
    [0.79, 0.033],
    [0.89, 0.036],
    [0.94, 0.047],
    [0.975, 0.046],
    [1, 0.036],
    [1, 0.018],
    [0.975, 0.009],
    [0.93, 0.006],
    [0.77, 0.009],
    [0.54, 0.009],
    [0.31, 0.009],
    [0.07, 0.009],
    [0.018, 0.012],
    [0, 0.021]
  ];
  return sweepRings(96, section.length, (row, c, s) => {
    const [f, h] = section[row];
    const round = (v: number) => Math.sign(v) * Math.sqrt(Math.abs(v));
    const x = (-0.299 + 0.178 * c) * (1 - f) + (-0.165 + 0.45 * round(c)) * f;
    const z = 0.268 * s * (1 - f) + 0.377 * round(s) * f;
    // Leave the rivet and the tip flat. Curve up only the free end.
    const bend = Math.max(0, (-x - 0.08) / 0.535);
    return [x, h + 0.082 * bend * (0.65 + 0.35 * bend), z];
  });
}

function createBottomDisc(radius: number, segments: number): MeshData {
  const positions: number[] = [0, 0, 0];
  const normals: number[] = [0, -1, 0];
  const uvs: number[] = [0.5, 0.5];
  const indices: number[] = [];

  for (let index = 0; index <= segments; index += 1) {
    const angle = (index / segments) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    positions.push(x, 0, z);
    normals.push(0, -1, 0);
    uvs.push(0.5 + x / (radius * 2), 0.5 + z / (radius * 2));
  }

  for (let index = 1; index <= segments; index += 1) {
    indices.push(0, index, index + 1);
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

function createProgram(
  gl: WebGLRenderingContext,
  vertexSource: string,
  fragmentSource: string
) {
  const vertex = createShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!program) throw new Error("Unable to create WebGL program.");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.bindAttribLocation(program, 1, "aNormal");
  gl.bindAttribLocation(program, 2, "aUv");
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

export function createCan(gl: WebGLRenderingContext, compact: boolean) {
  let materialsReady = false;
  let scale = 0.27;
  let aspect = 1;
  const program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
  const water = createProgram(gl, DROP_VERTEX, DROP_FRAGMENT);
  let drops: GpuMesh | undefined;
  const eye = gl.getUniformLocation(water, "uEye");
  const pixel = gl.getUniformLocation(water, "uPixel");

  const waterProjection = gl.getUniformLocation(water, "uProjection");
  const waterModel = gl.getUniformLocation(water, "uModel");
  gl.useProgram(water);
  gl.uniform1i(gl.getUniformLocation(water, "uTexture"), 0);
  gl.useProgram(program);
  const segments = compact ? 96 : 160;
  const body = uploadMesh(gl, createProfiledCanSide(segments));
  const plate = uploadMesh(gl, createLid(segments));
  const tab = uploadMesh(gl, createPullTab());
  const rivet = uploadMesh(
    gl,
    turnedMetal(48, [
      [0, 0.065],
      [0.044, 0.064],
      [0.062, 0.061],
      [0.073, 0.054],
      [0.078, 0.045],
      [0.077, 0.034],
      [0.067, 0.027]
    ])
  );
  const bottomDisc = uploadMesh(gl, createBottomDisc(0.85, segments));
  const rim = uploadMesh(gl, createTorus(0.86, 0.036, segments, 14));
  const bead = uploadMesh(gl, createTorus(0.85, 0.012, segments, 8));

  const position = gl.getAttribLocation(program, "aPosition");
  const normal = gl.getAttribLocation(program, "aNormal");
  const uv = gl.getAttribLocation(program, "aUv");
  const model = gl.getUniformLocation(program, "uModel");
  const projection = gl.getUniformLocation(program, "uProjection");
  const metal = gl.getUniformLocation(program, "uMetal");

  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
  const textures = ["uTexture", "uLid"].map((name, unit) => {
    const texture = gl.createTexture();
    if (!texture) throw new Error("Could not allocate Pulse Drip texture");
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_WRAP_S,
      unit === 1 ? gl.CLAMP_TO_EDGE : gl.REPEAT
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    // Preserve lid detail when the disk is viewed at a shallow angle.
    if (anisotropy && unit === 1) {
      const max = gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(
        gl.TEXTURE_2D,
        anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(max, 4)
      );
    }
    return texture;
  });
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  function upload(unit: number, image: HTMLImageElement) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);

  function attribute(location: number, buffer: WebGLBuffer, size: number) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  }
  function release(mesh: GpuMesh) {
    gl.deleteBuffer(mesh.position);
    gl.deleteBuffer(mesh.normal);
    gl.deleteBuffer(mesh.uv);
    gl.deleteBuffer(mesh.index);
  }
  const parts: { mesh: GpuMesh; brightness: number; transform: Mat4 }[] = [];
  function part(
    mesh: GpuMesh,
    brightness: number,
    transform: Parameters<typeof composeModel>[0]
  ) {
    parts.push({ mesh, brightness, transform: composeModel(transform) });
  }
  const lid = halfHeight - 0.025;
  part(body, 0, {});
  part(bottomDisc, 0.75, { y: -halfHeight });
  part(rim, 1, { y: -halfHeight + 0.002, scaleX: 0.98, scaleZ: 0.98 });
  part(bead, 1.18, { y: -halfHeight - 0.029 });
  // Separate surfaces share the can's spin axis and recessed panel height.
  part(plate, -1, { y: lid });
  part(tab, -2, { y: lid });
  part(rivet, -3, { x: 0.015, y: lid });

  return {
    resize(width: number, height: number, exportScale?: number) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      aspect = width / Math.max(1, height);
      scale = exportScale ?? Math.min(aspect * 0.69, width < 600 ? 0.27 : 0.31);
    },
    apply(image: HTMLImageElement, lid: HTMLImageElement, key: PulseFlavorKey) {
      const previous = drops;
      drops = uploadMesh(gl, createCondensation(key));
      if (previous) release(previous);
      upload(0, image);
      if (!materialsReady) {
        upload(1, lid);
        materialsReady = true;
      }
    },
    draw(elapsed: number, x: number, y: number, upright = false) {
      // Match the long-lens card view. Tilt the camera independently of the
      // 36-second axial spin so the lid stays visible the whole way round.

      const tilt = 0.225 + Math.sin(elapsed * 0.62) * 0.008 + y * 0.05;
      const lean = upright ? 0 : -0.093 + Math.sin(elapsed * 0.48) * 0.012 + x * 0.025;
      const camera = composeModel({
        y: Math.sin(elapsed * 0.88) * 0.055,
        rotateXValue: tilt,
        rotateZValue: lean
      });
      const spin = rotationY((elapsed * Math.PI) / 18 + x * 0.095);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const view = multiply(scaling(scale / aspect, scale, -0.2), camera);
      gl.useProgram(program);
      gl.uniformMatrix4fv(projection, false, view);
      for (const { mesh, brightness, transform } of parts) {
        attribute(position, mesh.position, 3);
        attribute(normal, mesh.normal, 3);
        attribute(uv, mesh.uv, 2);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.index);
        gl.uniformMatrix4fv(model, false, multiply(spin, transform));
        gl.uniform1f(metal, brightness);
        gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      }
      if (!drops) return;
      gl.useProgram(water);
      gl.uniformMatrix4fv(waterProjection, false, view);
      gl.uniformMatrix4fv(waterModel, false, spin);
      gl.uniform3f(eye, 0, Math.sin(tilt), Math.cos(tilt));
      gl.uniform1f(pixel, 2 / (scale * gl.drawingBufferHeight));
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(
        gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE,
        gl.ONE_MINUS_SRC_ALPHA
      );
      gl.depthMask(false);
      attribute(position, drops.position, 3);
      attribute(normal, drops.normal, 3);
      attribute(uv, drops.uv, 2);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, drops.index);
      gl.drawElements(gl.TRIANGLES, drops.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    },
    dispose() {
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteProgram(program);
      gl.deleteProgram(water);
      if (drops) release(drops);
      for (const mesh of new Set(parts.map((part) => part.mesh))) release(mesh);
    }
  };
}
