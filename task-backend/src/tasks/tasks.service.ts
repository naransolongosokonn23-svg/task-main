import {
  BadRequestException, ForbiddenException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { Role, User } from '../users/user.entity';
import { Task, TaskStatus } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private readonly repo: Repository<Task>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  // USER zovhon ooriin uusgesen / huvaarilagdsan task-iig harna, ADMIN buguiig
  private scopedQuery(user: User) {
    const qb = this.repo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.assignedTo', 'assignee')
      .leftJoinAndSelect('t.createdBy', 'creator');
    if (user.role !== Role.ADMIN) {
      qb.andWhere('(t.createdById = :uid OR t.assignedToId = :uid)', { uid: user.id });
    }
    return qb;
  }

  private async assertUserExists(id: number) {
    if ((await this.users.count({ where: { id } })) === 0) {
      throw new BadRequestException('Assignee not found');
    }
  }

  private isOwner(user: User, task: Task) {
    return user.role === Role.ADMIN || task.createdById === user.id;
  }

  async findAll(user: User, q: QueryTasksDto) {
    const qb = this.scopedQuery(user);
    if (q.search) qb.andWhere('t.title LIKE :s', { s: `%${q.search}%` });
    if (q.status) qb.andWhere('t.status = :status', { status: q.status });
    if (q.priority) qb.andWhere('t.priority = :priority', { priority: q.priority });
    if (q.assignedTo) qb.andWhere('t.assignedToId = :a', { a: q.assignedTo });

    qb.orderBy(`t.${q.sortBy ?? 'createdAt'}`, q.order ?? 'DESC');

    const page = q.page ?? 1;
    const limit = q.limit ?? 10;
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOneFor(user: User, id: number) {
    const task = await this.repo.findOne({
      where: { id },
      relations: { assignedTo: true, createdBy: true },
    });
    if (!task) throw new NotFoundException('Task not found'); // 404
    const allowed =
      user.role === Role.ADMIN || task.createdById === user.id || task.assignedToId === user.id;
    if (!allowed) throw new ForbiddenException('No access to this task'); // 403
    return task;
  }

  async create(user: User, dto: CreateTaskDto) {
    if (dto.assignedTo != null) await this.assertUserExists(dto.assignedTo);
    const saved = await this.repo.save(
      this.repo.create({
        title: dto.title,
        description: dto.description ?? null,
        status: TaskStatus.TODO,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        assignedToId: dto.assignedTo ?? null,
        createdById: user.id, // JWT-ees, body-oos bish
      }),
    );
    return this.findOneFor(user, saved.id);
  }

  async update(user: User, id: number, dto: UpdateTaskDto) {
    const task = await this.findOneFor(user, id);
    if (!this.isOwner(user, task)) {
      throw new ForbiddenException('Only the creator or an admin can edit this task');
    }
    if (dto.assignedTo != null) await this.assertUserExists(dto.assignedTo);

    const patch: QueryDeepPartialEntity<Task> = {};
    if (dto.title !== undefined) patch.title = dto.title;
    if (dto.description !== undefined) patch.description = dto.description;
    if (dto.priority !== undefined) patch.priority = dto.priority;
    if (dto.dueDate !== undefined) patch.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    if (dto.assignedTo !== undefined) patch.assignedToId = dto.assignedTo;

    if (Object.keys(patch).length) await this.repo.update(id, patch);
    return this.findOneFor(user, id);
  }

  // Uusgegch, hariutsagch, ADMIN tuhain task-iin tulviig oorchilno
  async updateStatus(user: User, id: number, status: TaskStatus) {
    await this.findOneFor(user, id); // erh shalgana
    await this.repo.update(id, { status });
    return this.findOneFor(user, id);
  }

  async remove(user: User, id: number) {
    const task = await this.findOneFor(user, id);
    if (!this.isOwner(user, task)) {
      throw new ForbiddenException('Only the creator or an admin can delete this task');
    }
    await this.repo.delete(id);
    return { success: true };
  }

  async stats(user: User) {
    const count = (fn?: (qb: SelectQueryBuilder<Task>) => void) => {
      const qb = this.repo.createQueryBuilder('t');
      if (user.role !== Role.ADMIN) {
        qb.andWhere('(t.createdById = :uid OR t.assignedToId = :uid)', { uid: user.id });
      }
      fn?.(qb);
      return qb.getCount();
    };

    const [total, todo, inProgress, done, overdue] = await Promise.all([
      count(),
      count((q) => q.andWhere('t.status = :s', { s: TaskStatus.TODO })),
      count((q) => q.andWhere('t.status = :s', { s: TaskStatus.IN_PROGRESS })),
      count((q) => q.andWhere('t.status = :s', { s: TaskStatus.DONE })),
      count((q) =>
        q.andWhere('t.dueDate < :now AND t.status != :done', {
          now: new Date(),
          done: TaskStatus.DONE,
        }),
      ),
    ]);
    return { total, todo, inProgress, done, overdue };
  }
}