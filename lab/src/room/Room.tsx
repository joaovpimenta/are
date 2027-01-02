import * as stylex from '@stylexjs/stylex';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { book, Icon } from '@are/engine/components/folio/Book';
import { HapticNotice, HapticSetting } from '@are/engine/components/folio/HapticSetting';
import { ActiveInstrument } from '@are/engine/components/hardware/Apparatus';
import { useFeedback } from '@are/engine/components/hardware/feedback';
import { Miniature } from '@are/engine/components/hardware/Exhibit';
import { LockPanel } from '@are/engine/components/locks/LockPanel';
import { InRoom } from '../harness/MechanismPage';
import { labRouteHref, type LabRouteProps } from '../model';
import { renderLabRoute } from '../routes';
import { LOCK_PRESETS } from '../routes/lockPresets';
import { benches, exhibit, samples } from './exhibits';
import { Stage, wallNumber } from './Stage';
import { room } from './styles';

type Props = Omit<LabRouteProps,'entry'> & {
  onToggleTheme: () => void;
  onToggleReducedMotion: () => void;
  onReset: () => void;
};
const notes = [
  'A estação está em silêncio. Toque em uma peça para examiná-la.',
  'Os fios da central prenderam a fita. Separe as linhas para ler o código.',
  'Procure a rota entre os alfinetes. Na bandeja, examine as pistas de perto.',
  'Há dois prédios no arquivo. Em um deles, importa a ordem das luzes.',
];
const portrait = samples.dialogue();
const wide = ['dialogue','inventory','feedback','reveal'];

export function Room(props: Props) {
  const { theme, session, snapshot, reducedMotion, onReset, onToggleTheme, onToggleReducedMotion } = props;
  const [turn,setTurn] = useState(0);
  const [selected,hover] = useState('');
  const [above,setAbove] = useState(false);
  const [current,inspect] = useState('');
  const [visited,setVisited] = useState<string[]>([]);
  const [opened,setOpened] = useState<ReadonlySet<string>>(new Set());
  const index = useRef<HTMLDialogElement>(null);
  const item = useRef<HTMLDialogElement>(null);
  const side = wallNumber(turn);
  const bench = benches[side];
  const note = <p {...stylex.props(room.sentence)}>{selected ? exhibit(selected).name : notes[side]}</p>;
  const active = current && exhibit(current);
  const solved = useMemo(() => {
    const done = new Set(opened);
    for (const [id,status] of Object.entries(snapshot.mechanismResults)) {
      if (id!=='locks' && status==='solved') done.add(id);
    }
    if (snapshot.completed) done.add('feedback');
    return done;
  },[opened,snapshot]);

  const sound = useFeedback();
  const turnBy = useCallback((delta:number) => {
    hover('');
    if (!delta) return;
    // Following the tape turns the room behind the inspection dialog.
    // Its button already sounded the paper, so keep that one tactile event.
    if (!item.current?.open) sound('paper');
    setTurn(n => n+delta);
  },[sound]);
  const open = (id:string) => {
    index.current?.close();
    const destination = benches.findIndex(b=>b.objects.includes(id));
    const offset = wallNumber(destination-side);
    turnBy(offset>2 ? offset-benches.length : offset);
    setVisited(prev=>prev.includes(id)?prev:[...prev,id]);
    inspect(id);
  };
  const solve = (id:string) => {
    if (opened.has(id)) return;
    const next = new Set(opened).add(id);
    setOpened(next);
    session.send({type:next.size===LOCK_PRESETS.length?'MECHANISM_SOLVED':'MECHANISM_ACTIVE', mechanismId:'locks'});
  };
  useLayoutEffect(() => {
    if (current) {
      item.current!.showModal();
      item.current!.focus({preventScroll:true});
      item.current!.scrollTop=0;
    }
  },[current]);
  useEffect(() => {
    const previous = document.title;
    document.title='Echo Station · Sala de testes';
    return () => { document.title=previous; };
  },[]);
  useLayoutEffect(() => {
    function change(e: KeyboardEvent) {
      if (item.current?.open || index.current?.open || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
        e.preventDefault();
        turnBy(e.key==='ArrowRight' ? 1 : -1);
      }
    }
    window.addEventListener('keydown',change);
    return () => window.removeEventListener('keydown',change);
  },[turnBy]);

  return <section {...stylex.props(room.surface)} aria-label="Echo Station">
    <header {...stylex.props(room.bar)}>
      <button type="button" {...stylex.props(book.bare, book.script, room.index)} aria-label="Índice da sala"
        title="Índice da sala" onClick={()=>index.current?.showModal()}>
        <Icon name="book" size={27}/><span {...stylex.props(room.brand)}>Echo Station</span>
      </button>
      <div>
        <h1 aria-live="polite" {...stylex.props(book.title,room.headline)}>{bench.title}</h1>
        <div {...stylex.props(room.pagination)}>
          <span {...stylex.props(room.rule)}/>Página {side+1} de {benches.length}<span {...stylex.props(room.rule)}/>
        </div>
      </div>
      <div {...stylex.props(room.cluster)}>
        <button type="button" {...stylex.props(book.bare,room.round,above && book.lit)}
          aria-pressed={above} aria-label="Vista de cima" title={above?'Voltar à vista frontal':'Olhar de cima'}
          onClick={()=>setAbove(a=>!a)}><Icon name="view" size={26}/></button>
      </div>
    </header>
    <div {...stylex.props(room.center)}>
      <Stage theme={theme} turn={turn} overhead={above} instant={reducedMotion} selected={selected}
        open={open} hover={hover} turnBy={turnBy} solved={solved} />
    </div>
    <div {...stylex.props(room.desk)}>
      <button type="button" aria-label="Lado anterior" {...stylex.props(book.bare,room.flip,room.left)}
        onClick={()=>turnBy(-1)}><Icon name="next" size={30}/></button>
      <span {...stylex.props(room.pageLabel)}>Arraste para girar</span>
      <aside {...stylex.props(book.paper,room.page)}>
        <span {...stylex.props(room.portrait)}><Miniature pieces={portrait} theme={theme}/></span>
        <strong {...stylex.props(room.voice)}>Operadora Vale</strong>
        {turn === 0 && !selected && !visited.length
          ? <HapticNotice closeStyle={room.noticeClose}>{note}</HapticNotice> : note}
      </aside>
      <button type="button" aria-label="Próximo lado" {...stylex.props(book.bare,room.flip,room.right)}
        onClick={()=>turnBy(1)}><Icon name="next" size={30}/></button>
    </div>
    <dialog ref={index} aria-labelledby="room-index" {...stylex.props(book.paper,room.sheet)}>
      <div {...stylex.props(room.row)}>
        <h2 id="room-index" {...stylex.props(book.title)}>Índice da sala</h2>
        <button type="button" {...stylex.props(book.bare)} aria-label="Fechar índice" onClick={()=>index.current?.close()}><Icon name="close"/></button>
      </div>
      <div {...stylex.props(room.preferences)}>
        <button type="button" {...stylex.props(book.bare)} onClick={onToggleTheme}><Icon name="palette"/>Trocar tema</button>
        <button type="button" {...stylex.props(book.bare,reducedMotion && book.lit)} onClick={onToggleReducedMotion} aria-pressed={reducedMotion}>
          <Icon name="motion"/>Movimento reduzido</button>
        <HapticSetting />
      </div>
      {benches.map(({title,objects})=><section key={title} {...stylex.props(room.group)}>
        <h3 {...stylex.props(room.groupTitle)}>{title}</h3>
        {objects.map(id=><button key={id} type="button" {...stylex.props(book.bare,room.link)} onClick={()=>open(id)}>
          {exhibit(id).name}{solved.has(id)?<span role="img" aria-label="Resolvido"><Icon name="feedback"/></span>:<Icon name="next" size={17}/>}
        </button>)}
      </section>)}
      <div {...stylex.props(room.preferences)}>
        <a {...stylex.props(book.bare)} href={labRouteHref('overview',window.location.pathname)}>Todos os testes</a>
        <a {...stylex.props(book.bare)} href="../../echo-station/">Jogar Echo Station</a>
        <button type="button" {...stylex.props(book.bare,book.error)} onClick={onReset}><Icon name="reset"/>Reiniciar a sala</button>
      </div>
    </dialog>
    <dialog ref={item} {...stylex.props(room.item)} aria-labelledby="room-object" onClose={e=>{if (e.target===e.currentTarget) inspect('');}}
      onClick={e=>{if(e.target===e.currentTarget) item.current?.close();}}>
      <div {...stylex.props(room.detail)}>
        <div {...stylex.props(room.row)}>
          <button type="button" {...stylex.props(book.bare,room.close)} aria-label="Voltar à sala" onClick={()=>item.current?.close()}>
            <span {...stylex.props(room.left)}><Icon name="next" size={26}/></span>
          </button>
          <h2 id="room-object" {...stylex.props(book.title,room.title)}>{active && active.name}</h2>
          <span {...stylex.props(room.badge)}>{solved.has(current) && <Icon name="feedback" />}</span>
        </div>
        <InRoom.Provider value={true}>
          {visited.map(id=>{
            const {entry,lock}=exhibit(id);
            return <div key={id} hidden={current!==id}>
              <ActiveInstrument.Provider value={id===current}>
                <div {...stylex.props(room.object,wide.includes(id)&&room.wide)}>
                  {entry ? renderLabRoute(entry.id,{...props,entry,onExamine:open}) : <>
                    <LockPanel definition={lock.definition} title={lock.artifact} theme={theme} reducedMotion={reducedMotion}
                      onSolved={()=>solve(id)} onError={()=>session.send({type:'MECHANISM_ERROR',mechanismId:'locks'})} />
                    {!solved.has(id) && <p {...stylex.props(room.message)}>{lock.instruction}</p>}
                  </>}
                </div>
              </ActiveInstrument.Provider>
            </div>;
          })}
        </InRoom.Provider>
        {active && <details key={current} {...stylex.props(room.message)}>
          <summary {...stylex.props(book.bare,room.silver)}><Icon name="reveal" size={18}/>Solução de teste</summary>
          <div {...stylex.props(room.answer)}>{active.entry?.solution ?? active.lock?.solutionLabel}</div>
        </details>}
      </div>
    </dialog>
  </section>;
}
