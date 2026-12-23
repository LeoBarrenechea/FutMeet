export const colors = {
  primary: '#0E7A38', // césped: cabeceras, enlaces y botones secundarios
  primaryDark: '#0F5C33',
  accent: '#FFC63A', // amarillo de la bota: una sola acción principal por pantalla
  accentPressed: '#EDB01D',
  bg: '#F6F3E9',
  card: '#FFFDF7',
  cardMuted: '#E1EFE0',
  text: '#14251B',
  textMuted: '#55645A',
  textOnPrimary: '#FFFFFF',
  cream: '#F6F3E9', // el tono del logo
  border: '#DAD9C8',
  inputBorder: '#858E82',
  placeholder: '#66736A',
  danger: '#B02E2E',
  dangerBg: '#F8E3DC',
  dangerText: '#7C1F1F',
  overlay: 'rgba(11, 26, 17, 0.65)',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 20, xl: 32, xxl: 48 };

export const radius = { sm: 8, md: 10, lg: 16, pill: 999 };

export const font = {
  // Títulos y horas. No combinar con fontWeight: Android cambiaría de letra
  titulo: 'BarlowCondensed_700Bold',
  sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 28, xxl: 34 },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};
