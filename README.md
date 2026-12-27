# 万物平行人生

一款可直接上传到 **抖音小站 / 互动内容平台** 的单文件 H5 互动模拟器（零外链、零跳转、无需后端、双击即可本地预览）。

随机投胎成 **22 种生灵** 之一——涵盖常见猫狗、异宠（鹦鹉、玉米蛇、金丝熊）和登上过知名纪录片的中国野生动物（雪豹、藏羚羊、高原鼠兔、高原牦牛、藏狐、大熊猫）。每种动物都有专属选项、高光时刻与差异化寿命曲线；抽到野生动物时，结局会附上**现实中的生态保护与中国的守护进展**。

## 本地预览

```bash
# 预览最新版本
open /Users/shangju/Antigravity/animal-life-sim/dist/index.html

# 对比历史归档版本
open /Users/shangju/Antigravity/animal-life-sim/releases/v0.2-pets-12breeds.html
```

## 线上分发测试（GitHub Pages / 腾讯云 EdgeOne Pages）

### GitHub Pages（免费，已配好自动部署工作流）

本仓库已内置 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)，每次推送到 `main` 都会自动把 `dist/` 发布到 GitHub Pages：

1. 在 GitHub 新建一个公开（Public）空仓库。
2. 在本地关联远程并推送代码与标签：
   ```bash
   cd /Users/shangju/Antigravity/animal-life-sim
   git remote add origin https://github.com/<你的用户名>/<仓库名>.git
   git push -u origin main --tags
   ```
3. 打开仓库 **Settings → Pages**，把 **Source** 选为 **GitHub Actions**，等待约 1 分钟即可通过 `https://<你的用户名>.github.io/<仓库名>/` 在手机和电脑上直接打开试玩。

### 国内免费直传（访问更快）

**腾讯云 EdgeOne Pages（已整合为 EdgeOne Makers）** 提供个人永久免费套餐，超额只会当月暂停不会自动扣费；注册登录后直接拖拽 `dist/` 目录即可生成可分享的 HTTPS 链接，适合发给国内朋友真机试玩。

## 版本存档与回退（Git + releases/）

每次大改前都会存档一份独立可玩的单文件到 `releases/` 并打 Git Tag，随时可查看或回退：

```bash
cd /Users/shangju/Antigravity/animal-life-sim

# 查看所有历史版本标签
git tag -l

# 查看提交历史
git log --oneline --decorate

# 用 git worktree 在旁路目录打开任意旧版本，不覆盖当前进度
git worktree add ../animal-life-sim-v02 v0.2-pets-12breeds
```

当前归档：
- `v0.2-pets-12breeds`：`releases/v0.2-pets-12breeds.html`（12 品种猫狗版《毛孩子平行人生》）
- `v0.3-all-creatures-22species`：`releases/v0.3-all-creatures-22species.html`（22 物种版《万物平行人生》）
- `v0.4-abcd-all-events`：`releases/v0.4-abcd-all-events.html`（全量 92 事件升级完整 ABCD 四选项与物种专属动作）
- `v0.5-wildlife-unique-stories`：`releases/v0.5-wildlife-unique-stories.html`（六大野生动物各扩充至 7 个专属 ABCD 剧情事件）
- `v0.6-clean-immersion`：`releases/v0.6-clean-immersion.html`（移除选项专属标签与幕数进度提示，增强沉浸感）
- `v0.7-multi-endings-senior-fx`：`releases/v0.7-multi-endings-senior-fx.html`（多结局体系 + 晚年患病事件 + 场景微动画）
- `v0.8-share-poster-and-cover`：`releases/v0.8-share-poster-and-cover.html`（温馨分享卡片图片生成 + 社交分享封面图与 OG Meta）
- `v0.8.1-lifespan-consistency`：`releases/v0.8.1-lifespan-consistency.html`（修复结局寿命小于已经历剧情年龄的倒挂漏洞）

## 重新打包

修改 `src/` 下任意文件后运行：

```bash
cd /Users/shangju/Antigravity/animal-life-sim
node scripts/build-singlefile.mjs
```

即可生成新的 `dist/index.html`。
