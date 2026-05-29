# ADR-002: 选择 JWT 作为认证方案

日期: 2026-05-29

## 背景
需要为 Todo 应用实现用户认证，保证 API 安全。

## 方案对比

| 方案 | 优点 | 缺点 |
|------|------|------|
| JWT (JSON Web Token) | 无状态，适合前后端分离，跨域友好 | Token 吊销需要黑名单 |
| Session-Cookie | 服务端控制吊销 | 需要存储 Session，跨域复杂 |

决策：**JWT** — 前后端分离架构的标准选择

## 技术实现
- 库：`@nestjs/jwt` + `passport-jwt`
- Token 有效期：7 天
- 存储位置：前端 localStorage
- 密码加密：bcryptjs（salt rounds = 10）

## 影响
- 所有受保护路由需携带 `Authorization: Bearer <token>` 头
- Token 过期需前端主动跳转登录页
- .env 中需配置 JWT_SECRET
