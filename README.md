# PWA Task Manager

Una Progressive Web App (PWA) completa para gestión de tareas construida con Next.js, que incluye funcionalidades offline, notificaciones push, integración con APIs del dispositivo y sincronización con servidor.

## 🚀 Características Principales

### ✅ Funcionalidades Core
- **Task Manager CRUD**: Crear, leer, actualizar y eliminar tareas
- **Almacenamiento Local**: Persistencia de datos con localStorage
- **Sincronización**: Sincronización automática con servidor cuando hay conexión
- **Modo Offline**: Funcionalidad completa sin conexión a internet

### 📱 PWA Features
- **Instalable**: Se puede instalar como app nativa
- **Service Worker**: Cache inteligente para funcionalidad offline
- **Manifest**: Configuración completa de PWA
- **Responsive**: Diseño adaptativo para todos los dispositivos

### 🔔 Notificaciones
- **Push Notifications**: Sistema completo de notificaciones
- **Recordatorios**: Programación de recordatorios para tareas
- **Estados**: Notificaciones para creación, completado y sincronización

### 📲 APIs del Dispositivo
- **Geolocalización**: Obtener ubicación actual del usuario
- **Cámara**: Tomar fotos desde la aplicación
- **Vibración**: Feedback háptico para acciones
- **Batería**: Información del estado de la batería
- **Orientación**: Detección de orientación del dispositivo
- **Red**: Información del tipo de conexión

### 🖥️ Backend API
- **REST API**: Endpoints completos para gestión de tareas
- **Estadísticas**: API para obtener métricas del servidor
- **Sincronización**: Endpoints para sincronización de datos

## 🛠️ Tecnologías Utilizadas

- **Frontend**: Next.js 14 con App Router
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **PWA**: next-pwa
- **Backend**: Next.js API Routes
- **Storage**: localStorage + Server sync
- **TypeScript**: Tipado completo

## 📁 Estructura del Proyecto

```
pwa/
├── frontend/
│   ├── public/
│   │   ├── icons/           # Iconos de la PWA
│   │   ├── manifest.json    # Manifest de la PWA
│   │   └── sw.js           # Service Worker
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/
│   │   │   │   └── tasks/   # API Routes del backend
│   │   │   ├── home/       # Página principal
│   │   │   ├── splash/     # Pantalla de bienvenida
│   │   │   └── layout.tsx  # Layout principal
│   │   ├── hooks/
│   │   │   ├── useTasks.ts           # Hook para gestión de tareas
│   │   │   ├── useNotifications.ts   # Hook para notificaciones
│   │   │   └── useDeviceFeatures.ts  # Hook para APIs del dispositivo
│   │   └── lib/
│   │       └── taskStore.ts # Store del servidor para tareas
│   ├── next.config.js      # Configuración de Next.js con PWA
│   └── package.json
└── README.md
```

## 🚀 Instalación y Uso

### Prerrequisitos
- Node.js 18 o superior
- npm o yarn

### Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd pwa
   ```

2. **Instalar dependencias**
   ```bash
   cd frontend
   npm install
   ```

3. **Ejecutar en desarrollo**
   ```bash
   npm run dev
   ```

4. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

### Construcción para Producción

```bash
npm run build
npm start
```

## 📱 Funcionalidades Detalladas

### Gestión de Tareas
- ✅ Crear nuevas tareas con título y descripción
- ✅ Marcar tareas como completadas/pendientes
- ✅ Eliminar tareas
- ✅ Agregar ubicación a las tareas
- ✅ Programar recordatorios

### Modo Offline
- ✅ Todas las operaciones funcionan sin conexión
- ✅ Sincronización automática al recuperar conexión
- ✅ Indicador visual del estado de conexión
- ✅ Cache inteligente de recursos

### Notificaciones Push
- ✅ Solicitud de permisos automática
- ✅ Notificaciones de tareas creadas
- ✅ Notificaciones de tareas completadas
- ✅ Notificaciones de sincronización
- ✅ Recordatorios programables

### APIs del Dispositivo
- ✅ **Geolocalización**: Botón para obtener ubicación actual
- ✅ **Cámara**: Botón para tomar fotos
- ✅ **Vibración**: Feedback en acciones importantes
- ✅ **Info del Dispositivo**: Batería, orientación, red

### Backend API

#### Endpoints Disponibles

**Tareas**
- `GET /api/tasks` - Obtener todas las tareas
- `POST /api/tasks` - Crear nueva tarea
- `PUT /api/tasks` - Sincronizar múltiples tareas
- `GET /api/tasks/[id]` - Obtener tarea específica
- `PUT /api/tasks/[id]` - Actualizar tarea específica
- `DELETE /api/tasks/[id]` - Eliminar tarea específica

**Estadísticas**
- `GET /api/tasks/stats` - Obtener estadísticas del servidor

## 🔧 Configuración

### PWA Configuration
El archivo `next.config.js` incluye la configuración completa de PWA:

```javascript
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development'
});
```

### Manifest
El `manifest.json` define:
- Nombre y descripción de la app
- Iconos para diferentes tamaños
- Colores del tema
- Modo de visualización
- Orientación preferida

## 🧪 Testing

### Probar Funcionalidad Offline
1. Abrir DevTools (F12)
2. Ir a Network tab
3. Seleccionar "Offline"
4. Verificar que la app sigue funcionando
5. Crear/editar tareas offline
6. Volver online y verificar sincronización

### Probar Instalación PWA
1. Abrir la app en Chrome/Edge
2. Buscar el ícono de instalación en la barra de direcciones
3. Hacer clic en "Instalar"
4. Verificar que se abre como app independiente

### Probar Notificaciones
1. Permitir notificaciones cuando se solicite
2. Crear una nueva tarea
3. Completar una tarea
4. Programar un recordatorio
5. Verificar que llegan las notificaciones

### Probar APIs del Dispositivo
1. **Geolocalización**: Hacer clic en el botón de ubicación
2. **Cámara**: Hacer clic en el botón de cámara (requiere HTTPS en producción)
3. **Vibración**: Completar una tarea (en dispositivos móviles)
4. **Info del Dispositivo**: Hacer clic en el botón de información

## 🚀 Despliegue

### Vercel (Recomendado)
1. Conectar repositorio a Vercel
2. Configurar build command: `npm run build`
3. Configurar output directory: `.next`
4. Deploy automático

### Otros Proveedores
- **Netlify**: Compatible con Next.js
- **Railway**: Soporte completo para Next.js
- **Heroku**: Con buildpack de Node.js

## 📝 Notas Importantes

### HTTPS Requerido
Algunas funcionalidades requieren HTTPS en producción:
- Service Workers
- Notificaciones Push
- Geolocalización
- Cámara
- Instalación PWA

### Compatibilidad
- **Navegadores**: Chrome, Firefox, Safari, Edge (últimas versiones)
- **Móviles**: iOS Safari, Chrome Mobile, Samsung Internet
- **Desktop**: Todas las plataformas principales

### Limitaciones
- La cámara puede no funcionar en localhost (requiere HTTPS)
- Las notificaciones requieren permisos del usuario
- Algunas APIs del dispositivo no están disponibles en todos los navegadores

## 🤝 Contribución

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

Si encuentras algún problema o tienes preguntas:
1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

---

**¡Disfruta usando tu PWA Task Manager! 🎉**