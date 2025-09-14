// Using jsQR library for barcode/QR code detection
import jsQR from 'jsqr';

export interface BarcodeResult {
  data: string;
  format: string;
  location: {
    topLeft: { x: number; y: number };
    topRight: { x: number; y: number };
    bottomLeft: { x: number; y: number };
    bottomRight: { x: number; y: number };
  };
}

export class BarcodeScanner {
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private isScanning = false;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d')!;
  }

  startScanning(videoElement: HTMLVideoElement, onDetected: (result: BarcodeResult) => void): void {
    if (this.isScanning) return;
    
    this.isScanning = true;
    this.scanFrame(videoElement, onDetected);
  }

  stopScanning(): void {
    this.isScanning = false;
  }

  private scanFrame(videoElement: HTMLVideoElement, onDetected: (result: BarcodeResult) => void): void {
    if (!this.isScanning) return;

    try {
      // Set canvas dimensions to match video
      this.canvas.width = videoElement.videoWidth;
      this.canvas.height = videoElement.videoHeight;

      // Draw current video frame to canvas
      this.context.drawImage(videoElement, 0, 0, this.canvas.width, this.canvas.height);

      // Get image data for barcode detection
      const imageData = this.context.getImageData(0, 0, this.canvas.width, this.canvas.height);

      // Detect QR code/barcode
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert"
      });

      if (code) {
        const result: BarcodeResult = {
          data: code.data,
          format: 'QR_CODE', // jsQR primarily detects QR codes
          location: {
            topLeft: code.location.topLeftCorner,
            topRight: code.location.topRightCorner,
            bottomLeft: code.location.bottomLeftCorner,
            bottomRight: code.location.bottomRightCorner
          }
        };
        
        onDetected(result);
        return;
      }
    } catch (error) {
      console.error('Barcode scanning error:', error);
    }

    // Continue scanning
    if (this.isScanning) {
      requestAnimationFrame(() => this.scanFrame(videoElement, onDetected));
    }
  }

  // Scan a static image for barcodes
  async scanImage(imageElement: HTMLImageElement): Promise<BarcodeResult | null> {
    try {
      this.canvas.width = imageElement.naturalWidth;
      this.canvas.height = imageElement.naturalHeight;
      
      this.context.drawImage(imageElement, 0, 0);
      
      const imageData = this.context.getImageData(0, 0, this.canvas.width, this.canvas.height);
      
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "attemptBoth"
      });

      if (code) {
        return {
          data: code.data,
          format: 'QR_CODE',
          location: {
            topLeft: code.location.topLeftCorner,
            topRight: code.location.topRightCorner,
            bottomLeft: code.location.bottomLeftCorner,
            bottomRight: code.location.bottomRightCorner
          }
        };
      }

      return null;
    } catch (error) {
      console.error('Image barcode scanning error:', error);
      return null;
    }
  }

  // Validate barcode format (basic UPC/EAN validation)
  validateBarcode(barcode: string): boolean {
    // Remove any non-digit characters
    const cleanBarcode = barcode.replace(/\D/g, '');
    
    // Check common barcode lengths
    const validLengths = [8, 12, 13, 14]; // EAN-8, UPC-A, EAN-13, ITF-14
    
    if (!validLengths.includes(cleanBarcode.length)) {
      return false;
    }

    // Basic checksum validation for UPC-A (12 digits)
    if (cleanBarcode.length === 12) {
      return this.validateUPCA(cleanBarcode);
    }

    // Basic checksum validation for EAN-13 (13 digits)
    if (cleanBarcode.length === 13) {
      return this.validateEAN13(cleanBarcode);
    }

    return true; // For other formats, assume valid
  }

  private validateUPCA(barcode: string): boolean {
    if (barcode.length !== 12) return false;
    
    let sum = 0;
    for (let i = 0; i < 11; i++) {
      const digit = parseInt(barcode[i]);
      sum += i % 2 === 0 ? digit : digit * 3;
    }
    
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit === parseInt(barcode[11]);
  }

  private validateEAN13(barcode: string): boolean {
    if (barcode.length !== 13) return false;
    
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      const digit = parseInt(barcode[i]);
      sum += i % 2 === 0 ? digit : digit * 3;
    }
    
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit === parseInt(barcode[12]);
  }
}

export const barcodeScanner = new BarcodeScanner();
