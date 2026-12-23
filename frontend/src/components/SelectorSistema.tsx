import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform, StyleSheet } from 'react-native';

import { Button } from './Button';

interface Props {
  modo: 'date' | 'time';
  valor: Date;
  minimo?: Date;
  onCambiar: (valor: Date) => void;
  onCerrar: () => void;
}

/**
 * Selector de día u hora del propio móvil. Montarlo lo abre: en Android es un
 * diálogo y en iPhone una rueda con el botón "Listo".
 */
export function SelectorSistema({ modo, valor, minimo, onCambiar, onCerrar }: Props) {
  const android = Platform.OS === 'android';
  return (
    <>
      <DateTimePicker
        value={valor}
        mode={modo}
        display={android ? 'default' : 'spinner'}
        is24Hour
        locale="es-ES"
        themeVariant="light"
        minimumDate={minimo}
        onChange={(evento, elegido) => {
          if (android) onCerrar(); // antes de guardar, para que no se vuelva a abrir
          if (evento.type === 'set' && elegido) onCambiar(elegido);
        }}
      />
      {android ? null : <Button title="Listo" variant="secondary" onPress={onCerrar} style={styles.listo} />}
    </>
  );
}

const styles = StyleSheet.create({ listo: { minHeight: 44, alignSelf: 'flex-end' } });
