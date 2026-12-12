# Pythia’s Veil

**换电脑从这里开始** · [快速同步与运行](docs/workflows/computer-sync.md) · [PROJECT_HANDOFF 项目断点与 Codex 接管提示词](PROJECT_HANDOFF.md)

沉浸式塔罗艺术、情绪音乐与私人收藏网页应用。艺术方向：**Oneiric Witchcraft**。工程原则：**Emotion as State, Not Decoration.**

## 当前状态

2026-12-12：M1-A 工程基础、响应式 Entrance 与最小 Ritual Selection 已实现，等待人工视觉验收。尚未实现抽牌、Archive、音频或持久化；不自动进入 M1-B。详见 [实际验证与截图](docs/verification/m1-a/ritual-title-01/README.md)。

入口使用 ImageGen 花朵、珍珠、球体与环境 WebP 候选，球内使用[抽象正面 02](docs/verification/m1-a/veil-card-02/entrance-desktop.png)与牌背 01（上方录屏保留前一版人物正面），纹理沿用本地 SVG。全部为 prototype，详见[资产台账](docs/design/asset-inventory.md)。Pinterest/OJO 图片只用于视觉研究，未作为网页素材。首页及仪式页主标题使用紫罗兰色十字绣字标与柔焦开场，其余文字使用系统手写字体；最终艺术、字体与音乐需独立确认来源与许可。

## 阅读入口

- [产品需求](docs/product/prd.md)（现有文件状态为 Draft for Design）
- [已批准艺术方向](docs/design/visual-directions.md)
- [设计系统](docs/design/design-system.md)、[交互规范](docs/design/interaction-spec.md)
- [情绪系统](docs/design/emotion-system.md)、[音频设计](docs/design/audio-design.md)、[资产台账](docs/design/asset-inventory.md)
- [技术架构与数据契约](docs/engineering/architecture.md)
- [决策及来源](docs/engineering/decisions.md)
- [开发里程碑](docs/engineering/implementation-plan.md)、[测试计划](docs/engineering/test-plan.md)
- [项目代理规范](AGENTS.md)、[开发工作流](docs/workflows/code-change-workflow.md)

## 本地运行

已验证 Node 26.15.0、npm 12.2.3。依赖精确锁定于 package-lock.json。PowerShell 使用 npm.cmd，避免 npm.ps1 执行策略问题。

```powershell
npm.cmd ci
npm.cmd run dev
```

访问 http://127.0.0.1:3000 。生产静态预览：

```powershell
npm.cmd run build
npm.cmd run start
```

开发与静态预览使用同一端口，请只运行其中一个。start 仅在本地提供 out/ 静态文件，不是产品后端。

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

E2E 使用生产静态文件，先 build；无现有本地服务时会自动启动静态预览。实现使用 Next App Router 静态导出、TypeScript strict、Tailwind/CSS Variables、Motion、纯 reducer 与拆分 Context、Vitest/RTL、Playwright。

## 仓库与授权

M1-A 开始时分支 main，最近提交 c9eb2a2。保留了此前资产台账、参考笔记及复盘的修改。未 commit、push 或部署。首版不引入账户、服务端、数据库、LLM、支付或 WebGL；本次未调用 OJO 或付费服务。
