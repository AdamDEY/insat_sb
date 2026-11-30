import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from 'expo-router';
import { cn } from 'heroui-native';
import { Linking, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import type { ScanDirection } from '@/types/attendance';

const CORNERS = [
  'start-0 top-0 border-s-4 border-t-4 rounded-ss-button',
  'end-0 top-0 border-e-4 border-t-4 rounded-se-button',
  'start-0 bottom-0 border-s-4 border-b-4 rounded-es-button',
  'end-0 bottom-0 border-e-4 border-b-4 rounded-ee-button',
] as const;

const ACCENTS = {
  in: { border: 'border-scan-in', line: 'bg-scan-in' },
  out: { border: 'border-scan-out', line: 'bg-scan-out' },
} as const;

type ScanViewfinderProps = {
  direction: ScanDirection;
  onCode: (code: string) => void;
};

/** The camera with the design's target frame, or the way to allow it. */
export function ScanViewfinder({ direction, onCode }: ScanViewfinderProps) {
  const [permission, requestPermission] = useCameraPermissions();
  // Only one camera preview may be live, so it stops when another screen covers this one.
  const isFocused = useIsFocused();
  const accent = ACCENTS[direction];

  return (
    <View className="h-75 items-center justify-center overflow-hidden rounded-viewfinder bg-scan-viewfinder">
      {permission?.granted ? (
        <>
          {isFocused ? (
            <CameraView
              // A third-party view, so it takes a style and not class names.
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={({ data }) => onCode(data)}
            />
          ) : null}
          <View
            className="size-52.5"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants">
            {CORNERS.map((corner) => (
              <View key={corner} className={cn('absolute size-9', corner, accent.border)} />
            ))}
            <View className={cn('absolute start-3 end-3 top-26 h-0.5 opacity-80', accent.line)} />
          </View>
          <AppText variant="small" className="absolute bottom-3.5 text-on-navy">
            Point at the member’s QR code
          </AppText>
        </>
      ) : permission ? (
        <View className="items-center gap-3 px-6">
          <AppText variant="meta" className="text-center text-scan-body">
            {permission.canAskAgain
              ? 'The camera is needed to read tickets.'
              : 'Camera access is off. Turn it on in Settings, or enter codes by hand.'}
          </AppText>
          <AppButton
            label={permission.canAskAgain ? 'Allow camera' : 'Open Settings'}
            variant="onDark"
            size="sm"
            onPress={() =>
              void (permission.canAskAgain ? requestPermission() : Linking.openSettings())
            }
          />
        </View>
      ) : null}
    </View>
  );
}
