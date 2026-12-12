/* 两个完整场景共用同一组控件。演示中的增改只留在当前页面。 */
(() => {
  const {icon,logo,esc,button,tool,tabs,metric,stat}=Ink;
  const {day,team,groups,projects,tasks,departments}=ExampleData;
  const $=s=>document.querySelector(s);
  const app=$('#app'),modal=$('#modal'),toast=$('#toast');
  const priorities=['高','中','低'],statuses=['待开始','进行中','已完成'];
  const scopeTabs=[['all','全部任务'],['mine','我负责的'],['part','我参与的']];
  const periods=[['day','按天'],['week','按周'],['month','按月'],['year','按年']];
  const statusOf=t=>t.progress===100?2:t.progress>0?1:0;
  const isLate=t=>t.due<day()&&statusOf(t)!==2;
  const dueText=t=>(t.due===day()?'今天':t.due.slice(5).replace('-','/'))+' '+t.time;
  const code=t=>'NX-'+t.due.slice(0,4)+'-'+String(t.id).padStart(3,'0');
  const projectMeta=t=>t.due.slice(0,4)+' · Q'+Math.ceil(Number(t.due.slice(5,7))/3);
  const dateText=()=>new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});
  // 任务总数来自示例列表，昨日对比为固定的演示数据。
  const summary=[
    ['today','今日待办',t=>t.due===day()&&statusOf(t)!==2,20,'clipboard'],
    ['active','进行中',t=>statusOf(t)===1,8,'pulse'],
    ['done','已完成',t=>statusOf(t)===2,15,'check'],
    ['late','逾期任务',isLate,-40,'alarm']
  ];
  const defaults=()=>({scope:'all',metric:'',query:'',status:'',priority:'',group:'',project:'',owner:'',sort:'default'});
  const s={...defaults(),id:4,open:true,list:false,collapsed:new Set(),read:false,span:21,period:'month',region:0};
  let filtered=[],timer,hasOverview=false,intro=true;
  const current=()=>tasks.find(t=>t.id===s.id);
  const brand='<div class="brand">'+logo+'Nexora</div>';
  const ava=(number=0)=>'<span class="avatar av'+number+'">'+['BR','乔','季','宁'][number]+'</span>';
  const navItems=[['tasks','任务管理','board'],['chart','运营概览','overview'],['panel','项目总览','projects'],['calendar','日程管理','calendar'],['team','团队协作','members'],['folder','文件归档','archive'],['book','使用指南','help'],['settings','显示设置','settings']];
  const menu=()=>navItems.map(([symbol,label,action],i)=>`<button class="nav-item ${i===0?'selected':''}" data-action="${action}" title="${label}" aria-label="${label}">${icon(symbol,17)}<span>${label}</span>${i===0?icon('right',14):''}</button>`).join('');
  const announce=msg=>{toast.textContent=msg;toast.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),2400)};
  const hintDot=()=>s.read?'':'unread';
  function board(){
    hasOverview=false;
    app.className='work';
    app.innerHTML=`
      <aside class="sidebar ink-glass">
        ${brand}<nav>${menu()}</nav>
        <div class="workspace"><div>我的工作区${tool('new','新增任务','plus','', '',16)}</div>
        <button data-action="projects">${icon('box',15)}<span>产品研发中心</span>${icon('down',14)}</button></div>
        <button data-action="profile" class="profile" aria-label="我的工作区">${ava()}<span>Brandon<small>产品经理</small></span>${icon('swap',14)}</button>
      </aside>
      <header class="work-head">
        ${tool('mobile','打开导航','list','mobile')}
        <div class="heading"><h1>任务管理</h1><p>${dateText()}<i></i>产品研发中心</p></div>
        <label class="lookup">${icon('search',16)}<input id="query" type="search" placeholder="搜索任务、项目或成员…" aria-label="搜索任务、项目或成员" value="${esc(s.query)}"><kbd>⌘ K</kbd></label>
        <div class="top-actions">${tool('notifications','通知','bell','notice '+hintDot())}${tool('mail','收件箱','mail','inbox')}
          <button class="ink-btn new" data-action="new">${icon('plus',17)}新增任务${icon('down',14)}</button>
        </div>
      </header>
      <section class="metrics" aria-label="任务统计"></section>
      <section class="kanban">
        <h2>任务看板</h2><div id="filters"></div>
        <div class="pool"><div id="groups" class="scroller"></div><ink-deck></ink-deck></div>
      </section>
      <section class="timeline ink-glass"></section>
      <aside class="detail ink-glass scroller" id="details"></aside>`;
    $('#query').oninput=e=>{s.query=e.target.value;updateBoard()};
    $('ink-deck').addEventListener('deck-change',e=>{
      s.id=e.detail.item.id;s.open=e.detail.expanded;
      const t=current();s.collapsed.delete(t.group);s.collapsed.delete(-1);
      paintList(true);paintDetails();
    });
    const draw=intro&&s.open;
    if(draw)s.open=false;
    updateBoard(true);timeline();
    if(draw)$('ink-deck').open();
    intro=false;
  }
  function updateBoard(reveal=false){
    const test=summary.find(row=>row[0]===s.metric)?.[2];
    const q=s.query.trim().toLowerCase();
    filtered=tasks.filter(t=>(!test||test(t))&&
      (s.scope==='all'||(s.scope==='mine'?t.owner===0:t.joined))&&
      ['priority','owner','group','project'].every(k=>s[k]===''||t[k]===Number(s[k]))&&
      (s.status===''||statusOf(t)===Number(s.status))&&
      (!q||[t.title,t.description,projects[t.project],groups[t.group],team[t.owner],code(t)].some(x=>x.toLowerCase().includes(q))));
    if(s.sort==='date')filtered.sort((a,b)=>(a.due+a.time).localeCompare(b.due+b.time));
    if(s.sort==='priority')filtered.sort((a,b)=>a.priority-b.priority);
    if(s.sort==='progress')filtered.sort((a,b)=>b.progress-a.progress);
    if(!filtered.some(t=>t.id===s.id)){s.id=filtered[0]?.id;s.open=false}
    $('.metrics').innerHTML=summary.map(([key,name,pred,delta,symbol])=>metric({key,name,value:tasks.filter(pred).length,delta,symbol,active:key===s.metric})).join('');
    const dirty=['priority','owner','group','project'].some(k=>s[k]!=='');
    $('#filters').innerHTML=tabs('scope',scopeTabs,s.scope)+
      '<button class="ink-btn status-btn '+(s.status!==''?'marked':'')+'" data-action="status">'+icon('status',14)+(statuses[s.status]||'状态')+icon('down',13)+'</button>'+
      '<div class="actions">'+button('filter',dirty?'已筛选':'筛选','filter',dirty?'marked':'')+button('sort','排序','sort',s.sort!=='default'?'marked':'')+tool('layout',s.list?'显示卡片':'列表视图',s.list?'layers':'list','tinted','',16)+'</div>';
    $('.pool').classList.toggle('full',s.list);
    paintList(reveal);paintDetails();
    $('ink-deck').setItems(filtered.map(t=>({...t,meta:projectMeta(t),subtitle:projects[t.project]})),Math.max(0,filtered.findIndex(t=>t.id===s.id)),s.open);
  }
  function paintList(reveal=false){
    const el=$('#groups'),saved=el.scrollTop;
    const order=s.sort==='default'?[...new Set(filtered.map(t=>t.group))]:filtered.length?[-1]:[];
    el.innerHTML=order.map(g=>{
      const rows=g<0?filtered:filtered.filter(t=>g===t.group),fold=s.collapsed.has(g);
      return `<section class="group ink-glass" style="--dot:${['#67e3b8','#74c5fc','#b6a6f9','#f8cc81'][g]||'#a6ffce'}">
        <button class="group-label" data-action="collapse" data-value="${g}" aria-expanded="${!fold}"><i></i>${g>=0?groups[g]:{date:'截止时间',priority:'优先级',progress:'完成进度'}[s.sort]} <small>${rows.length}</small>${icon('down',13)}</button>
        ${fold?'':rows.map(t=>`<button class="task-row ${t.id===s.id?'chosen':''}" data-action="pick" data-value="${t.id}" title="${esc(t.title)}">
          <small><span class="long-id">${code(t)}</span><span class="short-id">NX-${String(t.id).padStart(3,'0')}</span></small><span>${esc(t.title)}</span><em class="level l${t.priority}">${priorities[t.priority]}</em>
          <small class="owner-col">${team[t.owner]}</small><small class="progress-col">${t.progress}%</small><time class="${isLate(t)?'late':''}">${t.progress===100?'已完成':dueText(t)}</time></button>`).join('')}
      </section>`;
    }).join('')||'<div class="empty">没有匹配的任务'+button('reset','清除筛选','undo')+'</div>';
    el.scrollTop=saved;
    const row=el.querySelector('.chosen');
    if(reveal&&row){
      const a=el.getBoundingClientRect(),b=row.getBoundingClientRect();
      if(b.bottom>a.bottom||b.top<a.top)el.scrollTop+=b.top-a.top-a.height*.36;
    }
  }
  function advice(t){
    if(t.progress===100)return ['将交付物归档到「'+projects[t.project]+'」','把本次经验整理成团队检查清单'];
    if(isLate(t))return ['尽快和'+team[t.owner]+'确认当前阻塞点','重新评估剩余工作并调整截止时间'];
    return [
      ['对照上次记录，核对需求变更','提前确认验收标准和负责人'],
      ['同步最新原型，标出有争议的流程','邀请研发评估交互方案的实现成本'],
      ['列出联调前需要确认的接口','为关键流程补上异常情况测试'],
      ['优先核验高风险场景','记录复现步骤并附上测试环境']
    ][t.group];
  }
  function detailBody(t){
    const row=(name,value)=>'<div><dt>'+name+'</dt><dd>'+value+'</dd></div>';
    return `<div class="desc"><small>${code(t)}</small>
      <h3>${esc(t.title)}<em class="level l${t.priority}">${priorities[t.priority]}优先级</em></h3><p>${esc(t.description)}</p></div>
      <dl class="fields">
        ${row('负责人',ava(t.owner)+team[t.owner])}
        ${row('所属项目',icon('folder',14)+projects[t.project])}
        ${row('截止时间',icon('calendar',14)+t.due+' '+t.time)}
        ${row('当前状态','<i class="bullet '+(isLate(t)?'danger':'')+'"></i>'+(isLate(t)?'已逾期':statuses[statusOf(t)]))}
        ${row('优先级','<i class="bullet rank'+t.priority+'"></i>'+priorities[t.priority])}
        ${row('标签','<span class="tag">'+groups[t.group]+'</span><span class="tag">'+(t.joined?'我参与的':t.owner===0?'我负责的':'团队任务')+'</span>')}
      </dl>
      <section class="advice ink-glass"><b>AI 助手建议</b><ul>${advice(t).map(x=>'<li>'+x+'</li>').join('')}</ul>${button('advice','查看建议详情')}</section>
      <div class="edit-bar">${button('edit','编辑任务','edit','',t.id,14)}${button('toggle',t.progress===100?'重新打开':'完成任务',t.progress===100?'undo':'check','green',t.id,15)}${tool('more','更多操作','more','tinted')}</div>`;
  }
  function paintDetails(){
    const t=current(),panel=$('#details');
    panel.innerHTML='<h2>'+icon('spark',19)+'智能详情'+(t?tool('expand','展开详情','expand','','',15):'')+'</h2>'+(t?detailBody(t):'<div class="empty">选择任务查看详情</div>');
    panel.scrollTop=0;
  }
  function timeline(){
    const count=s.span,start=-Math.floor(count*.32);
    const dates=Array.from({length:count},(_,i)=>day(start+i));
    const ranges=[[0,.29],[.22,.52],[.38,.8],[.72,.995]];
    const label=x=>x.slice(5).replace('-','.');
    const bars=ranges.map(([a,b],g)=>{
      const l=Math.round(a*(count-1)),r=Math.round(b*(count-1));
      return `<span class="gname">${groups[g]}</span><div class="track"><button class="bar ${g===2?'lit':''}" data-action="group" data-value="${g}" style="left:${100*l/count}%;width:${100*(r-l+1)/count}%">${groups[g]}<span>　${label(dates[l])} – ${label(dates[r])}</span></button></div>`;
    }).join('');
    $('.timeline').innerHTML=`<div class="tl-top"><h2>项目时间线</h2>${icon('calendar',14)}${day().slice(0,7).replace('-',' 年 ')} 月
      <button data-action="range">${count===7?'一周':'三周'}${icon('down',13)}</button><button data-action="today">今天</button></div>
      <div class="tl-grid"><span></span><div class="dates">${dates.map(date=>'<small class="'+(date===day()?'now':'')+'">'+Number(date.slice(-2))+'</small>').join('')}</div>${bars}</div>`;
  }
  const regions=['西北区','华东区','华南区','华北区'];
  const ratios=[1,1.84,.87,1.25];
  const totals=ratios.map(r=>12850.76*r);
  const zoneDepts=()=>departments.map((d,i)=>{
    const change=records.filter(r=>r.region===s.region&&r.dept===i).reduce((n,r)=>n+r.amount,0);
    const base=d.amount*ratios[s.region];
    return {...d,amount:base+change,delta:100*((base+change)*(1+d.delta/100)/base-1)};
  });
  const indexDelta=()=>100*(totals[s.region]*1.0098/(12850.76*ratios[s.region])-1);
  function overview(){
    hasOverview=true;
    app.className='overview';
    app.innerHTML=`
      <div class="orbit" aria-hidden="true"></div>
      <header class="op-head">${brand}
        <nav>${button('board','任务管理','tasks','return')}${tool('opSearch','搜索部门','search','tinted')}${tool('history','收支记录','wallet','tinted')}${tool('projects','项目总览','grid','tinted')}${tool('mail','收件箱','mail','tinted')}${tool('help','使用指南','layers','tinted')}</nav>
        <div class="op-user"><button class="ink-btn zone" data-action="zone"><i>♦</i>${regions[s.region]}${icon('down',16)}</button>${tool('notifications','通知','bell','tinted notice '+hintDot())}<button data-action="profile" aria-label="我的工作区">${ava()}</button></div>
      </header>
      <section class="summary"><h2>总运营指数</h2>
        <div><strong>${totals[s.region].toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong><span class="ink-delta ${indexDelta()<0?'neg':''}">${icon('up',15)}${indexDelta()>0?'+':''}${indexDelta().toFixed(2)}% <span>昨日</span></span></div>
        <div class="quick">${[['新增','wallet'],['收益','coins'],['回收','money'],['释放','box']].map(([label,sym],i)=>`<button class="ink-btn ${i?'':'primary'}" data-action="record" data-value="${i}"><span>${icon(sym,21)}</span>${label}</button>`).join('')}</div>
      </section>
      <div class="op-chart ink-glass">
        <div><h2>组合概览</h2>${tabs('period',periods,s.period)}${tool('bigChart','放大图表','arrow','orb')}</div>
        <ink-chart first-label="总支出" second-label="总收入" period="${s.period}"></ink-chart>
      </div>
      <div class="dept-title"><h2>各部门统计</h2><button data-action="departments">查看全部${icon('next',18)}</button></div>
      <div class="dept-grid">${zoneDepts().map(stat).join('')}</div>
      ${tool('opAdvice','查看运营摘要','spark','op-spark','',24)}`;
  }

  /* 通过同一个原生对话框管理焦点、Esc 和背景隔离。 */
  function show(title,body,cls=''){
    modal.className='ink-glass '+cls;
    modal.innerHTML='<div class="modal-title"><h2>'+esc(title)+'</h2>'+tool('close','关闭','x','tinted')+'</div>'+body;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    modal.querySelector('[autofocus]')?.focus();
  }
  function choices(title,action,arr,active){
    show(title,'<div class="choices">'+arr.map(([v,label])=>'<button data-action="'+action+'" data-value="'+esc(v)+'">'+esc(label)+icon(String(v)===String(active)?'check':'right',17)+'</button>').join('')+'</div>');
  }
  const options=arr=>arr.map((name,i)=>[i,name]);
  function field(key,label,arr,value,empty=false){
    return '<label>'+label+'<select name="'+key+'">'+(empty?'<option value="">全部</option>':'')+arr.map((x,i)=>'<option value="'+i+'" '+(String(value)===String(i)?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>';
  }
  function form(title,fields,submit,onSave,reset=false){
    show(title,'<form>'+fields+'<div class="save">'+button(reset?'reset':'close',reset?'清除筛选':'取消')+'<button class="ink-btn primary" type="submit">'+submit+'</button></div></form>');
    const el=modal.querySelector('form');
    el.onsubmit=e=>{
      e.preventDefault();
      const data=Object.fromEntries(new FormData(el));
      if(data.title!=null&&!data.title.trim()){el.elements.title.focus();return}
      modal.close();onSave(data);
    };
  }
  const filters=()=>form('筛选任务',field('group','阶段',groups,s.group,true)+field('priority','优先级',priorities,s.priority,true)+field('owner','负责人',team,s.owner,true)+field('project','项目',projects,s.project,true),'应用筛选',data=>{Object.assign(s,data);updateBoard(true)},true);
  function editor(id){
    const old=tasks.find(t=>t.id===id);
    const t=old||{title:'',description:'',group:0,project:0,priority:1,owner:0,due:day(),time:'18:00',progress:0};
    form(old?'编辑任务':'新增任务',`
      <label class="wide">任务名称<input name="title" required maxlength="32" autofocus placeholder="例如，项目评审会" value="${esc(t.title)}"></label>
      ${field('project','所属项目',projects,t.project)}${field('owner','负责人',team,t.owner)}
      ${field('group','阶段',groups,t.group)}${field('priority','优先级',priorities,t.priority)}
      <label>截止日期<input name="due" type="date" required value="${esc(t.due)}"></label>
      <label>截止时间<input name="time" type="time" required value="${esc(t.time)}"></label>
      <label class="wide">完成进度（%）<input name="progress" type="number" required min="0" max="100" value="${t.progress}"></label>
      <label class="wide">任务说明<textarea name="description" rows="2" maxlength="150">${esc(t.description)}</textarea></label>`,old?'保存修改':'创建任务',data=>{
      for(const key of ['priority','owner','project','group','progress'])data[key]=Number(data[key]);
      data.title=data.title.trim();
      if(old){
        if(data.progress===100&&old.progress!==100)old.before=old.progress;
        if(data.owner===0)old.joined=false;
        Object.assign(old,data);
      }
      else {const item={...data,id:1+Math.max(...tasks.map(x=>x.id)),members:1,joined:data.owner!==0};tasks.unshift(item);s.id=item.id}
      pick(s.id,true);announce(old?'修改已保存':'任务已创建');
    });
  }
  function pick(id,clear=false){
    if(clear||hasOverview)Object.assign(s,defaults());
    s.id=Number(id);s.open=true;s.collapsed.delete(current().group);s.collapsed.delete(-1);
    if(hasOverview)location.hash='tasks';
    else if(clear)board();
    else if(s.list){paintList();paintDetails();$('ink-deck').setItems(filtered.map(t=>({...t,meta:projectMeta(t),subtitle:projects[t.project]})),filtered.findIndex(t=>t.id===s.id),true)}
    else $('ink-deck').select(filtered.findIndex(t=>t.id===s.id),true);
  }
  function limitBy(key,v){
    Object.assign(s,defaults());s[key]=v;s.collapsed.clear();
    if(hasOverview)location.hash='tasks';else board();
  }
  const records=[];
  function record(kind){
    const action=['新增','收益','回收','释放'][kind];
    form('登记'+action,field('dept','部门',departments.map(d=>d.title),0)+'<label>数值<input type="number" min="0.01" max="99999" required step="0.01" name="value" autofocus></label><p class="wide">此操作只更新当前页面的演示数据。</p>','登记',data=>{
      const amount=Number(data.value)*(kind>1?-1:1);
      records.unshift({dept:+data.dept,amount,action,region:s.region});
      totals[s.region]+=amount;
      overview();announce('已登记'+action);
    });
  }
  function lookup(){
    show('搜索部门','<form><input type="search" class="wide" aria-label="部门名称" placeholder="输入部门名称" autofocus></form><div class="choices"></div>');
    const input=modal.querySelector('input'),list=modal.querySelector('.choices');
    input.oninput=()=>{list.innerHTML=zoneDepts().map((d,i)=>d.title.includes(input.value.trim())?button('dept',d.title+'　'+d.amount.toFixed(2),'arrow','',i):'').join('')||'<p>没有匹配的部门</p>'};
    input.oninput();modal.querySelector('form').onsubmit=e=>{e.preventDefault();list.querySelector('button')?.click()};
  }
  function changePeriod(value){
    s.period=value;
    document.querySelectorAll('ink-chart').forEach(el=>el.setAttribute('period',value));
    document.querySelectorAll('[data-action="period"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===value));
  }
  function messages(name,arr){
    show(name,'<div class="choices">'+arr.map(t=>'<button data-action="jump" data-value="'+t.id+'">'+esc(t.title)+'<small>'+dueText(t)+'</small>'+icon('right',14)+'</button>').join('')+'</div>');
  }
  const actions={
    close:()=>modal.close(),
    mobile:()=>show('Nexora',menu()),
    board:()=>{if(hasOverview)location.hash='tasks';else actions.reset()},
    overview:()=>location.hash='overview',
    reset:()=>{Object.assign(s,defaults());s.collapsed.clear();board()},
    scope:v=>{s.scope=v;updateBoard(true)},
    metric:v=>{s.metric=s.metric===v?'':v;s.status='';updateBoard(true)},
    status:()=>choices('任务状态','setStatus',[['','全部状态'],...options(statuses)],s.status),
    setStatus:v=>{s.status=v;s.metric='';updateBoard(true)},
    sort:()=>choices('排序方式','setSort',[['default','默认顺序'],['date','截止时间从近到远'],['priority','优先级从高到低'],['progress','完成进度从高到低']],s.sort),
    setSort:v=>{s.sort=v;updateBoard(true)},filter:filters,
    layout:()=>{s.list=!s.list;updateBoard(true)},
    pick:v=>pick(v),jump:v=>pick(v,true),collapse:v=>{s.collapsed.has(+v)?s.collapsed.delete(+v):s.collapsed.add(+v);paintList()},
    group:v=>limitBy('group',s.group===v?'':v),
    today:()=>limitBy('metric','today'),range:()=>{s.span=s.span===21?7:21;timeline()},
    toggle:v=>{const t=tasks.find(x=>x.id===+v);if(t.progress===100)t.progress=t.before??0;else{t.before=t.progress;t.progress=100}
      updateBoard(true);announce(t.progress===100?'任务已完成':'任务已重新打开')},
    expand:()=>show('任务详情',detailBody(current()),'expanded'),
    advice:()=>{const t=current();show('建议详情','<div class="copy"><h3>'+esc(t.title)+'</h3><ul>'+advice(t).map(x=>'<li>'+x+'</li>').join('')+'</ul><p>负责人为 '+team[t.owner]+'，当前完成 '+t.progress+'%。建议在 '+dueText(t)+' 前同步最新进展。</p><small>根据本地任务状态生成的示例建议</small></div>'+button('edit','更新任务','edit','green',t.id))},
    more:()=>show('更多操作','<div class="choices">'+button('expand','展开详情','expand')+button('duplicate','复制为新任务','copy')+button('owner','查看同一负责人任务','team','',current().owner)+'</div>'),
    duplicate:()=>{const t={...current(),title:current().title.slice(0,27)+' · 副本',id:1+Math.max(...tasks.map(x=>x.id)),progress:0};tasks.unshift(t);pick(t.id,true);announce('已复制任务')},
    new:()=>editor(),edit:v=>editor(+v),
    projects:()=>choices('项目总览','project',projects.map((p,i)=>[i,p+'　'+tasks.filter(t=>t.project===i).length+' 项']),s.project),
    project:v=>limitBy('project',v),
    members:()=>choices('团队协作','owner',team.map((p,i)=>[i,p+'　'+tasks.filter(t=>t.owner===i).length+' 项']),s.owner),
    owner:v=>limitBy('owner',v),
    calendar:()=>messages('近期日程',tasks.filter(t=>t.progress<100).sort((a,b)=>(a.due+a.time).localeCompare(b.due+b.time))),
    archive:()=>messages('已完成归档',tasks.filter(t=>t.progress===100)),
    notifications:()=>{s.read=true;document.querySelectorAll('.unread').forEach(el=>el.classList.remove('unread'));messages('待办提醒',tasks.filter(t=>t.due<=day()&&t.progress<100))},
    mail:()=>messages('收件箱 · 我参与的任务',tasks.filter(t=>t.joined)),
    profile:()=>show('我的工作区','<div class="copy"><h3>Brandon　产品经理</h3><p>产品研发中心 · '+tasks.filter(t=>t.owner===0).length+' 项负责的任务</p></div>'+button('owner','查看任务','tasks','green',0)),
    help:()=>show('操作指南','<div class="copy"><h3>横向卡片</h3><p>左右拖动或滚动切换任务。单击、轻触或向上拖出卡片，下拉或再次点击放回。</p><p>聚焦卡片区后，用 ← → 切换，↑ 或回车抽出，↓ 或 Esc 放回。按 ⌘ K / Ctrl K 搜索。</p><h3>运营概览</h3><p>点击周期切换折线，用指针或键盘查看数值。点击图例可隐藏一条线。</p><p>数据和建议均为本地示例，刷新恢复初始状态。</p></div>'),
    settings:()=>show('显示设置','<div class="choices">'+button('frame',document.body.classList.contains('flat')?'显示浅色背景':'使用纯黑背景','panel')+button('layout',s.list?'使用立体卡片':'使用任务列表','layers')+'</div>'),
    frame:()=>document.body.classList.toggle('flat'),
    period:changePeriod,
    bigChart:()=>show('组合概览',tabs('period',periods,s.period)+'<ink-chart first-label="总支出" second-label="总收入" period="'+s.period+'"></ink-chart>','large-chart'),
    zone:()=>choices('选择区域','setZone',options(regions),s.region),
    setZone:v=>{s.region=+v;overview()},
    opSearch:lookup,record:v=>record(+v),
    history:()=>{const history=records.filter(r=>r.region===s.region);show('收支记录 · '+regions[s.region],'<div class="copy">'+(history.map(r=>'<p>'+departments[r.dept].title+' · '+r.action+'　'+r.amount.toFixed(2)+'</p>').join('')||'<p>本次体验还没有收支记录。</p>')+'</div>'+button('record','新增记录','plus','green',0))},
    dept:v=>{const d=zoneDepts()[v];show(d.title+' · '+regions[s.region],'<div class="copy"><h2>'+d.amount.toFixed(2)+'</h2><p>较昨日'+(d.delta>0?'上升':'下降')+Math.abs(d.delta)+'%</p></div>'+button('departments','全部部门','grid'))},
    departments:()=>choices('各部门统计 · '+regions[s.region],'dept',zoneDepts().map((d,i)=>[i,d.title+'　'+d.amount.toFixed(2)])),
    opAdvice:()=>show('运营摘要','<div class="copy"><p>'+regions[s.region]+'今日总运营指数为 '+totals[s.region].toFixed(2)+'。四个部门中有 '+zoneDepts().filter(d=>d.delta>0).length+' 个部门较昨日增长。</p></div>'+button('departments','查看各部门','next','green'))
  };
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-action]');if(!el)return;
    if(modal.open&&el.dataset.action!=='period')modal.close();
    actions[el.dataset.action]?.(el.dataset.value);
  });
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  });
  document.addEventListener('keydown',e=>{
    if(modal.open)return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();if(hasOverview)lookup();else $('#query').focus();
    }else if(e.key==='Escape'&&!hasOverview&&s.open)$('ink-deck').close();
  });
  function route(){if(modal.open)modal.close();if(location.hash==='#overview')overview();else board()}
  window.addEventListener('hashchange',route);route();
})();
