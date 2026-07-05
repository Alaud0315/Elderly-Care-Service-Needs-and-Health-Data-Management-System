<!-- SEED: re-run $impeccable document once there's code to capture the actual tokens and components. -->

---
name: 死了么
description: 老人养老服务需求统计与健康管理平台
---

# Design System: 死了么

## 1. Overview

**Creative North Star: "The Morning Garden"**

清晨花园——阳光透过树叶洒下，苔藓绿意安静地铺满地面，空气清新而温暖。这不是冰冷的科技界面，而是老人每天打开手机时感到安心的那一抹绿。

这是一个双面产品：老人端是极简的"大按钮+大字"界面，子女端是清晰的数据仪表盘。两者共享同一品牌色系，但表达方式截然不同。老人端用大面积白色留白和温和的绿色强调，让操作一目了然；子女端用更紧凑的布局和状态色彩，让信息快速传达。

这个系统明确拒绝 SaaS 仪表盘风格——没有冷冰冰的深色面板、没有密排的数据表格、没有灰色小字堆砌。温暖不是靠奶油色背景实现的（那是 AI 的默认套路），而是靠品牌色的克制使用和字号的慷慨分配。

**Key Characteristics:**
- 纯白背景 + 克制绿色强调（≤10% 表面），温暖由品牌色承载而非背景色
- 老人端：≥18px 字号、≥48px 触控区域、极简操作流
- 子女端：紧凑布局、状态色彩语义、数据趋势可视化
- 动效仅用于状态反馈，不用于装饰

## 2. Colors

**The Restraint Rule.** 品牌绿色仅用于 ≤10% 的任何给定屏幕表面——主要按钮、当前选中、关键状态指示。它的稀缺性正是它的力量。

色板以清晨森林为锚点，纯白背景承载内容，绿色作为唯一的品牌色。

### Primary
- **Morning Moss** (oklch(0.600 0.158 150)): 品牌主色。用于老人端打卡按钮、子女端关键操作按钮、选中状态。饱和但不刺眼，温暖而不冷硬。

### Accent
- **Warm Amber** (oklch(0.720 0.140 75)): 状态强调色。用于告警标记、未打卡提示、需要关注的指标。与绿色在色相和明度上都拉开距离，确保视觉区分。

### Neutral
- **Pure White** (oklch(1.000 0.000 0)): 背景。不是暖白、不是奶油色、不是米色。纯白让绿色和琥珀色自己说话。
- **Soft Surface** (oklch(0.960 0.008 150): 卡片和面板背景。纯白微微向品牌绿色偏移，保持同一色相家族。
- **Deep Ink** (oklch(0.200 0.020 150): 正文文字。7:1+ 对比度，微微带绿调而非纯黑，与品牌色系一致。
- **Quiet Muted** (oklch(0.550 0.015 150): 辅助文字。Ink 向背景偏移 40%，3.5:1+ 对比度。

### Named Rules
**The Pure-White Rule.** 背景是纯白 oklch(1 0 0)，不是暖白。温暖由品牌色和字号承载，不是靠背景染色。"温暖"不等于"奶油色"。

**The Green-Scarcity Rule.** 品牌绿色出现在 ≤10% 的屏幕表面。如果一个页面超过 10% 是绿色，说明设计过度使用了品牌色——减少它，让白色和文字承担更多。

## 3. Typography

**Body Font:** [人文 Sans，待实现时选择——推荐 Noto Sans SC / 思源黑体，覆盖中文且人文感强]

**Character:** 温暖但不花哨，清晰但不冷漠。单一字体家族贯穿老人端和子女端，通过字号和字重区分层级而非换字体。

### Hierarchy
- **Display** (weight 600, size clamp(2rem, 5vw, 3.5rem), line-height 1.2): 老人端打卡页标题、子女端仪表盘主标题
- **Headline** (weight 600, size 1.5rem, line-height 1.3): 页面标题、卡片标题
- **Title** (weight 500, size 1.25rem, line-height 1.4): 区块标题、列表项标题
- **Body** (weight 400, size ≥1.125rem (18px), line-height 1.6, max-width 65ch): 正文。老人端最低 18px，子女端可降至 16px
- **Label** (weight 500, size 0.875rem, letter-spacing 0.02em): 辅助标签、状态文字、时间戳

### Named Rules
**The 18px Floor Rule.** 老人端所有可读文字最低 18px。没有例外。如果信息密度需要更小字号，删掉信息而不是缩小字。

**The One-Family Rule.** 全产品使用一个字体家族。老人端和子女端通过字号和字重区分，不通过换字体。

## 4. Elevation

扁平为主。卡片和面板通过微妙的背景色差异（Soft Surface vs Pure White）区分层级，不依赖阴影。仅在交互状态（hover、focus）使用极轻阴影作为反馈。

## 5. Components

[待实现后补充。种子 DESIGN.md 不包含组件规格。]

## 6. Do's and Don'ts

### Do:
- **Do** 使用纯白背景 oklch(1 0 0)，让品牌色自己承载温暖
- **Do** 老人端所有文字 ≥18px，触控区域 ≥48px，打卡按钮 ≥64px
- **Do** 品牌绿色仅用于 ≤10% 的屏幕表面——主要按钮、选中状态、关键指示
- **Do** 告警使用 Warm Amber 而非红色——温暖提醒而非恐慌信号
- **Do** 动效仅用于状态反馈（打卡成功、加载、hover），不用于装饰
- **Do** 减少输入多用选择——老人端尽量用按钮和选项代替文字输入

### Don't:
- **Don't** 使用奶油色/米色/暖白背景——那是 AI 的默认套路，温暖由品牌色承载
- **Don't** 使用 SaaS 仪表盘风格——冷冰冰的深色面板、密排数据表格、灰色小字堆砌
- **Don't** 老人端使用低于 18px 的字号——如果信息太多，删信息而不是缩小字
- **Don't** 在同一元素上同时使用 border + 大面积 box-shadow（ghost-card 模式）
- **Don't** 使用超过 16px 的 border-radius 在卡片上——过度圆角是 AI 的标志
- **Don't** 使用 gradient text（background-clip: text + gradient）——装饰性，无意义
- **Don't** 在告警中只靠颜色区分——必须同时使用图标和文字，考虑色觉障碍
