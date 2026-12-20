import { readLocal, writeLocal } from '../desktop-profiles';
import { withBase } from '../routes';
import type { Program } from './catalog';

export const asset = (name:string) => withBase('/media/desktop/'+name);
export const photo = (id:number, full=false) => asset((full?'vista-':'thumb-')+id+'.webp');
export const avatar = (id:number) => asset('avatar-'+id+'.webp');
export const pictures = [
  [16,'漓江晨雾'],[17,'日落之后'],[18,'海岸'],[19,'棕榈与海'],[20,'麦浪'],
  [21,'山野'],[22,'雪山倒影'],[23,'北极光'],[3,'城市的夜'],[30,'非洲菊'],
  [32,'热带鱼群'],[4,'古树'],[2,'银叶'],[15,'锦鲤'],[1,'车窗'],
] as const;
export const clock = (seconds:number) => {
  const n = Number.isFinite(seconds) ? Math.max(0,Math.floor(seconds)) : 0;
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
};
export const escapeText = (text:string) => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export type Track = {name:string; artist:string; cover:number; src:string; seconds:number; subtitle:string};
const songs = [
  ['platform','末班车站','Stereo Park',1,42,'LAST TRAIN'],
  ['tide','潮汐来信','海岸线',18,53,'tide'],
  ['neon','霓虹雨','夜航电台',3,35,'NEON'],
  ['kite','风筝线','星期八',21,48,'KITE'],
  ['headphones','白色耳机','Stereo Park',30,38,'Rewind'],
  ['dawn','日出以前','海岸线',16,55,'BEFORE DAWN'],
  ['orbit','卫星轨道','夜航电台',23,45,'ORBIT'],
  ['street','沿街的灯','星期八',17,39,'路 灯'],
] as const;
export const tracks:Track[] = songs.map(([file,name,artist,cover,seconds,subtitle]) =>
  ({name,artist,cover,seconds,subtitle,src:asset(file+'.mp3')}));
export function jacket(i:number) {
  const t = tracks[i];
  return `<span aria-hidden="true" class="record-sleeve sleeve-${i%8}">
    <img src="${photo(t.cover)}" alt=""/><b>${escapeText(t.subtitle)}</b>
  </span>`;
}

// A single player backs all three surfaces. Only a user action loads audio.
class AudioLibrary extends EventTarget {
  readonly audio = new Audio();
  index = 0;
  owner?: Program;
  repeat = false;
  shuffle = false;
  error = '';
  private loaded = -1;
  private context?: AudioContext;
  analyser?: AnalyserNode;

  // Connect the meter only after the first explicit request to play audio.
  private meter() {
    if (!window.AudioContext) return;
    if (!this.context) {
      const context = new AudioContext();
      this.context=context;
      const source=context.createMediaElementSource(this.audio);
      this.analyser=context.createAnalyser();
      this.analyser.fftSize=1024;
      this.analyser.smoothingTimeConstant=.78;
      source.connect(this.analyser);
      this.analyser.connect(context.destination);
    }
    if(this.context.state==='suspended')void this.context.resume();
  }

  constructor() {
    super();
    this.audio.preload = 'none';
    this.audio.volume = Math.max(0,Math.min(1,Number(readLocal('bgm_volume') ?? .5) || 0));
    for (const name of ['play','pause','volumechange','loadedmetadata','durationchange','timeupdate','seeked']) {
      this.audio.addEventListener(name,()=>this.update());
    }
    this.audio.addEventListener('ended',()=> {
      if (this.repeat) this.play(this.index,this.owner!);
      else if (this.index < tracks.length-1 || this.shuffle) this.move(1,this.owner!);
      else this.stop();
    });
    document.querySelector('#desktop-shell')?.addEventListener('desktop:volume',event => {
      this.audio.volume = (event as CustomEvent<number>).detail;
      this.audio.muted = false;
    });
    window.addEventListener('pagehide',e=>{
      if (!e.persisted) for(const item of tracks) if (item.src.startsWith('blob:')) URL.revokeObjectURL(item.src);
    });
  }
  get current() {return tracks[this.index]}
  get playing() {return !this.audio.paused}
  // Non-seekable HTTP streams can report Infinity even for a short local MP3.
  get length() {return Number.isFinite(this.audio.duration) ? this.audio.duration : this.current.seconds}
  get volume() {return this.audio.muted ? 0 : Math.round(this.audio.volume*100)}
  update() {this.dispatchEvent(new Event('update'))}
  setVolume(value:number) {
    this.audio.muted=false;
    this.audio.volume=Math.min(100,Math.max(0,value))/100;
    writeLocal('bgm_volume',String(this.audio.volume));
  }
  play(index:number,owner:Program) {
    try { this.meter(); } catch { /* Browsers without Web Audio still play via HTMLAudioElement. */ }
    this.owner=owner;
    this.error='';
    if(this.loaded!==index){
      this.index=this.loaded=index;
      this.audio.src=this.current.src;
    }
    void this.audio.play().catch(error=>{
      if (error.name !== 'AbortError' && index===this.index) {
        this.error='无法播放，请换一首或打开本机音乐';
        this.update();
      }
    });
    this.update();
  }
  toggle(owner:Program) {
    if(this.playing) this.audio.pause();
    else this.play(this.index,owner);
  }
  move(delta:number,owner:Program) {
    const step = this.shuffle ? 1+Math.floor(Math.random()*(tracks.length-1)) : delta;
    this.play((this.index+step+tracks.length)%tracks.length,owner);
  }
  stop() {
    this.audio.pause();
    this.audio.currentTime=0;
    this.owner=undefined;
    this.update();
  }
  release(owner:Program) { if (this.owner===owner) this.stop(); }
  import(files:FileList) {
    const first=tracks.length;
    for(const file of Array.from(files)) {
      if (!file.type.startsWith('audio/') && !/\.(mp3|wav|ogg|flac|m4a)$/i.test(file.name)) continue;
      tracks.push({name:file.name.replace(/\.[^.]+$/,''),artist:'本地音乐',src:URL.createObjectURL(file),seconds:0,cover:2,subtitle:'MY MUSIC'});
    }
    if(tracks.length!==first) {
      this.dispatchEvent(new Event('library'));
      this.play(first,'player');
    } else { this.error='请选择音频文件'; this.update(); }
  }
}
let player:AudioLibrary;
export const library = () => player ??= new AudioLibrary();
