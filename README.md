# 绯月回响 · Crimson Echo

**第一章《暮钟之下》 · Windows x64 · B9.5.1 试玩版**

**[下载离线试玩包 · Download for Windows (269 MiB)](https://github.com/Sumilys/CrimsonEcho/releases/download/demo-b9.5.1/CrimsonEcho-B9.5.1-Windows-x64.zip)**　｜　[更新说明与校验文件](https://github.com/Sumilys/CrimsonEcho/releases/tag/demo-b9.5.1)　｜　[试玩源码](https://github.com/Sumilys/CrimsonEcho/tree/demo-b9.5.1/Tools/OutpostPreview)

完整解压 ZIP，进入 `CrimsonEcho` 文件夹，双击 **`CrimsonEcho.exe`**。请保留同目录的 DLL 和 `resources` 文件夹。无需安装 Unity、Node.js 或浏览器。

*Extract the entire archive and run `CrimsonEcho/CrimsonEcho.exe`. The demo runs offline and has a Chinese interface. No Unity installation is required.*

![绯月之下，冒险者站在通往边境哨站的石阶前。第一章实机标题画面](docs/images/title.png)

> 每到黄昏，城里敲两声暮钟。山口的哨兵回一声，报个平安。  
> 今晚，等到天黑也没人应。

《绯月回响》是一款单人黑暗西幻动作 RPG。选择战士、弓箭手或法师，从失去回音的哨站出发。沿途收集残响，决定下一仗是贴身换血、边跑边射，还是等敌人踏入冰火交汇之处。

*Two tolls from the city. One reply from the pass. Tonight the outpost is silent. Fight through five stages across the frontier, collect Echoes and shape one of six specializations.*

## 开始冒险 · Play

| 想体验什么 | 从主菜单出发 |
| --- | --- |
| 第一章剧情 | 选择「新的旅程」，用 `1`、`2`、`3` 选职业，按 `Enter` 查看行路图并确认出发。 |
| 直接试转职 | 「钟庭试演」选职业后按 `T`，用 `←` / `→` 选路线，`E` 搭配，`F` 确认转职，`Enter` 出战。 |
| 练习首领战 | 「钟庭试演」选职业后按 `6` 单挑折旗者，按 `7` 单挑窃钟王，或按 `Enter` 观看章末出场并接战。 |
| 接着上次玩 | 选择「继续旅程」，从最近一次关前整备开始。演练不会覆盖旅程或解锁图鉴。 |

*Choose 新的旅程 for the campaign or 钟庭试演 for practice. In practice, press T to try a build, choose a path with the arrow keys, then press E, F and Enter.*

| 暮林古道 · 折旗者 | 钟庭试装 · 狂战士 |
| :---: | :---: |
| [![林间单挑，留意折旗者的压肩动作](docs/images/duel.png)](docs/images/duel.png) | [![装备鲜血渴望、濒死意志和血之契约，查看狂血沸腾](docs/images/loadout.png)](docs/images/loadout.png) |

## 职业与残响 · Classes & Echoes

| 起始职业 | 第一条路线 | 第二条路线 |
| --- | --- | --- |
| 战士 Warrior | **魔剑士** · 魔刃解放强化横斩与剑气 | **狂战士** · 狂血沸腾期间暂停失血，横斩命中可额外吸血 |
| 弓箭手 Archer | **风行者** · 风行箭舞让你全速移动、连续射击 | **逐星猎手** · 蓄力射出贯星一矢，对已标记的猎物伤害更高 |
| 法师 Mage | **咒术师** · 以腐朽和迟暮削弱敌人 | **元素使** · 交替使用火球与寒霜，配合元素共鸣引发热裂 |

在关前整备时，达到 **12 级**、装备同一路线至少 **2 个不同系列**的残响、契合度达到 **4 点**，即可确认转职。战士和弓箭手的右键随转职替换。法师 12 级起可同时装备两种主动法术，依次分配到 `Q` 和右键。

本章有 **29 个残响系列，按阶展开共 55 条**。图鉴只展示旅途中已解锁的条目。想看某枚残响怎么触发，把鼠标移到整备页的图标上即可。

## 键鼠操作 · Controls

| 按键 | 操作 |
| --- | --- |
| `W A S D` · 鼠标 | 移动与瞄准 / Move and aim |
| 按住左键 · 右键 | 连续普攻与主动技能 / Attack and use skill |
| `Space` · `Q` | 闪避与法师额外法术 / Dodge and cast extra spell |
| `M` · `Esc` | 战场地图与暂停，演出中按 Esc 跳过 / Map, pause or skip |
| `K` | 在主菜单、行路图或暂停时查看残响图鉴 / Echo collection |
| `N` · `F11` | 切换声音与全屏 / Toggle sound and fullscreen |

### 版本与存档 · Release notes

- **B9.5.1** 调低、缩短了选职音效，快速切换会淡出上一声。**游戏内仍显示 B9.5**。主菜单和备战各有配乐，可在设置中分别调整音乐、界面、战斗和剧情音量。
- Windows 版存档位于 `%APPDATA%\CrimsonEcho`，与网页版分开。更新时把新包解压到新文件夹即可。新旅程在行路图确认出发后会替换旧旅程，已解锁的图鉴保留。
- 本次 Windows 试玩包未做数字签名。可对照 [SHA-256 校验文件](https://github.com/Sumilys/CrimsonEcho/releases/download/demo-b9.5.1/CrimsonEcho-B9.5.1-Windows-x64.zip.sha256) 核对下载。GitHub 自动生成的 **Source code** 压缩包供开发者使用。

## 工程与文档 · Development

| 入口 | 用途 |
| --- | --- |
| [B9.5.1 发行源码](https://github.com/Sumilys/CrimsonEcho/tree/demo-b9.5.1/Tools/OutpostPreview) · [本地构建](https://github.com/Sumilys/CrimsonEcho/blob/demo-b9.5.1/Tools/OutpostPreview/Windows.md) | Canvas 战斗、离线资源和 Electron 桌面程序。复现公开试玩时使用标签 `demo-b9.5.1`。 |
| [Unity 工程](https://github.com/Sumilys/CrimsonEcho/tree/main/Assets) | `main` 保留 Unity 6.3 LTS / C# 工程，使用 Unity Hub 打开项目后从 `MainMenu` 场景进入。 |
| [游戏设计 GDD](docs/GameDesign.md) · [技术设计 TDD](docs/TechnicalDesign.md) · [数值表](docs/Balance.md) | 查看五节旅程、六条转职路线、残响明细和构建步骤。 |
| [版本记录](CHANGELOG.md) · [早期工程说明](https://github.com/Sumilys/CrimsonEcho/blob/1ce1fd91a1bdc2f0cea8075fa9e3e587b82f6cef/README.md) | 查阅第一章试玩与早期 Unity 里程碑。 |

*The Windows release uses an offline Canvas build packaged with Electron. The main branch contains the Unity project. Use the release tag to reproduce the downloadable demo.*

《绯月回响》是持续开发中的原创独立游戏。开发者负责玩法、系统设计、参数调整与验收，使用 AI 辅助编程、美术探索、音频制作与文档整理。两首界面配乐《暮钟未答》《行前短歇》使用 OpenAI Sound 生成并混音。
