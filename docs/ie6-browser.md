# Windows 98 和 Windows 2000 的 IE6 窗口

两套经典桌面模拟升级到 IE 6 SP1 后的浏览器。微软的[兼容版本记录](https://learn.microsoft.com/en-us/security-updates/securitybulletins/2006/ms06-013)同时列出了 Windows 98、98 SE 和 Windows 2000 上的 IE 6 SP1。

## 界面对照

主要参考 [GUIdebook 的 Windows 2000 Professional / IE6 原图](https://guidebookgallery.org/pics/gui/applications/internet/browser/win2000pro.png)。[同一图库的 Windows 98 截图](https://guidebookgallery.org/screenshots/browser/)展示 IE4，可用于核对系统外框和配色。按钮行为另参考[微软工具栏说明](https://learn.microsoft.com/zh-cn/windows/win32/controls/cc-faq-ietoolbar)，浏览器栏布局参考[经典外观的 IE6 搜索栏截图](https://guidebookgallery.org/pics/gui/applications/internet/browser/winme.png)。

用 100% 缩放量取普通窗口。下表的尺寸单位为 CSS 像素，位置从窗口顶边算起，未计参考图外侧的附加边线。

| 部位 | 对照值 |
| --- | --- |
| 外框 | 四边各 4 |
| 标题栏 | 高 18，最小化及最大化按钮相邻，关闭按钮前留 2 |
| 菜单、标准按钮、地址栏 | 顶边分别在 24、48、72，各高 24 |
| 地址框 | 高 22，包含文档图标和下拉箭头 |
| 标准按钮 | 16 × 16，后退、搜索、收藏夹和历史带右侧文字 |
| 网页 | 视口内缘距窗口顶边 102，滚动条宽 16 |
| 状态栏 | 高 18，两格指示区各宽 22，Internet 区宽 152 |

[工具栏图标](../public/icons/desktop/ie6-tools.svg)由站点绘制，常态灰色，悬停显示彩色。Windows 98 使用银灰窗口和深蓝到亮蓝的标题栏，Windows 2000 使用暖灰窗口和深蓝到浅蓝的标题栏。字体按客户端可用的系统字体回退。

右上角的[动画帧图](../src/assets/desktop/ie6-transfer.png)以 [Windows 98 旗帜](https://commons.wikimedia.org/wiki/File:Windows_98_stacked_logo.svg)为造型参考。黑框、弧形窗格和七排尾迹逐渐卷成自转的地球，再展开为旗帜。转场由本站重绘。在 38 × 22 的显示区域内，64 帧以 4 秒为周期循环，翻页无需等待。系统开启“减少动态效果”时停在旗帜首帧。

## 站点适配

- 地址栏只接受本站地址。站内导航仍走阅读缓存。普通文章链接可以复制和直接访问。
- “链接”收纳文章归档、标签索引和关于本站。收藏夹保存在当前浏览器的本地存储中，历史面板只记录这一页签本次打开的站内内容。
- 搜索沿用站内搜索框，打开后移到左侧浏览器栏。邮件按钮只提供草拟带链接的邮件或复制网址。打印使用宿主浏览器的打印功能。
- 窄窗口根据宽度收起标签和部分按钮。手机增大触控区，保留地址、链接及溢出菜单。页面继续由现代浏览器渲染。

## 复查

在两套主题下各打开一篇文章，把模拟浏览器调整到 600 × 411，再对照上面的原图。检查菜单次序、灰色图标、前进和后退的独立箭头、地址栏、滚动条及状态栏。分别操作链接、收藏夹增删、历史、搜索和窗口还原。最后切回其他桌面，确认经典工具栏已收起。
