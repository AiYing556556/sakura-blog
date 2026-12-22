---
title: 使用Hexo搭建博客
tags: []
categories:
  - 未分类
cover: /images/sakura/banner.webp
permalink: 2026/12/20/test-flow/
date: 2026-12-20 21:26:15
updated:
description:
---

##  0.前言

我的主题是在Meow的基础上进行自定义的（~~本人比较喜欢木之本樱，但奈何没找到现成的主题，自己手搓了一下，原主题是可爱简约风的猫猫主题~~）

我最初参考的是 Nuxt + Clarity 的博客教程，但 Clarity 项目无法直接导入 Hexo 主题 Meow，因此最后改为下面这条路线：

```text
Markdown 文章
→ Hexo + Meow 生成静态网页
→ GitHub 保存源码
→ Cloudflare Pages 自动部署
→ 绑定个人域名
```

## 1. 开始前的准备

需要准备：

- GitHub 账号
- Node.js 18 以上，推荐 20 或 22
- Git
- 一个终端，下面以 WSL 为主
- 域名可选，没有也可以先用 `pages.dev`（一定要保证这一项准备好了，这个要等待审核）
- paypal（没有也行）

确认环境：

```bash
node -v
npm -v
git --version
```

## 2. 创建 Hexo 项目

```bash
npx --yes hexo-cli init sakura-blog
cd sakura-blog
npm install
```

主要目录：

```text
_config.yml       博客配置
source/_posts/    正式文章
source/_drafts/   草稿
source/images/    图片
themes/           主题
public/           生成结果
```

## 3. 安装并导入 Meow

安装 Pug 渲染器：

```bash
npm install --save hexo-renderer-pug
```

推荐下载 ZIP，而不是把主题克隆成嵌套 Git 仓库：

```bash
curl -L https://github.com/chanwj/hexo-theme-meow/archive/refs/heads/main.zip -o meow.zip
unzip meow.zip -d themes
mv themes/hexo-theme-meow-main themes/meow
rm meow.zip
```

打开根目录 `_config.yml`，设置：

```yaml
theme: meow

title: 我的博客
subtitle: 记录生活与学习
description: 我的个人博客
author: 你的名字
language: zh-CN
timezone: 'Asia/Shanghai'

url: http://localhost:4000
root: /
```

部署后要把 `url` 改成正式域名。

## 4. 本地预览

```bash
npx hexo clean
npx hexo generate
npx hexo server -p 4050 -i 0.0.0.0
```

访问：

```text
http://localhost:4050
```

不要随便使用所有端口，例如 `4045` 会被浏览器拦截并显示 `ERR_UNSAFE_PORT`。推荐使用 `4050`、`4173`、`4321`、`8000`。

## 5. 添加常用功能

安装插件：

```bash
npm install --save hexo-generator-searchdb
npm install --save hexo-generator-sitemap
npm install --save hexo-generator-feed
npm install --save hexo-wordcount
```

在根目录 `_config.yml` 中添加：

```yaml
search:
  path: search.xml
  field: post
  content: true
  format: html

sitemap:
  path: sitemap.xml

feed:
  type: atom
  path: atom.xml
  limit: 20
```

在 `themes/meow/_config.yml` 中开启搜索：

```yaml
search:
  enable: true
  type: local
  local:
    top_n_per_article: -1
    preload: false
```

## 6. 创建常用页面

```bash
npx hexo new page about
npx hexo new page archives
npx hexo new page categories
npx hexo new page tags
```

Meow 的分类页需要：

```yaml
type: category
```

标签页需要：

```yaml
type: tag
```

在主题配置中设置菜单：

```yaml
menu:
  archives: '/archives || uc-archive'
  categories: '/categories || uc-category'
  tags: '/tags || uc-tag'
  about: '/about || uc-about'
```

菜单值保持单行。不要留下空的父菜单，否则页面可能报：

```text
Cannot read properties of null
```

## 7. 上传到 GitHub

先确认 `.gitignore` 忽略：

```text
node_modules/
public/
db.json
*.log
```

初始化并提交：

```bash
git init
git branch -M main
git add .
git commit -m "Initial blog setup"
```

在 GitHub 新建空仓库 `sakura-blog`，不要初始化 README，然后执行：

```bash
git remote add origin https://github.com/你的用户名/sakura-blog.git
git push -u origin main
```

执行 Git 命令前确认当前目录：

```bash
pwd
```

必须在 `~/sakura-blog` 中，否则会提示 `not a git repository`。

## 8. 部署到 Cloudflare Pages

进入 Cloudflare：

```text
Workers & Pages → Create → Pages
→ Import an existing Git repository
```

如果看到新版 Workers 页面，选择：

```text
Continue to Pages
```

选择 `sakura-blog` 仓库，配置：

```text
Production branch: main
Framework preset: None
Root directory: /
Build command: npx hexo generate
Build output directory: public
```

添加环境变量：

```text
NODE_VERSION=22
```

部署成功后会得到：

```text
https://项目名.pages.dev
```

之后每次 `git push`，Cloudflare 都会自动重新构建。

## 9. 绑定个人域名

把域名添加到 Cloudflare，在域名注册商处把 Nameserver 改成 Cloudflare 提供的两个地址。

域名状态变为 `Active` 后，在：

```text
Workers & Pages → 项目 → Custom domains
```

添加域名。根域名的 DNS 记录应为：

| 类型  | 名称 | 目标             | 代理   |
| ----- | ---- | ---------------- | ------ |
| CNAME | `@`  | 项目名.pages.dev | 已代理 |

同时启用 HTTPS，并将 SSL/TLS 模式设置为“完全（严格）”或“自动”。

自定义域名正常访问后，修改根目录 `_config.yml`：

```yaml
url: https://你的域名
```

并更新 `source/robots.txt`：

```text
User-agent: *
Allow: /

Sitemap: https://你的域名/sitemap.xml
```

提交并部署：

```bash
git add _config.yml source/robots.txt
git commit -m "Switch to custom domain"
git push
```

## 10.创建图床

1.**本地随博客仓库**：Typora 复制到 `./assets`，相对路径引用。免费、稳定、零配置（这个不是图床）。

配置Typora：在Typota中点击`文件`选择`偏好设置`，选择`图像`

- 插入图片时选 **复制图片到指定文件夹**（如 `./assets`）
- 勾选 **优先使用相对路径**
- 勾选 **为相对路径添加 `./`**

之后你执行 `git add`、`git commit`、`git push` 并部署博客后，这张图会跟着网站一起发布到线上

2.**Cloudflare R2 + PicList（S3/R2）**：免费额度足够个人博客，公网流量免费；**唯一门槛是需要有效付款方式**（你有符合条件的信用卡时首选，~~我的paypal绑卡环节过不了qwq~~）。

这个方法请参考https://blog.yanxisishi.top/2026/first_blog

## 11. 使用 Typora 写文章

如果 Typora 安装在 Windows，例如：

```text
E:\Typora\Typora.exe
```

它在 WSL 中对应：

```text
/mnt/e/Typora/Typora.exe
```

可以简单写一个脚本：

```bash
#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

TITLE="${1:-}"
if [ -z "$TITLE" ]; then
  read -r -p "请输入文章标题: " TITLE
fi

npx hexo new post "$TITLE"

POST_PATH="source/_posts/${TITLE}.md"
WIN_PATH="$(wslpath -w "$POST_PATH")"

"/mnt/e/Typora/Typora.exe" "$WIN_PATH" >/dev/null 2>&1 &
```

保存为 `scripts/new-post.sh`：

```bash
chmod +x scripts/new-post.sh
```

在 `package.json` 的 `scripts` 中添加：

```json
"newpost": "bash scripts/new-post.sh"
```

以后运行：

```bash
npm run newpost
```

输入中文标题后，Typora 会自动打开新文章。

## 12. 发布、修改与删除文章

发布：

```bash
git add source/_posts/文章标题.md
git commit -m "Publish 文章标题"
git push
```

修改文章后也是同样流程。只修改本地文件但不推送，线上不会变化。

暂时隐藏文章，在 front matter 中加入：

```yaml
published: false
```

恢复时改成：

```yaml
published: true
```

正式删除：

```bash
git rm "source/_posts/文章标题.md"
git commit -m "Remove 文章标题"
git push
```

## 13. 总结

完整流程可以概括为：

```text
创建 Hexo 项目
→ 导入 Meow
→ 配置本地站点
→ 推送到 GitHub
→ 用 Cloudflare Pages 构建
→ 绑定域名
→ 用 Typora 写文章
→ git push 自动更新。
```

