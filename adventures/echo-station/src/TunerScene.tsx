import { book } from '@are/engine/components/folio/Book';
import * as stylex from '@stylexjs/stylex';
import { Tuner3D } from '@are/engine/components/tuner/Tuner3D';
import { Apparatus } from '@are/engine/components/hardware/Apparatus';
import { echoScenario, echoTheme } from './scenario';
import { echoStyles } from './styles';

type TunerSceneProps = {
  reducedMotion: boolean;
  frequency: number;
  solved: boolean;
  onChange: (value: number) => void;
  onTuned: () => void;
  onComplete: () => void;
};

export default function TunerScene({ reducedMotion, frequency, solved, onChange, onTuned, onComplete }: TunerSceneProps) {
  return (
    <div {...stylex.props(echoStyles.instrument)}>
      <Apparatus label="Rádio de ondas curtas da Echo Station">{flat =>
        <Tuner3D flat={flat} frequencyLabel="Frequência do rádio" value={frequency} target={echoScenario.targetBand} theme={echoTheme} reducedMotion={reducedMotion} disabled={solved} onChange={onChange} onTuned={onTuned} />}
      </Apparatus>
      <p {...stylex.props(echoStyles.status)} role="status">{solved ? 'Sinal estabilizado. Decodificador liberado.' : 'Buscando sinal. Consulte a banda no registro de pistas.'}</p>
      <button {...stylex.props(book.plate, book.wine, echoStyles.button, echoStyles.primary)} type="button" disabled={!solved} onClick={onComplete}>Abrir decodificador</button>
    </div>
  );
}
