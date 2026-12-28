# 绯月回响 · 暮钟之下 | B9.5.1

[下载 Windows x64 离线试玩包](https://github.com/Sumilys/CrimsonEcho/releases/download/demo-b9.5.1/CrimsonEcho-B9.5.1-Windows-x64.zip)

B9.5.1 调低并缩短了三种选职音效。快速切换时会淡出上一声，重复选择当前职业保持安静。背景音乐和战斗音量保持不变。游戏内仍显示 B9.5。

解压全部文件后运行 `CrimsonEcho/CrimsonEcho.exe`。请保留压缩包内的目录结构。程序内置桌面运行环境，无须安装 Unity、Node.js 或浏览器。本次预览未做数字签名，建议在 Releases 查看并核对 SHA-256。

- 主菜单进入「新的旅程」，从边境哨站走到暮钟庭院。按 Esc 暂停，F11 切换全屏。
- 「钟庭试演」里先选职业，按 T 试装，左右切换路线，按 E 搭配、F 确认转职，按 Enter 挑战戈铎。
- 右键使用主动，战士和弓箭手转职会直接换掉原有主动。法师 12 级起按装备顺序将两种法术分配给 Q 和右键。
- 残响图鉴仅记录旅途中已解锁的残响。演练单独读取试装，不会解锁图鉴。整备时将鼠标移到残响上可查看触发条件、收益和限制。
- 游戏设置可分别调整音乐、界面、战斗和剧情音量。N 切换全部声音。
- Windows 存档使用当前用户的 `%APPDATA%\CrimsonEcho`，与网页试玩各自保存。

## 从源码构建

这个分支保留第一章的离线 Canvas 试玩与独立 Electron 启动程序。发版时把本次使用的战斗数值、动画帧和颜色冻结到 `chapter-data.json`，素材按 `textures.cjs` 引用收录。独立构建无须加载 Unity 编辑器，也不会生成或保存 Unity 场景。

准备 Node.js 22 或以上版本与 PowerShell 7。在项目根目录运行以下命令。网页版不需要额外运行时。

```powershell
node Tools/OutpostPreview/chapter-build.cjs game.html
node Tools/OutpostPreview/techniques.test.cjs game.html
node Tools/OutpostPreview/selection-sound.test.cjs game.html
node Tools/OutpostPreview/vocations.test.cjs game.html
node Tools/OutpostPreview/journey.test.cjs game.html
node Tools/OutpostPreview/court.test.cjs game.html
```

Windows 发行包使用 [Electron 45.8.2 官方 x64 压缩包](https://github.com/electron/electron/releases/download/v45.8.2/electron-v45.8.2-win32-x64.zip)。将它放在根目录并执行以下命令。脚本先验证固定的 SHA-256，输出目录请选一个新位置。

```powershell
pwsh -File Tools/OutpostPreview/desktop/build.ps1 -RuntimeZip ./electron-v45.8.2-win32-x64.zip -Output ./dist -Page ./game.html
```

运行 `dist/CrimsonEcho/CrimsonEcho.exe --self-test` 可用独立的临时配置测试本机启动、音频解码、转职、交战和保存，结果写入程序旁的 `self-test.json`。默认启动请直接双击 EXE。

两段原创背景音乐《暮钟未答》《行前短歇》使用 OpenAI Sound 生成并混音。运行时版本和第三方许可随发行包提供。
