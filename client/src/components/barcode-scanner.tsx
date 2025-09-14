import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { cameraManager } from "@/lib/camera";
import { barcodeScanner, type BarcodeResult } from "@/lib/barcode";
import { lookupBarcode, type BarcodeProduct } from "@/lib/nutrition-api";
import { Scan, X, CheckCircle } from "lucide-react";

interface BarcodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onProductFound: (product: BarcodeProduct) => void;
}

export function BarcodeScanner({ isOpen, onClose, onProductFound }: BarcodeScannerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [detectedBarcode, setDetectedBarcode] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && !isCameraActive) {
      startCamera();
    }

    return () => {
      if (isCameraActive) {
        stopCamera();
      }
    };
  }, [isOpen]);

  const startCamera = async () => {
    if (!videoRef.current) return;

    try {
      setIsLoading(true);
      await cameraManager.startCamera(videoRef.current, {
        facingMode: 'environment'
      });
      setIsCameraActive(true);
      startScanning();
      toast({
        title: "Scanner Ready",
        description: "Point camera at a barcode to scan",
      });
    } catch (error) {
      console.error('Camera error:', error);
      toast({
        title: "Camera Error",
        description: "Unable to access camera. Please check permissions.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (isScanning) {
      barcodeScanner.stopScanning();
      setIsScanning(false);
    }
    cameraManager.stopCamera();
    setIsCameraActive(false);
    setDetectedBarcode(null);
  };

  const startScanning = () => {
    if (!videoRef.current || isScanning) return;

    setIsScanning(true);
    barcodeScanner.startScanning(videoRef.current, handleBarcodeDetected);
  };

  const handleBarcodeDetected = async (result: BarcodeResult) => {
    if (detectedBarcode === result.data) return; // Avoid duplicate scans

    try {
      setDetectedBarcode(result.data);
      setIsLoading(true);
      
      // Validate barcode format
      if (!barcodeScanner.validateBarcode(result.data)) {
        toast({
          title: "Invalid Barcode",
          description: "The detected barcode format is not recognized.",
          variant: "destructive",
        });
        return;
      }

      // Look up product information
      const product = await lookupBarcode(result.data);
      
      if (product) {
        toast({
          title: "Product Found!",
          description: `${product.name} by ${product.brand}`,
        });
        
        onProductFound(product);
        handleClose();
      } else {
        toast({
          title: "Product Not Found",
          description: "This product is not in our nutrition database.",
          variant: "destructive",
        });
        
        // Reset detection to allow scanning again
        setTimeout(() => setDetectedBarcode(null), 2000);
      }
    } catch (error) {
      console.error('Barcode lookup error:', error);
      toast({
        title: "Lookup Failed",
        description: "Could not find product information. Please try again.",
        variant: "destructive",
      });
      
      // Reset detection to allow scanning again
      setTimeout(() => setDetectedBarcode(null), 2000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl" data-testid="modal-barcode-scanner">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scan className="h-5 w-5" />
            Scan Barcode
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Camera View */}
          <Card>
            <CardContent className="p-0">
              <div className="relative aspect-video bg-muted rounded-lg overflow-hidden" data-testid="barcode-camera-view">
                {isCameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                      data-testid="barcode-video-stream"
                    />
                    
                    {/* Scanning overlay */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="relative">
                        {/* Scanning frame */}
                        <div className="w-64 h-32 border-4 border-primary rounded-lg relative">
                          {isScanning && !detectedBarcode && (
                            <div className="absolute inset-0 border-2 border-primary/50 rounded-lg animate-pulse" />
                          )}
                          
                          {detectedBarcode && (
                            <div className="absolute inset-0 border-2 border-green-500 rounded-lg">
                              <CheckCircle className="absolute -top-2 -right-2 h-6 w-6 text-green-500 bg-white rounded-full" />
                            </div>
                          )}
                        </div>
                        
                        {/* Scanning line animation */}
                        {isScanning && !detectedBarcode && (
                          <div className="absolute inset-x-0 top-1/2 h-0.5 bg-primary shadow-lg animate-pulse" />
                        )}
                      </div>
                    </div>
                    
                    {/* Loading overlay */}
                    {isLoading && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <div className="text-white text-center">
                          <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-2" />
                          <p>Looking up product...</p>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <Scan className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground mb-4">Camera will appear here</p>
                      <Button 
                        onClick={startCamera} 
                        disabled={isLoading}
                        data-testid="button-enable-barcode-camera"
                      >
                        {isLoading ? "Starting..." : "Enable Camera"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Status */}
          {isCameraActive && (
            <div className="text-center">
              {detectedBarcode ? (
                <div className="flex items-center justify-center gap-2 text-green-600" data-testid="text-barcode-detected">
                  <CheckCircle className="h-5 w-5" />
                  <span>Barcode detected: {detectedBarcode}</span>
                </div>
              ) : isScanning ? (
                <p className="text-muted-foreground" data-testid="text-scanning-status">
                  Scanning for barcodes...
                </p>
              ) : (
                <p className="text-muted-foreground">Camera ready</p>
              )}
            </div>
          )}

          {/* Controls */}
          {isCameraActive && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={handleClose}
                data-testid="button-close-barcode-scanner"
              >
                <X className="h-5 w-5 mr-2" />
                Close
              </Button>
            </div>
          )}

          {/* Instructions */}
          <div className="text-center text-sm text-muted-foreground">
            <p>Position the barcode within the scanning frame.</p>
            <p>Hold steady until the barcode is detected and verified.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
