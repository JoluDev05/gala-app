import { Alert, Platform } from 'react-native';

/** Pregunta antes de una acción destructiva. Resuelve true solo si el usuario confirma. */
export function confirmar(titulo: string, mensaje: string, textoConfirmar = 'Eliminar') {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${titulo}\n\n${mensaje}`));
  return new Promise<boolean>((resolver) => {
    Alert.alert(
      titulo,
      mensaje,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolver(false) },
        { text: textoConfirmar, style: 'destructive', onPress: () => resolver(true) },
      ],
      { cancelable: true, onDismiss: () => resolver(false) },
    );
  });
}
