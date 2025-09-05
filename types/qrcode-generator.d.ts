declare module 'qrcode-generator' {
  type QRErrorCorrectLevel = 'L' | 'M' | 'Q' | 'H';
  interface QR {
    addData(data: string): void;
    make(): void;
    getModuleCount(): number;
    isDark(row: number, col: number): boolean;
  }
  function qrcode(typeNumber: number, errorCorrectLevel: QRErrorCorrectLevel): QR;
  export default qrcode;
}

