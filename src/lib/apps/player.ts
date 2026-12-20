import type { Mount } from './catalog';
import { clock, escapeText, jacket, library, tracks } from './media';
import { getArchivePath } from '../routes';

const sections=['正在播放','媒体库','翻录','刻录','同步'];
const groups=['最近添加','艺术家','专辑','歌曲','流派','年份','分级'];
const meta=['专辑','参与创作的艺术家','流派','发行年份','长度','分级'];
export const mount:Mount = area => {
  const audio = library();
  const get = <T extends HTMLElement=HTMLElement>(query:string) => area.querySelector<T>(query)!;
  area.innerHTML=`
    <header class="media-strip">
      <div class="media-arrows"><button data-step="-1" title="后退" aria-label="后退"></button><button data-step="1" title="前进" aria-label="前进"></button></div>
      ${sections.map((text,i)=>`<button data-page="${i}">${text}</button>`).join('')}
      <a class="media-guide" href="${getArchivePath('怀旧音乐')}"><i class="program-icon" data-program-icon="player"></i>媒体指南</a>
    </header>
    <section class="player-library">
      <div class="media-path"><i data-ui-icon="music"></i><span>音乐</span><span>媒体库</span><span data-category></span>
        <button data-list aria-pressed="false" title="切换列表与专辑视图"><i data-ui-icon="views"></i> ▾</button>
        <button data-import title="打开本机音乐"><i data-ui-icon="folder"></i> ▾</button>
        <input type="search" placeholder="搜索" aria-label="搜索媒体库">
      </div>
      <div class="player-main">
        <aside class="media-tree">
          <details open><summary><i data-ui-icon="music"></i>播放列表</summary>
            <button data-import><i data-ui-icon="folder"></i>打开本机音乐…</button>
            <button data-playlist><i data-ui-icon="player"></i>正在播放</button>
          </details>
          <details open><summary><i data-ui-icon="documents"></i>媒体库</summary>
            ${groups.map((text,i)=>`<button data-group="${i}"><i class="entry-${i}"></i>${text}</button>`).join('')}
          </details>
        </aside>
        <div class="music-grid">
          <div class="list-heading-media">${meta.map(t=>`<span>${t}</span>`).join('')}</div>
          <div class="records"></div>
        </div>
      </div>
    </section>
    <section class="visualizer" hidden>
      <div class="big-cover"></div><div class="now-copy"><h3></h3><p></p><span>${Array.from({length:38},(_,i)=>`<i style="--n:${i}"></i>`).join('')}</span></div>
    </section>
    <section class="media-device" hidden></section>
    <footer class="transport">
      <input class="seek" type="range" value="0" min="0" max="1000" aria-label="播放进度">
      <div class="transport-row">
        <output class="track-info"></output>
        <div class="deck">
          <button data-action="shuffle" title="随机播放" aria-label="随机播放">⤨</button>
          <button data-action="repeat" title="重复" aria-label="重复">⟳</button>
          <i></i><button data-action="stop" title="停止" aria-label="停止"></button>
          <button data-action="prev" title="上一曲" aria-label="上一曲"></button>
          <button data-action="play" aria-label="播放"></button>
          <button data-action="next" title="下一曲" aria-label="下一曲"></button>
          <button data-action="mute" title="静音" aria-label="静音"><i></i></button>
          <input class="speaker-level" type="range" min="0" max="100" aria-label="音量">
        </div>
        <button data-action="mode" title="切换到正在播放" aria-label="切换播放模式">↗</button>
      </div>
    </footer>
    <input data-local hidden type="file" accept="audio/*" multiple>`;
  let page=1, group=2, list=false, cover=-1;
  const history=[1]; let pos=0;
  const search=get<HTMLInputElement>('[type=search]');
  const files=get<HTMLInputElement>('[data-local]');
  const seek=get<HTMLInputElement>('.seek');
  const volume=get<HTMLInputElement>('.speaker-level');
  const records=get('.records');
  function render() {
    const query=search.value.trim().toLowerCase();
    let items=tracks.map((track,i)=>({...track,i})).filter(t=>(t.name+t.artist+t.subtitle).toLowerCase().includes(query));
    if(group===0)items.reverse();
    if(group===1)items.sort((a,b)=>a.artist.localeCompare(b.artist,'zh'));
    if(group===4||group===5||group===6)items.sort((a,b)=>a.i%3-b.i%3);
    get('[data-category]').textContent=groups[group];
    area.querySelectorAll<HTMLElement>('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.group)===group)));
    const asList=list||group!==2;
    records.classList.toggle('list-mode',asList);
    get('[data-list]').setAttribute('aria-pressed',String(asList));
    records.innerHTML=items.map(t=>`<button data-track="${t.i}" title="播放 · ${escapeText(t.name)}">
      ${jacket(t.i)}<span>${escapeText(t.name)}</span><small>${t.artist}</small><em>${['轻音乐','电子','器乐'][t.i%3]}</em><em>${2005+t.i%3}</em><time>${clock(t.seconds)}</time><em>${'★'.repeat(5-t.i%3)}</em></button>`).join('')||'<p>没有匹配的项目。</p>';
    update();
  }
  function show(id:number,remember=true){
    page=id;
    if(remember && history[pos]!==id){history.splice(++pos,Infinity,id)}
    get<HTMLButtonElement>('[data-step="-1"]').disabled=pos===0;
    get<HTMLButtonElement>('[data-step="1"]').disabled=pos===history.length-1;
    area.querySelectorAll<HTMLElement>('[data-page]').forEach(b=>b.setAttribute('aria-selected',String(Number(b.dataset.page)===id)));
    get('.player-library').hidden=id!==1;
    get('.visualizer').hidden=id!==0;
    const device=get('.media-device');
    device.hidden=id<2;
    if(id>=2){
      const message=['选择本机已有的音乐文件，将它们添加到本次播放列表。','当前没有可写入的光盘。','未连接便携式设备。'][id-2];
      device.innerHTML=`<i data-ui-icon="${id===4?'computer':'optical'}"></i><h3>${sections[id]}</h3><p>${message}</p>
      <button ${id===2?'data-import':'data-return-library'}>${id===2?'添加音乐…':'返回媒体库'}</button>`;
    }
    update();
  }
  const bars=Array.from(area.querySelectorAll<HTMLElement>('.now-copy i'));
  const spectrum=new Uint8Array(512);
  let frame=0;
  function levels(){
    frame=0;
    if(!audio.playing || page!==0 || !area.offsetWidth || !audio.analyser) return;
    audio.analyser.getByteFrequencyData(spectrum);
    bars.forEach((bar,i)=>{
      const bin=Math.floor(1+i*.75+i*i*.12);
      bar.style.height=Math.max(.06,spectrum[bin]/255)*100+'%';
    });
    frame=requestAnimationFrame(levels);
  }
  function update(){
    const now=audio.audio.currentTime;
    const playing=audio.playing;
    area.classList.toggle('is-playing',playing);
    if (!frame && playing && page===0 && area.offsetWidth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) levels();
    const play=get('[data-action=play]');
    play.title=playing?'暂停':'播放';play.setAttribute('aria-label',play.title);
    get('[data-action=shuffle]').setAttribute('aria-pressed',String(audio.shuffle));
    get('[data-action=repeat]').setAttribute('aria-pressed',String(audio.repeat));
    get('[data-action=mute]').setAttribute('aria-pressed',String(!audio.volume));
    volume.valueAsNumber=audio.volume;
    seek.valueAsNumber=audio.length?Math.round(now/audio.length*1000):0;
    seek.style.setProperty('--pct',seek.valueAsNumber/10+'%');
    volume.style.setProperty('--pct',volume.value+'%');
    get('.track-info').textContent=audio.error || (now||playing?clock(now)+'  '+audio.current.name:'');
    if(cover!==audio.index){
      cover=audio.index;
      get('.big-cover').innerHTML=jacket(cover);
      get('.now-copy h3').textContent=audio.current.name;
      get('.now-copy p').textContent=audio.current.artist;
    }
    records.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if(playing||now)records.querySelector('[data-track="'+audio.index+'"]')?.setAttribute('aria-current','true');
  }
  files.onchange=()=>{if(files.files?.length){audio.import(files.files);search.value='';group=0;render();show(1);files.value=''}};
  search.oninput=render;
  volume.oninput=()=>audio.setVolume(volume.valueAsNumber);
  seek.oninput=()=>{
    const fraction=seek.valueAsNumber/1000;
    if(!audio.audio.src)audio.play(audio.index,'player');
    if(audio.length)audio.audio.currentTime=fraction*audio.length;
  };
  area.addEventListener('click',event=>{
    const b=(event.target as Element).closest('button');
    if(!b)return;
    const d=b.dataset;
    if(d.page!==undefined)show(Number(d.page));
    if(d.step){pos+=Number(d.step);show(history[pos],false)}
    if(d.track!==undefined){
      const i=Number(d.track);
      if(audio.index===i&&audio.playing)audio.audio.currentTime=0;
      audio.play(i,'player');
    }
    if(d.import!==undefined)files.click();
    if(d.returnLibrary!==undefined)show(1);
    if(d.group!==undefined || d.playlist!==undefined){group=d.group===undefined?3:Number(d.group);list=false;render()}
    if(d.list!==undefined){list=group===2&&!list;group=2;render()}
    switch(d.action){
      case 'play':audio.toggle('player');break;
      case 'prev':audio.move(-1,'player');break;
      case 'next':audio.move(1,'player');break;
      case 'stop':audio.stop();break;
      case 'mute':audio.audio.muted=!audio.audio.muted;break;
      case 'shuffle':audio.shuffle=!audio.shuffle;update();break;
      case 'repeat':audio.repeat=!audio.repeat;update();break;
      case 'mode':show(page===0?1:0);break;
    }
  });
  audio.addEventListener('update',update);audio.addEventListener('library',render);
  render();show(1);
  return {activate:value=>{if(value==='now')show(0)},close:()=>audio.release('player')};
};
