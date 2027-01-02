import { adder, catches, compass, decoder, evidence, cordBoard, inn, mapPins, paints, piano, power, press, radio, register, safe,
  survey, telegraph, throwAngle, typewriter, type Piece } from '@are/engine/components/hardware/Models';
import { pianoKeys } from '@are/engine/mechanisms/piano';
import { LAB_ENTRIES, type LabMechanismId } from '../model';
import { LOCK_PRESETS } from '../routes/lockPresets';

export const samples: Record<LabMechanismId, () => Piece[]> = {
  keypad: () => adder(),
  dial: () => safe(.4*Math.PI),
  inventory: () => evidence('key'),
  dialogue: () => evidence('operator'),
  switches: () => cordBoard(),
  sequence: () => press(6,4,[]),
  reveal: () => evidence('seal'),
  feedback: () => evidence('stamp'),
  tuner: () => radio(),
  levers: () => power([0,throwAngle,throwAngle,0]),
  cipher: () => decoder([0,0,0]),
  locks: () => compass(21,false,-1),
};

const blank = (n: number) => Array<boolean>(n).fill(false);
const building = (ordered = false) => [...inn(blank(16),ordered),...catches(false,true)];
const locks: Record<string, () => Piece[]> = {
  numeric: samples.keypad,
  pattern: () => [...mapPins([],null),...catches(false)],
  compass: samples.locks,
  musical: () => piano(pianoKeys(['Dó4','Ré4','Mi4','Fá4','Sol4','Lá4','Si4']),new Set()),
  password: () => typewriter(0,null,false),
  login: () => telegraph(false),
  colors: () => [...paints(['vermelho','azul','verde','amarelo','roxo','laranja','rosa','ciano','branco','preto'],[]),...catches(false)],
  switches: () => building(),
  'ordered-switches': () => building(true),
  'grid-4x4': () => [...register(true,blank(16)),...catches(false)],
  'grid-5x5': () => [...register(false,blank(25)),...catches(false)],
  'virtual-geolocation': () => [...survey(true,false,50,48),...catches(false)],
  'real-geolocation': () => [...survey(false,false,0,0),...catches(false)],
};

export const benches = [
  { title: 'Mesa da operadora', objects: ['dialogue','tuner','dial','cipher','password','keypad'] },
  { title: 'Oficina elétrica', objects: ['levers','switches','grid-4x4','musical','sequence'] },
  { title: 'Sala de mapas', objects: ['compass','pattern','real-geolocation','virtual-geolocation','inventory','reveal'] },
  { title: 'Arquivo da estação', objects: ['switches-rooms','ordered-switches','colors','grid-5x5','login','numeric','feedback'] },
];

export function exhibit(id: string) {
  const entry = LAB_ENTRIES.find(e => e.id===id);
  if (entry) return { id, entry, name:entry.artifact, build:samples[entry.id], lock:undefined };
  const lock = LOCK_PRESETS.find(p => p.definition.id === (id==='switches-rooms' ? 'switches' : id))!;
  return { id, entry:undefined, name:id==='numeric' ? 'Calculadora do arquivo' : lock.artifact, build:locks[lock.definition.kind], lock };
}
