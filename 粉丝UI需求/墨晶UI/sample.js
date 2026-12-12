/* 演示数据。日期相对第一次打开示例的本地日期计算。 */
(() => {
  const day=(offset=0)=>{
    const d=new Date();d.setDate(d.getDate()+offset);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  };
  const groups=['需求评审','产品设计','开发实现','测试验收'];
  const team=['Brandon','林乔','季然','姚宁'];
  const projects=['Nexora 2.0','移动工作台','品牌官网'];
  const rows=[
    ['用户调研分析',0,0,1,0,65,0,'整理本轮用户访谈，梳理新用户首次使用时遇到的三个主要问题。'],
    ['竞品体验报告',0,0,2,1,100,-1,'对照同类产品的任务创建、分配与归档流程，整理可借鉴的设计。'],
    ['需求说明书',0,1,0,2,40,2,'补全移动工作台的核心场景、验收标准和上线范围。'],
    ['需求评审会',0,0,0,0,87,0,'和业务团队确认需求范围，明确交付目标和验收标准。'],
    ['交互流程设计',1,0,1,0,58,0,'梳理任务分配和修改流程，补齐空状态与异常场景。'],
    ['原型评审',1,1,0,1,30,1,'用可交互原型验证首页布局，汇总设计评审的修改意见。'],
    ['图标规范',1,0,2,2,100,-3,'统一图标线宽、网格和圆角，输出矢量文件。'],
    ['动效设计',1,2,1,1,42,-1,'校准主视觉滚动时的景深，补上减弱动态效果的方案。'],
    ['组件开发',2,0,0,0,73,3,'完成卡片和统计组件的键盘操作，接入任务状态。'],
    ['接口联调',2,0,3,0,0,4,'与后端逐项核对筛选条件、数据类型和错误返回。'],
    ['数据迁移',2,1,3,1,100,-2,'在测试环境核对数据条数，并抽样检查历史项目。'],
    ['埋点接入',2,2,2,2,0,6,'记录从首页到预约演示的关键步骤，明确指标口径。'],
    ['性能优化',2,1,0,1,28,2,'检查长列表滚动时的响应速度，减少重复加载。'],
    ['兼容性测试',3,0,3,1,0,7,'验证桌面与移动端常用浏览器中的核心流程。'],
    ['回归测试',3,1,2,0,100,-1,'根据上轮缺陷清单，重新检查修复结果。'],
    ['交付验收',3,2,0,0,0,10,'按清单检查正式交付内容，确认文件与说明都齐全。']
  ];
  const tasks=rows.map(([title,group,project,owner,priority,progress,d,description],i)=>({
    id:i+1,title,group,project,owner,priority,progress,description,
    due:day(d),time:['14:00','16:00','09:30','18:00'][i%4],members:2+i%4,joined:owner!==0&&i%3!==1
  }));
  const departments=[
    {title:'售后部',symbol:'₿',amount:110973.64,delta:4.32,color:'#ffb943'},
    {title:'技术部',symbol:'<svg width="24" height="27" viewBox="0 0 24 28"><path fill="#fff" d="M12 2 4 14 12 18 20 14zM4 16l8 10 8-10-8 4z"/><path fill="#8178ed" d="M12 2v16l8-4zm0 18v6l8-10z"/></svg>',amount:4407.30,delta:-2.04,color:'#5831ee'},
    {title:'运营部',symbol:'<span style="font:500 19px/1 Arial;color:white;padding:2px 6px;border-radius:50%;background:#101116">×</span>',amount:2.84,delta:2.83,color:'#e2e1f9'},
    {title:'客服部',symbol:'<span style="color:#56a568;background:white;font:500 20px/1 Arial;border-radius:50%;padding:2px 6px">≡</span>',amount:208.09,delta:1.09,color:'#76d579'}
  ];
  window.ExampleData={tasks,team,projects,day,departments,groups};
})();
