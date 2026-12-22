import Svg, { Circle, Polygon } from 'react-native-svg';

function pentagono(cx: number, cy: number, giro: number): string {
  return [0, 1, 2, 3, 4]
    .map((i) => {
      const a = ((i * 72 + giro) * Math.PI) / 180;
      return `${(cx + 6.6 * Math.sin(a)).toFixed(1)},${(cy - 6.6 * Math.cos(a)).toFixed(1)}`;
    })
    .join(' ');
}

const PENTAGONOS = [36, 108, 180, 252, 324].map((g) => {
  const a = (g * Math.PI) / 180;
  return pentagono(24 + 12.4 * Math.sin(a), 24 - 12.4 * Math.cos(a), g);
});

/** El balón del logo, simplificado para usarlo como icono. */
export function Balon({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle cx={24} cy={24} r={21.5} fill="none" stroke={color} strokeWidth={2.6} />
      {PENTAGONOS.map((puntos) => (
        <Polygon key={puntos} points={puntos} fill={color} />
      ))}
    </Svg>
  );
}
