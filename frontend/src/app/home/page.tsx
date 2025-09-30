'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, CheckCircle, Circle, Trash2, Camera, Bell } from 'lucide-react';
import { useTasks } from '@/hooks/useTasks';
import { useNotifications } from '@/hooks/useNotifications';
import { useDeviceFeatures } from '@/hooks/useDeviceFeatures';

export default function HomePage() {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<string>('');
  const router = useRouter();
  
  const {
    tasks,
    isLoading,
    isOnline,
    lastSync,
    stats,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    syncWithServer,
    fetchTasksFromServer,
    fetchStats
  } = useTasks();
  
  const {
    permission,
    isSupported,
    requestPermission,
    sendTaskReminder
  } = useNotifications();
  
  const {
    getCurrentLocation,
    takePicture,
    vibrate,
    getBatteryInfo,
    getOrientation,
    getNetworkInfo,
    isLocationSupported,
    isCameraSupported,
    isVibrateSupported,
    isGettingLocation
  } = useDeviceFeatures();

  // Solicitar permisos de notificación al cargar
  useEffect(() => {
    if (isSupported && permission === 'default') {
      requestPermission();
    }
  }, [isSupported, permission, requestPermission]);

  // Obtener ubicación usando el hook
  const handleGetLocation = async () => {
    const position = await getCurrentLocation();
    if (position) {
      const { latitude, longitude } = position.coords;
      setCurrentLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
      vibrate([100, 50, 100]); // Vibrar para confirmar
    } else {
      setCurrentLocation('Ubicación no disponible');
    }
  };

  // Tomar foto usando el hook
  const handleTakePicture = async () => {
    const imageData = await takePicture();
    if (imageData) {
      // Aquí podrías guardar la imagen o mostrarla
      console.log('Foto tomada:', imageData.substring(0, 50) + '...');
      vibrate([200, 100, 200]); // Vibrar para confirmar
      
      // Mostrar notificación
      if (permission === 'granted') {
        sendTaskReminder('Foto tomada exitosamente', 0);
      }
    }
  };

  // Mostrar información del dispositivo
  const showDeviceInfo = async () => {
    const battery = await getBatteryInfo();
    const orientation = getOrientation();
    const network = getNetworkInfo();
    
    const info = [
      `Orientación: ${orientation}`,
      `Red: ${network.effectiveType || 'Desconocida'}`,
      battery ? `Batería: ${Math.round(battery.level * 100)}%` : 'Batería: No disponible'
    ].join('\n');
    
    alert(`Información del dispositivo:\n\n${info}`);
    vibrate([100, 50, 100, 50, 100]);
  };

  // Enviar notificación de prueba
  const sendNotification = () => {
    if (permission === 'granted') {
      sendTaskReminder('Tarea de ejemplo', 0);
    } else {
      requestPermission();
    }
  };

  // Programar recordatorio para una tarea
  const scheduleReminder = (taskId: string, minutes: number) => {
    const task = tasks.find(t => t.id === taskId);
    if (task && !task.completed) {
      sendTaskReminder(task.title, minutes * 60 * 1000);
    }
  };

  const handleAddTask = async () => {
    if (newTaskTitle.trim()) {
      await addTask({
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim()
      });
      
      setNewTaskTitle('');
      setNewTaskDescription('');
      setIsAddingTask(false);
      
      // Las notificaciones se manejan automáticamente en el hook useTasks
    }
  };

  const handleToggleTask = (id: string) => {
    toggleTask(id);
    
    // Vibrar al completar tarea
    vibrate([100]);
  };

  const handleDeleteTask = (id: string) => {
    deleteTask(id);
    
    // Vibrar al eliminar
    vibrate([100, 50, 100]);
  };

  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">TaskMaster</h1>
              <p className="text-gray-600">Gestiona tus tareas de forma inteligente</p>
              <div className="flex items-center space-x-2 mt-2">
                <div className={`w-2 h-2 rounded-full ${
                  isOnline ? 'bg-green-500' : 'bg-red-500'
                }`}></div>
                <span className="text-xs text-gray-500">
                  {isOnline ? 'En línea' : 'Sin conexión'}
                </span>
                {lastSync && (
                  <span className="text-xs text-gray-400">
                    • Última sync: {lastSync.toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={sendNotification}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Enviar notificación"
              >
                <Bell size={20} />
              </button>
              <button
                onClick={handleTakePicture}
                disabled={!isCameraSupported}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                title={isCameraSupported ? "Tomar foto" : "Cámara no soportada"}
              >
                <Camera size={20} />
              </button>
            </div>
          </div>
          
          {/* Estadísticas */}
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">Total</p>
              <p className="text-2xl font-bold text-blue-900">{totalTasks}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">Completadas</p>
              <p className="text-2xl font-bold text-blue-900">{completedTasks}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">Pendientes</p>
              <p className="text-2xl font-bold text-blue-900">{totalTasks - completedTasks}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* Botón agregar tarea */}
        {!isAddingTask && (
          <button
            onClick={() => setIsAddingTask(true)}
            className="w-full mb-6 p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-400 hover:text-blue-600 transition-colors flex items-center justify-center space-x-2"
          >
            <Plus size={20} />
            <span>Agregar nueva tarea</span>
          </button>
        )}

        {/* Formulario agregar tarea */}
        {isAddingTask && (
          <div className="mb-6 p-4 bg-white rounded-lg shadow-sm border">
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Título de la tarea"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
              <textarea
                placeholder="Descripción (opcional)"
                value={newTaskDescription}
                onChange={(e) => setNewTaskDescription(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />

              <div className="flex space-x-2">
                <button
                  onClick={handleAddTask}
                  disabled={isLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Agregando...' : 'Agregar'}
                </button>
                <button
                  onClick={() => {
                    setIsAddingTask(false);
                    setNewTaskTitle('');
                    setNewTaskDescription('');
                  }}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lista de tareas */}
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <CheckCircle size={32} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay tareas aún</h3>
              <p className="text-gray-600">Agrega tu primera tarea para comenzar</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className={`p-4 bg-white rounded-lg shadow-sm border transition-all ${
                  task.completed ? 'opacity-75 bg-gray-50' : ''
                }`}
              >
                <div className="flex items-start space-x-3">
                  <button
                    onClick={() => handleToggleTask(task.id)}
                    className="mt-1 text-gray-400 hover:text-green-600 transition-colors"
                  >
                    {task.completed ? (
                      <CheckCircle size={20} className="text-green-600" />
                    ) : (
                      <Circle size={20} />
                    )}
                  </button>
                  
                  <div className="flex-1">
                    <h3 className={`font-medium ${
                      task.completed ? 'line-through text-gray-500' : 'text-gray-900'
                    }`}>
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className={`text-sm mt-1 ${
                        task.completed ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {task.description}
                      </p>
                    )}
                    <div className="mt-2 text-xs text-gray-500">
                      <span>{new Date(task.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {!task.completed && (
                      <button
                        onClick={() => scheduleReminder(task.id, 10)}
                        className="text-gray-400 hover:text-blue-600 transition-colors"
                        title="Recordar en 10 minutos"
                      >
                        <Bell size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}