# Todo List

一个全栈待办事项管理应用，支持用户认证、待办事项 CRUD、优先级筛选、统计看板。

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 19 + TypeScript + Tailwind CSS |
| 后端 | NestJS + Passport JWT |
| 数据库 | SQLite（Prisma ORM） |

## 项目结构

```
├── client/          # 前端 React 应用
├── server/          # 后端 NestJS API
└── docs/            # 文档
    ├── adr/         # 架构决策记录
    ├── requirements.md
    └── workflow-standards.md
```

## 快速启动

```bash
# 1. 启动后端（端口 3000）
cd server
node dist/main

# 2. 启动前端（端口 5173，新开终端）
cd client
npx vite --host
```

浏览器打开 `http://localhost:5173` 即可使用。

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录 |
| GET | `/api/todos` | 获取待办列表 |
| POST | `/api/todos` | 创建待办 |
| PUT | `/api/todos/:id` | 编辑待办 |
| PATCH | `/api/todos/:id/toggle` | 切换完成状态 |
| DELETE | `/api/todos/:id` | 删除单个 |
| DELETE | `/api/todos/completed` | 批量删除已完成 |
| GET | `/api/todos/stats` | 统计信息 |

## 功能

- 用户注册 / 登录（JWT 认证）
- 创建、编辑、删除待办事项
- 优先级标签（高/中/低）
- 截止日期设置
- 按完成状态、优先级筛选
- 统计看板（总数 / 已完成 / 未完成）
- 批量清除已完成事项
