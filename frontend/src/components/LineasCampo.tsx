import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

/** Líneas de un campo de fútbol como fondo. El contenedor pone el verde y `overflow: hidden`. */
const DIBUJOS = {
  area: {
    caja: '0 0 390 260',
    trazo: 'M12 -10V248H378V-10M95 248V170H295V248M145 248V212H245V248M160 170a42 42 0 0 1 70 0',
    circulo: [195, 0, 58],
    ajuste: 'xMidYMid slice',
  },
  vertical: {
    caja: '0 0 372 802',
    trazo:
      'M16 16H356V786H16zM16 401H356M96 16V116H276V16M96 786V686H276V786M142 16V54H230V16M142 786V748H230V786M146 116a46 46 0 0 0 80 0M146 686a46 46 0 0 1 80 0',
    circulo: [186, 401, 150],
    ajuste: 'xMidYMid slice',
  },
  horizontal: {
    caja: '0 0 332 116',
    trazo: 'M8 8H324V108H8zM166 8V108M8 14H62V101H8M324 14H270V101H324',
    circulo: [166, 58, 26],
    ajuste: 'none',
  },
} as const;

export function LineasCampo({ tipo = 'area', opacidad = 0.2 }: { tipo?: keyof typeof DIBUJOS; opacidad?: number }) {
  const { caja, trazo, circulo, ajuste } = DIBUJOS[tipo];
  return (
    <View style={[StyleSheet.absoluteFill, { opacity: opacidad }]} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox={caja} preserveAspectRatio={ajuste} fill="none">
        <Path d={trazo} stroke="#fff" strokeWidth={3} />
        <Circle cx={circulo[0]} cy={circulo[1]} r={circulo[2]} stroke="#fff" strokeWidth={3} />
      </Svg>
    </View>
  );
}
