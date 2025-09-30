'use client';

import { useState, useCallback, useRef } from 'react';

interface DeviceFeatures {
  // Geolocalización
  getCurrentLocation: () => Promise<GeolocationPosition | null>;
  watchLocation: () => number | null;
  clearLocationWatch: (watchId: number) => void;
  
  // Cámara
  takePicture: () => Promise<string | null>;
  startCamera: () => Promise<MediaStream | null>;
  stopCamera: () => void;
  
  // Vibración
  vibrate: (pattern?: number | number[]) => boolean;
  
  // Batería
  getBatteryInfo: () => Promise<any | null>;
  
  // Orientación
  getOrientation: () => string;
  
  // Conectividad
  getNetworkInfo: () => any;
  
  // Estados
  isLocationSupported: boolean;
  isCameraSupported: boolean;
  isVibrateSupported: boolean;
  isBatterySupported: boolean;
  isOrientationSupported: boolean;
  isNetworkSupported: boolean;
  
  // Estados de carga
  isGettingLocation: boolean;
  isCameraActive: boolean;
}

export function useDeviceFeatures(): DeviceFeatures {
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isLocationSupported, setIsLocationSupported] = useState(false);
  const [isCameraSupported, setIsCameraSupported] = useState(false);
  const [isVibrateSupported, setIsVibrateSupported] = useState(false);
  const [isBatterySupported, setIsBatterySupported] = useState(false);
  const [isOrientationSupported, setIsOrientationSupported] = useState(false);
  const [isNetworkSupported, setIsNetworkSupported] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // Verificar soporte de APIs solo en el cliente
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsLocationSupported('geolocation' in navigator);
      setIsCameraSupported('mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices);
      setIsVibrateSupported('vibrate' in navigator);
      setIsBatterySupported('getBattery' in navigator);
      setIsOrientationSupported('orientation' in screen);
      setIsNetworkSupported('connection' in navigator);
    }
  }, []);

  // Geolocalización
  const getCurrentLocation = useCallback(async (): Promise<GeolocationPosition | null> => {
    if (!isLocationSupported) {
      console.warn('Geolocalización no soportada');
      return null;
    }

    setIsGettingLocation(true);
    
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
          }
        );
      });
      
      return position;
    } catch (error) {
      console.error('Error obteniendo ubicación:', error);
      return null;
    } finally {
      setIsGettingLocation(false);
    }
  }, [isLocationSupported]);

  const watchLocation = useCallback((): number | null => {
    if (!isLocationSupported) return null;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        console.log('Nueva posición:', position);
      },
      (error) => {
        console.error('Error en watch location:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 30000
      }
    );

    watchIdRef.current = watchId;
    return watchId;
  }, [isLocationSupported]);

  const clearLocationWatch = useCallback((watchId: number) => {
    if (isLocationSupported) {
      navigator.geolocation.clearWatch(watchId);
      if (watchIdRef.current === watchId) {
        watchIdRef.current = null;
      }
    }
  }, [isLocationSupported]);

  // Cámara
  const startCamera = useCallback(async (): Promise<MediaStream | null> => {
    if (!isCameraSupported) {
      console.warn('Cámara no soportada');
      return null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Cámara trasera por defecto
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      streamRef.current = stream;
      setIsCameraActive(true);
      return stream;
    } catch (error) {
      console.error('Error accediendo a la cámara:', error);
      return null;
    }
  }, [isCameraSupported]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setIsCameraActive(false);
    }
  }, []);

  const takePicture = useCallback(async (): Promise<string | null> => {
    if (!isCameraSupported) {
      console.warn('Cámara no soportada');
      return null;
    }

    try {
      const stream = await startCamera();
      if (!stream) return null;

      // Crear elemento video temporal
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      // Esperar a que el video esté listo
      await new Promise((resolve) => {
        video.onloadedmetadata = resolve;
      });

      // Crear canvas para capturar la imagen
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        stopCamera();
        return null;
      }

      ctx.drawImage(video, 0, 0);
      
      // Convertir a base64
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      
      // Limpiar
      stopCamera();
      
      return imageData;
    } catch (error) {
      console.error('Error tomando foto:', error);
      stopCamera();
      return null;
    }
  }, [isCameraSupported, startCamera, stopCamera]);

  // Vibración
  const vibrate = useCallback((pattern: number | number[] = 200): boolean => {
    if (!isVibrateSupported) {
      console.warn('Vibración no soportada');
      return false;
    }

    try {
      navigator.vibrate(pattern);
      return true;
    } catch (error) {
      console.error('Error en vibración:', error);
      return false;
    }
  }, [isVibrateSupported]);

  // Batería
  const getBatteryInfo = useCallback(async (): Promise<any | null> => {
    if (!isBatterySupported) {
      console.warn('API de batería no soportada');
      return null;
    }

    try {
      // @ts-ignore - API experimental
      const battery = await navigator.getBattery();
      return {
        level: battery.level,
        charging: battery.charging,
        chargingTime: battery.chargingTime,
        dischargingTime: battery.dischargingTime
      };
    } catch (error) {
      console.error('Error obteniendo info de batería:', error);
      return null;
    }
  }, [isBatterySupported]);

  // Orientación
  const getOrientation = useCallback((): string => {
    if (!isOrientationSupported) {
      return 'unknown';
    }

    // @ts-ignore - API experimental
    const orientation = screen.orientation?.type || 'unknown';
    return orientation;
  }, [isOrientationSupported]);

  // Información de red
  const getNetworkInfo = useCallback((): any => {
    if (!isNetworkSupported) {
      return {
        online: navigator.onLine,
        type: 'unknown',
        effectiveType: 'unknown',
        downlink: 0,
        rtt: 0
      };
    }

    // @ts-ignore - API experimental
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    
    return {
      online: navigator.onLine,
      type: connection?.type || 'unknown',
      effectiveType: connection?.effectiveType || 'unknown',
      downlink: connection?.downlink || 0,
      rtt: connection?.rtt || 0,
      saveData: connection?.saveData || false
    };
  }, [isNetworkSupported]);

  return {
    // Métodos
    getCurrentLocation,
    watchLocation,
    clearLocationWatch,
    takePicture,
    startCamera,
    stopCamera,
    vibrate,
    getBatteryInfo,
    getOrientation,
    getNetworkInfo,
    
    // Estados de soporte
    isLocationSupported,
    isCameraSupported,
    isVibrateSupported,
    isBatterySupported,
    isOrientationSupported,
    isNetworkSupported,
    
    // Estados de carga
    isGettingLocation,
    isCameraActive
  };
}