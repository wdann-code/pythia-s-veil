# Project instructions — Pythia’s Veil

## Context and scope

每次任务先检查实际工作目录、`git status --short`、当前分支与最近提交。读取 README、相关 PRD、设计/工程文档及最近复盘，不能依赖记忆代替文件。保留已有未跟踪/修改文件；不要用全量 add、清理、stash 或 reset 混入/覆盖用户工作。

当前是文档与架构阶段，无应用或测试脚本；仅当用户明确要求开发时才按 [implementation-plan](docs/engineering/implementation-plan.md) 进入相应里程碑。先核对里程碑是否已有实现与证据，避免重复搭建。

## Product and design authority

用户当前指令优先；不得擅改 [PRD](docs/product/prd.md) 与 [Oneiric Witchcraft](docs/design/visual-directions.md)。工程细化记入 decisions，行为变更须说明并取得相应决策。

UI 设计/实现/审查显式使用 `app-ui-ux-best-practices`，已有品牌决策优先于 Skill 默认审美。读取真实参考图片；保留虹彩球体、珠母、自然逆光、衬线与轻盈梦境。物体虹彩不等于普通 UI 彩虹渐变。不使用 pixel-paper-editorial 改换主产品身份；不重开 A/B/C 方向选择。

临时艺术/测试音频仅按里程碑授权使用，明确标记 prototype、记录来源，不冒充已批准素材；最终发布必须移除临时资源并完成授权检查。视觉 fidelity 必须在实际浏览器中对照设计，不能仅靠代码阅读。

## Engineering rules

遵循 [项目开发工作流](docs/workflows/code-change-workflow.md)。先定义验收标准与最小实施计划。业务逻辑用可测试纯函数；浏览器存储、随机源、时钟、音频和导航通过明确边界注入。统一由仪式状态/结果/Emotion Profile 推导体验，不让多个组件分别决定音乐与氛围。

行为新增/修复优先 Red–Green–Refactor；纯文档或低影响样式不写镜像实现的测试，记录例外并实际验证。小而完整地变更，避免无关重构、过度抽象和未证明需要的依赖。先局部验证再相关全集、类型/静态检查/生产构建，UI 再做浏览器、响应式、reduced-motion 与视觉审查。

重要业务/UI 改动应在里程碑关闭前由另一位审查者独立审阅；同一作者自查不得标为独立审查。审查不可用时标记 pending，提供证据包，不伪称通过，也不因此跳过已授权的实现和自查。是否启用子代理遵循当前会话授权，不默认自动委派。

## Side effects and reporting

未经用户明确授权，不自动 commit/amend、push、建公开发布、部署或调用付费服务；一次提交授权不延续到未来任务。不要调用 OJO，除非用户明确要求。第一版不引入账户、服务端、数据库、LLM、支付、云同步或 WebGL。

不输出秘密、真实用户历史或 `.env` 内容；测试使用合成 fixture。localStorage 中结果不可被当作可信输入，须校验与迁移；不静默清除损坏数据。

完成报告包含改动、验证证据、未运行项目及原因、审查状态、未解决问题和 Git 状态。工程复盘记录在 `docs/retrospective/dev_log.md`，保持简短，聚焦实际问题与预防措施，不能把计划写成已完成结果。

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
