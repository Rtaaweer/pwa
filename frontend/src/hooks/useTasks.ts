'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppNotifications } from './useNotifications';

interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
  location?: string;
}

interface ApiTask {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  location?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  stats?: {
    total: number;
    completed: number;
    pending: number;
    completionRate: number;
  };
  error?: string;
  message?: string;
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [stats, setStats] = useState<{
    total: number;
    completed: number;
    pending: number;
    completionRate: number;
  } | null>(null);
  
  const {
    notifyTaskCreated,
    notifyTaskCompleted,
    notifyDataSynced,
    notifyOfflineMode,
    notifyBackOnline
  } = useAppNotifications();

  // Detectar estado de conexión
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      notifyBackOnline();
    };
    const handleOffline = () => {
      setIsOnline(false);
      notifyOfflineMode();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [notifyBackOnline, notifyOfflineMode]);

  // Cargar tareas del localStorage al iniciar
  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    const savedLastSync = localStorage.getItem('lastSync');
    
    if (savedTasks) {
      const parsedTasks = JSON.parse(savedTasks).map((task: ApiTask) => ({
        ...task,
        createdAt: new Date(task.createdAt)
      }));
      setTasks(parsedTasks);
    }
    
    if (savedLastSync) {
      setLastSync(new Date(savedLastSync));
    }
  }, []);

  // Guardar tareas en localStorage cuando cambien
  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem('tasks', JSON.stringify(tasks));
    }
  }, [tasks]);

  // Sincronizar con el servidor cuando se conecte
  useEffect(() => {
    if (isOnline && tasks.length > 0) {
      syncWithServer();
    }
  }, [isOnline]);

  // Convertir Task a ApiTask
  const taskToApiTask = (task: Task): ApiTask => ({
    ...task,
    createdAt: task.createdAt.toISOString()
  });

  // Convertir ApiTask a Task
  const apiTaskToTask = (apiTask: ApiTask): Task => ({
    ...apiTask,
    createdAt: new Date(apiTask.createdAt)
  });

  // Sincronizar con el servidor
  const syncWithServer = useCallback(async () => {
    if (!isOnline) return;

    try {
      setIsLoading(true);
      
      // Enviar tareas locales al servidor
      const response = await fetch('/api/tasks', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tasks: tasks.map(taskToApiTask)
        }),
      });

      if (response.ok) {
        const result: ApiResponse<ApiTask[]> = await response.json();
        if (result.success && result.data) {
          const syncedTasks = result.data.map(apiTaskToTask);
          setTasks(syncedTasks);
          setLastSync(new Date());
          localStorage.setItem('lastSync', new Date().toISOString());
          
          // Notificar sincronización
          notifyDataSynced(syncedTasks.length);
        }
      }
    } catch (error) {
      console.error('Error al sincronizar:', error);
    } finally {
      setIsLoading(false);
    }
  }, [tasks, isOnline]);

  // Obtener tareas del servidor
  const fetchTasksFromServer = useCallback(async () => {
    if (!isOnline) return;

    try {
      setIsLoading(true);
      const response = await fetch('/api/tasks');
      
      if (response.ok) {
        const result: ApiResponse<ApiTask[]> = await response.json();
        if (result.success && result.data) {
          const serverTasks = result.data.map(apiTaskToTask);
          setTasks(serverTasks);
          setLastSync(new Date());
          localStorage.setItem('lastSync', new Date().toISOString());
          
          // Actualizar estadísticas si están disponibles
          if (result.stats) {
            setStats(result.stats);
          }
        }
      }
    } catch (error) {
      console.error('Error al obtener tareas del servidor:', error);
    } finally {
      setIsLoading(false);
    }
  }, [isOnline]);

  // Agregar nueva tarea
  const addTask = useCallback(async (taskData: { title: string; description: string; location?: string }) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: taskData.title,
      description: taskData.description,
      completed: false,
      createdAt: new Date(),
      location: taskData.location
    };

    // Agregar localmente primero
    setTasks(prev => [...prev, newTask]);

    // Intentar sincronizar con el servidor si está online
    if (isOnline) {
      try {
        const response = await fetch('/api/tasks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(taskData),
        });

        if (response.ok) {
          const result: ApiResponse<ApiTask> = await response.json();
          if (result.success && result.data) {
            // Actualizar con la respuesta del servidor
            const serverTask = apiTaskToTask(result.data);
            setTasks(prev => prev.map(task => 
              task.id === newTask.id ? serverTask : task
            ));
            
            // Notificar creación de tarea
            notifyTaskCreated(serverTask.title);
          }
        }
      } catch (error) {
        console.error('Error al crear tarea en el servidor:', error);
        // La tarea ya está guardada localmente, se sincronizará después
      }
    }

    return newTask;
  }, [isOnline]);

  // Actualizar tarea
  const updateTask = useCallback(async (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
    // Actualizar localmente primero
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, ...updates } : task
    ));

    // Intentar actualizar en el servidor si está online
    if (isOnline) {
      try {
        const response = await fetch(`/api/tasks/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updates),
        });

        if (response.ok) {
          const result: ApiResponse<ApiTask> = await response.json();
          if (result.success && result.data) {
            const serverTask = apiTaskToTask(result.data);
            setTasks(prev => prev.map(task => 
              task.id === id ? serverTask : task
            ));
          }
        }
      } catch (error) {
        console.error('Error al actualizar tarea en el servidor:', error);
        // La tarea ya está actualizada localmente, se sincronizará después
      }
    }
  }, [isOnline]);

  // Eliminar tarea
  const deleteTask = useCallback(async (id: string) => {
    // Eliminar localmente primero
    setTasks(prev => prev.filter(task => task.id !== id));

    // Intentar eliminar en el servidor si está online
    if (isOnline) {
      try {
        const response = await fetch(`/api/tasks/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          const result: ApiResponse<ApiTask> = await response.json();
          if (result.success) {
            console.log('Tarea eliminada exitosamente del servidor');
          }
        } else {
          console.warn('Error al eliminar tarea en el servidor, pero eliminada localmente');
        }
      } catch (error) {
        console.warn('Error de conexión al eliminar tarea en el servidor:', error);
        // La tarea ya está eliminada localmente, se sincronizará después
      }
    }
  }, [isOnline]);

  // Alternar completado
  const toggleTask = useCallback(async (id: string) => {
    const task = tasks.find(task => task.id === id);
    if (task) {
      const newCompletedState = !task.completed;
      await updateTask(id, { completed: newCompletedState });
      
      // Notificar cuando se completa una tarea
      if (newCompletedState) {
        notifyTaskCompleted(task.title);
      }
    }
  }, [tasks, updateTask, notifyTaskCompleted]);

  // Obtener estadísticas del servidor
  const fetchStats = useCallback(async () => {
    if (!isOnline) return;

    try {
      const response = await fetch('/api/tasks/stats');
      
      if (response.ok) {
        const result: ApiResponse<any> = await response.json();
        if (result.success && result.data) {
          setStats(result.data);
        }
      }
    } catch (error) {
      console.error('Error al obtener estadísticas del servidor:', error);
    }
  }, [isOnline]);

  return {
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
  };
}