import { book } from '@are/engine/components/folio/Book';
import * as stylex from '@stylexjs/stylex';
import { CipherRotor3D } from '@are/engine/components/cipher/CipherRotor3D';
import { stepCipherRotor } from '@are/engine/mechanisms/cipher';
import { Apparatus } from '@are/engine/components/hardware/Apparatus';
import { echoScenario, echoTheme } from './scenario';
import { echoStyles } from './styles';

type CipherSceneProps = {
  values: readonly number[];
  solved: boolean;
  onChange: (values: readonly number[], solved: boolean) => void;
  onComplete: () => void;
};

export default function CipherScene({ values, solved, onChange, onComplete }: CipherSceneProps) {
  const stepRotor = (index: number, direction: number) => {
    const next = stepCipherRotor({ values, solved }, index, direction, echoScenario.cipher);
    onChange(next.values, next.solved);
  };
  return (
    <div {...stylex.props(echoStyles.instrument)}>
      <Apparatus label="Decodificador de rotores da Echo Station">{flat =>
        <CipherRotor3D flat={flat} values={values} solution={echoScenario.cipher} theme={echoTheme} disabled={solved} onStep={stepRotor} />}
      </Apparatus>
      <p {...stylex.props(echoStyles.status)} role="status">{solved ? 'Chave aceita. Arquivo pronto para restaurar.' : 'Ajustando chave. Consulte os três ecos na transmissão.'}</p>
      <button {...stylex.props(book.plate, book.wine, echoStyles.button, echoStyles.primary)} type="button" disabled={!solved} onClick={onComplete}>Restaurar arquivo</button>
    </div>
  );
}
