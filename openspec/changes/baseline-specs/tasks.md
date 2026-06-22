## 1. 类型模块化

- [ ] 1.1 创建 `src/types.ts`，从 `mockData.ts` 中提取所有导出接口（Role, Contractor, ProjectInfo, Attachment, ApprovalStep, TrainingMaterial, ScoreRecord 等）
- [ ] 1.2 将 `mockData.ts` 中的类型导出移至 `types.ts`，保留模拟数据数组在 `mockData.ts`
- [ ] 1.3 更新 `App.tsx` 的 import 引用 `types.ts` 中的类型

## 2. 拆分 App.tsx 为页面组件

- [ ] 2.1 提取 `DashboardPanel` 组件到 `src/pages/DashboardPage.tsx`
- [ ] 2.2 提取 `ApplyPanel` 组件到 `src/pages/ApplyPage.tsx`
- [ ] 2.3 提取 `ApplyAddPage` 组件到 `src/pages/ApplyAddPage.tsx`
- [ ] 2.4 提取 `ApplyDetailPage` 组件到 `src/pages/ApplyDetailPage.tsx`
- [ ] 2.5 提取 `TrainingPanel` 和 `TrainingDetailPage` 到 `src/pages/TrainingPages.tsx`
- [ ] 2.6 提取 `ScorePanel` 及所有评分详情页面到 `src/pages/ScorePages.tsx`
- [ ] 2.7 提取 `PoliceApprovalListPanel` 和 `AdminApprovalListPanel` 到 `src/pages/ApprovalPages.tsx`
- [ ] 2.8 提取模态框组件（详情弹窗、表单弹窗）到 `src/components/`
- [ ] 2.9 更新 `App.tsx` 导入并基于路由渲染页面组件

## 3. 实现 URL 参数路由器

- [ ] 3.1 创建 `src/router.ts`，定义页面参数到组件的映射
- [ ] 3.2 实现 `parseRoute()` 函数，读取 `?role=` 和 `?page=` 返回 { role, page, component }
- [ ] 3.3 实现 `navigateTo(page, role?)` 辅助函数，更新 URL 参数和状态
- [ ] 3.4 替换内联的 `getInitialRole`/`getInitialActiveMenu` 逻辑为路由器

## 4. 抽取模拟数据到专用模块

- [ ] 4.1 创建 `src/data/contractors.ts`，包含 `mockContracts` 数组和过滤辅助函数
- [ ] 4.2 创建 `src/data/training.ts`，包含 `mockTrainingMaterials` 和文件夹定义
- [ ] 4.3 创建 `src/data/scores.ts`，包含 `mockScoreRecords` 和评级计算辅助函数
- [ ] 4.4 创建 `src/data/roles.ts`，包含角色定义、菜单配置和权限矩阵
- [ ] 4.5 从 `mockData.ts` 移除模拟数据，改为从新模块重新导出

## 5. 核心逻辑单元测试

- [ ] 5.1 编写评级计算测试（≥85 绿牌，60-84 黄牌，<60 红牌）
- [ ] 5.2 编写角色-菜单映射测试（每个角色显示正确的菜单项）
- [ ] 5.3 编写承包商过滤测试（按角色和搜索参数）
- [ ] 5.4 编写审批阶段检测逻辑测试
- [ ] 5.5 编写打分周期规则测试（3个月校验、半年度轮换）
- [ ] 5.6 编写统一社会信用代码一致性校验测试
- [ ] 5.7 编写职能部门数据隔离测试（公安局看不到应急局扣分）

## 6. 页面渲染集成测试

- [ ] 6.1 编写企业端工作台渲染测试（正确统计和列表）
- [ ] 6.2 编写承包商申请表单测试（含批量提交最多5个限制）
- [ ] 6.3 编写培训资料库测试（文件夹导航、统计排名）
- [ ] 6.4 编写评分列表测试（周期筛选、并行打分）
- [ ] 6.5 编写角色切换下拉框测试
- [ ] 6.6 编写临期提醒组件测试
