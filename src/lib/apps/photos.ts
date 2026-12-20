import type { Mount } from './catalog';
import { photo, pictures } from './media';

const filters=['所有图片和视频','风景','动植物','黑白','收藏夹','2006','2007'];
export const mount:Mount = (area) => {
  let filter=0,current=0,timer=0,scale=1,angle=0;
  const favorites=new Set<number>([16,19,22,30]);
  const get=<T extends HTMLElement=HTMLElement>(s:string)=>area.querySelector<T>(s)!;
  area.innerHTML=`
   <header class="media-strip">
     <div class="media-arrows"><button title="返回照片库" aria-label="返回照片库" data-op="home"></button><button title="查看照片" aria-label="查看照片" data-op="open"></button></div>
     <button data-op="home"><i data-ui-icon="folder"></i>文件 ▾</button>
     <button data-op="open"><i data-ui-icon="pictures"></i>查看</button>
     <button data-op="print"><i data-ui-icon="print"></i>打印…</button>
     <button data-op="favorite"><i data-ui-icon="recent"></i>收藏</button>
     <button data-launch="media-center"><i data-program-icon="media-center" class="program-icon"></i>媒体中心</button>
   </header>
   <div class="photo-body">
     <aside class="media-tree">
       <details open><summary><i data-ui-icon="pictures"></i>照片库</summary><button data-filter="0">所有图片和视频</button></details>
       <details open><summary><i data-ui-icon="folder"></i>标题</summary>${filters.slice(1,5).map((v,i)=>`<button data-filter="${i+1}"><i class="photo-tag"></i>${v}</button>`).join('')}</details>
       <details open><summary><i data-ui-icon="recent"></i>拍摄日期</summary><button data-filter="5">▸ <i class="photo-calendar"></i>2006</button><button data-filter="6">▸ <i class="photo-calendar"></i>2007</button></details>
       <details open><summary>分级</summary><button class="meta-star" data-filter="4">★★★★★</button></details>
     </aside>
     <div class="picture-library">
       <div class="media-path"><button data-op="size" title="切换缩略图大小"><i data-ui-icon="views"></i> ▾</button><input type="search" aria-label="搜索照片" placeholder="搜索"></div>
       <div class="picture-grid"></div>
       <p class="photo-total"></p>
     </div>
   </div>
   <div class="photo-stage" hidden><button data-op="home">← 返回到照片库</button><img alt=""/><output></output></div>
   <footer class="transport">
     <div class="deck">
      <button data-op="size" title="缩放" aria-label="缩放">⊕</button>
      <button data-op="home" title="照片库" aria-label="照片库">▦</button>
      <button data-op="prev" data-action="prev" aria-label="上一张"></button>
      <button data-op="play" data-action="play" aria-label="播放幻灯片" title="播放幻灯片"></button>
      <button data-op="next" data-action="next" aria-label="下一张"></button>
      <button data-op="left" title="逆时针旋转" aria-label="逆时针旋转">↶</button>
      <button data-op="right" title="顺时针旋转" aria-label="顺时针旋转">↷</button>
      <button data-op="favorite" aria-label="收藏照片" title="收藏照片">☆</button>
     </div>
   </footer>`;
  const grid=get('.picture-grid'),stage=get('.photo-stage'),library=get('.photo-body');
  const search=get<HTMLInputElement>('input');
  let visible=Array.from<number>(pictures.map((_,i)=>i));
  function render(){
    const query=search.value.trim();
    visible=pictures.map((_,i)=>i).filter(i=>{
      const [id,name]=pictures[i];
      const group=[19,30,32,15].includes(id)?2:[4,2,1].includes(id)?3:1;
      return name.includes(query) && (!filter || filter===group || (filter===4&&favorites.has(id)) || (filter===5&&i<7) || (filter===6&&i>=7));
    });
    area.querySelectorAll<HTMLElement>('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.filter)===filter)));
    grid.innerHTML=`<h3>${filters[filter]}　·　${visible.length} 个项目</h3>`+visible.map(i=>{
      const [id,title]=pictures[i];
      return `<button data-picture="${i}" title="${title}"><img src="${photo(id)}" alt="${title}"/><span>${title}</span></button>`;
    }).join('');
    get('.photo-total').textContent=visible.length+' 个项目';
    if(visible.length&&!visible.includes(current))current=visible[0];
    get('.deck [data-op=favorite]').textContent=favorites.has(pictures[current][0])?'★':'☆';
  }
  function stop(){
    window.clearInterval(timer);timer=0;
    area.classList.remove('sliding');
    get('[data-op=play]').setAttribute('aria-label','播放幻灯片');
  }
  function home(){stop();stage.hidden=true;library.hidden=false;render()}
  function show(index:number){
    if(!visible.length)return;
    current=index;angle=0;scale=1;library.hidden=true;stage.hidden=false;
    const [id,title]=pictures[current];
    const img=get<HTMLImageElement>('.photo-stage img');
    img.style.transform='';img.src=photo(id,true);img.alt=title;
    get('output').textContent=title+'　'+(visible.indexOf(index)+1)+' / '+visible.length;
    get('.deck [data-op=favorite]').textContent=favorites.has(id)?'★':'☆';
  }
  function next(delta:number){if(visible.length)show(visible[(visible.indexOf(current)+delta+visible.length)%visible.length])}
  function run(){
    if(timer){stop();return}
    if(!visible.length)return;
    show(current);
    area.classList.add('sliding');
    get('[data-op=play]').setAttribute('aria-label','暂停幻灯片');
    timer=window.setInterval(()=>{if(area.offsetWidth)next(1)},3500);
  }
  area.addEventListener('click',event=>{
    const b=(event.target as Element).closest('button');if(!b)return;
    const d=b.dataset;
    if(d.filter!==undefined){filter=Number(d.filter);search.value='';home()}
    if(d.picture!==undefined)show(Number(d.picture));
    switch(d.op){
      case 'home':home();break;
      case 'open':show(current);break;
      case 'prev':next(-1);break;
      case 'next':next(1);break;
      case 'play':run();break;
      case 'print':window.print();break;
      case 'favorite':{
        const id=pictures[current][0];
        if(favorites.has(id))favorites.delete(id);else favorites.add(id);
        if(stage.hidden){filter=4;render()}else get('.deck [data-op=favorite]').textContent=favorites.has(id)?'★':'☆';
        break;
      }
      case 'size':case 'left':case 'right':
        if(d.op==='size'&&stage.hidden){grid.classList.toggle('big');break}
        if(stage.hidden)show(current);
        if(d.op==='size')scale=scale===1?1.6:1;else angle+=d.op==='left'?-90:90;
        get('.photo-stage img').style.transform='rotate('+angle+'deg) scale('+(angle%180?scale*.66:scale)+')';
    }
  });
  search.oninput=render;
  area.closest('section')!.addEventListener('keydown',e=>{
    if(e.target===search)return;
    if(e.key==='ArrowLeft')next(-1);
    if(e.key==='ArrowRight')next(1);
    if(e.key==='Escape')home();
  });
  home();
  return {activate:value=>{
    if(!value)return;
    stop();filter=0;search.value='';render();
    if(value==='slideshow')run();
    else show(Math.max(0,pictures.findIndex(([id])=>String(id)===value)));
  },close:home};
};
