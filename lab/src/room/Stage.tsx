import * as stylex from '@stylexjs/stylex';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Group, Mesh, MeshPhongMaterial } from 'three';
import { type AreTheme } from '@are/engine/theme';
import { forge, studioMaterial, type Drawing, type Piece } from '@are/engine/components/hardware/Models';
import { InstrumentBoundary, supportsWebGL, usesSoftwareDriver } from '@are/engine/components/hardware/Instrument';
import { Projection } from '@are/engine/components/hardware/Apparatus';
import { capturePointer } from '@are/engine/input/pointerCapture';
import { bookBase, fold, interior, positions, type Mount } from './scenery';
import { benches, exhibit } from './exhibits';

const s = stylex.create({
  turnArea: { display:'grid', placeItems:'center',width:'100%',height:'100%', minHeight:0, userSelect:'none',
    gridTemplateColumns:'minmax(0,1fr)',gridTemplateRows:'minmax(0,1fr)',
    touchAction:'pan-y', cursor:'grab', ':active': { cursor:'grabbing' } },
  stage: { width: 'min(100%, 1380px, calc((100dvh - 195px)*1.44))', minWidth: 'min(100%,260px)', aspectRatio: '1.44',
    position: 'relative', containerType: 'inline-size',
    '@supports (width: 1cqh)': { width: 'min(100%, 1380px, 144cqh)' },
  },
  // The square software canvas extends past the widescreen viewport.
  // Clip only the artwork, keeping the focus outlines on the buttons intact.
  light: { position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', filter: 'drop-shadow(0 3cqw 2.6cqw #0a0707a0)' },
  software: { position: 'absolute', width: '100%', aspectRatio: '1', top: '50%', transform: 'translateY(-50%)' },
  target: { position: 'absolute', backgroundColor: 'transparent', borderWidth: 0, transform: 'translate(-50%, -50%)',
    cursor: 'pointer', borderRadius: '18%', minWidth: 44, minHeight: 44, WebkitTapHighlightColor: 'transparent',
    ':focus-visible': { outline: '3px solid var(--object-accent)', outlineOffset: 3, boxShadow: '0 0 0 4px var(--print-wine)' } },
  placed: (x:number,y:number,w:number,h:number) => ({ left:x+'%', top:y+'%', width:w+'%', height:h+'%' }),
  solved: { position:'absolute', right:0, bottom:0, width:18, height:18, borderRadius:'50%', lineHeight:'17px',
    backgroundColor:'var(--print-success)',color:'var(--print-light)',boxShadow:'0 0 0 1px var(--object-accent)' },
});

const radius = 780;
const center = 42;
// Without perspective the top of the wall projects higher than the cover.
// Centre each orthographic view on the book and project the buttons from it too.
const softwareCenter = (above: boolean) => above ? 53 : 61;
const quarter = Math.PI/2;
const blank: Drawing = () => {};
export function wallNumber(turn: number) { return (turn % benches.length + benches.length) % benches.length; }
const span = (overhead: boolean) => overhead ? 370 : 270;
const pitch = (overhead: boolean) => overhead ? .69 : .28;

// Same perspective for accessible targets and the room. The back wall and
// foreground objects are at different distances from the camera.
function target(slot: Mount, above: boolean, flat: boolean) {
  const { x,h,z,size,lean } = slot;
  const a = pitch(above), height=span(above), width=height*1.44;
  const depth = (h-center)*Math.sin(a)+z*Math.cos(a);
  const zoom = flat ? 1 : radius/(radius-depth);
  const y = (h-(flat ? softwareCenter(above) : center))*Math.cos(a)-z*Math.sin(a);
  return s.placed(50+100*x*zoom/width,50-100*y*zoom/height,
    91*size*zoom/width, 97*size*Math.cos(a+lean)*zoom/height);
}

type Prop = { scenery?: boolean; part: Piece; material: MeshPhongMaterial; theme: AreTheme; lifted: boolean; instant: boolean };
function PropMesh({part, scenery=false, material, theme, lifted, instant}:Prop) {
  const mesh = useRef<Mesh>(null);
  const geometry = useMemo(() => forge(part.draw,theme,true),[part.draw,theme]);
  useEffect(() => () => geometry.dispose(),[geometry]);
  useFrame(({invalidate},dt) => {
    const node=mesh.current!;
    const y=-(part.y??0)+(lifted?3.5:0);
    if (instant || Math.abs(y-node.position.y)<.02) node.position.y=y;
    else { node.position.y+=(y-node.position.y)*(1-Math.exp(-26*dt)); invalidate(); }
  });
  return <mesh ref={mesh} geometry={geometry} material={material} dispose={null}
    scale={part.scale??1} position={[part.x??0,-(part.y??0),part.z??0]} rotation={[part.tilt??0,0,0]} castShadow receiveShadow={scenery} />;
}

type Scene = { theme: AreTheme; turn: number; overhead: boolean; instant: boolean; selected: string; drag: number };
function Cabinet({ index, rotation, material, theme, selected, instant }: {
  index:number; rotation:React.RefObject<Group|null>; material:MeshPhongMaterial; theme:AreTheme; selected:string; instant:boolean;
}) {
  const side=useRef<Group>(null);
  const parts=useMemo(() => interior(index),[index]);
  useFrame(() => {
    const angle = rotation.current!.rotation.y + index*quarter;
    const { height, forward, depth, hidden } = fold(angle);
    const wall = side.current!;
    wall.visible = !hidden;
    if (hidden) return;
    // Tilting a whole box would drive the front legs through the book.
    // Only the upright edge leans. The base retracts along the page.
    wall.matrix.set(
      1, 0, 0, 0,
      0, height, 0, 0,
      0, forward, depth, -120,
      0, 0, 0, 1,
    );
    wall.matrixWorldNeedsUpdate = true;
  });
  return <group rotation={[0,index*quarter,0]}>
    <group ref={side} matrixAutoUpdate={false}>
      <group position={[0,0,120]}>
        {parts.map((part,i) => <PropMesh key={i} scenery={i===0} part={part} material={material} theme={theme} instant={instant}
          lifted={benches[index].objects[i-1]===selected} />)}
      </group>
    </group>
  </group>;
}

function Diorama({theme,turn,overhead,instant,selected,drag}:Scene) {
  const pivot = useRef<Group>(null);
  // Build only the opening page on the first frame. At the start of a drag
  // the next page is still folded. Keep visited pages mounted for the return.
  const facing = wallNumber(turn);
  const approaching = wallNumber(turn - Math.sign(drag));
  const [built, setBuilt] = useState(() => [facing]);
  useEffect(() => {
    if (!built.includes(approaching)) setBuilt([...built, approaching]);
  }, [built, approaching]);
  const material=useMemo(() => studioMaterial(true),[]);
  useEffect(() => () => material.dispose(),[material]);
  const {camera,invalidate,size}=useThree();
  const angle=useRef(-turn*quarter);
  const elevation=useRef(pitch(overhead));
  const extent=useRef(span(overhead));
  const shadow=usesSoftwareDriver() ? 512 : 1024;
  const firstFrame=useRef(true);
  useLayoutEffect(() => { firstFrame.current=true; invalidate(); },[turn,overhead,instant,selected,drag,invalidate,size]);
  useFrame(({gl},dt) => {
    const elapsed=firstFrame.current ? Math.min(dt,.04) : dt;
    firstFrame.current=false;
    const change=(from:number,to:number) => {
      if (instant || drag || Math.abs(to-from)<.0008) return to;
      invalidate();
      return from+(to-from)*(1-Math.exp(-10*elapsed));
    };
    const g=pivot.current!;
    g.rotation.y=change(g.rotation.y,-turn*quarter+drag);
    elevation.current=change(elevation.current,pitch(overhead));
    extent.current=change(extent.current,span(overhead));
    camera.position.set(0,center+radius*Math.sin(elevation.current),radius*Math.cos(elevation.current));
    camera.lookAt(0,center,0);
    // Leave room for the corners of the cover when it is diagonal.
    const field = extent.current * (1+.205*Math.abs(Math.sin(2*g.rotation.y)));
    if ('fov' in camera) camera.fov=2*Math.atan(field/(radius*2))*180/Math.PI;
    camera.updateProjectionMatrix();
    gl.domElement.dataset.sceneReady='true';
    gl.domElement.dataset.wall=String(wallNumber(Math.round(-g.rotation.y/quarter)));
  }, -1); // Move the pivot before deciding which wall is facing the camera.
  return <>
    <directionalLight position={[-208,372,254]} castShadow shadow-mapSize={[shadow,shadow]} shadow-radius={2.5}
      shadow-camera-near={5} shadow-camera-far={940} shadow-normalBias={shadow===512 ? .94 : .51} shadow-bias={-.00051}
      shadow-camera-left={-260} shadow-camera-right={260} shadow-camera-top={260} shadow-camera-bottom={-260} />
    <group ref={pivot} rotation={[0,angle.current,0]}>
      <PropMesh scenery part={{draw:bookBase}} material={material} theme={theme} instant={instant} lifted={false} />
      {benches.map((_,i) => (i === facing || i === approaching || built.includes(i)) &&
        <Cabinet key={i} index={i} rotation={pivot} material={material} theme={theme} instant={instant} selected={selected} />)}
    </group>
  </>;
}

function SoftwareRoom({index,theme,overhead}:{index:number;theme:AreTheme;overhead:boolean}) {
  const parts = useMemo<Piece[]>(() => {
    const draw: Drawing = b => { bookBase(b); interior(index).forEach(part => b.fit(part)); };
    return [{ draw:blank, x:50, y:50, scale:100/(1.44*span(overhead)), tilt:pitch(overhead)-.145,
      swing:.082, children:[{draw,y:softwareCenter(overhead)}] }];
  },[index,overhead]);
  return <div {...stylex.props(s.software)}><Projection pieces={parts} theme={theme} miniature /></div>;
}

type Props = Omit<Scene,'drag'> & {
  open:(id:string)=>void; turnBy:(amount:number)=>void; hover:(id:string)=>void; solved:ReadonlySet<string>;
};
export function Stage({open,turnBy,hover,solved,...scene}:Props) {
  const start = useRef<{x:number;id:number;moved:boolean}|null>(null);
  const [drag,setDrag]=useState(0);
  const book=useRef<HTMLDivElement>(null);
  const side=wallNumber(scene.turn);
  const flat=!supportsWebGL();
  const face = (software: boolean) => <>
    <div {...stylex.props(s.light)} aria-hidden="true">
      {software ? <SoftwareRoom index={side} theme={scene.theme} overhead={scene.overhead} /> :
        <Canvas shadows={usesSoftwareDriver()?'basic':'percentage'} frameloop="demand" camera={{near:1,far:1300,position:[0,275,570]}}
          dpr={usesSoftwareDriver() ? 1.2 : [1,1.8]} gl={{alpha:true,antialias:true,powerPreference:'high-performance'}}>
          <Diorama {...scene} drag={drag} />
        </Canvas>}
    </div>
    {benches[side].objects.map((id,i) => <button type="button" key={id} data-exhibit={id}
      {...stylex.props(s.target,target(positions[side][i],scene.overhead,software))}
      aria-label={exhibit(id).name} aria-description={solved.has(id)?'Resolvido':undefined}
      onClick={e => { if (!e.detail || !start.current?.moved) open(id); }}
      onPointerEnter={e => { if (e.pointerType==='mouse') hover(id); }}
      onPointerLeave={() => hover('')} onFocus={() => hover(id)} onBlur={() => hover('')}>
      {solved.has(id) && <span aria-hidden="true" {...stylex.props(s.solved)}>✓</span>}
    </button>)}
  </>;
  return <div {...stylex.props(s.turnArea)} role="group" aria-label="Bancada em três dimensões"
    onPointerDown={e => {
      if (!e.isPrimary || e.button!==0) return;
      start.current={x:e.clientX,id:e.pointerId,moved:false};
    }}
    onPointerMove={e => {
      const held=start.current;
      if (held?.id!==e.pointerId || !e.buttons) return;
      const x=e.clientX-held.x;
      if (!held.moved && Math.abs(x)<8) return;
      held.moved=true;
      capturePointer(e.currentTarget,e.pointerId);
      if (!scene.instant && !flat) setDrag(Math.max(-quarter,Math.min(quarter,3*x/(book.current?.clientWidth || e.currentTarget.clientWidth))));
    }}
    onPointerUp={e => {
      const held=start.current;
      if (held?.id!==e.pointerId) return;
      const dx=e.clientX-held.x;
      if (Math.abs(dx)>Math.min(72,e.currentTarget.clientWidth*.14)) {
        held.moved=true;
        turnBy(dx<0?1:-1);
      }
      setDrag(0);
    }}
    onPointerCancel={() => { start.current=null; setDrag(0); }}>
    <div {...stylex.props(s.stage)} ref={book}>
      {flat ? face(true) : <InstrumentBoundary fallback={face(true)}>{face(false)}</InstrumentBoundary>}
    </div>
  </div>;
}
