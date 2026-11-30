import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

import { getQrPath } from '@/lib/qr';

const QR_SIZE = 190;

type TicketQrProps = {
  code: string;
};

/** The ticket code as a QR code, made on the phone so it needs no connection. */
export function TicketQr({ code }: TicketQrProps) {
  const ink = useCSSVariable('--color-ink') as string;
  const { path, size } = getQrPath(code);

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`QR code for ticket ${code}`}>
      <Svg width={QR_SIZE} height={QR_SIZE} viewBox={`0 0 ${size} ${size}`}>
        <Path d={path} fill={ink} />
      </Svg>
    </View>
  );
}
