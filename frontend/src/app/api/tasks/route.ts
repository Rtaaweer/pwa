import { NextRequest, NextResponse } from 'next/server';
import { taskStore, Task } from '@/lib/taskStore';

// GET /api/tasks - Obtener todas las tareas
export async function GET() {
  try {
    const tasks = taskStore.getAllTasks();
    const stats = taskStore.getStats();
    
    return NextResponse.json({
      success: true,
      data: tasks,
      stats,
      message: 'Tareas obtenidas exitosamente'
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener las tareas',
        details: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    );
  }
}

// POST /api/tasks - Crear una nueva tarea
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, location } = body;

    if (!title || title.trim() === '') {
      return NextResponse.json(
        {
          success: false,
          error: 'El título es requerido'
        },
        { status: 400 }
      );
    }

    const newTask = taskStore.createTask({
      title: title.trim(),
      description: description?.trim() || '',
      completed: false,
      location: location || undefined
    });

    return NextResponse.json(
      {
        success: true,
        data: newTask,
        message: 'Tarea creada exitosamente'
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al crear la tarea',
        details: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    );
  }
}

// PUT /api/tasks - Actualizar múltiples tareas (sincronización)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { tasks: clientTasks } = body;

    if (!Array.isArray(clientTasks)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Se esperaba un array de tareas'
        },
        { status: 400 }
      );
    }

    // Sincronización simple: reemplazar todas las tareas
    // En una implementación real, harías una sincronización más inteligente
    const syncedTasks = taskStore.syncTasks(clientTasks);

    return NextResponse.json({
      success: true,
      data: syncedTasks,
      message: 'Tareas sincronizadas exitosamente'
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al sincronizar las tareas',
        details: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    );
  }
}