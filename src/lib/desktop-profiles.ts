// These are virtual museum PCs. Never derive their specs from the visitor's device.
export const skins = [
  { id: 'vista', name: 'Windows Vista', detail: '2007 · Aero 玻璃', label: 'Vista' },
  { id: 'xp', name: 'Windows XP', detail: '2001 · 蓝天与绿草', label: 'XP' },
  { id: 'win2000', name: 'Windows 2000', detail: '2000 · Professional', label: '2000' },
  { id: 'win98', name: 'Windows 98', detail: '1999 · 第二版', label: '98' },
  { id: 'osx', name: 'Mac OS X', detail: '10.5 · Leopard', label: 'Mac OS X' },
] as const;
export type Skin = typeof skins[number]['id'];
export const isSkin = (value: unknown): value is Skin => skins.some(s => s.id === value);

export const machines = {
  vista: { os:'Windows Vista', edition:'Ultimate', version:'Service Pack 2', cpu:'Intel® Core™2 Duo E6600', speed:'2.40 GHz', ram:'2.00 GB', gpu:'NVIDIA GeForce 8600 GT', disk:160, free:97, fs:'NTFS', name:'MUSEUM-PC' },
  xp: { os:'Windows XP', edition:'Professional', version:'版本 2002', cpu:'Intel(R) Pentium(R) 4 CPU', speed:'2.80 GHz', ram:'512 MB', gpu:'NVIDIA GeForce4 MX 440', disk:40, free:19, fs:'NTFS', name:'TINYNOTE-XP' },
  win2000: { os:'Windows 2000', edition:'Professional', version:'5.00.2195', cpu:'x86 Family 6 Model 8 Stepping 6', speed:'800 MHz', ram:'261,616 KB', gpu:'NVIDIA RIVA TNT2', disk:20, free:12, fs:'NTFS', name:'TINYNOTE-2000' },
  win98: { os:'Windows 98', edition:'第二版', version:'4.10.2222 A', cpu:'Pentium(r) II Processor', speed:'350 MHz', ram:'64.0 MB', gpu:'3Dfx Voodoo3', disk:8, free:5, fs:'FAT32', name:'TINYNOTE-98' },
  osx: { os:'Mac OS X', edition:'Leopard', version:'10.5.8', cpu:'Intel Core 2 Duo', speed:'2.4 GHz', ram:'2 GB 800 MHz DDR2 SDRAM', gpu:'ATI Radeon HD 2400 XT', disk:250, free:176, fs:'Mac OS 扩展（日志式）', name:'iMac' },
} satisfies Record<Skin, object>;
export type Machine = typeof machines[Skin];

export const folderNames98 = {
  dial:'拨号网络', nearby:'邻近的计算机', entire:'整个网络',
  floppy:'3½ 软盘 (A:)', disc:'光盘 (D:)', printers:'打印机', tasks:'计划任务', web:'Web 文件夹',
  briefcase:'我的公文包', services:'联机服务', outlook:'Outlook Express',
};
const vista = {
  ...folderNames98,
  welcome:'欢迎中心', computer:'计算机', files:'个人文件夹', network:'网络', recycle:'回收站',
  appearance:'个性化', help:'帮助和支持', control:'控制面板', drive:'本地磁盘 (C:)', system:'系统',
};
const classic = { ...vista, computer:'我的电脑', files:'我的文档', network:'网上邻居', appearance:'显示属性', system:'系统属性' };
export const labels = {
  vista,
  xp: { ...classic, printers:'打印机和传真', welcome:'Windows XP 漫游', help:'帮助和支持' },
  win2000: { ...classic, welcome:'Windows 2000 入门', dial:'网络和拨号连接', disc:'光盘 (D:)', help:'帮助' },
  win98: { ...classic, welcome:'欢迎使用 Windows 98', drive:'(C:)', help:'帮助' },
  osx: { ...vista, welcome:'怀旧数字博物馆', computer:'Macintosh HD', drive:'Macintosh HD', files:'文稿', recycle:'废纸篓', appearance:'系统偏好设置', help:'桌面使用帮助', system:'关于本机' },
};
export type Place = keyof typeof vista;
export function skinOf(root: HTMLElement): Skin {
  return isSkin(root.dataset.desktopSkin) ? root.dataset.desktopSkin : 'vista';
}
export function readLocal(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function writeLocal(key: string, value: string) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}
