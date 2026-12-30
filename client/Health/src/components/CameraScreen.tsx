import { CameraView, useCameraPermissions, type CameraViewProps } from 'expo-camera';
import { useEffect, type ReactNode, type Ref } from 'react';
import { BackHandler, Keyboard, Linking, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { useStyles } from '@/styles';

type Props = Omit<CameraViewProps, 'ref' | 'style'> & { ref?: Ref<CameraView>; reason: string; onClose: () => void; children?: ReactNode };

export function CameraScreen({ reason, onClose, children, ...camera }: Props) {
  const { styles } = useStyles();
  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    Keyboard.dismiss();
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [onClose]);

  return (
    <View style={[StyleSheet.absoluteFill, styles.screen, { justifyContent: 'flex-end' }]}>
      {permission?.granted && (
        <>
          <CameraView {...camera} style={StyleSheet.absoluteFill} />
          {children}
        </>
      )}
      {permission && !permission.granted && (
        <>
          <Text style={styles.text}>{reason}</Text>
          <Button label={permission.canAskAgain ? 'Allow camera' : 'Open settings'} onPress={permission.canAskAgain ? requestPermission : Linking.openSettings} />
        </>
      )}
      <Button label="Cancel" style={{ marginBottom: 32 }} onPress={onClose} />
    </View>
  );
}
