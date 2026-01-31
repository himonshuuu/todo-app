import type { Context } from 'koa';

import type { TasksService } from './tasks.service';
import type { CreateTaskDTO, ReorderTasksDTO, UpdateTaskDTO } from './tasks.validator';

export class TasksController {
    constructor(private readonly tasksService: TasksService) { }

    getTasks = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { tasks, total, hasMore, fromCache } = await this.tasksService.getTasks(userId, ctx.query as Record<string, string>);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = { tasks, total, hasMore };
    };

    getTask = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { taskId } = ctx.params;
        const { task, fromCache } = await this.tasksService.getTask(taskId, userId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = task;
    };

    createTask = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const task = await this.tasksService.createTask(userId, ctx.request.body as CreateTaskDTO);
        ctx.status = 201;
        ctx.body = task;
    };

    updateTask = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { taskId } = ctx.params;
        const task = await this.tasksService.updateTask(taskId, userId, ctx.request.body as UpdateTaskDTO);
        ctx.body = task;
    };

    deleteTask = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { taskId } = ctx.params;
        const result = await this.tasksService.deleteTask(taskId, userId);
        ctx.body = result;
    };

    completeTask = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { taskId } = ctx.params;
        const task = await this.tasksService.completeTask(taskId, userId);
        ctx.body = task;
    };

    uncompleteTask = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { taskId } = ctx.params;
        const task = await this.tasksService.uncompleteTask(taskId, userId);
        ctx.body = task;
    };

    duplicateTask = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { taskId } = ctx.params;
        const task = await this.tasksService.duplicateTask(taskId, userId);
        ctx.status = 201;
        ctx.body = task;
    };

    reorderTasks = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const result = await this.tasksService.reorderTasks(userId, ctx.request.body as ReorderTasksDTO);
        ctx.body = result;
    };

    getUpcomingTasks = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const days = Number(ctx.query.days) || 7;
        const { tasks, fromCache } = await this.tasksService.getUpcomingTasks(userId, days);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = { tasks };
    };

    getOverdueTasks = async (ctx: Context): Promise<void> => {
        const userId = ctx.state.user.id;
        const { tasks, fromCache } = await this.tasksService.getOverdueTasks(userId);
        ctx.set('X-Cache-Status', fromCache ? 'HIT' : 'MISS');
        ctx.body = { tasks };
    };
}
