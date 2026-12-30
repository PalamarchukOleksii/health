import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useRef } from 'react';
import { BackHandler, Keyboard, Linking, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { useStyles } from '@/styles';

type Props = { onScan: (barcode: string) => void; onClose: () => void };

// Covers the screen it is on until a food barcode is seen.
export function BarcodeScanner({ onScan, onClose }: Props) {
  const { styles } = useStyles();
  const [permission, requestPermission] = useCameraPermissions();
  const scanned = useRef(false);

  useEffect(() => {
    Keyboard.dismiss();
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => back.remove();
  }, [onClose]);

  // The camera reports the same barcode many times.
  const scan = (barcode: string) => {
    if (scanned.current) return;
    scanned.current = true;
    onScan(barcode);
  };

  return (
    <View style={[StyleSheet.absoluteFill, styles.screen, { justifyContent: 'flex-end' }]}>
      {permission?.granted && (
        <CameraView style={StyleSheet.absoluteFill} barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }} onBarcodeScanned={({ data }) => scan(data)} />
      )}
      {permission && !permission.granted && (
        <>
          <Text style={styles.text}>The camera is needed to scan barcodes.</Text>
          <Button label={permission.canAskAgain ? 'Allow camera' : 'Open settings'} onPress={permission.canAskAgain ? requestPermission : Linking.openSettings} />
        </>
      )}
      <Button label="Cancel" style={{ marginBottom: 32 }} onPress={onClose} />
    </View>
  );
}
