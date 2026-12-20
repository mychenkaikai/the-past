import type { Mount } from './catalog';
import { library, photo, avatar, tracks, clock } from './media';
import { getArchivePath, getPostPath } from '../routes';

const friends=['小满','许同学','阿树','夏天的尾巴','木卫二','七号公路','林小北','兔子先生'];
const journals=[
  ['星期五，最后一班车','回家的车上只剩三个人。司机把收音机开得很响，过了桥就全是沙沙声。这段杂音我录下来了，放在新歌开头应该不错。'],
  ['借我一只耳机','那副白耳机的右边没声音了。线绕在食指上转两圈，又好了。于是一路举着手，听完了一整张专辑。']
];
export const mount:Mount=(area,host)=>{
  const player=library();
  const get=<T extends HTMLElement=HTMLElement>(s:string)=>area.querySelector<T>(s)!;
  area.innerHTML=`<div class="space-url">
    <button data-space="myspace" title="MySpace">←</button><button data-space="spaces" title="MSN Spaces">→</button>
    <span>地址</span><output></output>
  </div>
  <div class="space-scroll">
    <div class="space-site">
      <header><strong class="my-logo"><i data-program-icon="myspace" class="program-icon"></i>myspace.com<small>a place for friends</small></strong>
        <strong class="ms-logo"><i></i>msn <b>Spaces</b></strong>
        <button data-site-search-trigger>搜索文章</button><span>时光访客　|　模拟主页</span>
      </header>
      <nav>
        <button data-space="myspace">MySpace</button>
        <button data-space="spaces">我的共享空间</button>
        <button data-anchor="blog">日志</button>
        <button data-anchor="photos">相册</button>
        <button data-anchor="friends">好友</button>
        <button data-anchor="comments">留言板</button>
        <a href="${getArchivePath('怀旧音乐')}">音乐</a>
      </nav>
      <div class="space-columns">
        <aside>
          <h2>夜航电台</h2>
          <div class="profile-data"><img src="${avatar(0)}" alt="唱片机"/><p>“今晚不关机。”<br/><br/>乐队 · 电子 / 独立<br/>中国，南京<br/><br/><b>在线</b></p></div>
          <section class="contact-panel"><h3>与夜航电台联系</h3><div>
            <button data-launch="msn-chat" data-argument="0">✉ 发送消息</button>
            <button data-friend aria-pressed="false">＋ 加为好友</button>
            <button data-anchor="comments">✎ 写留言</button>
            <button data-launch="msn">● Messenger</button>
          </div></section>
          <section class="music-widget">
            <h3>音乐盒　/　My Music</h3>
            <div class="space-song"><button data-play aria-label="播放主页音乐">▶</button><output></output></div>
            ${[2,0,1].map(i=>`<button data-space-track="${i}">▷　${tracks[i].name}<small>${clock(tracks[i].seconds)}</small></button>`).join('')}
          </section>
          <section class="space-interests"><h3>兴趣爱好</h3><p><b>音乐</b> 老合成器、二手磁带、下过雨的马路</p><p><b>电影</b> 重庆森林、海上钢琴师</p></section>
        </aside>
        <main>
          <div class="network-banner">夜航电台是你的朋友的朋友</div>
          <section data-part="blog"><h3>最新日志</h3>
            ${journals.map(([title,copy],i)=>`<details ${i===0?'open':''}><summary>${title}<small>2007-06-${i===0?'15':'09'}</small></summary><p>${copy}</p></details>`).join('')}
            <a href="${getPostPath('msn-signature-status')}">MSN 名字后面的那行字 »</a>
          </section>
          <section data-part="photos"><h3>最近上传的照片</h3><div>${[3,17,16,19].map(i=>`<button data-picture="${i}" title="查看照片"><img src="${photo(i)}" alt="相册照片"/></button>`).join('')}</div></section>
          <section data-part="friends"><h3>我的好友　·　Top 8</h3><div>${friends.map((name,i)=>`<button data-launch="msn-chat" data-argument="${i}">${name}<img src="${avatar(i+1)}" alt=""/></button>`).join('')}</div></section>
          <section data-part="comments"><h3>好友留言</h3>
            <div class="space-comments"><p><strong>阿树</strong>　昨天那首还有没有长一点的版本？</p><p><strong>小满</strong>　好久没更新了，来踩踩。</p></div>
            <form><input aria-label="留言" placeholder="留言只保留在当前页面" required maxlength="160"/><button>留言</button></form>
          </section>
        </main>
      </div>
      <div class="space-photo" hidden><button data-hide-photo>返回相册</button><img alt="相册照片"/></div>
    </div>
  </div>`;
  const scroll=get('.space-scroll'),picture=get('.space-photo'),site=get('.space-site');
  const theme=(spaces:boolean)=>{
    site.classList.toggle('spaces-theme',spaces);
    host.title('myspace', spaces?'夜航电台 - MSN Spaces':'夜航电台 - MySpace.com');
    get('.space-url output').textContent=spaces?'http://spaces.msn.com/nightfm/':'http://www.myspace.com/nightfm';
    picture.hidden=true;get('.space-columns').hidden=false;scroll.scrollTop=0;
  };
  const refresh=()=>{
    get('[data-play]').textContent=player.playing?'Ⅱ':'▶';
    get('[data-play]').setAttribute('aria-label',player.playing?'暂停音乐':'播放主页音乐');
    const song=first&&!player.playing&&!player.audio.currentTime?tracks[2]:player.current;
    get('.space-song output').textContent=song.name+'　'+clock(player.audio.currentTime);
  };
  let first=true;
  area.addEventListener('click',e=>{
    const b=(e.target as Element).closest('button');if(!b)return;
    const d=b.dataset;
    if(d.space)theme(d.space==='spaces');
    if(d.anchor){picture.hidden=true;get('.space-columns').hidden=false;get('[data-part="'+d.anchor+'"]').scrollIntoView({block:'nearest'})}
    if(d.spaceTrack){first=false;player.play(Number(d.spaceTrack),'myspace')}
    if(d.play!==undefined){
      if(first&&!player.playing&&!player.audio.currentTime)player.play(2,'myspace');else player.toggle('myspace');
      first=false;
    }
    if(d.picture){
      get<HTMLImageElement>('.space-photo img').src=photo(Number(d.picture),true);
      get('.space-columns').hidden=true;picture.hidden=false;scroll.scrollTop=0;
    }
    if(d.hidePhoto!==undefined){picture.hidden=true;get('.space-columns').hidden=false}
    if(d.friend!==undefined){
      const added=b.getAttribute('aria-pressed')!=='true';
      b.setAttribute('aria-pressed',String(added));b.textContent=added?'✓ 已加为好友':'＋ 加为好友';
      get('.network-banner').textContent=added?'夜航电台已在你的好友列表中':'夜航电台是你的朋友的朋友';
    }
  });
  get('form').onsubmit=e=>{
    e.preventDefault();
    const input=get<HTMLInputElement>('form input');
    if(!input.value.trim())return;
    const row=document.createElement('p');row.textContent='时光访客　'+input.value;
    get('.space-comments').prepend(row);input.value='';
  };
  player.addEventListener('update',refresh);refresh();
  return {activate:value=>theme(value==='spaces'),close:()=>player.release('myspace')};
};
