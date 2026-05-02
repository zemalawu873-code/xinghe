# 高校本科招生辅助系统 - 本地部署指南

本系统支持在本地电脑（Windows/Mac/Linux）进行部署运行，支持使用本地 MySQL 数据库或 JSON 文件存储。

## 1. 准备环境
- **Node.js**: 建议安装 v18.0 或更高版本。
- **MySQL (可选)**: 如果需要使用数据库功能，请安装 MySQL 8.0+。

## 2. 获取代码
1. 在 AI Studio 界面右上角点击 **Settings -> Export to GitHub**。
2. 在您的 GitHub 账户中克隆或下载该仓库到本地。

## 3. 安装依赖
在项目根目录下打开终端，运行：
```bash
npm install
```

## 4. 配置环境变量
在项目根目录创建一个名为 `.env` 的文件（可以参考 `.env.example`），内容如下：

```env
# Gemini AI 密钥 (必须，从 https://aistudio.google.com/app/apikey 获取)
GEMINI_API_KEY="您的_API_KEY"

# MySQL 配置 (如果使用本地数据库)
# 如果不配置这些变量，系统将自动切换到 JSON 文件存储模式 (src/data/*.json)
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=您的数据库密码
MYSQL_DATABASE=admissions_db
MYSQL_PORT=3306
```

## 5. 启动项目
运行以下命令启动开发服务器：
```bash
npm run dev
```
打开浏览器访问: `http://localhost:3000`

## 6. 开发架构说明
- **前端**: React + Tailwind CSS + Lucide Icons。
- **后端**: Express + Vite Middleware。
- **数据存储**: 
  - 优先连接 MySQL。如果连接失败（如未安装或配置错误），系统会无缝切换到 `src/data/` 目录下的 JSON 文件，确保程序依然可用。
- **AI 助手**: 前端直接通过 `@google/genai` 调用 Gemini 模型，确保低延迟和安全。

## 7. 常见问题
- **MySQL 连接失败**: 请检查您的 MySQL 服务是否已启动，且 `admissions_db` 库可以被创建。
- **AI 无法回答**: 请检查 `.env` 文件中的 `GEMINI_API_KEY` 是否正确且有效。
