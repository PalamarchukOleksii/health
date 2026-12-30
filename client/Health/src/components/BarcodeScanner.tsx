import { useRef } from 'react';

import { CameraScreen } from '@/components/CameraScreen';

type Props = { onScan: (barcode: string) => void; onClose: () => void };

export function BarcodeScanner({ onScan, onClose }: Props) {
  const scanned = useRef(false);

  const scan = (barcode: string) => {
    if (scanned.current) return;
    scanned.current = true;
    onScan(barcode);
  };

  return (
    <CameraScreen
      reason="The camera is needed to scan barcodes."
      barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
      onBarcodeScanned={({ data }) => scan(data)}
      onClose={onClose}
    />
  );
}
