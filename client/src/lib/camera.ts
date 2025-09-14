export interface CameraOptions {
  width?: number;
  height?: number;
  facingMode?: 'user' | 'environment';
}

export class CameraManager {
  private stream: MediaStream | null = null;
  private video: HTMLVideoElement | null = null;

  async startCamera(videoElement: HTMLVideoElement, options: CameraOptions = {}): Promise<void> {
    try {
      this.video = videoElement;
      
      const constraints: MediaStreamConstraints = {
        video: {
          width: options.width || 640,
          height: options.height || 480,
          facingMode: options.facingMode || 'environment' // Use back camera by default for food scanning
        }
      };

      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      videoElement.srcObject = this.stream;
      
      return new Promise((resolve, reject) => {
        videoElement.onloadedmetadata = () => {
          videoElement.play()
            .then(() => resolve())
            .catch(reject);
        };
        videoElement.onerror = reject;
      });
    } catch (error) {
      console.error('Camera access failed:', error);
      throw new Error('Camera access denied or not available. Please check permissions.');
    }
  }

  capturePhoto(): string | null {
    if (!this.video) {
      throw new Error('Camera not started');
    }

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) {
      throw new Error('Canvas context not available');
    }

    // Set canvas dimensions to match video
    canvas.width = this.video.videoWidth;
    canvas.height = this.video.videoHeight;
    
    // Draw current video frame to canvas
    context.drawImage(this.video, 0, 0, canvas.width, canvas.height);
    
    // Convert to base64 image data
    return canvas.toDataURL('image/jpeg', 0.8).split(',')[1]; // Remove data:image/jpeg;base64, prefix
  }

  stopCamera(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    
    if (this.video) {
      this.video.srcObject = null;
      this.video = null;
    }
  }

  switchCamera(): Promise<void> {
    if (!this.video) {
      throw new Error('Camera not started');
    }

    const currentFacingMode = this.getCurrentFacingMode();
    const newFacingMode = currentFacingMode === 'user' ? 'environment' : 'user';
    
    this.stopCamera();
    return this.startCamera(this.video, { facingMode: newFacingMode });
  }

  private getCurrentFacingMode(): 'user' | 'environment' {
    if (!this.stream) return 'environment';
    
    const videoTrack = this.stream.getVideoTracks()[0];
    const settings = videoTrack.getSettings();
    return settings.facingMode as 'user' | 'environment' || 'environment';
  }

  isSupported(): boolean {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }

  async getAvailableCameras(): Promise<MediaDeviceInfo[]> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices.filter(device => device.kind === 'videoinput');
    } catch (error) {
      console.error('Failed to enumerate cameras:', error);
      return [];
    }
  }
}

export const cameraManager = new CameraManager();
