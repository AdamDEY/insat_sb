import createQrCode from 'qrcode-generator';

/** The light border scanners need, in modules. */
const QUIET_ZONE = 1;

/** A QR code as one SVG path, drawn on a square `size` modules wide. */
export function getQrPath(value: string) {
  // 0 picks the smallest version that fits. "M" survives about 15% damage or glare.
  const code = createQrCode(0, 'M');
  code.addData(value);
  code.make();

  const count = code.getModuleCount();
  let path = '';

  for (let row = 0; row < count; row += 1) {
    for (let column = 0; column < count; column += 1) {
      if (code.isDark(row, column)) {
        path += `M${column + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
      }
    }
  }

  return { path, size: count + QUIET_ZONE * 2 };
}
