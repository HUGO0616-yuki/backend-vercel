# Vercel 部署指南

## 需要部署的文件夹

**`backend-vercel/`** - 这个文件夹包含所有最新代码

## 部署方式

### 方式一：拖拽部署（推荐）

1. 访问 Vercel 项目控制台
2. 找到 "Import Project" 或 "Add New..."
3. 直接拖拽 `backend-vercel` 文件夹到页面
4. 等待自动部署完成

### 方式二：Git 连接

在 Vercel 项目设置中：
1. 点击 "Settings" → "Git"
2. 选择连接方式：
   - GitHub
   - GitLab
   - Bitbucket
3. 推送代码到远程仓库
4. Vercel 自动部署

### 方式三：Vercel CLI

```bash
cd backend-vercel
vercel --prod
```

## 环境变量配置

部署后需要在 Vercel 设置环境变量：

**必需：**
- `KV_URL` - Vercel KV 存储URL (自动配置)
- `ADMIN_KEY` - 管理员密钥 (可选，默认: admin-secret-key-2024)

**推送通知：**
- `SENDKEY` - ServerChan Send Key (如需要推送通知)

## 验证部署

部署完成后访问：
- 主页: https://your-project.vercel.app/
- 审批: https://your-project.vercel.app/approve
- 管理: https://your-project.vercel.app/admin
