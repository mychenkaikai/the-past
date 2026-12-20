import type { Mount } from './catalog';
import { library, tracks, jacket, photo, pictures, escapeText, clock } from './media';
import { getArchivePath, getPostPath } from '../routes';

const rows = [
  ['图片和视频',['图片库','幻灯片放映','视频库']],
  ['音乐',['音乐库','全部播放','电台']],
  ['正在播放',['播放队列','播放器']],
  ['电视和电影',['录制的电视','播放 DVD','节目指南']],
  ['联机媒体',['聚焦','我的空间','Messenger']],
  ['任务',['设置','关闭媒体中心']],
] as const;
const programmes=[
  ['放学赶回家看动画片','childhood-cartoons',21,'17:30'],
  ['暑假里又播《还珠格格》','huanzhu-gege',30,'18:00'],
  ['老电视的天线','old-tv',1,'19:00'],
  ['一部电影，两张 VCD','vcd-era',17,'19:30'],
  ['武侠剧里的轻功','martial-arts-tv-movies',16,'20:30'],
  ['周星驰电影','stephen-chow-movies',3,'21:00'],
] as const;

export const mount:Mount = (area,host) => {
  const audio=library();
  let row=3,column=0,screen='start',lastWheel=0;
  const get=(s:string)=>area.querySelector<HTMLElement>(s)!;
  area.innerHTML=`<div class="cinema">
    <div class="center-haze"></div>
    <header><button data-center-home title="返回开始菜单"><i data-program-icon="media-center" class="program-icon"></i></button>
      <time></time><button data-center-back title="后退" aria-label="后退">←</button>
    </header>
    <div class="center-page"></div>
    <div class="mc-remote">
      <button data-key="ArrowUp" aria-label="上一类">▲</button><button data-key="ArrowDown" aria-label="下一类">▼</button>
      <button data-key="ArrowLeft" aria-label="上一项">◀</button><button data-key="ArrowRight" aria-label="下一项">▶</button>
    </div>
    <button class="mc-playing" data-now hidden></button>
  </div>`;
  const frame=area.closest('section')!;
  const main=get('.center-page');
  const stage=get('.cinema');
  function time(){
    get('time').textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true});
  }
  time();
  const tick=window.setInterval(()=>{if(area.offsetWidth)time()},30000);
  window.addEventListener('pagehide',event=>{if(!event.persisted)clearInterval(tick)});
  const strip=(ids:number[])=>`<span class="mc-strip">${ids.map(n=>`<img src="${photo(n)}" alt=""/>`).join('')}</span>`;
  function artwork(name:string){
    if(name==='录制的电视'||name==='视频库'||name==='聚焦')return strip([16,32,30,21,17,19,3]);
    if(name==='音乐库'||name==='全部播放'||name==='播放队列')return `<span class="mc-albums">${[1,2,4].map(jacket).join('')}</span>`;
    if(name==='图片库'||name==='幻灯片放映')return strip([32,23,20,17,4]);
    if(name==='节目指南')return '<i class="mc-guide"></i>';
    if(name==='播放 DVD')return '<i class="mc-disc"></i>';
    const icon=({'我的空间':'myspace',Messenger:'msn','播放器':'player'} as Record<string,string>)[name];
    if(icon)return `<i class="program-icon" data-program-icon="${icon}"></i>`;
    return `<i class="mc-symbol">${name==='设置'?'⚙':name==='电台'?'♫':'⏻'}</i>`;
  }
  function home(){
    screen='start';
    stage.dataset.screen=screen;
    const [label,tiles]=rows[row];
    const item=(distance:number)=>{
      const i=(row+rows.length+distance)%rows.length;
      return `<button class="mc-category" data-row="${i}" data-distance="${distance}">${rows[i][0]}</button>`;
    };
    main.innerHTML=`<svg class="mc-start" viewBox="0 0 202 79" aria-hidden="true">
      <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3.1" d="M32 24C6 11-5 36 18 46C49 58 32 85 4 71M50 7V59Q50 80 68 74M40 22H66M81 26C97 14 115 20 115 39V75M115 39C90 41 72 46 78 66C84 83 108 78 115 55M132 22V75M132 44Q139 16 156 21M175 7V59Q175 80 193 74M164 22H190"/>
    </svg>
      <div class="mc-choices">
        ${item(-2)}${item(-1)}<strong>${label}</strong>
        <div class="mc-tiles" style="--column:${column}">
          ${tiles.map((name,i)=>`<button data-tile="${i}" aria-pressed="${i===column}"><span>${name}</span>${artwork(name)}</button>`).join('')}
        </div>
        ${item(1)}${item(2)}
      </div>`;
    refresh();
  }
  function view(name:string,html:string){
    screen=name;
    stage.dataset.screen='library';
    main.innerHTML=`<section class="mc-library"><h2>${name}</h2><div class="mc-items">${html}</div></section>`;
    main.scrollTop=0;
    refresh();
  }
  function choose(name:string){
    switch(name) {
      case '音乐库':case '播放队列':
        view(name,tracks.map((t,i)=>`<button data-song="${i}">${jacket(i)}<strong>${escapeText(t.name)}</strong><small>${t.artist}</small></button>`).join(''));break;
      case '全部播放':audio.play(0,'media-center');choose('播放队列');break;
      case '电台':audio.play(2,'media-center');choose('播放队列');break;
      case '播放器':host.open('player','now');break;
      case '图片库':view(name,pictures.map(([id,title])=>`<button data-image="${id}"><img src="${photo(id)}" alt=""/><strong>${title}</strong></button>`).join(''));break;
      case '幻灯片放映':host.open('photos','slideshow');break;
      case '节目指南':case '录制的电视':case '视频库':case '聚焦':
        view(name,programmes.map(([title,slug,id,start])=>`<a href="${getPostPath(slug)}"><img src="${photo(id)}" alt=""/><strong>${title}</strong><small>${start} · 影视随笔</small></a>`).join(''));break;
      case '播放 DVD':
        view(name,`<div class="mc-message"><i class="mc-disc"></i>请将 DVD 放入驱动器。<a href="${getArchivePath('怀旧影视')}">浏览馆藏影视随笔</a></div>`);break;
      case '我的空间':host.open('myspace');break;
      case 'Messenger':host.open('msn');break;
      case '设置':
        view(name,'<div class="mc-message"><label>播放音量 <input type="range" min="0" max="100" value="'+audio.volume+'"/></label><button data-center-home>完成</button></div>');
        get('input').oninput=e=>audio.setVolume((e.target as HTMLInputElement).valueAsNumber);break;
      case '关闭媒体中心':host.close('media-center');break;
    }
  }
  function refresh(){
    const playing=get('[data-now]');
    playing.hidden=!audio.playing && !audio.audio.currentTime;
    playing.textContent=(audio.playing?'Ⅱ　':'▶　')+audio.current.name+'　'+clock(audio.audio.currentTime);
    main.querySelectorAll<HTMLElement>('[data-song]').forEach(el=>el.setAttribute('aria-pressed',String(audio.index===Number(el.dataset.song) && audio.playing)));
  }
  function move(key:string){
    if(key==='Escape'||key==='Backspace'){if(screen==='start')host.close('media-center');else home();return}
    if(screen!=='start'){
      const list=Array.from(main.querySelectorAll<HTMLElement>('button,a'));
      if(!list.length)return;
      const i=list.indexOf(document.activeElement as HTMLElement);
      if(key==='Enter'){list[Math.max(0,i)].click();return}
      const count=list.filter(el=>el.offsetTop===list[0].offsetTop).length;
      const step=key==='ArrowUp'?-count:key==='ArrowDown'?count:key==='ArrowLeft'?-1:1;
      list[i<0?0:(i+step+list.length)%list.length]?.focus();
      return;
    }
    const tiles=rows[row][1];
    if(key==='Enter'){choose(tiles[column]);return}
    if(key==='ArrowLeft'||key==='ArrowRight') {
      column=(column+(key==='ArrowLeft'?-1:1)+tiles.length)%tiles.length;
      get('.mc-tiles').style.setProperty('--column',String(column));
      main.querySelectorAll<HTMLElement>('[data-tile]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===column)));
      return;
    }
    row=(row+(key==='ArrowUp'?-1:1)+rows.length)%rows.length;column=0;home();
  }
  area.addEventListener('click',event=>{
    const b=(event.target as Element).closest('button');if(!b)return;
    const d=b.dataset;
    if(d.row!==undefined){row=Number(d.row);column=0;home()}
    else if(d.tile!==undefined){column=Number(d.tile);choose(rows[row][1][column])}
    else if(d.key)move(d.key);
    else if(d.song!==undefined){if(audio.index===Number(d.song))audio.toggle('media-center');else audio.play(Number(d.song),'media-center')}
    else if(d.image)host.open('photos',d.image);
    else if(d.now!==undefined)audio.toggle('media-center');
    else if(d.centerHome!==undefined||d.centerBack!==undefined)home();
    if (!b.isConnected && host.root.dataset.activeWindow==='media-center') frame.focus({preventScroll:true});
  });
  frame.addEventListener('keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Escape','Backspace'].includes(e.key) || e.target instanceof HTMLInputElement)return;
    if(e.key==='Enter' && (e.target as Element).closest('button,a'))return;
    e.preventDefault();move(e.key);
  });
  area.addEventListener('wheel',e=>{
    if(screen!=='start')return;
    e.preventDefault();if(performance.now()-lastWheel<260)return;
    lastWheel=performance.now();move(e.deltaY>0?'ArrowDown':'ArrowUp');
  },{passive:false});
  let touch:[number,number]|null=null;
  area.ontouchstart=e=>{touch=[e.touches[0].clientX,e.touches[0].clientY]};
  area.ontouchend=e=>{
    if(!touch||screen!=='start')return;
    const x=e.changedTouches[0].clientX-touch[0],y=e.changedTouches[0].clientY-touch[1];touch=null;
    if(Math.max(Math.abs(x),Math.abs(y))<28)return;
    move(Math.abs(x)>Math.abs(y)?x>0?'ArrowLeft':'ArrowRight':y>0?'ArrowUp':'ArrowDown');
  };
  audio.addEventListener('update',refresh);
  home();
  return {activate:()=>time(),close:()=>{audio.release('media-center');row=3;column=0;home()}};
};
