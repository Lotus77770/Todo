import {
  Controller, Get, Post, Put, Patch, Delete, Body, Param, Query,
  UseGuards, Req, ParseIntPipe,
} from '@nestjs/common';
import { TodosService } from './todos.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('todos')
@UseGuards(JwtAuthGuard)
export class TodosController {
  constructor(private todosService: TodosService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateTodoDto) {
    return this.todosService.create(req.user.id, dto);
  }

  @Get()
  findAll(@Req() req: any, @Query() query: { completed?: string; priority?: string }) {
    return this.todosService.findAll(req.user.id, query);
  }

  @Get('stats')
  getStats(@Req() req: any) {
    return this.todosService.getStats(req.user.id);
  }

  @Get(':id')
  findOne(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.todosService.findOne(req.user.id, id);
  }

  @Put(':id')
  update(@Req() req: any, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTodoDto) {
    return this.todosService.update(req.user.id, id, dto);
  }

  @Patch(':id/toggle')
  toggle(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.todosService.toggle(req.user.id, id);
  }

  @Delete('completed')
  removeCompleted(@Req() req: any) {
    return this.todosService.removeCompleted(req.user.id);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.todosService.remove(req.user.id, id);
  }
}
