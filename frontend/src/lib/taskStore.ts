// Simulación de base de datos en memoria para las tareas
// En producción, esto sería reemplazado por una base de datos real

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  location?: string;
}

// Store en memoria para las tareas
class TaskStore {
  private tasks: Task[] = [
    {
      id: '1',
      title: 'Tarea de ejemplo',
      description: 'Esta es una tarea de ejemplo del servidor',
      completed: false,
      createdAt: new Date().toISOString(),
      location: '19.4326, -99.1332'
    }
  ];

  // Obtener todas las tareas
  getAllTasks(): Task[] {
    return [...this.tasks];
  }

  // Obtener una tarea por ID
  getTaskById(id: string): Task | undefined {
    return this.tasks.find(task => task.id === id);
  }

  // Crear una nueva tarea
  createTask(taskData: Omit<Task, 'id' | 'createdAt'>): Task {
    const newTask: Task = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      ...taskData
    };
    
    this.tasks.push(newTask);
    return newTask;
  }

  // Actualizar una tarea
  updateTask(id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>): Task | null {
    const taskIndex = this.tasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      return null;
    }

    this.tasks[taskIndex] = {
      ...this.tasks[taskIndex],
      ...updates
    };

    return this.tasks[taskIndex];
  }

  // Eliminar una tarea
  deleteTask(id: string): Task | null {
    const taskIndex = this.tasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      return null;
    }

    const deletedTask = this.tasks[taskIndex];
    this.tasks.splice(taskIndex, 1);
    return deletedTask;
  }

  // Sincronizar tareas (reemplazar todas)
  syncTasks(newTasks: Task[]): Task[] {
    this.tasks = newTasks.map(task => ({
      ...task,
      createdAt: task.createdAt || new Date().toISOString()
    }));
    
    return [...this.tasks];
  }

  // Obtener estadísticas
  getStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(task => task.completed).length;
    const pending = total - completed;
    
    return {
      total,
      completed,
      pending,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    };
  }
}

// Instancia singleton del store
export const taskStore = new TaskStore();