import type { Skin } from '../desktop-profiles';

const windows = ['win98','win2000','xp','vista'] as const;

export const programs = {
  msn: { label:'MSN Messenger', short:'MSN', vista:'Windows Live Messenger', skins:windows },
  player: { label:'Windows Media Player', short:'播放器', skins:['xp','vista'] },
  'media-center': { label:'Windows Media Center', short:'媒体中心', skins:['vista'] },
  photos: { label:'Windows 照片库', short:'照片库', skins:['vista'] },
  myspace: { label:'MySpace', short:'MySpace', skins:windows },
  'msn-chat': { label:'即时消息', skins:windows },
} as const;
export type Program = keyof typeof programs;
export const programIds = Object.keys(programs) as Program[];
export const isProgram = (id: string | null | undefined): id is Program =>
  !!id && Object.hasOwn(programs,id);
export function available(id: Program, skin: Skin) {
  const skins: readonly Skin[] = programs[id].skins;
  return skins.includes(skin);
}
export function titleOf(id: Program, skin: Skin): string {
  return skin === 'vista' && id === 'msn' ? programs.msn.vista : programs[id].label;
}

export interface ProgramHost {
  open: (id:Program, value?:string) => void;
  close: (id:Program) => void;
  title: (id:Program, text:string) => void;
  root: HTMLElement;
}
export interface ProgramInstance {
  activate?: (value?:string) => void;
  close?: () => void;
}
export type Mount = (area: HTMLElement, host: ProgramHost) => ProgramInstance;
