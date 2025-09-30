'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle } from 'lucide-react';

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Simula una carga de la app y luego reedirige al home
    const timer = setTimeout(() => {
      setIsLoading(false);
      // Redirige al home 2 segundos despues
      setTimeout(() => {
        router.push('/home');
      }, 2000);
    }, 1500);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 flex flex-col items-center justify-center text-white">
      <div className="text-center space-y-12">
        {/* Logo/Icono */}
        <div className="relative">
          <div className="w-32 h-32 mx-auto bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm shadow-2xl">
            <CheckCircle size={56} className="text-white" />
          </div>
          {isLoading && (
            <div className="absolute inset-0 w-32 h-32 mx-auto border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
          )}
        </div>

        {/* Título */}
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
            TaskMaster PWA
          </h1>
          <p className="text-xl text-white/90 font-light">
            Tu gestor de tareas inteligente
          </p>
        </div>

        {/* Estado de carga */}
        <div className="space-y-6">
          {isLoading ? (
            <div className="space-y-4">
              <div className="w-64 h-3 bg-white/20 rounded-full mx-auto overflow-hidden">
                <div className="h-full bg-gradient-to-r from-white to-blue-200 rounded-full animate-pulse"></div>
              </div>
              <p className="text-base text-white/80 font-medium">Cargando aplicación...</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-center space-x-3">
                <CheckCircle size={24} className="text-green-400" />
                <span className="text-base font-semibold">¡Listo para usar!</span>
              </div>
              <p className="text-sm text-white/80">Redirigiendo...</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-8 text-center">
        <p className="text-sm text-white/60 font-light">
          Versión 1.0.0 • PWA Completa
        </p>
      </div>
    </div>
  );
}
