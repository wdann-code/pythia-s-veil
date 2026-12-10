# Pythia’s Veil

沉浸式塔罗艺术、情绪音乐与私人收藏网页应用。艺术方向：**Oneiric Witchcraft**。工程原则：**Emotion as State, Not Decoration.**

## 当前状态

截至 2026-12-10，项目仍处于设计与技术架构阶段。已有产品需求、五张视觉参考、设计交付和工程计划；**尚未初始化应用，没有 package.json、已安装依赖、可运行页面或已通过的应用测试**。本文不宣称抽牌、收藏或音乐已经实现。

第一版规划为本地优先、无账户的客户端体验，不引入后端、数据库、LLM API 或付费服务。22 张最终艺术、字体、完整双语内容和音乐授权仍有缺口，见资产台账。第一条可运行流程会使用明确标记的临时测试资源，不等同于最终视觉发布。

## 阅读入口

- [产品需求](docs/product/prd.md)（现有文件状态为 Draft for Design）
- [已批准艺术方向](docs/design/visual-directions.md)
- [设计系统](docs/design/design-system.md)、[交互规范](docs/design/interaction-spec.md)
- [情绪系统](docs/design/emotion-system.md)、[音频设计](docs/design/audio-design.md)、[资产台账](docs/design/asset-inventory.md)
- [技术架构与数据契约](docs/engineering/architecture.md)
- [决策及来源](docs/engineering/decisions.md)
- [开发里程碑](docs/engineering/implementation-plan.md)、[测试计划](docs/engineering/test-plan.md)
- [项目代理规范](AGENTS.md)、[开发工作流](docs/workflows/code-change-workflow.md)

## 技术方向与启动条件

规划采用 Next.js App Router + TypeScript、Tailwind CSS + CSS Variables、Motion、React reducer/Context、HTML Audio + Web Audio、localStorage、Vitest 和 Playwright。第一版不引入 Zustand、Three.js/WebGL 或通用状态机框架。版本与 lockfile 在获准开展 M1 时锁定，当前未安装或验证包兼容组合。

目前没有可执行的开发/构建命令。M1 建立工具链后才添加经实际验证的安装、运行、测试说明；不要把路线图中的拟议脚本当成现有命令。

## 仓库与授权

本次架构工作的基线是 `main` / `57fcff2`。产品文档、视觉方向、参考图和空复盘文件在工作开始时尚未跟踪；本次不自动暂存或提交。未来提交完整项目时须单独核对这些依赖与资源权属，避免克隆后缺失设计依据。

未经明确授权，不自动 commit、amend、push、部署或调用付费服务。用户数据默认留在浏览器，清除站点数据、隐私浏览结束或存储拒绝可能导致历史不可恢复；第一版不宣称有云端备份。
