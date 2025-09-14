import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { cameraManager } from "@/lib/camera";
import { analyzeFoodImage } from "@/lib/openai";
import { Camera, X, RotateCcw, Check } from "lucide-react";
import type { FoodAnalysis } from "@/lib/openai";

interface CameraScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onFoodDetected: (food: FoodAnalysis) => void;
}

export function CameraScanner({ isOpen, onClose, onFoodDetected }: CameraScannerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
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
      toast({
        title: "Camera Ready",
        description: "Position food in the frame and tap capture",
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
    cameraManager.stopCamera();
    setIsCameraActive(false);
    setCapturedImage(null);
  };

  const capturePhoto = async () => {
    try {
      setIsLoading(true);
      const base64Image = cameraManager.capturePhoto();
      
      if (!base64Image) {
        throw new Error("Failed to capture image");
      }

      setCapturedImage(base64Image);
      
      // Analyze the image with OpenAI
      const analysis = await analyzeFoodImage(base64Image);
      
      toast({
        title: "Food Detected!",
        description: `Found: ${analysis.name} (${analysis.confidence * 100}% confidence)`,
      });

      onFoodDetected(analysis);
      handleClose();
    } catch (error) {
      console.error('Capture error:', error);
      toast({
        title: "Analysis Failed",
        description: "Could not analyze the image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const switchCamera = async () => {
    try {
      setIsLoading(true);
      await cameraManager.switchCamera();
      toast({
        title: "Camera Switched",
        description: "Now using the other camera",
      });
    } catch (error) {
      console.error('Switch camera error:', error);
      toast({
        title: "Switch Failed",
        description: "Could not switch camera",
        variant: "destructive",
      });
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
      <DialogContent className="sm:max-w-2xl" data-testid="modal-camera-scanner">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Scan Your Food
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Camera View */}
          <Card>
            <CardContent className="p-0">
              <div className="relative aspect-video bg-muted rounded-lg overflow-hidden" data-testid="camera-view">
                {isCameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                      data-testid="video-stream"
                    />
                    
                    {/* Scanning overlay */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-48 h-48 border-4 border-primary rounded-lg opacity-70 animate-pulse" />
                    </div>
                    
                    {/* Loading overlay */}
                    {isLoading && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <div className="text-white text-center">
                          <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-2" />
                          <p>Analyzing...</p>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <Camera className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground mb-4">Camera will appear here</p>
                      <Button 
                        onClick={startCamera} 
                        disabled={isLoading}
                        data-testid="button-enable-camera"
                      >
                        {isLoading ? "Starting..." : "Enable Camera"}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          {isCameraActive && (
            <div className="flex justify-center gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={switchCamera}
                disabled={isLoading}
                data-testid="button-switch-camera"
              >
                <RotateCcw className="h-5 w-5" />
              </Button>
              
              <Button
                size="lg"
                onClick={capturePhoto}
                disabled={isLoading}
                className="px-8"
                data-testid="button-capture-photo"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    Analyzing...
                  </div>
                ) : (
                  <>
                    <Camera className="h-5 w-5 mr-2" />
                    Capture
                  </>
                )}
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                onClick={handleClose}
                data-testid="button-close-scanner"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          )}

          {/* Instructions */}
          <div className="text-center text-sm text-muted-foreground">
            <p>Position your food in the center of the frame for best results.</p>
            <p>Make sure the food is well-lit and clearly visible.</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
