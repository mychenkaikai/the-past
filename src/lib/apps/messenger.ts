import type { Mount } from './catalog';
import { asset, avatar, escapeText } from './media';
import { readLocal } from '../desktop-profiles';
import { getPostPath } from '../routes';

const people = [
  ['小满','在线','等我把这首歌听完','发你的歌收到了吗？','第二首，戴耳机听。','你也喜欢那个前奏啊，我倒回去听了好几遍。'],
  ['许同学','在线','又把自动回复当真了','明天图书馆见？','老位置，三楼靠窗。','那我先过去占个座。'],
  ['阿树','离开','去琴房了','新弦有点紧，得弹两天。','等我练好了录一段给你。','刚才去调弦了。'],
  ['夏天的尾巴','在线','手写板终于装好了','看我新画的头像。','是不是比上次好一点？','哈哈，明天给你也画一个。'],
  ['木卫二','忙碌','赶稿中，勿振','还差一张图。','先别给我发大文件啊。','晚点回你。'],
  ['七号公路','离开','骑车去了','那天的照片整理好了。','放在共享空间的相册里了。','我一会儿上线。'],
  ['林小北','在线','键盘又坏了','空格键卡住了。','上回那杯可乐惹的祸。','好在回车键还能用。'],
  ['兔子先生','脱机','下周见','周末回老家啦。','下周再聊。',''],
  ['雨声','脱机','听见海浪','相机的电池没电了。','明天再传照片。',''],
];
const groups=[['同学',[0,1,2,3]],['朋友',[4,5,6]],['脱机',[7,8]]] as const;
const presence=['在线','离开','忙碌','隐身'];
const emotions=['微笑','大笑','眨眼','惊讶','难过','爱心','星星','咖啡','蛋糕','小猫','天使'];
const emote=(i:number)=>`<i class="emoticon" role="img" aria-label="${emotions[i]}" style="--em:${i}"></i>`;
const icon=(i:number)=>`<i class="im-tool" aria-hidden="true" style="--ix:${i%8};--iy:${Math.floor(i/8)}"></i>`;
const user=(i:number)=>`<span class="im-picture"><img src="${avatar(i)}" alt=""/></span>`;
const history:Map<number,string[]>=new Map();
let personal='等一首歌下完。';
export const contacts:Mount = (area,host) => {
  area.innerHTML=`
  <div class="msn-profile">
    <div class="msn-brand"><strong>msn</strong><i></i>Messenger</div>
    <div class="im-me">
      <button data-launch="myspace" data-argument="spaces" title="我的共享空间">${user(0)}</button>
      <div><div class="im-name"><b>时光访客</b>
        <select aria-label="我的状态">${presence.map(state=>`<option>(${state})</option>`).join('')}</select></div>
        <input class="im-note" maxlength="48" value="${personal}" aria-label="个人消息" title="点击修改个人消息"/>
      </div>
    </div>
    <div class="im-links">
      <a href="${getPostPath('email-attachments-first-files')}" title="收件箱里的回形针">${icon(10)}<span> (0)</span></a>
      <button data-launch="myspace" data-argument="spaces" title="我的共享空间">${icon(3)}<span>我的共享空间</span></button>
      <button data-launch="myspace" title="MySpace">${icon(17)}<span>MySpace</span></button>
      <button data-launch="player" class="live-tool" title="打开 Windows Media Player">${icon(1)}</button>
      <button class="live-tool" data-im-accent title="更改颜色">${icon(12)}</button>
    </div>
  </div>
  <div class="im-search"><input aria-label="查找联系人" type="search" placeholder="查找联系人…"><button data-im-new title="选择联系人开始聊天">${icon(8)}</button><button data-fold title="折叠或展开全部组">${icon(9)}</button></div>
  <div class="im-list">
    <aside>
      <button data-im-new title="联系人">${icon(17)}</button><button data-first title="聊天">${emote(1)}</button>
      <button data-launch="myspace" data-argument="spaces" title="共享空间">${icon(3)}</button>
      <button data-launch="myspace" title="MySpace">${emote(5)}</button>
      <a href="${getPostPath('msn-signature-status')}" title="MSN 今日焦点">${icon(11)}</a>
    </aside>
    <div class="im-groups">
      ${groups.map(([name,ids])=>`<details open><summary>${name} (${ids.filter(i=>people[i][1]!=='脱机').length}/${ids.length})</summary>
        ${ids.map(i=>{
          const [who,state,msg]=people[i];
          return `<button class="im-contact" data-person="${i}" title="${who} · ${state}"><i class="im-presence" style="--state:${Math.max(0,['在线','离开','忙碌','脱机'].indexOf(state))}"></i><span>${who}${i===0?' '+emote(0):''} <small>${state==='在线'?'':'('+state+') '}－ ${msg}</small></span></button>`
        }).join('')}</details>`).join('')}
      <p hidden>未找到联系人</p>
    </div>
  </div>
  <div class="im-footer">
    <a href="${getPostPath('msn-signature-status')}" title="读一读《MSN 名字后面的那行字》"><span>msn <strong>Messenger</strong><small>和老朋友再聊两句</small></span></a>
    <button data-site-search-trigger>搜索文章…<i></i></button>
  </div>`;
  const find=area.querySelector<HTMLInputElement>('[type=search]')!;
  const note=area.querySelector<HTMLInputElement>('.im-note')!;
  const all=[...area.querySelectorAll('details')];
  note.oninput=()=>personal=note.value;
  note.onkeydown=e=>{if(e.key==='Enter')note.blur()};
  find.oninput=()=>{
    for(const item of area.querySelectorAll<HTMLElement>('[data-person]'))item.hidden=!item.textContent?.includes(find.value.trim());
    for(const group of all){
      group.hidden=!group.querySelector('[data-person]:not([hidden])');
      if(find.value)group.open=true;
    }
    area.querySelector('p')!.hidden=all.some(g=>!g.hidden);
  };
  const first=()=>area.querySelector<HTMLButtonElement>('[data-person]:not([hidden])')?.click();
  find.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)first()};
  area.addEventListener('click',event=>{
    const b=(event.target as Element).closest('button');if(!b)return;
    if(b.dataset.person)host.open('msn-chat',b.dataset.person);
    if(b.hasAttribute('data-fold')){const open=all.some(g=>!g.open);all.forEach(g=>g.open=open)}
    if(b.hasAttribute('data-im-new'))find.focus();
    if(b.hasAttribute('data-first'))first();
    if(b.hasAttribute('data-im-accent'))area.classList.toggle('im-purple');
  });
  return {};
};

export const chat:Mount = (area,host) => {
  let index=0;
  area.innerHTML=`<div class="im-chat-head">
    <div><span class="im-to"></span><small></small></div>
    <button data-launch="player" class="share-music" title="打开媒体播放器">${icon(1)}音乐</button>
    <button data-launch="photos" class="vista-only" title="打开照片库">${icon(23)}照片</button>
    <button data-launch="myspace" data-argument="spaces">${icon(3)}共享空间</button>
    <button data-launch="myspace">${icon(17)}MySpace</button>
  </div>
  <div class="im-chat">
    <div class="im-thread" role="log" aria-live="polite"></div>
    <div class="im-other"></div>
    <form>
      <div class="im-tools"><button type="button" data-font aria-label="切换字体粗细">${icon(19)}</button>
        <button type="button" data-faces title="选择表情" aria-label="选择表情">${emote(0)} ▾</button>
        <button type="button" data-nudge title="发送窗口抖动">${icon(7)}<span>振动窗口</span></button>
      </div>
      <div class="face-picker" hidden>${emotions.map((e,i)=>`<button type="button" data-emoji="${i}" title="${e}">${emote(i)}</button>`).join('')}</div>
      <textarea aria-label="消息" placeholder="输入消息" maxlength="400"></textarea>
      <button class="im-send" type="submit">发送</button>
    </form>
    <div class="im-self">${user(0)}</div>
  </div>
  <p class="im-local">模拟对话 · 只在当前页面显示</p>`;
  const thread=area.querySelector<HTMLElement>('.im-thread')!;
  const textarea=area.querySelector('textarea')!;
  const picker=area.querySelector<HTMLElement>('.face-picker')!;
  const render=()=>{
    const [who,state,signature,first,second]=people[index];
    host.title('msn-chat',who+' - 对话');
    area.querySelector('.im-to')!.textContent=who+'　('+state+')';
    area.querySelector('small')!.textContent=signature;
    area.querySelector('.im-other')!.innerHTML=user(index+1);
    thread.innerHTML=`<div class="im-hint">${icon(18)} ${state==='脱机'?'对方当前处于脱机状态。':'请不要在对话中透露密码或银行卡号。'}</div>
      <p>${who} 说：</p><div>${first}</div><div>${second} ${emote(2)}</div>`+(history.get(index)||[]).join('');
    thread.scrollTop=thread.scrollHeight;
  };
  const append=(line:string,id=index)=>{
    const messages=history.get(id)||[];
    messages.push(line);history.set(id,messages.slice(-80));
    if(id===index)render();
  };
  const send=(text:string)=>{
    const id=index, person=people[id];
    const message=escapeText(text).replace(/\[表情(\d{1,2})\]/g,(all,n)=>Number(n)<emotions.length?emote(Number(n)):all);
    append(`<p>时光访客 说：</p><div class="im-typed ${textarea.className}">${message}</div>`);
    textarea.value='';textarea.focus();picker.hidden=true;
    if(person[1]==='在线'&&(history.get(id)?.length||0)===1){
      window.setTimeout(()=>append(`<p>${person[0]} 说：</p><div>${person[5]} ${emote(0)}</div>`,id),880);
    }
  };
  area.querySelector('form')!.onsubmit=e=>{e.preventDefault();if(textarea.value.trim())send(textarea.value.trim())};
  textarea.onkeydown=e=>{
    if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();textarea.form!.requestSubmit()}
  };
  area.addEventListener('click',e=>{
    const b=(e.target as Element).closest('button');if(!b)return;
    if(b.hasAttribute('data-font'))textarea.classList.toggle('strong');
    if(b.hasAttribute('data-faces'))picker.hidden=!picker.hidden;
    if(b.dataset.emoji){
      textarea.setRangeText('[表情'+b.dataset.emoji+']',textarea.selectionStart,textarea.selectionEnd,'end');
      picker.hidden=true;textarea.focus();
    }
    if(b.hasAttribute('data-nudge')){
      const frame=area.closest<HTMLElement>('[data-window]')!;
      if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&!host.root.classList.contains('motion-off')){
        frame.animate([0,-6,7,-5,8,-6,3,0].map((x,i)=>({transform:'translate('+x+'px,'+(i%2?-x:x/2)+'px)'})),{duration:350});
      }
      const sound=new Audio(asset('nudge.mp3'));
      sound.volume=Math.max(0,Math.min(1,Number(readLocal('bgm_volume')??.5)||0));
      void sound.play().catch(()=>{});
      append('<hr/><p>你发送了一个窗口抖动。</p>');
    }
  });
  return {activate:value=>{if(value!==undefined){index=Number(value);textarea.value=''}render();textarea.focus()}};
};
