import { ActiveInstrument } from '../hardware/Apparatus';
import { art } from '../hardware/Art';
import { useFeedback } from '../hardware/feedback';
import * as stylex from '@stylexjs/stylex';
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { headingFromOrientation, isCompassDirection, isHeadingAligned } from '../../input/deviceCompass';
import { matchesLockInput, type LockDefinition, type LockValue } from '../../mechanisms/locks';
import type { AreTheme } from '../../theme';
import { toObjectThemeStyle } from '../../theme';
import { LockObject3D, type LockVisualStatus } from './LockObject3D';

type LockPanelProps = {
  definition: LockDefinition;
  theme: AreTheme;
  title?: string;
  resetKey?: number;
  reducedMotion?: boolean;
  onSolved?: () => void;
  onActive?: () => void;
  onError?: () => void;
};

type LockStatus = LockVisualStatus;

const styles = stylex.create({
  shell: { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 8, color: 'var(--object-text)', minWidth: 0 },
  feedback: { margin: 0, minHeight: 24, color: 'var(--object-muted)', textAlign: 'center', fontSize: 17 },
  announced: { position: 'absolute', clipPath: 'inset(50%)', width: 1, height: 1, overflow: 'hidden' },
  feedbackError: { color: 'var(--object-danger)' }, feedbackSolved: { color: 'var(--object-success)' },
});

const labels: Record<LockDefinition['kind'], string> = {
  numeric: 'Cadeado numérico', pattern: 'Cadeado de esquema 3×3', direction: 'Cadeado direcional',
  compass: 'Cadeado bússola', colors: 'Cadeado de cores', musical: 'Cadeado musical',
  password: 'Cadeado de senha', login: 'Terminal de login', switches: 'Matriz de interruptores',
  'ordered-switches': 'Interruptores ordenados', 'grid-4x4': 'Grade 4×4', 'grid-5x5': 'Grade 5×5',
  'virtual-geolocation': 'Mapa de geolocalização virtual', 'real-geolocation': 'Verificação de geolocalização real',
};

const defaultOptions: Partial<Record<LockDefinition['kind'], readonly string[]>> = {
  pattern: ['1', '2', '3', '4', '5', '6', '7', '8', '9'], direction: ['↑', '→', '↓', '←'],
  compass: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
  colors: ['Vermelho', 'Azul', 'Verde', 'Amarelo', 'Roxo', 'Laranja', 'Rosa', 'Ciano', 'Branco', 'Preto'],
  musical: ['Dó4', 'Ré4', 'Mi4', 'Fá4', 'Sol4', 'Lá4', 'Si4'],
  switches: Array.from({ length: 16 }, (_, index) => String(index + 1)),
  'ordered-switches': Array.from({ length: 16 }, (_, index) => String(index + 1)),
  'grid-4x4': Array.from({ length: 16 }, (_, index) => String(index + 1)),
  'grid-5x5': Array.from({ length: 25 }, (_, index) => String(index + 1)),
};

type CompassDeviceOrientationEvent = Event & {
  alpha: number | null;
  absolute: boolean;
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
};

export function LockPanel({ definition, theme, title, resetKey = 0, reducedMotion = false, onSolved, onActive, onError }: LockPanelProps) {
  const visible = useContext(ActiveInstrument);
  const sound = useFeedback();
  const locationRequest = useRef(0);
  const [heading, setHeading] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [secondaryText, setSecondaryText] = useState('');
  const [sequence, setSequence] = useState<string[]>([]);
  const [coordinates, setCoordinates] = useState('');
  const [status, setStatus] = useState<LockStatus>('pending');
  const [message, setMessage] = useState('Aguardando entrada.');
  const compassRegistration = useRef<string | null>(null);
  const currentStatus = useRef<LockStatus>('pending');
  const currentCompassTarget = useRef<string | undefined>(undefined);
  const chooseCompassDirection = useRef<(value: string) => void>(() => undefined);
  const variables = toObjectThemeStyle(theme);
  const options = useMemo(() => definition.options ?? defaultOptions[definition.kind] ?? [], [definition]);
  const isGeolocation = definition.kind === 'virtual-geolocation' || definition.kind === 'real-geolocation';

  const clear = () => {
    setText(''); setSecondaryText(''); setSequence([]); setCoordinates(''); setStatus('pending');
    locationRequest.current++;
    compassRegistration.current = null;
    setMessage('Aguardando entrada.');
  };

  useEffect(() => { clear(); return () => { locationRequest.current++; }; }, [resetKey, definition.id]);

  const markActive = () => {
    if (status !== 'solved') setStatus('active');
    setMessage('Entrada registrada.');
    onActive?.();
  };

  const choose = (value: string) => {
    if (status === 'solved') return;
    if (definition.kind === 'musical') {
      const next = status === 'error' ? [value] : [...sequence, value];
      setSequence(next);
      if (matchesLockInput(definition, next)) {
        setStatus('solved'); setMessage('Cadeado aberto. A melodia está completa.'); onSolved?.();
      } else if (next.length >= definition.solution.length) {
        setStatus('error'); setMessage('A melodia não confere. Toque a primeira nota para recomeçar.'); onError?.();
      } else {
        setStatus('active'); setMessage(next.join(' · ')); onActive?.();
      }
      return;
    }
    if ((definition.kind === 'pattern' || definition.kind === 'ordered-switches') && sequence.includes(value)) return;
    if (definition.kind === 'compass' && Array.isArray(definition.solution) && sequence.length >= definition.solution.length) return;
    if (definition.kind !== 'numeric') {
      sound(definition.kind === 'colors' || definition.kind === 'grid-4x4' ? 'glass'
        : definition.kind.includes('switches') ? 'lever' : 'pin');
    }
    markActive();
    if (definition.kind === 'numeric') {
      setText((current) => current + value);
      return;
    }
    if (definition.kind === 'switches' || definition.kind === 'grid-4x4' || definition.kind === 'grid-5x5') {
      setSequence((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
      return;
    }
    if (definition.kind === 'pattern' || definition.kind === 'ordered-switches') {
      setSequence((current) => current.includes(value) ? current : [...current, value]);
      return;
    }
    setSequence((current) => [...current, value]);
  };

  const compassSolution = useMemo(
    () => definition.kind === 'compass' && Array.isArray(definition.solution)
      ? definition.solution.filter((value): value is string => typeof value === 'string' && isCompassDirection(value))
      : [],
    [definition],
  );
  const compassTarget = compassSolution[sequence.length];
  currentStatus.current = status;
  currentCompassTarget.current = compassTarget;
  chooseCompassDirection.current = choose;

  useLayoutEffect(() => {
    if (!visible || definition.kind !== 'compass' || typeof window === 'undefined') return;
    const handleOrientation = (rawEvent: Event) => {
      const event = rawEvent as CompassDeviceOrientationEvent;
      const isNativeOrientationEvent = typeof window.DeviceOrientationEvent === 'function'
        && rawEvent instanceof window.DeviceOrientationEvent;
      const nextHeading = headingFromOrientation({
        alpha: event.alpha,
        absolute: event.absolute,
        eventType: rawEvent.type,
        webkitCompassHeading: event.webkitCompassHeading,
        webkitCompassAccuracy: event.webkitCompassAccuracy,
      }, isNativeOrientationEvent ? window.screen.orientation?.angle ?? 0 : 0);
      if (nextHeading === null) return;
      setHeading(nextHeading);
      const target = currentCompassTarget.current;
      if (
        currentStatus.current !== 'solved'
        && target
        && isCompassDirection(target)
        && isHeadingAligned(nextHeading, target, 15)
        && compassRegistration.current !== target
      ) {
        compassRegistration.current = target;
        chooseCompassDirection.current(target);
      }
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation);
    window.addEventListener('deviceorientation', handleOrientation);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [definition.kind,visible]);

  const inputValue = (): LockValue => {
    if (definition.kind === 'login') return `${text}:${secondaryText}`;
    if (isGeolocation) return coordinates;
    if (options.length > 0) return sequence;
    return text;
  };

  const submit = () => {
    if (status === 'solved') return;
    if (matchesLockInput(definition, inputValue())) {
      sound('stamp', true);
      setStatus('solved'); setMessage('Cadeado aberto. Solução confirmada.'); onSolved?.();
    } else {
      sound('reject');
      setStatus('error'); setMessage('Combinação incorreta. Confira a entrada e tente novamente.'); onError?.();
    }
  };

  const chooseVirtualPoint = (horizontal: number, vertical: number) => {
    if (status === 'solved' || !definition.location) return;
    sound('pin');
    const latitude = definition.location.latitude + (0.5 - vertical) * 0.04;
    const longitude = definition.location.longitude + (horizontal - 0.5) * 0.04;
    setCoordinates(`${latitude.toFixed(5)},${longitude.toFixed(5)}`);
    markActive();
  };

  const selectTestLocation = () => {
    if (!definition.allowLocationSimulation || !definition.location || status === 'solved') return;
    locationRequest.current++;
    sound('pin');
    setCoordinates(`${definition.location.latitude},${definition.location.longitude}`);
    markActive();
  };

  const readDeviceLocation = () => {
    if (!navigator.geolocation || status === 'solved') {
      setStatus('error'); setMessage('Geolocalização indisponível neste dispositivo.'); onError?.(); return;
    }
    markActive();
    setMessage('Consultando o GPS do dispositivo…');
    const request = ++locationRequest.current;
    sound('lever');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (request !== locationRequest.current) return;
        setCoordinates(`${position.coords.latitude},${position.coords.longitude}`);
        setMessage(`Posição recebida com precisão de ${Math.round(position.coords.accuracy)} m.`);
      },
      () => {
        if (request !== locationRequest.current) return;
        sound('reject');
        setStatus('error');
        setMessage('Não foi possível obter a localização. Verifique a permissão do navegador.');
        onError?.();
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const validate = useRef(submit);
  validate.current = submit;
  useEffect(() => {
    if (status !== 'active' || !compassSolution.length || sequence.length !== compassSolution.length) return;
    const timer = window.setTimeout(() => validate.current(), 200);
    return () => window.clearTimeout(timer);
  }, [status, sequence, compassSolution]);

  const object = <LockObject3D
    definition={definition}
    heading={heading}
    theme={theme}
    status={status}
    text={text}
    secondaryText={secondaryText}
    sequence={sequence}
    coordinates={coordinates}
    options={options}
    reducedMotion={reducedMotion}
    onChoose={choose}
    onTextChange={(value) => { markActive(); sound('key'); setText(value); }}
    onSecondaryTextChange={(value) => { markActive(); sound('key'); setSecondaryText(value); }}
    onSubmit={submit}
    onClear={() => { if (definition.kind !== 'numeric' && definition.kind !== 'musical') sound('paper'); clear(); }}
    onVirtualPoint={chooseVirtualPoint}
    onReadDeviceLocation={readDeviceLocation}
    onSelectTestLocation={selectTestLocation}
  />;

  return (
    <div {...stylex.props(styles.shell)} style={variables} data-lock-state={status} role="group" aria-label={title ?? labels[definition.kind]}>
      {object}
      {options.length > 0 && <div {...stylex.props(art.hidden)} aria-label="Entrada atual" aria-live="polite">
        {sequence.length ? sequence.map((item, i) => <span key={i}>{item}</span>) : 'Nenhuma posição selecionada.'}
      </div>}
      <p {...stylex.props(styles.feedback, status === 'error' && styles.feedbackError, status === 'solved' && styles.feedbackSolved,
        !isGeolocation && (status === 'pending' || status === 'active') && styles.announced)} role="status">{message}</p>
    </div>
  );
}
