// Service Worker para PWA Task Manager
const CACHE_NAME = 'pwa-task-manager-v1';
const urlsToCache = [
  '/',
  '/home',
  '/splash',
  '/manifest.json',
  '/icon.svg',
  '/file.svg',
  '/globe.svg',
  '/next.svg',
  '/vercel.svg',
  '/window.svg'
];

// Instalación del Service Worker
self.addEventListener('install', (event) => {
  console.log('Service Worker: Instalando...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Archivos en caché');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('Service Worker: Instalación completada');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Service Worker: Error durante la instalación:', error);
      })
  );
});

// Activación del Service Worker
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activando...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Eliminando caché antigua:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Service Worker: Activación completada');
      return self.clients.claim();
    })
  );
});

// Interceptar peticiones de red
self.addEventListener('fetch', (event) => {
  // Solo manejar peticiones GET
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Si está en caché, devolverlo
        if (response) {
          return response;
        }

        // Si no está en caché, hacer petición de red
        return fetch(event.request)
          .then((response) => {
            // Verificar si la respuesta es válida
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clonar la respuesta para guardarla en caché
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(() => {
            // Si falla la red, devolver página offline si existe
            if (event.request.destination === 'document') {
              return caches.match('/offline.html') || caches.match('/');
            }
          });
      })
  );
});

// Manejar clics en notificaciones
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Click en notificación:', event);
  
  const notification = event.notification;
  const action = event.action;
  
  notification.close();
  
  if (action === 'complete') {
    // Manejar acción de completar tarea
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then((clientList) => {
          // Si hay una ventana abierta, enfocarla y enviar mensaje
          if (clientList.length > 0) {
            const client = clientList[0];
            client.focus();
            client.postMessage({
              type: 'NOTIFICATION_ACTION',
              action: 'complete',
              tag: notification.tag
            });
          } else {
            // Si no hay ventana abierta, abrir una nueva
            clients.openWindow('/home?action=complete&tag=' + notification.tag);
          }
        })
    );
  } else if (action === 'snooze') {
    // Manejar acción de posponer
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then((clientList) => {
          if (clientList.length > 0) {
            const client = clientList[0];
            client.focus();
            client.postMessage({
              type: 'NOTIFICATION_ACTION',
              action: 'snooze',
              tag: notification.tag
            });
          }
        })
    );
    
    // Programar nueva notificación en 10 minutos
    setTimeout(() => {
      self.registration.showNotification('📋 Recordatorio de Tarea (Pospuesto)', {
        body: notification.body,
        icon: '/icon.svg',
        tag: notification.tag + '-snooze',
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
      });
    }, 10 * 60 * 1000); // 10 minutos
  } else {
    // Click general en la notificación (sin acción específica)
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then((clientList) => {
          if (clientList.length > 0) {
            const client = clientList[0];
            client.focus();
          } else {
            clients.openWindow('/home');
          }
        })
    );
  }
});

// Manejar cierre de notificaciones
self.addEventListener('notificationclose', (event) => {
  console.log('Service Worker: Notificación cerrada:', event.notification.tag);
});

// Manejar mensajes del cliente
self.addEventListener('message', (event) => {
  console.log('Service Worker: Mensaje recibido:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Manejar sincronización en segundo plano
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Evento de sincronización:', event.tag);
  
  if (event.tag === 'background-sync') {
    event.waitUntil(
      // Aquí se puede implementar lógica de sincronización
      console.log('Service Worker: Ejecutando sincronización en segundo plano')
    );
  }
});

console.log('Service Worker: Cargado correctamente');