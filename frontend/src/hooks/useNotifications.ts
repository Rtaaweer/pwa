'use client';

import { useState, useEffect, useCallback } from 'react';

interface NotificationOptions {
  title: string;
  body?: string;
  icon?: string;
  badge?: string;
  tag?: string;
  requireInteraction?: boolean;
  silent?: boolean;
  vibrate?: number[];
  actions?: NotificationAction[];
}

interface UseNotificationsReturn {
  permission: NotificationPermission;
  isSupported: boolean;
  requestPermission: () => Promise<NotificationPermission>;
  sendNotification: (options: NotificationOptions) => Promise<Notification | null>;
  scheduleNotification: (options: NotificationOptions, delay: number) => void;
  sendTaskReminder: (taskTitle: string, delay?: number) => void;
}

export function useNotifications(): UseNotificationsReturn {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSupported, setIsSupported] = useState(false);

  // Verificar soporte y permisos al inicializar
  useEffect(() => {
    if ('Notification' in window) {
      setIsSupported(true);
      setPermission(Notification.permission);
    } else {
      setIsSupported(false);
    }
  }, []);

  // Solicitar permisos de notificación
  const requestPermission = useCallback(async (): Promise<NotificationPermission> => {
    if (!isSupported) {
      console.warn('Las notificaciones no están soportadas en este navegador');
      return 'denied';
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch (error) {
      console.error('Error al solicitar permisos de notificación:', error);
      return 'denied';
    }
  }, [isSupported]);

  // Enviar notificación
  const sendNotification = useCallback(async (options: NotificationOptions): Promise<Notification | null> => {
    if (!isSupported) {
      console.warn('Las notificaciones no están soportadas');
      return null;
    }

    if (permission !== 'granted') {
      const newPermission = await requestPermission();
      if (newPermission !== 'granted') {
        console.warn('Permisos de notificación denegados');
        return null;
      }
    }

    try {
      const notificationOptions = {
        body: options.body,
        icon: options.icon || '/icon.svg',
        badge: options.badge || '/icon.svg',
        tag: options.tag,
        requireInteraction: options.requireInteraction || false,
        silent: options.silent || false,
        vibrate: options.vibrate || [200, 100, 200]
      };

      // Si hay acciones, usar ServiceWorker para notificaciones persistentes
      if (options.actions && options.actions.length > 0 && 'serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification(options.title, {
          ...notificationOptions,
          actions: options.actions
        });
        return null; // ServiceWorker notifications no retornan objeto Notification
      } else {
        // Para notificaciones simples sin acciones, usar Notification API
        const notification = new Notification(options.title, notificationOptions);

        // Configurar eventos de la notificación
        notification.onclick = () => {
          window.focus();
          notification.close();
        };

        notification.onerror = (error) => {
          console.error('Error en la notificación:', error);
        };

        // Auto-cerrar después de 5 segundos si no requiere interacción
        if (!options.requireInteraction) {
          setTimeout(() => {
            notification.close();
          }, 5000);
        }

        return notification;
      }
    } catch (error) {
      console.error('Error al crear la notificación:', error);
      return null;
    }
  }, [isSupported, permission, requestPermission]);

  // Programar notificación con delay
  const scheduleNotification = useCallback((options: NotificationOptions, delay: number) => {
    setTimeout(() => {
      sendNotification(options);
    }, delay);
  }, [sendNotification]);

  // Enviar recordatorio de tarea
  const sendTaskReminder = useCallback((taskTitle: string, delay: number = 0) => {
    const options: NotificationOptions = {
      title: '📋 Recordatorio de Tarea',
      body: `No olvides completar: ${taskTitle}`,
      icon: '/icon.svg',
      tag: `task-reminder-${Date.now()}`,
      requireInteraction: true,
      vibrate: [300, 100, 300, 100, 300],
      actions: [
        {
          action: 'complete',
          title: '✅ Marcar como completada'
        },
        {
          action: 'snooze',
          title: '⏰ Recordar en 10 min'
        }
      ]
    };

    if (delay > 0) {
      scheduleNotification(options, delay);
    } else {
      sendNotification(options);
    }
  }, [sendNotification, scheduleNotification]);

  return {
    permission,
    isSupported,
    requestPermission,
    sendNotification,
    scheduleNotification,
    sendTaskReminder
  };
}

// Hook para notificaciones de estado de la aplicación
export function useAppNotifications() {
  const { sendNotification, isSupported, permission } = useNotifications();

  const notifyTaskCreated = useCallback((taskTitle: string) => {
    sendNotification({
      title: '✅ Tarea Creada',
      body: `"${taskTitle}" ha sido añadida a tu lista`,
      icon: '/icon.svg',
      tag: 'task-created',
      vibrate: [100, 50, 100]
    });
  }, [sendNotification]);

  const notifyTaskCompleted = useCallback((taskTitle: string) => {
    sendNotification({
      title: '🎉 Tarea Completada',
      body: `¡Felicidades! Has completado "${taskTitle}"`,
      icon: '/icon.svg',
      tag: 'task-completed',
      vibrate: [200, 100, 200, 100, 200]
    });
  }, [sendNotification]);

  const notifyDataSynced = useCallback((taskCount: number) => {
    sendNotification({
      title: '🔄 Datos Sincronizados',
      body: `${taskCount} tareas sincronizadas con el servidor`,
      icon: '/icon.svg',
      tag: 'data-synced',
      silent: true
    });
  }, [sendNotification]);

  const notifyOfflineMode = useCallback(() => {
    sendNotification({
      title: '📱 Modo Offline',
      body: 'Trabajando sin conexión. Los datos se sincronizarán cuando vuelvas a conectarte.',
      icon: '/icon.svg',
      tag: 'offline-mode',
      requireInteraction: true
    });
  }, [sendNotification]);

  const notifyBackOnline = useCallback(() => {
    sendNotification({
      title: '🌐 Conexión Restaurada',
      body: 'Volviste a estar en línea. Sincronizando datos...',
      icon: '/icon.svg',
      tag: 'back-online'
    });
  }, [sendNotification]);

  return {
    isSupported,
    permission,
    notifyTaskCreated,
    notifyTaskCompleted,
    notifyDataSynced,
    notifyOfflineMode,
    notifyBackOnline
  };
}