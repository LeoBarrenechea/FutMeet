import Svg, { Path, Text as TextoSvg } from 'react-native-svg';

import { colors, font } from '../theme';

interface Props {
  /** `yo` es la propia, amarilla; `libre`, una plaza por cubrir. */
  tipo: 'yo' | 'otro' | 'libre';
  iniciales?: string;
  ancho?: number;
}

export function Camiseta({ tipo, iniciales, ancho = 50 }: Props) {
  const libre = tipo === 'libre';
  return (
    <Svg width={ancho} height={(ancho * 46) / 50} viewBox="0 0 50 46">
      <Path
        d="M17 4l-13 7 5 11 6-3v23h20V19l6 3 5-11-13-7c-2 5-14 5-16 0z"
        fill={libre ? colors.primaryDark : tipo === 'yo' ? colors.accent : colors.cream}
        fillOpacity={libre ? 0.45 : 1}
        stroke={libre ? '#fff' : 'none'}
        strokeWidth={1.8}
        strokeDasharray={libre ? '4 3' : undefined}
      />
      {iniciales ? (
        <TextoSvg x={25} y={31} textAnchor="middle" fontSize={15} fontFamily={font.titulo} fill={colors.text}>
          {iniciales}
        </TextoSvg>
      ) : null}
    </Svg>
  );
}
