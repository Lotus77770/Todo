import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

@Injectable()
export class TodosService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateTodoDto) {
    return this.prisma.todo.create({
      data: {
        title: dto.title,
        description: dto.description,
        priority: dto.priority || 'MEDIUM',
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        userId,
      },
    });
  }

  async findAll(userId: number, query: { completed?: string; priority?: string }) {
    const where: any = { userId };

    if (query.completed !== undefined) {
      where.completed = query.completed === 'true';
    }

    if (query.priority) {
      where.priority = query.priority;
    }

    return this.prisma.todo.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: number, id: number) {
    const todo = await this.prisma.todo.findUnique({ where: { id } });
    if (!todo) throw new NotFoundException('待办事项不存在');
    if (todo.userId !== userId) throw new ForbiddenException('无权访问该待办事项');
    return todo;
  }

  async update(userId: number, id: number, dto: UpdateTodoDto) {
    await this.findOne(userId, id);
    return this.prisma.todo.update({
      where: { id },
      data: {
        ...dto,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
    });
  }

  async toggle(userId: number, id: number) {
    const todo = await this.findOne(userId, id);
    return this.prisma.todo.update({
      where: { id },
      data: { completed: !todo.completed },
    });
  }

  async remove(userId: number, id: number) {
    await this.findOne(userId, id);
    return this.prisma.todo.delete({ where: { id } });
  }

  async removeCompleted(userId: number) {
    const { count } = await this.prisma.todo.deleteMany({
      where: { userId, completed: true },
    });
    return { deletedCount: count };
  }

  async getStats(userId: number) {
    const [total, completed, uncompleted] = await Promise.all([
      this.prisma.todo.count({ where: { userId } }),
      this.prisma.todo.count({ where: { userId, completed: true } }),
      this.prisma.todo.count({ where: { userId, completed: false } }),
    ]);
    return { total, completed, uncompleted };
  }
}
