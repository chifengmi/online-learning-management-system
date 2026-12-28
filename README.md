# 在线学习管理平台

前后端分离的在线学习后台管理系统，提供登录认证、数据可视化工作台、课程与学生管理、Markdown 学习总结等功能。

## 功能概览

- **登录认证**：前端调用 `POST /api/auth/login` 获取 Token，请求自动携带 `Authorization: Bearer <token>`；Token 持久化到 `localStorage`，退出登录时清除。
- **路由权限**：基于 react-router-dom 的嵌套路由与路由守卫，未登录访问后台页面自动跳转 `/login`。
- **工作台**：调用 `GET /api/dashboard` 展示统计卡片与柱状图、折线图、饼图。
- **课程管理**：课程列表的搜索、筛选、分页，支持新增、编辑、发布/下架状态切换与删除。
- **学生管理**：学生列表的搜索、筛选、分页与增删改查，支持为学生多选课程。
- **学习总结**：调用 `GET /api/summary` 获取 Markdown 并在前端渲染，图片通过 `/api/static` 访问。
- **生产托管**：前端构建产物由 Koa 静态托管，并对非 `/api` 路径做 SPA 回退。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 前端 | React、TypeScript、Vite、Ant Design、react-router-dom、Axios、react-markdown |
| 后端 | Node.js、Koa、@koa/router、jsonwebtoken、bcryptjs |
| 数据库 | SQLite |

## 项目结构

```text
online-learning-management-system/
├── client/   # React + TypeScript 前端
└── server/   # Koa 后端，接口说明见 server/API.md
```

## 快速开始

环境要求：Node.js 18+。

1. 启动后端（默认监听 3000 端口）：

   ```bash
   cd server
   npm install
   npm start
   ```

2. 启动前端开发服务器：

   ```bash
   cd client
   npm install
   npm run dev
   ```

   开发环境通过 Vite Proxy 将 `/api` 转发到后端，解决跨域问题。

3. 生产构建：

   ```bash
   cd client
   npm run build
   ```

   构建产物输出到 `client/dist`，由后端 Koa 服务托管。
