import type { CameraView } from 'expo-camera';
import { useEffect, useRef, useState } from 'react';

import { scanLabel, type Label } from '@/api/foods';
import { Button } from '@/components/Button';
import { CameraScreen } from '@/components/CameraScreen';

type Props = { onScan: (label: Label) => void; onError: (message: string) => void; onClose: () => void };

export function LabelScanner({ onScan, onError, onClose }: Props) {
  const camera = useRef<CameraView>(null);
  const open = useRef(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);

  const scan = async () => {
    setReady(false);
    try {
      const photo = await camera.current!.takePictureAsync({ base64: true, quality: 0.5 });
      const label = await scanLabel(photo.base64!);
      if (open.current) onScan(label);
    } catch (e) {
      if (open.current) onError((e as Error).message);
    }
  };

  return (
    <CameraScreen ref={camera} reason="The camera is needed to scan labels." onCameraReady={() => setReady(true)} onClose={onClose}>
      <Button label="Scan label" disabled={!ready} onPress={scan} />
    </CameraScreen>
  );
}
