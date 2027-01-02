import { BufferGeometry, Float32BufferAttribute, Matrix4, Vector3 } from 'three';
import { toThreeTheme, type AreTheme } from '../../theme';

// The face is 100 units square. The origin is the upper left, +z is towards
// the player. Dimensions are measured to the front surface of each solid.
export type Point = [number, number, number];
export type Drawing = (bench: Workshop) => void;
export type Piece = {
  draw: Drawing; x?: number; y?: number; z?: number; turn?: number; tilt?: number; swing?: number;
  scale?: number; speed?: number; children?: Piece[];
};
export type Finish = readonly [string, number];
export const enamel = (color: string): Finish => [color, 1];
export const metal = (color: string): Finish => [color, 2];
export const timber = (color: string): Finish => [color, 3];
export const matte = (color: string): Finish => [color, 4];
export const cloth = (color: string): Finish => [color, 5];
export const resin = (color: string): Finish => [color, 6];
export const tau = 2 * Math.PI;
const circle = (i: number, n: number) => i * tau / n;

export function pose(p: Piece) {
  const m = new Matrix4().makeRotationZ(-(p.turn ?? 0));
  if (p.swing) m.multiply(new Matrix4().makeRotationY(p.swing));
  if (p.tilt) m.multiply(new Matrix4().makeRotationX(p.tilt));
  if (p.scale !== undefined) m.scale(new Vector3(p.scale, p.scale, p.scale));
  return m.setPosition(p.x ?? 0, -(p.y ?? 0), p.z ?? 0);
}

type XY = [number, number];
type Profile = [number, number][];
type Edge = [number, number, number, number];
type Color = [number, number, number, number];
const colors = new Map<string, Color>();

function coat([hex, material]: Finish) {
  const key = hex + material;
  const existing = colors.get(key);
  if (existing) return existing;
  const rgb = Number.parseInt(hex.slice(1), 16);
  const value: Color = [(rgb >> 16) / 255, ((rgb >> 8) & 255) / 255, (rgb & 255) / 255, material];
  colors.set(key, value);
  return value;
}

// Each rigid part is a single indexed mesh, including turned mouldings,
// fasteners and inlay. A moving joint reuses its mesh on every frame.
export class Workshop {
  readonly brass: Finish;
  readonly gold: Finish;
  readonly bronze: Finish;
  readonly paint: Finish;
  readonly trim: Finish;
  readonly wood = timber('#864529');
  readonly walnut = timber('#502415');
  readonly black = enamel('#241b19');
  readonly recess = matte('#140d0b');
  readonly iron = metal('#5e5c58');
  readonly steel = metal('#bcb7a7');
  readonly red = enamel('#99271c');
  readonly ivory = enamel('#f3dfb5');
  readonly vellum = matte('#f2dbac');
  private vertices: number[] = [];
  private normals: number[] = [];
  private surfaces: number[] = [];
  private indices: number[] = [];

  constructor(theme: AreTheme, readonly miniature = false, private readonly compact = false) {
    const t = toThreeTheme(theme);
    this.brass = metal(t.metal);
    this.bronze = metal(t.metalDark);
    this.gold = metal(t.metalLight);
    this.paint = enamel(t.housing);
    this.trim = enamel(t.housingRaised);
  }

  // Batch a posed fixture into the stationary room mesh, with the same
  // transform order as the articulated instrument in the near view.
  fit(part: Piece, parent = new Matrix4()) {
    const transform = parent.clone().multiply(pose(part));
    const start = this.vertices.length;
    part.draw(this);
    const v = new Vector3();
    for (let k = start; k < this.vertices.length; k += 3) {
      v.fromArray(this.vertices,k).applyMatrix4(transform).toArray(this.vertices,k);
      v.fromArray(this.normals,k).transformDirection(transform).toArray(this.normals,k);
    }
    part.children?.forEach(child => this.fit(child,transform));
  }

  finish() {
    const mesh = new BufferGeometry();
    mesh.setAttribute('position', new Float32BufferAttribute(this.vertices, 3));
    mesh.setAttribute('normal', new Float32BufferAttribute(this.normals, 3));
    mesh.setAttribute('coat', new Float32BufferAttribute(this.surfaces, 4));
    mesh.setIndex(this.indices);
    return mesh;
  }

  private vertex(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: Color) {
    this.vertices.push(x, -y, z);
    this.normals.push(nx, -ny, nz);
    this.surfaces.push(...c);
    return this.vertices.length / 3 - 1;
  }

  private strip(start: number, count: number) {
    for (let i = 0; i < count; i++) {
      const a = start + i, b = start + (i + 1) % count;
      this.indices.push(a, a + count, b, b, a + count, b + count);
    }
  }

  private cap(x: number, y: number, z: number, edge: Edge[], c: Color, sign = 1) {
    const center = this.vertex(x, y, z, 0, 0, sign, c);
    for (const [a, b] of edge) this.vertex(a, b, z, 0, 0, sign, c);
    for (let i = 1; i <= edge.length; i++) {
      const next = center + 1 + i % edge.length;
      if (sign > 0) this.indices.push(center, next, center + i);
      else this.indices.push(center, center + i, next);
    }
  }

  // Sweep a section through a full revolution around the spindle.
  lathe(x: number, y: number, section: Profile, finish: Finish, count = 36, closed = true) {
    const c = coat(finish);
    if (this.miniature) count = Math.max(6, Math.ceil(count*.36));
    else if (this.compact) {
      const radius = Math.max(...section.map(([r])=>r));
      // Keep the chord error below a screen pixel at the inspection size.
      count = Math.min(count, Math.max(10, Math.ceil(10*Math.sqrt(radius))));
    }
    const directions = Array.from({ length: count }, (_, i): XY => [Math.cos(circle(i, count)), Math.sin(circle(i, count))]);
    for (let j = 1; j < section.length; j++) {
      const [r, z] = section[j - 1], [r2, z2] = section[j];
      const length = Math.hypot(z2 - z, r - r2) || 1;
      const side = (z2 - z) / length, rise = (r - r2) / length;
      const start = this.vertices.length / 3;
      for (const [radius, height] of [section[j - 1], section[j]]) {
        for (const [a, b] of directions) this.vertex(x + a * radius, y + b * radius, height, a * side, b * side, rise, c);
      }
      this.strip(start, count);
    }
    if (closed) for (const end of [0, section.length - 1]) {
      const [r, z] = section[end];
      if (r > 0) this.cap(x, y, z, directions.map(([a, b]) => [x + a * r, y + b * r, a, b]), c, end ? 1 : -1);
    }
  }

  disk(x: number, y: number, z: number, radius: number, depth: number, finish: Finish, bevel = 0.2, count = 32) {
    const b = Math.min(bevel, radius * 0.5, depth * 0.6);
    const section: Profile = [[radius, z - depth], [radius, z - b]];
    if (b) section.push([radius - b, z]);
    this.lathe(x, y, section, finish, count);
  }

  ring(x: number, y: number, z: number, radius: number, width: number, finish: Finish, count = 64) {
    const section: Profile = [];
    const steps = this.miniature || (this.compact && width<1.5) ? 5 : 8;
    for (let i = 0; i <= steps; i++) {
      const a = circle(i, steps);
      section.push([radius + width * 0.5 * Math.cos(a), z + width * 0.5 * Math.sin(a)]);
    }
    this.lathe(x, y, section, finish, count, false);
  }

  ball(x: number, y: number, z: number, radius: number, finish: Finish, count = 24) {
    const section: Profile = [];
    const bands = this.miniature ? 7 : this.compact && radius<2 ? 6 : 12;
    for (let i = 0; i <= bands; i++) {
      const a = (i / bands - 0.5) * Math.PI;
      section.push([radius * Math.cos(a), z + radius * Math.sin(a)]);
    }
    this.lathe(x, y, section, finish, count, false);
  }

  // A mitred bevel follows both the straight edges and the corner radii.
  block(x: number, y: number, z: number, width: number, height: number, depth: number, finish: Finish,
    radius = 0.6, bevel = 0.18, angle = 0) {
    const c = coat(finish);
    const r = Math.min(width / 2, height / 2, radius);
    const b = Math.min(bevel, r, depth * 0.8);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const edge: Edge[] = [];
    const top: Edge[] = [];
    const steps = r <= 0.1 || this.miniature ? 1 : this.compact ? Math.min(5, Math.ceil(1.7*Math.sqrt(r))) : Math.min(8, Math.ceil(r * 1.5) + 1);
    for (let i = 0; i < 4; i++) {
      const cx = (i === 0 || i === 3 ? 1 : -1) * (width / 2 - r);
      const cy = (i < 2 ? 1 : -1) * (height / 2 - r);
      for (let j = 0; j <= steps; j++) {
        const a = (i + j / steps) * Math.PI / 2 + angle;
        const nx = Math.cos(a), ny = Math.sin(a);
        const u = x + cx * cos - cy * sin + r * nx, v = y + cy * cos + cx * sin + r * ny;
        edge.push([u, v, nx, ny]);
        top.push([u - nx * b, v - ny * b, nx, ny]);
      }
    }
    const start = this.vertices.length / 3;
    for (const d of [depth, b]) for (const [u,v,i,j] of edge) this.vertex(u,v,z-d,i,j,0,c);
    this.strip(start, edge.length);
    if (b) {
      for (const path of [edge, top]) for (const [u,v,i,j] of path) this.vertex(u,v,path === top ? z : z-b,0.71*i,0.71*j,0.71,c);
      this.strip(start + 2 * edge.length, edge.length);
    }
    this.cap(x, y, z, top, c);
    this.cap(x, y, z - depth, edge, c, -1);
  }

  // Convex polygon in clockwise order on the face.
  slab(path: XY[], z: number, depth: number, finish: Finish) {
    const c = coat(finish);
    const area = path.reduce((sum,[u,v],i) => {
      const [a,b] = path[(i+1)%path.length];
      return sum + u*b - a*v;
    },0);
    if (area < 0) path = [...path].reverse();
    const edge: Edge[] = path.map(([x,y]) => [x,y,0,0]);
    const x = path.reduce((v, p) => v + p[0], 0) / path.length;
    const y = path.reduce((v, p) => v + p[1], 0) / path.length;
    this.cap(x, y, z, edge, c);
    this.cap(x, y, z-depth, edge, c, -1);
    path.forEach(([u,v], i) => {
      const [a,b] = path[(i + 1) % path.length];
      const l = Math.hypot(a-u,b-v) || 1;
      const start = this.vertices.length / 3;
      for (const h of [z-depth, z]) for (const [px,py] of [[u,v],[a,b]]) this.vertex(px,py,h,(b-v)/l,(u-a)/l,0,c);
      this.indices.push(start,start+2,start+1,start+1,start+2,start+3);
    });
  }

  rod(from: Point, to: Point, radius: number, finish: Finish, count = 12) {
    const c = coat(finish);
    if (this.miniature) count = 6;
    else if (this.compact) count = Math.min(count,Math.max(6,Math.ceil(9*Math.sqrt(radius))));
    const axis = new Vector3(...to).sub(new Vector3(...from)).normalize();
    const u = new Vector3(0, 0, 1);
    if (Math.abs(axis.z) > 0.98) u.set(0, 1, 0);
    u.cross(axis).normalize();
    const v = new Vector3().crossVectors(axis, u);
    const start = this.vertices.length / 3;
    for (const [x,y,z] of [from,to]) {
      for (let i = 0; i < count; i++) {
        const a = circle(i,count);
        const n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a));
        this.vertex(x+n.x*radius, y+n.y*radius, z+n.z*radius, n.x,n.y,n.z,c);
      }
    }
    this.strip(start, count);
    for (let j = 1; j < count-1; j++) {
      this.indices.push(start,start+j,start+j+1, start+count,start+count+j+1,start+count+j);
    }
  }

  curve(start: Point, middle: Point, end: Point, radius: number, finish: Finish, steps = 12) {
    if (this.miniature) steps = Math.ceil(steps*.55);
    let last = start;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, s = 1-t;
      const p = start.map((n,j) => n*s*s + 2*t*s*middle[j] + t*t*end[j]) as Point;
      this.rod(last, p, radius, finish, 8);
      last = p;
    }
  }

  // A continuous tube for a run that bends in depth. Adjacent rings share
  // vertices, so a tight bend has no gaps or exposed cylinder caps.
  tube(rings: { point: Point; radius: number; light: number }[], finish: Finish) {
    const [r, g, b, kind] = coat(finish);
    const count = this.miniature ? 6 : this.compact ? 10 : 14;
    const axis = new Vector3(), u = new Vector3(), v = new Vector3();
    let previous = 0;
    for (let i = 0; i < rings.length; i++) {
      const { point: [x, y, z], radius, light } = rings[i];
      const from = rings[Math.max(0, i - 1)].point, to = rings[Math.min(i + 1, rings.length - 1)].point;
      axis.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize();
      u.set(-axis.y, axis.x, 0).normalize();
      v.crossVectors(axis, u);
      const c: Color = [r * light, g * light, b * light, kind];
      const start = this.vertices.length / 3;
      for (let j = 0; j < count; j++) {
        const cos = Math.cos(circle(j,count)), sin = Math.sin(circle(j,count));
        const nx = u.x*cos + v.x*sin, ny = u.y*cos + v.y*sin, nz = v.z*sin;
        this.vertex(x+radius*nx, y+radius*ny, z+radius*nz, nx, ny, nz, c);
      }
      if (i) this.strip(previous, count);
      previous = start;
    }
  }

  screw(x: number, y: number, z: number, radius = 1.25, finish = this.brass) {
    this.disk(x,y,z-0.18,radius*1.13,0.3,this.recess,0.1,16);
    this.disk(x,y,z+0.16,radius,0.4,finish,radius*0.28,20);
    this.block(x,y,z+0.18,radius*1.5,radius*0.22,0.07,this.recess,0.06,0,(x+y)*0.7);
  }

  screws(x: number, y: number, z: number, width: number, height: number, r = 1.1) {
    for (const a of [-1,1]) for (const b of [-1,1]) this.screw(x+a*width/2,y+b*height/2,z,r);
  }
}

export function forge(draw: Drawing, theme: AreTheme, miniature = false, compact = false) {
  const workshop = new Workshop(theme,miniature,compact);
  draw(workshop);
  return workshop.finish();
}
