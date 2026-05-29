# 全栈项目标准化工作流

## 一、项目初始化规范

### 1.1 目录结构标准
```
project/
├── docs/                    # 文档
│   ├── adr/                 # 架构决策记录
│   ├── api.md               # API 文档
│   └── workflow-standards.md
├── server/                  # 后端
│   ├── .env.example         # 环境变量模板
│   ├── scripts/             # 工具脚本
│   └── ...
├── client/                  # 前端
│   └── ...
├── .github/
│   └── workflows/           # CI/CD 配置
├── .gitignore
├── CHANGELOG.md             # 变更日志
└── README.md                # 项目总览
```

### 1.2 版本控制初始化
```bash
git init
git add .
git commit -m "chore: initial project setup"
```

### 1.3 环境变量管理
- `.env` — 本地环境变量（不提交）
- `.env.example` — 模板文件（提交），包含所有 key 和示例值
- 敏感信息（生产密钥）使用 CI/CD Secrets

---

## 二、开发流程规范

### 2.1 分支策略
```
main          # 生产分支
├── develop   # 开发分支
├── feat/xxx  # 功能分支
├── fix/xxx   # 修复分支
└── release/x  # 发布分支
```

### 2.2 提交信息规范（Conventional Commits）
```
feat: 新功能
fix: 修复 Bug
chore: 构建/工具变更
docs: 文档变更
refactor: 重构
test: 测试变更
style: 样式/格式变更
```

示例：
```
feat(auth): add JWT authentication module
fix(todo): resolve date parsing in update endpoint
chore: add CI/CD workflow configuration
```

### 2.3 决策记录（ADR）

每次架构决策需记录在 `docs/adr/` 下：

```markdown
# ADR-001: 选择 SQLite 作为开发数据库

日期: 2026-05-29

## 背景
需要为 Todo 应用选择数据库

## 方案对比
| 方案 | 优点 | 缺点 |
|------|------|------|
| SQLite | 零配置，单文件，适合开发 | 不支持并发写 |
| PostgreSQL | 功能完整，生产级 | 需要额外安装服务 |

## 决策
选择 SQLite，因为开发阶段追求快速启动，后续可无缝切换 Prisma 支持的其他数据库

## 影响
- 生产部署时需替换 datasource
- 代码层无需改动（Prisma ORM 隔离）
```

---

## 三、依赖管理规范

### 3.1 版本锁定策略
```bash
# 安装时使用 exact 版本
npm install passport-jwt@4.0.1 --save-exact

# 或安装后生成 lockfile
npm install  # 生成 package-lock.json

# 更新依赖时使用
npm update    # 更新到语义化版本范围内最新
npm outdated  # 检查可更新的包
```

### 3.2 依赖安装前检查
```bash
# 验证 npm 包是否存在
npm view passport-jwt version
# 6.19.3

# 查看 major 版本变更
npm view prisma versions --json | jq '.[-5:]'
```

---

## 四、开发执行流程

### 4.1 标准化命令脚本

在 `package.json` 中配置完整 scripts：

```json
{
  "scripts": {
    "start": "nest start",
    "start:dev": "nest start --watch",
    "build": "nest build",
    "lint": "eslint src --ext .ts",
    "format": "prettier --write src",
    "test": "jest",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "db:seed": "ts-node prisma/seed.ts",
    "db:studio": "prisma studio",
    "prisma:reset": "prisma migrate reset"
  }
}
```

### 4.2 开发循环

```
1. 拉取最新代码       → git pull origin develop
2. 创建功能分支       → git checkout -b feat/todo-crud
3. 安装/更新依赖     → npm install
4. 数据库迁移         → npm run db:migrate
5. 启动开发服务器     → npm run start:dev
6. 编码 + 自测        → (测试 + lint)
7. 提交代码           → git commit -m "feat(todo): implement CRUD"
8. 推送并创建 PR      → git push origin feat/todo-crud
```

---

## 五、质量保障规范

### 5.1 自动化检查清单
- [ ] `npm run lint` — 无 ESLint 错误
- [ ] `npm run build` — 编译通过
- [ ] `npm run test:e2e` — 端到端测试通过
- [ ] 100% 的 API 端点有测试覆盖
- [ ] 关键交互路径有前端测试

### 5.2 测试策略分层
```
单元测试（Jest）
  ├── Service 层测试         — 业务逻辑
  ├── Controller 层测试      — 请求/响应
  └── Guard/Interceptor 测试  — 中间件

集成测试
  ├── API e2e 测试           — 完整请求链
  └── 数据库交互测试         — Prisma 操作

端到端测试（Playwright）
  └── 用户操作路径测试       — 登录→创建→编辑→删除
```

---

## 六、CI/CD 规范

### 6.1 GitHub Actions 工作流
```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [18.x, 20.x, 22.x]

    services:
      postgres:
        image: postgres:15

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'
          cache-dependency-path: server/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Generate Prisma Client
        run: npm run db:generate

      - name: Run lint
        run: npm run lint

      - name: Run tests
        run: npm run test:e2e
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          JWT_SECRET: ${{ secrets.JWT_SECRET }}
```

### 6.2 部署流水线
```
Develop Branch
     │
     ▼
Lint + Test (CI)
     │
     ▼
Build (npm run build)
     │
     ▼
Deploy to Staging
     │
     ▼
Smoke Tests
     │
     ▼
Deploy to Production
```

---

## 七、文档规范

### 7.1 必备文档清单
- `README.md` — 项目简介、启动方式、技术栈
- `CHANGELOG.md` — 每次发布的变更记录
- `docs/api.md` — API 接口文档
- `docs/adr/` — 架构决策记录
- `.env.example` — 环境变量模板

### 7.2 变更日志格式（Keep a Changelog）
```markdown
# Changelog

## [1.0.0] - 2026-05-29

### Added
- 用户注册/登录功能
- JWT 认证
- 待办事项 CRUD
- 统计看板
- 优先级筛选

### Fixed
- passport-jwt 版本兼容问题
- Prisma 7 迁移到 Prisma 6
```

---

## 八、项目健康检查清单

### 开发阶段每日检查
```
□ 代码已 pull 最新版本
□ 依赖已安装 (npm ci)
□ 数据库迁移已应用
□ 编译通过
□ lint 通过
□ 测试通过
□ 已提交并推送
```

### 发布前检查
```
□ CHANGELOG 已更新
□ 版本号已更新 (package.json)
□ 所有测试通过
□ CI 流水线通过
□ ADR 已记录所有决策
□ .env.example 已更新
□ API 文档已同步
```
