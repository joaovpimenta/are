import { dialRotation } from '../../mechanisms/dial';
import { Apparatus, Surface } from '../hardware/Apparatus';
import { safe } from '../hardware/models/safe';
import { DialTarget } from './Dial3D';
import { DialFace, useDial, type DialProps } from './DialFace';

export function SafeDial(props: DialProps) {
  const open = props.open ?? Boolean(props.disabled && props.value === (props.target ?? 7));
  const movement = useDial({ ...props, open });
  const angle = -dialRotation(movement.value,movement);
  return <Apparatus label="Seletor de cofre 3D">{flat =>
    <Surface theme={props.theme} flat={flat} reducedMotion={props.reducedMotion} pieces={safe(angle,open)}
      rayTarget={!open && <DialTarget movement={movement} />}>
      <DialFace movement={movement} flat={flat} />
    </Surface>}
  </Apparatus>;
}
