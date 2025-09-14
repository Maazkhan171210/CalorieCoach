import { useState, useRef } from "react";
import { cameraManager } from "@/lib/camera";
import { useToast } from "@/hooks/use-toast";

export function useCamera() {
  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const startCamera = async (facingMode: 'user' | 'environment' = 'environment') => {
    if (!videoRef.current) {
      throw new Error("Video element not available");
    }

    try {
      setIsLoading(true);
      await cameraManager.startCamera(videoRef.current, { facingMode });
      setIsActive(true);
    } catch (error) {
      console.error('Camera start failed:', error);
      toast({
        title: "Camera Error",
        description: "Unable to access camera. Please check permissions.",
        variant: "destructive",
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    cameraManager.stopCamera();
    setIsActive(false);
  };

  const capturePhoto = (): string | null => {
    try {
      return cameraManager.capturePhoto();
    } catch (error) {
      console.error('Photo capture failed:', error);
      toast({
        title: "Capture Failed",
        description: "Unable to capture photo. Please try again.",
        variant: "destructive",
      });
      return null;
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
      console.error('Camera switch failed:', error);
      toast({
        title: "Switch Failed",
        description: "Could not switch camera",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isSupported = cameraManager.isSupported();

  return {
    videoRef,
    isActive,
    isLoading,
    isSupported,
    startCamera,
    stopCamera,
    capturePhoto,
    switchCamera,
  };
}
