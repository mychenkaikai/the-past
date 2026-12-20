# 桌面、资源管理器和系统属性

桌面仍以 Vista 为初始外观，沿用本地保存的主题。Windows 98 桌面上用鼠标单击选中、双击打开，触屏和其余主题单击即可打开。进入计算机可查看磁盘和文件夹，右键或长按计算机选择「属性」。键盘焦点在计算机上时也可以按 Alt + Enter，或按 Shift + F10 展开菜单。文章区保留浏览器原生右键菜单。

| 桌面 | 查看配置 | 界面字体 |
| --- | --- | --- |
| Windows 98 第二版 | 我的电脑 → 属性，常规、设备管理器、硬件配置文件、性能 | 宋体，西文用 MS Sans Serif |
| Windows 2000 Professional SP4 | 我的电脑 → 属性，含网络标识、硬件和用户配置文件 | 宋体，西文用 Tahoma |
| Windows XP Professional SP3 | 我的电脑 → 属性，双排标签页 | 宋体，西文用 Tahoma，标题栏优先 Trebuchet MS |
| Windows Vista Ultimate SP2 | 计算机 → 属性 → 高级系统设置 | 微软雅黑，西文用 Segoe UI |
| Mac OS X 10.5.8 | 苹果菜单 → 关于本机 → 更多信息，右键 Macintosh HD → 显示简介 | Lucida Grande 和系统可用的中文字体 |

Windows 版还能从「开始」打开系统属性和控制面板。「运行」只识别站内列出的命令，例如 `sysdm.cpl`、`desk.cpl` 和 `devmgmt.msc`，不执行输入的脚本或系统命令。桌面背景、模拟计算机名、工作组和动画偏好保存在当前浏览器。设备、磁盘和性能评分是为主题选配的示例数据。更新、还原和远程连接仅展示状态。模拟关机只覆盖当前页面，点「启动桌面」即可返回。

## Windows 98 第二版的对照与取舍

- [原版桌面](https://guidebookgallery.org/pics/gui/desktop/empty/win98se.png)在 640 × 480 下按 75 像素网格纵向排列。左上角是「我的电脑」，快速启动栏单独使用 16 像素图标。屏幕高度决定每列能放几个图标。
- [开始菜单](https://guidebookgallery.org/pics/gui/system/managers/applicationmanager/win98se-1-1.png)保留 Windows Update、程序、收藏夹、文档、设置、查找、帮助、运行、注销、关闭系统。桌面设置可从「设置」子菜单或桌面右键的「属性」进入。程序和收藏夹指向站内功能。
- [我的电脑](https://guidebookgallery.org/pics/gui/system/managers/filemanager/win98se.png)按参考图排布菜单、工具栏、地址栏、左侧说明、八个图标和底部状态栏。[简体中文系统属性](https://forum.winworldpc.com/uploads/editor/f8/xhv338hf3mid.png)用于核对常规页、显示器和按钮。不同语言和安装选项的图标总数、文字和菜单有差异。
- 欢迎窗口采用[Windows 98 的目录和介绍双栏布局](https://tecnoblog.net/comunidade/t/quem-se-lembra-do-windows-98/92223)。选读和文章列表、模拟磁盘、Outlook Express 中的站内链接属于本站内容。保留 IE6 阅读器。桌面不提供真实系统服务、收发邮件或写磁盘。文件工具栏的破坏性和不可用操作保持禁用。
- 访问首页时可使用 `?skin=win98&view=desktop`、`?skin=win98&view=start`、`?skin=win98&view=computer`、`?skin=win98&view=system` 直接对照。链接只指定本次打开时的外观，不改动保存的桌面。
- [图标来源及位深](../public/icons/desktop/SOURCES.md)列出用于核对的档案。桌面与文件夹取 32 像素原图，菜单使用独立的调色板版本，均按整数像素放置。

## 维护入口

- [主题配置](../src/lib/desktop-profiles.ts)统一维护主题 ID、名称、虚拟硬件与本地存储访问。首屏恢复和主题选择器共用同一份 ID。
- [桌面入口](../src/lib/desktop-shell.ts)管理桌面内的访问历史、外观和命令分派。[窗口管理](../src/lib/window-manager.ts)按窗口和任务按钮的配对维护叠放顺序，处理焦点、移动、缩放、最小化、关闭和显示桌面。
- [阅读窗口](../src/lib/desktop-windows.ts)负责 URL、阅读缓存和文章滚动位置。导航只替换文档内容，系统属性与资源管理器保留各自的状态。
- [开始和快捷菜单](../src/lib/desktop-menus.ts)、[显示设置](../src/lib/display-options.ts)和[时钟](../src/lib/desktop-clock.ts)各自处理交互。[系统属性](../src/lib/system-properties.ts)在用户打开时加载。表单输入通过文本节点和控件值写入。
- [界面字形与桌面外观](../src/styles/desktop-ui.css)将小字号的界面字体与文章排版分开。访客电脑有宋体和微软雅黑时直接调用本地字体。旧版 Windows 的中文界面缺字时使用[文泉驿点阵宋体](https://github.com/AmusementClub/WenQuanYi-Bitmap-Song-TTF)子集，98 西文另备 lou 绘制的像素字体。详见[字体说明](../public/fonts/NOTICE.txt)。更换标题或菜单后可用 FontTools 和 Brotli 运行 `python scripts/subset-desktop-font.py "WenQuanYi Bitmap Song 12px.ttf"` 更新子集。原字体文件与网页中引用的微软字体无须放入站点目录。

## 参考

界面布局参考 [Windows 98 系统属性示例](https://www.ratocsystems.com/english/support/pdffiles/pcifw1u6.0.pdf#page=12)、[Windows 2000 控制面板与系统属性](https://www.mvi-inc.com/wp-content/uploads/DS-U1_M330E1_Manual.pdf#page=23)、[XP 和 Vista 属性截图](https://www.smartluck.com/systemproperties.htm)、[GUIdebook 资源管理器截图](https://guidebookgallery.org/screenshots/filemanager/)和 [Leopard 的关于本机窗口](https://vintageapple.org/macbooks/pdf/MacWorld_Mac_OS_X_Leopard_Bible_2008.pdf#page=191)。系统图案为站内绘制。各版本保留与站内内容相关的功能，菜单和标签按可用宽度调整。

字形选择参考微软的[系统字体映射说明](https://learn.microsoft.com/en-us/windows/win32/intl/using-ms-shell-dlg-and-ms-shell-dlg-2)、[宋体](https://learn.microsoft.com/en-us/typography/font-list/simsun)和[微软雅黑](https://learn.microsoft.com/en-us/typography/font-list/microsoft-yahei)。现代浏览器的抗锯齿、缩放及系统字体版本会影响显示。

## 复查

构建后运行 `node --test tests/reader-cache.test.mjs`。浏览器回归使用可解析的 `playwright-core` 和本机 Chromium。在静态预览已启动的情况下，指定带末尾斜线的首页与浏览器路径。

```sh
DESKTOP_TEST_URL=http://127.0.0.1:4379/ CHROMIUM_PATH=/path/to/chromium node --test tests/desktop-ui.test.mjs
```

该用例覆盖五套主题的属性入口、选项卡、阅读位置与返回流程。人工检查时可在 Chromium 的 Rendered Fonts 面板分别查看「我的电脑」、系统版本文字和文章标题，确认中文字形以及西文的实际字体。
