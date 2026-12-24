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

## 重新打包

修改 `src/` 下任意文件后运行：

```bash
cd /Users/shangju/Antigravity/animal-life-sim
node scripts/build-singlefile.mjs
```

即可生成新的 `dist/index.html`。
