import { NextResponse } from 'next/server';
import { taskStore } from '@/lib/taskStore';

// GET /api/tasks/stats - Obtener estadísticas de las tareas
export async function GET() {
  try {
    const stats = taskStore.getStats();
    const tasks = taskStore.getAllTasks();
    
    // Estadísticas adicionales
    const tasksWithLocation = tasks.filter(task => task.location).length;
    const recentTasks = tasks.filter(task => {
      const taskDate = new Date(task.createdAt);
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return taskDate > oneDayAgo;
    }).length;
    
    const extendedStats = {
      ...stats,
      tasksWithLocation,
      recentTasks,
      averageTasksPerDay: tasks.length > 0 ? Math.round(tasks.length / 7) : 0, // Aproximación semanal
      lastTaskCreated: tasks.length > 0 ? tasks[tasks.length - 1].createdAt : null
    };

    return NextResponse.json({
      success: true,
      data: extendedStats,
      message: 'Estadísticas obtenidas exitosamente'
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener las estadísticas',
        details: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    );
  }
}