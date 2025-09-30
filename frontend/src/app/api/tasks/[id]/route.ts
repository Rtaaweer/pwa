import { NextRequest, NextResponse } from 'next/server';
import { taskStore, Task } from '@/lib/taskStore';

// GET /api/tasks/[id] - Obtener una tarea específica
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const task = taskStore.getTaskById(id);

    if (!task) {
      return NextResponse.json(
        {
          success: false,
          error: 'Tarea no encontrada'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: task,
      message: 'Tarea obtenida exitosamente'
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener la tarea',
        details: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    );
  }
}

// PUT /api/tasks/[id] - Actualizar una tarea específica
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { title, description, completed, location } = body;

    const updates: Partial<Omit<Task, 'id' | 'createdAt'>> = {};
    
    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) updates.description = description.trim();
    if (completed !== undefined) updates.completed = completed;
    if (location !== undefined) updates.location = location;

    const updatedTask = taskStore.updateTask(id, updates);

    if (!updatedTask) {
      return NextResponse.json(
        {
          success: false,
          error: 'Tarea no encontrada'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedTask,
      message: 'Tarea actualizada exitosamente'
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al actualizar la tarea',
        details: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/tasks/[id] - Eliminar una tarea específica
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const deletedTask = taskStore.deleteTask(id);

    if (!deletedTask) {
      return NextResponse.json(
        {
          success: false,
          error: 'Tarea no encontrada'
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: deletedTask,
      message: 'Tarea eliminada exitosamente'
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al eliminar la tarea',
        details: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    );
  }
}