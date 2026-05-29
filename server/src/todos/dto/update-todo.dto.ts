import { IsString, IsOptional, IsEnum, MaxLength, IsDateString, IsBoolean } from 'class-validator';
import { Priority } from './create-todo.dto';

export class UpdateTodoDto {
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: '标题最多50个字符' })
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200, { message: '描述最多200个字符' })
  description?: string;

  @IsOptional()
  @IsEnum(Priority, { message: '优先级必须为 LOW、MEDIUM 或 HIGH' })
  priority?: Priority;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;
}
