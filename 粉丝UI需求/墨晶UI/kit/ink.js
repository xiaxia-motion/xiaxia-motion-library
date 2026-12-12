/* 墨晶 UI 的基础控件和矢量图标。所有可变文字默认转义。 */
(() => {
  const paths={
    tasks:'M12 22 3 17V7l9-5 9 5v10z M8 12l3 3 5-6',
    layers:'M3 7l9-5 9 5-9 5z M3 12l9 5 9-5M3 17l9 5 9-5',
    panel:'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM3 9h18M9 9v12M6 6h.1M9 6h.1',
    folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 11h18',
    calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2',
    team:'M15 21v-1q0-6-6-6t-6 6v1 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 4a3.5 3.5 0 0 1 0 7m1 3q4 1 4 6',
    chart:'M3.5 12a8.5 8.5 0 1 0 8.5-8.5v8.5zM8.5 3.5a8 8 0 0 0-5 5h5zM12 12l5 6',
    book:'M6 3h13v18H6q-2 0-2-2V5q0-2 2-2z M5 17h14 M8 7h7M8 11h5',
    settings:'M10 2h4l.7 2.7 2.1 1.2 2.7-.7 2 3.5-2 2v2.6l2 2-2 3.5-2.7-.7-2.1 1.2L14 22h-4l-.7-2.7-2.1-1.2-2.7.7-2-3.5 2-2v-2.6l-2-2 2-3.5 2.7.7 2.1-1.2z M15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0',
    down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',
    next:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7-7-7 7 7 7',arrow:'M5 19 19 5M6 5h13v13',
    search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
    mail:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2z M3 7l9 7 9-7',
    bell:'M6 9a6 6 0 0 1 12 0c0 6 3 5 3 8H3c0-3 3-2 3-8M10 20q2 2.5 4 0',
    plus:'M4 12h16M12 4v16',x:'M6 6l12 12M6 18 18 6',check:'m4 13 5 5 11-12',
    clipboard:'M8 5H6q-2 0-2 2v13q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-2M9 3h6q1 0 1 1v2q0 1-1 1H9q-1 0-1-1V4q0-1 1-1zM8 12h8m-8 4h5',
    pulse:'M2 13h4l4-9 5 16 3-9h4',alarm:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 7v6m0 4v-.5',
    status:'M5 4h14q1 0 1 1v14q0 1-1 1H5q-1 0-1-1V5q0-1 1-1z M9 11a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 17l-2-3',
    filter:'M3 6h18M6 12h12M9 18h6',sort:'M8 21V3m-4 4 4-4 4 4m4-4v18m-4-4 4 4 4-4',
    list:'M4 5h16M4 12h16m-16 7h16',grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
    edit:'m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z M14 6l4 4 M12 21h9',
    expand:'M4 10V4h6M14 4h6v6m0 4v6h-6m-4 0H4v-6',
    home:'m3 10 9-7 9 7-1.5 10H15v-6H9v6H4.5z',wallet:'M18 5V3L5 5q-2 .4-2 3v10q0 2 2 2h14q2 0 2-2V9q0-2-2-2H4m17 4h-6q-2 0-2 2v1q0 2 2 2h6m-4-2.5h.1',
    money:'M21 12a9 9 0 1 1-9-9m3 0h6v6m0-6-8 8m-4 0 3 3 3-3m-3 3v4m-3-3h6',
    coins:'M11 14A6 6 0 1 1 14 9 M22 15a7 7 0 1 1-14 0 7 7 0 1 1 14 0M17 12h-3a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3h-3m2-7v1m0 6v1',
    box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5m-9 5v10M7 5l9 5',
    up:'M12 20V4m-6 6 6-6 6 6',more:'M4 12h.1m7.9 0h.1m7.9 0h.1',undo:'M4 4v7h7M4 11a8 8 0 1 1 1 6',
    swap:'M3 8h18l-5-5m5 13H3l5 5',copy:'M8 8h13v13H8zM4 16H3V3h13v1'
  };
  const esc = v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  const icon=(name,size=18)=>{
    const body=name==='spark'?'<path fill="currentColor" stroke="none" d="M10 3Q11 12 19 13Q11 14 10 23Q9 14 1 13Q9 12 10 3M19 0Q19.4 5 24 5.5Q19.4 6 19 11Q18.5 6 14 5.5Q18.5 5 19 0M4 1Q4 4 7 4Q4 4.2 4 7Q4 4.3 1 4Q4 4 4 1"/>':'<path d="'+(paths[name]||'')+'"/>';
    return '<svg class="ik" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(name==='more'?3.2:1.65)+'" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
  };
  const logo='<svg width="38" height="38" aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.65"><circle cx="20" cy="20" r="18"/><path d="M19 8c-13 3-14 19-1 24m4-24c13 4 12 21-1 24M19 13l6 5v5l-5 4-6-5v-5z"/><circle cx="34" cy="6" r="3" fill="#aafbd6" stroke="#0a1110"/></svg>';
  const button=(action,label,symbol,cls='',value='',size=17)=>'<button type="button" class="ink-btn '+cls+'" data-action="'+action+'" data-value="'+esc(value)+'">'+(symbol?icon(symbol,size):'')+esc(label)+'</button>';
  const tool=(action,label,symbol,cls='',value='',size=18)=>'<button type="button" class="ink-tool '+cls+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" data-action="'+action+'" data-value="'+esc(value)+'">'+icon(symbol,size)+'</button>';
  function tabs(action,options,active){
    return '<div class="ink-tabs" role="group">'+options.map(([v,label])=>'<button type="button" data-action="'+action+'" data-value="'+esc(v)+'" aria-pressed="'+(String(v)===String(active))+'">'+esc(label)+'</button>').join('')+'</div>';
  }
  function metric({key,name,value,delta,symbol,active=false}){
    return `<button type="button" class="ink-glass ink-metric ${delta<0?'negative':''}" aria-pressed="${active}" data-action="metric" data-value="${esc(key)}">
      <span class="orb">${icon(symbol,24)}</span><span class="metric-name">${esc(name)}</span>
      <span class="metric-value">${esc(value)}<small>项任务</small></span>
      <span class="metric-delta">较昨日 <b>${icon('up',12)}${Math.abs(delta)}%</b></span>
      <i class="filament"></i></button>`;
  }
  function stat({symbol,title,amount,delta,color},i){
    const [a,b]=amount.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).split('.');
    return `<button type="button" data-action="dept" data-value="${i}" class="ink-stat ink-glass">
        <span><i class="token" style="--token:${color}">${symbol}</i>${esc(title)}<i class="orb">${icon('arrow',16)}</i></span>
        <span><span class="stat-num">${a}<em>.${b}</em></span><small class="ink-delta ${delta<0?'neg':''}">${icon('up',14)}${delta>0?'+':''}${delta.toFixed(2)}%</small></span></button>`;
  }
  window.Ink={esc,icon,logo,button,tool,tabs,metric,stat};
})();
