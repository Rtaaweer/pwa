# PWA Task Manager

Una aplicacion web progresiva (PWA) para gestión de tareas construida con Next.js, con funcionalidades offline, notificaciones push y sincronización con servidor.

## Características Principales

- **Gestión de Tareas**: Crear, editar, completar y eliminar tareas
- **Modo Offline**: Funciona sin conexión a internet
- **PWA**: Instalable como aplicación nativa
- **Notificaciones**: Sistema de notificaciones push
- **Sincronización**: Sincronización automática con servidor
- **APIs del Dispositivo**: Geolocalización, cámara, vibración

## Tecnologías

- Next.js 14
- TypeScript
- Tailwind CSS
- Service Workers
- localStorage

## Instalación

1. Clonar el repositorio
2. Instalar dependencias:
   ```bash
   cd frontend
   npm install
   ```
3. Ejecutar en desarrollo:
   ```bash
   npm run dev
   ```
4. Abrir http://localhost:3000

## Uso

- Crear tareas desde la interfaz principal
- Marcar como completadas haciendo clic
- Funciona offline automáticamente
- Instalar como PWA desde el navegador

## API Endpoints

- `GET /api/tasks` - Obtener tareas
- `POST /api/tasks` - Crear tarea
- `PUT /api/tasks/[id]` - Actualizar tarea
- `DELETE /api/tasks/[id]` - Eliminar tarea

## Licencia

MIT License