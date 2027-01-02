import { Matrix4, Vector3, type BufferGeometry } from 'three';
import type { AreTheme } from '../../theme';
import { forge, pose, type Drawing, type Piece } from './Workshop';

// Orthographic projection is shared with the WebGL camera. Use the same
// triangles and a depth buffer on devices without WebGL and for miniatures.
export const inclination = 0.145;
export const azimuth = -0.082;
const stock = new WeakMap<Drawing, WeakMap<AreTheme, BufferGeometry>>();

const models = new WeakMap<Drawing, WeakMap<AreTheme, BufferGeometry>>();
function mesh(draw: Drawing, theme: AreTheme, miniature: boolean) {
  const cache = miniature ? models : stock;
  let variants = cache.get(draw);
  if (!variants) cache.set(draw, variants = new WeakMap());
  let result = variants.get(theme);
  if (!result) variants.set(theme, result = forge(draw, theme, miniature, true));
  return result;
}

function project(geometry: BufferGeometry, matrix: Matrix4, width: number) {
  const { position, normal, coat } = geometry.attributes;
  const stride = 7;
  const out = new Float32Array(position.count * stride);
  const point = new Vector3();
  for (let i = 0, k = 0; i < position.count; i++, k += stride) {
    point.fromBufferAttribute(position, i).applyMatrix4(matrix);
    out[k] = (0.5 + point.x / 100) * width;
    out[k+1] = (0.5 - point.y / 100) * width;
    out[k+2] = point.z;
    const { x, y, z } = point.fromBufferAttribute(normal, i).transformDirection(matrix);
    const gloss = coat.getW(i);
    const l = 0.52 + 0.7 * Math.max(0, -0.39*x + 0.55*y + 0.74*z) + 0.21 * Math.max(0,x-y);
    const shine = (gloss === 2 ? 0.62 : gloss === 6 ? 0.49 : gloss === 1 ? 0.24 : 0.04)
      * (Math.pow(Math.max(0, -0.2*x + 0.3*y + 0.93*z), 22) + 0.36 * (1 - Math.abs(z)));
    out[k+3] = (coat.getX(i) * l + shine) * 255;
    out[k+4] = (coat.getY(i) * l + shine * 0.92) * 255;
    out[k+5] = (coat.getZ(i) * l + shine * 0.75) * 255;
    out[k+6] = gloss;
  }
  return out;
}

export function renderSoftware(canvas: HTMLCanvasElement, parts: Piece[], theme: AreTheme, width: number, miniature = false) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !width) return;
  canvas.width = canvas.height = width;
  const image = ctx.createImageData(width, width);
  const depth = new Float32Array(width * width).fill(-Infinity);
  const camera = new Matrix4().makeRotationX(inclination)
    .multiply(new Matrix4().makeRotationY(azimuth))
    .multiply(new Matrix4().makeTranslation(-50,50,0));

  function draw(part: Piece, parent: Matrix4) {
    const transform = parent.clone().multiply(pose(part));
    const geometry = mesh(part.draw, theme, miniature);
    const v = project(geometry, transform, width);
    const index = geometry.index!.array;
    for (let k = 0; k < index.length; k += 3) {
      const a = index[k]*7, b = index[k+1]*7, c = index[k+2]*7;
      const ax = v[a], ay = v[a+1], bx = v[b], by = v[b+1], cx = v[c], cy = v[c+1];
      const area = (by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
      if (area >= -0.0001) continue;
      const left = Math.max(0, Math.ceil(Math.min(ax,bx,cx)));
      const right = Math.min(width-1, Math.floor(Math.max(ax,bx,cx)));
      const top = Math.max(0, Math.ceil(Math.min(ay,by,cy)));
      const bottom = Math.min(width-1, Math.floor(Math.max(ay,by,cy)));
      for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
        const u = ((by-cy)*(x-cx)+(cx-bx)*(y-cy))/area;
        const w = ((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/area;
        const t = 1-u-w;
        if (u < -0.00001 || w < -0.00001 || t < -0.00001) continue;
        const z = u*v[a+2]+w*v[b+2]+t*v[c+2];
        const pixel = y*width+x;
        if (z < depth[pixel]) continue;
        depth[pixel] = z;
        image.data[4*pixel+3] = 255;
        const finish = v[a+6];
        const grain = ((x*12553 ^ y*96253) & 255) / 255 - 0.5;
        const texture = finish === 3 ? 0.95 + 0.09*Math.sin(y*1.81 + Math.sin(x*.04)) :
          finish === 5 ? 0.78 + .12*Math.sin(x*800/width) + .08*Math.sin(y*800/width) :
          finish === 2 ? .97 + .19*Math.sin((x+y*.5)*15/width) : 1;
        for (let i = 0; i < 3; i++) image.data[pixel*4+i] =
          (v[a+3+i]*u + v[b+3+i]*w + v[c+3+i]*t) * (texture + .08*grain);
      }
    }
    part.children?.forEach(p => draw(p, transform));
  }
  parts.forEach(p => draw(p, camera));
  // Contact shadow from the depth of the preceding surface.
  const offset = Math.max(1, Math.round(width / 230));
  for (let i = offset * (width+1); i < depth.length; i++) {
    if (depth[i] + 0.65 < depth[i-offset*(width+1)]) {
      for (let c = 0; c < 3; c++) image.data[i*4+c] *= 0.69;
    }
  }
  ctx.putImageData(image,0,0);
  canvas.dataset.sceneReady = 'true';
}
