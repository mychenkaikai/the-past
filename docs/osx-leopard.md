# Mac OS X 10.5 Leopard 桌面

在桌面主题里选 Mac OS X，点「完成」回到 Finder。主题沿用原来的 `osx` 标识，之前保存过这个选择的访客刷新后会直接看到新界面。

## 视觉参考

Safari 的按钮组、地址框内的 RSS 标记和书签栏参考 [2007 年 Leopard 实机评测](https://paulstamatiou.com/thoughts-on-leopard/)。菜单栏和玻璃 Dock 参考 [Leopard 桌面截图](https://en.wikipedia.org/wiki/File:Leopard_Desktop.png)和 [Ars Technica 的系统评测](https://arstechnica.com/gadgets/2007/10/mac-os-x-10-5/)。标题栏的红黄绿按钮、非活动窗口和 Safari 书签栏分别参考[窗口图](https://cdn.arstechnica.net/wp-content/uploads/archive/reviews/os/mac-os-x-10-5.media/leopard-window.png)和[后台窗口图](https://cdn.arstechnica.net/wp-content/uploads/archive/reviews/os/mac-os-x-10-5.media/inactive-window.png)。Finder 的侧栏、黑色预览区和条纹列表参考[当年的 Cover Flow](https://cdn.arstechnica.net/wp-content/uploads/2012/12/coverflow.png)。

## 站内功能

- Finder 有图标、列表、分栏和 Cover Flow 四种视图。点击侧边物件、拖动滑块或使用方向键可以翻看封面。手机支持横向滑动。点中央物件或列表标题，在 Safari 里打开文章。
- Finder 和 Safari 共享顶部菜单栏。右上方的椭圆按钮可以折叠工具栏，窗口右下角可以拖动调整大小。地址栏只接受站内地址。Spotlight 搜索使用站内文章索引。
- Dock 上的地址簿、iCal、iPhoto 和 iTunes 分别通往关于本站、文章归档、怀旧物件和怀旧音乐。系统偏好设置里可以切换桌面。日历读取访客设备的日期。
- 已保存 Mac 外观时，页面会提前请求壁纸和两张图集。其他桌面只在指针或键盘焦点进入 Mac 选项时预取图集，省流量模式会跳过预取。主题选择器会显示星空壁纸的缩略预览。

## 资源

[极光星空](../src/assets/desktop/leopard.webp)由代码生成。[Dock](../src/assets/desktop/dock.webp) 和[选读封面](../src/assets/desktop/cover-flow.webp)使用内置 imagegen 生成透明图集，转换为 WebP。画面按本站功能重新设计，未取用系统原始图标文件。更换选读时保持 [文章顺序](../src/components/DesktopReadingList.astro) 与封面图集从左到右、从上到下的顺序一致。
