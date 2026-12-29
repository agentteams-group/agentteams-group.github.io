// Local time is in seconds. All motion follows the player, including seek and pause.
export function drawScenarios(c:CanvasRenderingContext2D, time:number, en:boolean, logo:HTMLImageElement){
  const tr=(zh:string,english:string)=>en?english:zh;
  const clamp=(n:number)=>Math.max(0,Math.min(1,n));
  const scene=Math.min(3,Math.floor(time/6.6));
  const s=time-scene*6.6;
  const alpha=clamp(s/.34)*clamp(((scene===3?4.7:6.6)-s)/.34);
  if(!alpha)return;
  const mint='#87efbb',white='#f2fff9',ink='#103b37',soft='#b4cdc7';
  function text(x:number,y:number,value:string,size=23,color=white,width=680){
    c.textAlign='center';c.font='400 '+size+'px system-ui';c.fillStyle=color;c.fillText(value,x,y,width);
  }
  function rect(x:number,y:number,w:number,h:number,r:number,color:string|CanvasGradient){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function wave(x:number,y:number,width:number,height:number,color:string){
    for(let j=0;j<31;j++){
      const h=4+height*Math.sin(j*Math.PI/30)*(.5+.5*Math.sin(s*7+j*4));
      rect(x+j*width/30,y-h/2,width/52,h,3,color);
    }
  }
  function bot(x:number,y:number,active:boolean,done:boolean){
    const color=active?mint:done?'#69cda0':'#64877e';
    if(active){
      const g=c.createRadialGradient(x,y,2,x,y,58);
      g.addColorStop(0,'#43ffad65');g.addColorStop(1,'#42ffaa00');
      rect(x-58,y-58,116,116,0,g);
    }
    c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(x,y,28,0,Math.PI*2);c.stroke();
    rect(x-16,y-10,32,23,8,color);rect(x-11,y-5,22,12,5,'#102b26');
    rect(x-1,y-16,2,6,1,color);rect(x-3,y-19,6,6,3,color);
    for(const off of [-5,5])rect(x+off-2,y-1,4,4,2,mint);
    if(done){rect(x+14,y+10,19,19,10,mint);text(x+24,y+25,'✓',15,ink)}
  }
  c.save();c.globalAlpha=alpha;
  const roles=en?[
    ['Architecture','Development','Tests','PR review'],['Outline','Writing','Design','Review'],
    ['Script','Storyboard','Editing','Export']]:[
    ['架构设计','功能开发','自动测试','PR 验收'],['大纲策划','撰写讲稿','版式设计','逐页审校'],
    ['脚本创作','分镜设计','剪辑配音','导出成片']];
  if(scene===3){
    text(380,75,tr('任意场景，自由组合','Mix and match teams for any goal'),34);
    const mix=clamp((s-.6)/1.25);const u=mix*mix*(3-2*mix);
    const names=en?['Developer','Writer','Editor','Tester','Designer','Reviewer']:['开发','撰稿','剪辑','测试','设计','审校'];
    names.forEach((name,i)=>{
      const x=(120+i%3*260)*(1-u)+(i<3?204+i*176:135+(5-i)*245)*u;
      const y=(i<3?165:315)+(i<3?50:48)*u;
      c.globalAlpha=alpha*(i<3?1:1-.78*u);
      if(i<2)rect(x+32,y-1,(196-84*u)*u,2,1,'#65c799');
      bot(x,y,i<3&&u>.4,false);text(x,y+61,name,24);
    });
    c.globalAlpha=alpha*u;
    text(380,145,tr('例如 · 产品教程团队','Example · Product tutorials'),25,mint);
    text(380,498,tr('按目标选择角色，随时调整分工。','Pick roles and change assignments as you go.'),24);
    c.restore();return;
  }
  const heading=en?['Coding team · Voice input','PPT team · Launch deck','Video team · Product demo']:['编码团队 · 开发语音输入','PPT 团队 · 制作发布演示','视频制作团队 · 剪辑功能短片'];
  text(380,45,heading[scene],31);
  const step=Math.min(3,Math.floor(s/1.55));
  roles[scene].forEach((role,i)=>{
    const x=110+i*180;
    if(i<3){
      rect(x+31,106,118,2,1,'#3f625b');
      rect(x+31,106,118*clamp((s-i*1.55-.55)),2,1,mint);
    }
    bot(x,107,step===i&&s<5.95,step>i||s>=5.95);
    text(x,170,role,23,step===i?mint:white,168);
  });
  c.save();c.translate(380,357);
  const frame=(color:string)=>{
    rect(-283,-148,566,296,16,'#59887e');rect(-281,-146,562,292,15,color);
  };
  if(scene===0){
    frame('#091e22');
    for(let i=0;i<3;i++)rect(-259+i*16,-128,8,8,4,['#feaf95','#efd388',mint][i]);
    text(0,-115,'voice-input.ts',19,soft);
    rect(-280,-99,560,1,0,'#36514f');
    if(!step){
      const chain=en?['Mic','Transcribe','Draft']:['拾音','转写','草稿'];
      chain.forEach((name,i)=>{
        const x=(i-1)*176;
        rect(x-67,-29,134,65,12,'#174139');text(x,11,name,23,white,125);
        if(i<2)text(x+88,12,'→',25,mint)
      });
      wave(-130,88,260,54,mint);
    }else if(step===1){
      const code=['const audio = await record()','const draft = await transcribe(audio)','editor.setText(draft)'];
      code.forEach((line,i)=>{
        c.font='20px monospace';c.textAlign='left';c.fillStyle=i===1?mint:white;
        c.fillText(line.slice(0,Math.ceil(line.length*clamp((s-1.55-i*.36)/.42))),-235,-40+45*i,480);
      });
      wave(-170,97,340,41,mint);
    }else if(step===2){
      (en?['Record audio','Transcribe speech','Edit before sending']:['录音采集','语音转文字','发送前可编辑']).forEach((v,i)=>{
        const pass=s>3.25+i*.35;text(-193,-36+64*i,pass?'✓':'…',26,mint);
        text(0,-36+64*i,v,24);text(195,-36+64*i,pass?'PASS':'···',19,mint);
      });
    }else{
      text(0,-32,tr('语音输入 · 合并请求','Voice input · Pull request'),27);
      text(0,22,tr('3 项测试通过','3 tests passed'),23,mint);
      rect(-125,56,250,58,29,s>5.62?mint:'#285a50');
      text(0,94,s>5.62?tr('✓  PR 已验收','✓  PR approved'):tr('正在评审','Reviewing…'),24,s>5.62?ink:white);
    }
  }else if(scene===1){
    frame('#10282a');
    const page=Math.min(2,Math.floor(s/1.85));
    const titles=en?['Voice input','Speak to your team','Review and send']:['语音输入','说出你的想法','确认后再发送'];
    titles.forEach((v,i)=>{
      const y=-128+89*i;
      rect(-261,y,114,72,6,i===page?mint:'#54746e');
      rect(-258,y+3,108,66,4,'#ebf8f4');
      text(-204,y+28,v,13,ink,98);wave(-240,y+49,70,12,'#328570');
    });
    c.save();c.translate(66,0);c.beginPath();c.roundRect(-198,-128,394,256,8);c.clip();
    const offset=394*clamp(1-(s-page*1.85)/.38)**2;
    for(let i=Math.max(0,page-1);i<=page;i++){
      c.save();c.translate(i===page?offset:offset-394,0);
      rect(-198,-128,394,256,0,'#f0faf6');
      if(logo.naturalWidth)c.drawImage(logo,-173,-104,31,27);
      text(143,-82,'0'+(i+1),18,'#416c60');
      text(0,-25,titles[i],31,ink,365);
      if(i===2){
        rect(-149,8,298,65,14,'#d5efe3');text(0,50,tr('把演示放在片头','Start with the demo'),23,ink);
      }else wave(-134,45,263,i?88:52,'#0b9566');
      c.restore();
    }
    c.restore();
    if(s>5.45){rect(104,80,156,48,24,'#05654b');text(182,112,tr('✓ 已审校','✓ Checked'),21)}
  }else{
    frame('#0b1d23');
    rect(-262,-130,524,164,10,'#113736');
    const play=clamp((s-1.4)/4.25);
    if(step===0){
      text(0,-65,tr('开场脚本','Opening script'),22,mint);
      text(0,-14,tr('「说一句话，交给团队。」','“Tell your team what you need.”'),26);
    }else if(step===1){
      const shots=en?['Speak','Transcribe','Send']:['说话','转写','发送'];
      shots.forEach((name,i)=>{
        const x=(i-1)*162;
        rect(x-74,-114,148,134,9,'#09242b');
        if(!i)wave(x-57,-66,114,52,mint);
        if(i===1)for(let k=0;k<3;k++)rect(x-43,-87+k*17,86-k*12,6,3,mint);
        if(i===2)text(x,-54,'➤',35,mint);
        text(x,-5,name,19);
      });
    }else{
      wave(-211,-66,416,77,mint);
      text(0,2,play>.62?tr('确认后发送','Review and send'):tr('说出你的想法','Speak to your team'),23);
    }
    for(let i=0;i<6;i++){
      rect(-260+i*87,49,82,38,4,['#225b57','#354765','#36525d'][i%3]);
      wave(-254+i*87,68,68,18,'#c2efe3');
    }
    rect(-260,96,517,23,4,'#275547');wave(-250,107,495,16,'#64c59f');
    rect(-260+play*517,42,3,86,1,'#fff1bc');
    if(s>5.62){rect(-143,-98,286,75,12,'#061b1e');text(0,-53,'✓  VoiceInput.mp4',24,mint)}
  }
  c.restore();c.restore();
}
