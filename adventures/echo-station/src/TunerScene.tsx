import { book } from '@are/engine/components/folio/Book';
import * as stylex from '@stylexjs/stylex';
import { Tuner3D } from '@are/engine/components/tuner/Tuner3D';
import { stepDialValue } from '@are/engine/mechanisms/dial';
import { Instrument } from '@are/engine/components/hardware/Instrument';
import { HardwareStage } from './HardwareStage';
import { echoScenario, echoTheme } from './scenario';
import { echoStyles } from './styles';

type TunerSceneProps = {
  reducedMotion: boolean;
  frequency: number;
  solved: boolean;
  onChange: (value: number) => void;
  onComplete: () => void;
};

export default function TunerScene({ reducedMotion, frequency, solved, onChange, onComplete }: TunerSceneProps) {
  return (
    <div {...stylex.props(echoStyles.instrument)}>
      <Instrument alternative={
        <div {...stylex.props(echoStyles.controls)}>
          <button {...stylex.props(book.plate, echoStyles.button)} type="button" disabled={solved} aria-label="Diminuir frequência" onClick={() => onChange(stepDialValue(frequency, -1, { min: 0, max: 99 }))}>−</button>
          <output {...stylex.props(echoStyles.readout)} aria-label="Frequência atual">{String(frequency).padStart(2, '0')}</output>
          <button {...stylex.props(book.plate, echoStyles.button)} type="button" disabled={solved} aria-label="Aumentar frequência" onClick={() => onChange(stepDialValue(frequency, 1, { min: 0, max: 99 }))}>+</button>
          <input {...stylex.props(echoStyles.slider)} type="range" min="0" max="99" value={frequency} disabled={solved} aria-label="Frequência do rádio" onChange={(event) => onChange(Number(event.currentTarget.value))} />
        </div>
      }>
        <HardwareStage label="Rádio de ondas curtas da Echo Station">
          <Tuner3D frequencyLabel="Frequência do rádio" value={frequency} target={echoScenario.targetBand} theme={echoTheme} reducedMotion={reducedMotion} disabled={solved} onChange={onChange} />
        </HardwareStage>
      </Instrument>
      <p {...stylex.props(echoStyles.status)} role="status">{solved ? 'Sinal estabilizado. Decodificador liberado.' : 'Buscando sinal. Consulte a banda no registro de pistas.'}</p>
      <button {...stylex.props(book.plate, book.wine, echoStyles.button, echoStyles.primary)} type="button" disabled={!solved} onClick={onComplete}>Abrir decodificador</button>
    </div>
  );
}
