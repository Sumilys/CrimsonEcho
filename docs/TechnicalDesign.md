# 第一章《暮钟之下》 · 技术设计 TDD

**B9.5.1**　[游戏设计](GameDesign.md) · [数值表](Balance.md) · [试玩源文件](https://github.com/Sumilys/CrimsonEcho/tree/demo-b9.5.1/Tools/OutpostPreview) · [返回首页](../README.md)

## 选择工程

| 目标 | 入口 | 运行环境 |
| --- | --- | --- |
| 直接试玩 | [Windows x64 ZIP](https://github.com/Sumilys/CrimsonEcho/releases/download/demo-b9.5.1/CrimsonEcho-B9.5.1-Windows-x64.zip)，完整解压后启动 `CrimsonEcho.exe` | 随包提供 Electron 运行时 |
| 复现第一章 | [标签 demo-b9.5.1](https://github.com/Sumilys/CrimsonEcho/tree/demo-b9.5.1) 的 `Tools/OutpostPreview` | Node.js 22+ 构建，浏览器或 Electron 运行 |
| 研究 Unity 实现 | [main 的 Assets](https://github.com/Sumilys/CrimsonEcho/tree/main/Assets) | Unity 6.3 LTS，C#，URP 2D。项目版本 6000.3.30f1 |

Unity 工程从 `Assets/Scenes/MainMenu.unity` 进入原有流程。`Battle_Test.unity` 保留独立战斗测试。公开的 Windows 试玩使用 HTML Canvas 和 Electron。复现试玩行为时，选用相同的发行标签，避免把两个工程的场景、存档和数值混在一起。

## 从干净副本复现

在一个新的空目录中运行以下命令。仅构建网页版时无需下载 Electron。

```powershell
git clone --branch demo-b9.5.1 --depth 1 https://github.com/Sumilys/CrimsonEcho.git CrimsonEcho-Demo
Set-Location -LiteralPath CrimsonEcho-Demo
node Tools/OutpostPreview/chapter-build.cjs game.html trial.html
```

打开 `game.html` 进入主菜单。打开 `trial.html` 直接进入「钟庭试演」。浏览器可能需要首次点击或按键后才能播放音乐。运行时的版本文字沿用 B9.5。

### 构建 Windows 包

1. 准备 PowerShell 7 和 [Electron 45.8.2 Windows x64 官方 ZIP](https://github.com/electron/electron/releases/download/v45.8.2/electron-v45.8.2-win32-x64.zip)，把 ZIP 放在项目根目录。
2. 在上一步的项目根目录运行下列命令。选择未使用的输出目录。脚本检查运行时 SHA-256，并保留第三方许可文件。

```powershell
pwsh -NoProfile -File Tools/OutpostPreview/desktop/build.ps1 -RuntimeZip ./electron-v45.8.2-win32-x64.zip -Output ./dist -Page ./game.html
```

打包脚本在 `dist` 目录生成 `CrimsonEcho-B9.5.1-Windows-x64.zip`。重新打包时 ZIP 元数据可能不同。以下校验只适用于从 GitHub 下载的原始附件。

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath ./CrimsonEcho-B9.5.1-Windows-x64.zip
```

官方附件的 SHA-256 为 `6566ffcf7036b798922eaff46b712048d0e6cc8049fc08114ce310a9717fe571`。[下载校验文件](https://github.com/Sumilys/CrimsonEcho/releases/download/demo-b9.5.1/CrimsonEcho-B9.5.1-Windows-x64.zip.sha256)

## 构建与运行

| 模块 | 职责与约束 |
| --- | --- |
| [config.cjs](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/config.cjs) · [chapter-data.json](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/chapter-data.json) | 发行分支固定角色参数、动作帧、颜色与战斗规则。没有快照的开发工作区会读取 Unity 配置。复现发布版时保留快照。 |
| [chapter-build.cjs](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/chapter-build.cjs) · [offline.cjs](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/offline.cjs) | 将图片、脚本、音效、配乐和钟庭演出音轨打进离线 HTML。构建脚本先检查演出音频的声道、采样率和长度。 |
| [desktop/main.cjs](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/desktop/main.cjs) | 本地窗口加载包内页面，隔离渲染上下文，禁用 Node 集成，阻止外部导航与新窗口。F11 切换全屏。 |
| [journey.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/journey.js) · [roadmap.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/roadmap.js) | 管理主菜单、行路图、整备、试演、剧情、战斗与关卡间过渡。章节显示名从 `sites` 读取。 |
| [demo.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/demo.js) · [motion.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/motion.js) | 战斗按 1/60 秒固定步长推进，显示帧之间插值。失焦时清理输入并暂停正在进行的战斗，避免切回后连续结算。 |
| [classes.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/classes.js) · [counterplay.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/counterplay.js) | 移动与伤害共用地面坐标。投射物沿路径分段检测，先判断掩体。近战检查距离、朝向、遮挡与盾牌。 |
| [callings.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/callings.js) · [loadout.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/loadout.js) | 生成候选、检查职业契合、限制法术数量。整备和试装复用同一套转职条件。 |
| [techniques.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/techniques.js) · [vocations.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/vocations.js) | 战士、弓箭手各有一个右键入口。法师按装备次序调用法术。持续失血、吸血与猎物印记在战斗层结算。 |
| [battle-bank.cjs](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/battle-bank.cjs) · [score.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/score.js) · [feedback.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/feedback.js) | 选职声走独立音量通道，绕开战斗压缩器。切换间隔不足 110 毫秒时只切职业，下一声播放前淡出上一声。 |
| [rites.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/rites.js) · [courtSound.js](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/courtSound.js) | 钟庭出场使用独立音轨。暂停、失焦、跳过和重看时同步声音与演出状态。 |

## 存档边界

- 渲染进程使用 `localStorage` 键 `CrimsonEcho.Chapter1.v1`。桌面版使用 `%APPDATA%\CrimsonEcho` 用户目录。浏览器存储与桌面版相互独立。
- 关前记录包括目标关卡、职业、等级与经验、旅途收藏、已装备槽、转职与剧情线索。继续旅程从关前开始。战场中的实时坐标与弹道不会逐帧写入存档。
- 候选和已确认选择按关卡内的奖励节点记录。已解锁图鉴使用残响标识与阶级组合去重。演练不写入旅程进度或图鉴，声音和减少镜头运动等偏好独立保存。
- 如果本地存储不可用，界面提示进度只在当前会话有效。

## 回归检查

在发行标签的项目根目录运行。以下五组检查读取刚生成的 `game.html`，覆盖选职声、流程、转职、技能边界和首领演出。

```powershell
$checks = 'selection-sound', 'journey', 'vocations', 'techniques', 'court'
foreach ($check in $checks) {
    node "Tools/OutpostPreview/$check.test.cjs" game.html
    if ($LASTEXITCODE -ne 0) { throw "$check failed" }
}
```

桌面构建后，下面的自检使用隔离的临时用户目录，结果写入程序旁的 `self-test.json`。

```powershell
$player = Start-Process -FilePath ./dist/CrimsonEcho/CrimsonEcho.exe -ArgumentList '--self-test' -WindowStyle Hidden -Wait -PassThru
if ($player.ExitCode -ne 0) { throw 'Desktop self-test failed' }
Get-Content -LiteralPath ./dist/CrimsonEcho/self-test.json
```

[数值模拟入口](Balance.md)用于比较同一组输入下的差异。音效舒适度、动作观感和玩家上手难度仍需实际试玩判断。
