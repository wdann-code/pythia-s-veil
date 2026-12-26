# 换电脑快速同步 · Pythia’s Veil

代码通过 [GitHub 仓库](https://github.com/wdann-code/pythia-s-veil) 同步。新电脑登录同一 ChatGPT 账号后，还需要让 Codex 打开本机的项目文件夹。以下命令以 Windows PowerShell 为例。每一步成功后再继续。

## 1. 新电脑第一次使用

先装好 Git 和 Node.js。项目使用 [Node 26.15.0](../../.node-version) 与 npm 12.2.3，支持的 Node 范围为 26.15.0 至 27 之前。打开新终端检查版本。

```powershell
git --version
node -v
npm.cmd -v
```

以下命令把项目放到当前用户主目录下的 `pythia-s-veil`。如果该目录已经有仓库，直接看第 2 节。GitHub 提示登录时，使用有仓库访问权限的账号。

```powershell
Set-Location -LiteralPath $HOME
git clone https://github.com/wdann-code/pythia-s-veil.git
Set-Location -LiteralPath "$HOME/pythia-s-veil"
git status --short --branch
git log -1 --oneline
npm.cmd ci
npm.cmd run dev
```

保留终端，浏览器打开 [首页](http://127.0.0.1:3000) 或 [仪式选择](http://127.0.0.1:3000/#ritual)。按 **Ctrl+C** 停止。用 Codex 和 VS Code 打开同一个项目根目录，复制[交接文件末尾的接管提示词](../../PROJECT_HANDOFF.md#复制给新电脑上的-codex)。

**快速验收**　首页显示紫罗兰刺绣和抽象帷幕海浪牌面。进入后选择 Daily Arcana，切换中文，选中状态应保留。开始仪式后应能进入牌扇。开启减少动态效果时，标题直接显示完成态。M5 的[22 张插画](../verification/m5/deck-22.jpg)已接入揭晓和收藏，未收藏格保持封印。

**macOS / Linux**：在终端用 `cd ~` 和 `cd ~/pythia-s-veil` 对应上面的两条 Set-Location 命令，使用 `npm`、`npx`，去掉 `.cmd`。Git 命令相同。

## 2. 已经克隆过，继续另一台电脑的进度

在现有仓库根目录打开终端。原电脑目录可用 `Set-Location -LiteralPath "E:\pythia's-veil"`，新电脑按上文操作则用 `Set-Location -LiteralPath "$HOME/pythia-s-veil"`。

```powershell
git status --short --branch
git fetch origin
git branch -vv
```

确认当前是 `main`，没有需要处理的本地改动或独有提交，再运行：

```powershell
git pull --ff-only origin main
git rev-parse HEAD origin/main
npm.cmd ci
npm.cmd run dev
```

两个哈希一致表示本地已对齐刚获取的远端版本。本机依赖已安装且锁文件未变时可跳过 `npm.cmd ci`。如果在功能分支工作，先核对其对应远端分支，不要直接把 main 拉进当前分支。

## 3. 离开当前电脑前

1. 保存编辑器文件，确认当前分支。执行 `git status --short --branch`、`git diff --stat` 和 `git diff --cached --stat`。未跟踪文件也要逐项确认。
2. 如需带走新改动，明确指定本次要提交的文件，检查暂存内容后提交并推送。让 Codex 执行时可说「只提交并推送本次的 ×× 改动，保留其他工作，核对远端提交号」。有未提交工作时请勿假设它已同步。
3. 在 main 上执行以下检查。两条哈希一致说明已提交的版本同步成功。若状态仍列出文件，这些差异仍留在本机。尽量避免两台电脑同时编辑相同文件。

```powershell
git fetch origin
git rev-parse HEAD origin/main
git status --short --branch
```

Git 不会带走未提交的工作、依赖目录、构建缓存、浏览器数据或本机账号登录状态。无需搬运 `node_modules`、`.next`、`out`。本机 Skills、Pinterest 授权与额外 Codex 设置见[工具清单](../../PROJECT_HANDOFF.md#工具与权限)。

## 4. 常见问题

| 现象 | 处理 |
|---|---|
| 找不到 git、node 或 npm | 检查安装并重开终端。PowerShell 脚本策略拦截时使用 `npm.cmd`。 |
| GitHub 提示没有权限或找不到仓库 | 先在浏览器用 GitHub 账号打开仓库链接，核对账号和权限。不要将访问令牌贴到聊天或命令地址中。 |
| 找不到 package.json | 执行 `git rev-parse --show-toplevel` 确认根目录。对照[仓库入口](../../README.md)。 |
| 端口 3000 已占用 | 在原服务所在终端按 Ctrl+C。开发服务和静态预览只运行一个。 |
| 有本地改动、分支分叉或 fast-forward 失败 | 停止拉取，保留文件。让 Codex 先检查状态和两边提交，避免强制覆盖。 |
| 字体不同或动画不播放 | 正文依赖系统字体。检查系统减少动态设置和页面暂停状态。 |

## 5. 可选的完整开发验证

仅体验页面无需运行本节。先停止 3000 端口上的服务，确保浏览器测试使用新构建。首次或 Playwright 版本变化时安装 Chromium。

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

构建后运行 `npm.cmd run start` 可在本机查看生产静态预览。网页仍只在本机开放。

## 6. 在另一台电脑继续制作牌面

只做样张时，完成克隆或拉取，用 Codex 打开项目根目录即可先检查素材。无需为看图、读提示词或使用内置图片生成而启动网页。Git 同步项目文件，本机工具和凭据需另行检查。

1. 优先核对[全套选版](../design/references/m5-review.json)和[实装证据](../verification/m5/verification.md)。回顾艺术方向时查看[三张验收样稿](../verification/m5/pilots-05-300.png)，核对[力量 05](../design/references/strength-pilot-05/original.png)、[高塔 03](../design/references/tower-pilot-03/original.png)与[星星 03](../design/references/star-pilot-03/original.png)原图。星星的[第二版提示词](../design/references/star-pilot-02/prompt.txt)记录完整构图，[第三版提示词](../design/references/star-pilot-03/prompt.txt)只描述角花调整。对照[资产台账](../design/asset-inventory.md)和[参考笔记 B23–B26](../design/references/reference-notes.md)。Pinterest 原图未随仓库分发。
2. 检查新机是否有 `imagegen` 技能和内置图片生成工具。原机的技能由系统提供，两者可用即可继续。缺少工具时先检查客户端和当前工作区的工具权限，复制技能文件无法提供生成能力。不要改用付费 API。
3. 仅在需要直接浏览或更新 Board 时检查 Pinterest MCP。可在对话框输入 `/mcp`。若已连接，先尝试读取[公开 Board](https://www.pinterest.com/wdannpythia/pythias-veil-borad/) 并预览图片。已有本地参考或用户直接上传图片时可跳过。
4. 如缺少连接并希望沿用原机设置，先确认 Node.js 和 `npx` 可用。核对[第三方 Pinterest MCP 项目](https://github.com/sunkimk/pinterest-mcp)后，在 ChatGPT Desktop 的 Settings → MCP servers → Add server 中选择 STDIO。名称填 `pinterest`，命令填 `npx`，参数依次填 `-y` 和 `@sunkimkk/pinterest-mcp`。保存后选择 Restart。首次启动可能联网下载并执行该包，无需把它加入网页依赖。详见 [MCP 设置](https://developers.openai.com/codex/mcp/)。
5. 网页设计、实现和审查另需 `app-ui-ux-best-practices`。新机缺少时，可从原机 `~/.codex/skills/app-ui-ux-best-practices/` 单独复制整个技能文件夹到新机 `~/.agents/skills/app-ui-ux-best-practices/`，保留 `SKILL.md` 及配套文件。参见 [Skills 目录说明](https://developers.openai.com/codex/skills/)。勿整体复制 `.codex`、令牌或登录文件。

可将下面这段话发给新机 Codex。

> 只读核对当前仓库、分支和最新提交，读取 AGENTS.md、PROJECT_HANDOFF.md、资产台账、B23–B26 参考笔记，实际查看已通过艺术验收的力量 05、高塔 03、星星 03 原图及各自的提示词，另读星星 02 的构图提示词。检查 imagegen、内置图片生成、Pinterest MCP 与 app-ui-ux-best-practices 是否可用，如需修订个别牌面，先指出受影响的选版、派生图与回归用例。仓库内的 .agents/skills 可随项目同步，个人 Skill 仍需另行检查。先不要生成、安装、提交、推送或部署。
