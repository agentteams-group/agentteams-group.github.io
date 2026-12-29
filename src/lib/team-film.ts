import { drawScenarios, scenarioIndex } from './film-scenarios';
import { featuredRuntimes } from './featured-runtimes';

// A single travelling bundle follows the two bends of the AgentTeams mark.
// The same strands separate into tasks, change course, and close the mark again.
export function startFilm(root: HTMLElement) {
  const english = root.dataset.english === 'true';
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const range = root.querySelector('input')!;
  const play = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const captions = root.querySelectorAll<HTMLElement>('figcaption span');
  const lines: string[][] = Array.from(captions, el=>JSON.parse(el.dataset.lines!));
  const picker = root.querySelector<HTMLDetailsElement>('[data-picker]')!;
  const summary = picker.querySelector('summary')!;
  const title = picker.querySelector('[data-title]')!;
  const choices = picker.querySelectorAll<HTMLButtonElement>('[data-chapter]');
  let currentChapter = 0;
  const starts = [0,5.2,11,17,41.4,46.5,52.3];
  const map = root.querySelector<SVGElement>('[data-cloud-map="film"]')!;
  const duration = Number(range.max);
  const slides = new Image(), logo = new Image();
  slides.src='/images/salon/slides.png';
  logo.src='/logo.svg';
  const images = ['nacos.png','higress.png','qwenpaw.svg','qoder.png','codex.svg','claudecode.svg','antigravity.png','deepseek-harness.svg'].map(file=>{
    const image=new Image();
    image.src='/images/salon/'+file;
    return image;
  });
  const timer = root.querySelector('output')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduce.matches;
  let time = 0, last = 0, raf = 0, visible = false;
  const tau = Math.PI * 2;
  const {sin,cos} = Math;
  const smooth = (a:number,b:number,v:number) => {
    const u = Math.max(0, Math.min(1, (v-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const guide = document.createElementNS('http://www.w3.org/2000/svg','path');
  guide.setAttribute('d','M1 8H66 A37 37 0 0 1 103 45 V74 C103 87 84 92 77 79 L61 50 C49 27 15 30 9 54 C3 76 23 94 50 86');
  const length = guide.getTotalLength();
  const count = 240;
  const marks = Array.from({length:count+1},(_,i)=>{
    const d=length*i/count;
    const p=guide.getPointAtLength(d), a=guide.getPointAtLength(Math.max(0,d-.2)), b=guide.getPointAtLength(Math.min(length,d+.2));
    const angle=Math.atan2(b.y-a.y,b.x-a.x);
    return {x:(p.x-55)*1.18+380,y:(p.y-48)*1.18+157,nx:-sin(angle),ny:cos(angle),u:i/count};
  });
  let seed=47;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const dust=Array.from({length:1300},()=>({x:random()*760,y:random()*538,s:random(),a:random()*tau}));
  const colors=['#29CA65','#84E7A6','#54DB83'];
  const halos=colors.map(color=>{
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d')!, grad=g.createRadialGradient(64,64,0,64,64,64);
    grad.addColorStop(0,color+'cc');grad.addColorStop(.18,color+'46');grad.addColorStop(1,color+'00');
    g.fillStyle=grad;g.fillRect(0,0,128,128);return c;
  });
  function light(x:number,y:number,r:number,i:number){
    ctx.drawImage(halos[i],x-r,y-r,r*2,r*2);
  }
  function draw(elapsed:number){
    const cloud=smooth(52,52.85,elapsed)-smooth(duration-1.2,duration,elapsed);
    map.style.opacity=String(cloud);
    map.setAttribute('aria-hidden',String(!cloud));
    if(cloud) map.style.setProperty('--travel',String(-elapsed*54));
    const seconds=elapsed-4-Math.min(14,Math.max(0,elapsed-18));
    // Pause the particle timeline while the runtime icons animate.
    const t=seconds<7?seconds:Math.max(7,seconds-6);
    const loop=smooth(duration-1.2,duration,elapsed);
    const roster=smooth(6.45,7.7,seconds)-smooth(12.15,13.15,seconds);
    const open=smooth(-.3,1.45,t)-loop;
    const opacity=1-smooth(.7,1.55,t)+loop;
    // Release the logo strands along the six paths that feed the team.
    const route=(side:number,row:number,u:number)=>({
      x:380+side*(164-76*u),
      y:226+row*(108-83*smooth(0,1,u))
    });
    const pulse=sin(elapsed*tau*5/duration);
    ctx.setTransform(canvas.width/760,0,0,canvas.height/538,0,0);
    ctx.clearRect(0,0,760,538);
    ctx.globalCompositeOperation='lighter';
    ctx.fillStyle='#9bfdce';
    for(const star of dust){
      ctx.globalAlpha=(.16+.12*sin(t*1.4+star.a))*star.s;
      ctx.fillRect(star.x+6*sin(star.a+t*.314),star.y+6*cos(star.a+t*.314),star.s*1.7,star.s*1.7);
    }
    ctx.globalAlpha=.09;
    for(let j=0;j<3;j++)light(380,260+(j-1)*125*open,255,j);
    const xs=new Float32Array(count+1),ys=new Float32Array(count+1);
    const twist=elapsed*tau*5/duration;
    const motion=4*open*(1-open);
    // Ribbons move in depth around a shared centre line. Their width follows
    // the local normal so the logo remains legible through both turns.
    for(let j=0;opacity>0 && j<90;j++){
      const lane=j%3, k=j/90, phase=k*tau;
      const color=open<.5?'#29CA65':colors[lane];
      const strength=opacity;
      const radius=(j<75 ? 18+19*(j%7)/6 : 42+(j%5)*9)*(.24+.76*open);
      const front=cos(phase+twist);
      ctx.strokeStyle=color;
      ctx.fillStyle=color;
      ctx.lineWidth=j%7===0?1.35:.72;
      ctx.globalAlpha=(j<75?.26:.045)*(.82+.18*front)*strength;
      ctx.beginPath();
      for(let i=0;i<=count;i++){
        const {x,y,nx,ny,u}=marks[i];
        const theta=phase+twist+u*8.4+sin(u*12-twist)*.45;
        const depth=cos(theta);
        const off=radius*sin(theta);
        const end=route(j%6<3?-1:1,lane-1,u);
        const pathX=end.x, pathY=end.y+off*.1;
        const px=(x+off*nx+depth*3+pulse*4)*(1-open)+open*pathX+motion*47*sin(theta*1.4);
        const py=(y+off*ny+depth*3+5*cos(twist))*(1-open)+open*pathY+motion*56*cos(theta);
        xs[i]=px;ys[i]=py;ctx.lineTo(px,py);
      }
      ctx.stroke();
      ctx.globalAlpha=(j<75?.79:.21)*strength;
      for(let i=j%4;i<count;i+=5){
        const s=.65+(1+sin(i*83+j*61+twist*3))*.77;
        ctx.fillRect(xs[i],ys[i],s,s);
      }
      const head=((k*7+t*.2+1)%1)*count;
      const idx=Math.floor(head);
      if(j%4===0){
        ctx.globalAlpha=.58*strength;light(xs[idx],ys[idx],18,lane);
        ctx.globalAlpha=.96*strength;ctx.fillRect(xs[idx]-1.3,ys[idx]-1.3,2.8,2.8);
      }
    }
    ctx.globalCompositeOperation='source-over';
    const labelAt=(x:number,y:number,text:string,color='#e2fff6',size=25,align:CanvasTextAlign='center')=>{
      ctx.font=(size>=30?'500 ':'400 ')+(canvas.clientWidth<450?size*1.1:size*.9)+'px system-ui';
      ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(text,x,y);
    };
    const vision=1-smooth(-.35,.75,t)+loop;
    if(open<1 && logo.naturalWidth){
      ctx.globalAlpha=.96*(1-open);
      ctx.drawImage(logo,380-55*1.18+pulse*4,157-48*1.18+5*cos(twist),111.12*1.18,95.57*1.18);
    }
    if(vision>0){
      ctx.globalAlpha=vision;
      labelAt(380,276,'AgentTeams','#83e9ae',28);
    }
    const icon=(img:HTMLImageElement,x:number,y:number,w:number)=>{
      if(!img.naturalWidth)return;
      const h=w*img.naturalHeight/img.naturalWidth;
      ctx.drawImage(img,x-w/2,y-h/2,w,h);
    };
    const teamAlpha=smooth(.75,1.65,t)-smooth(6.2,7,t);
    if(teamAlpha>0){
      ctx.globalAlpha=teamAlpha;
      const names=english?['Models','Skills','Tools','Roles','Templates','Agent cards']:['模型','技能','工具','角色配置','团队模板','智能体名片'];
      const roles=['LLM','Skill','MCP','AgentSpec','Template','A2A'];
      const glyphs=[
        'M0 -15 14 -7V8L0 16 -14 8V-7Z M-14 -7 0 1 14 -7 M0 1V16',
        'M0 -16 Q2 -2 14 0 Q2 2 0 16 Q-2 2 -14 0 Q-2 -2 0 -16Z M11 -16V-8 M7 -12H15',
        'M-11 -13 11 9 Q15 14 9 14L-13 -8Z M6 -4L14 -12 M10 -14L15 -9 M-6 4L-14 12',
        'M-15 -9H-8 M-1 -9H15 M-15 1H2 M9 1H15 M-15 11H-6 M1 11H15 M-8 -12H-1V-6H-8Z M2 -2H9V4H2Z M-6 8H1V14H-6Z',
        'M-14 -13H-3V-2H-14Z M3 -13H14V-2H3Z M-14 3H-3V14H-14Z M8 3V14 M3 8H14',
        'M-16 -11H16V12H-16Z M-11 7Q-7 0 -3 7 M-10 -3a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M2 -4H11 M2 3H9'
      ];
      names.forEach((name,i)=>{
        const side=i<3?-1:1,row=i%3-1;
        const y=226+row*108;
        ctx.save();
        ctx.globalAlpha=teamAlpha*smooth(.65,1.4,t-i*.085);
        ctx.strokeStyle='#57b992aa';ctx.lineWidth=1.5;ctx.beginPath();
        for(let k=0;k<=40;k++){
          const p=route(side,row,k/40);
          ctx.lineTo(p.x,p.y);
        }
        ctx.stroke();
        const dot=route(side,row,(t*.65+i*.37)%1);
        light(dot.x,dot.y,19,1);
        ctx.fillStyle='#d3ffe0';ctx.beginPath();ctx.arc(dot.x,dot.y,2.8,0,tau);ctx.fill();
        const x=side<0?76:562;
        labelAt(x,y-1,name,'#eaf8f2',23,'left');
        labelAt(x,y+28,roles[i],'#91baa9',19,'left');
        ctx.translate(side<0?40:721,y+1);
        ctx.strokeStyle='#7be1b1';ctx.lineWidth=2;ctx.lineJoin='round';ctx.lineCap='round';
        ctx.stroke(new Path2D(glyphs[i]));
        ctx.restore();
      });
      ctx.save();
      ctx.globalAlpha=teamAlpha;
      ctx.translate(380,264);
      const slab=new Path2D('M-111 -4 L-8 -49 Q0 -52 8 -49 L111 -4 Q119 0 111 5 L8 51 Q0 54 -8 51 L-111 5 Q-119 0 -111 -4Z');
      for(let level=2;level>=0;level--){
        ctx.save();ctx.translate(0,level*12);
        ctx.fillStyle=level?'#0b2727':'#123d35';
        ctx.strokeStyle=['#76deb1','#369775','#235c53'][level];ctx.lineWidth=1.6;
        ctx.fill(slab);ctx.stroke(slab);ctx.restore();
      }
      for(const i of [-1,1,0]){
        const show=smooth(1.1,1.95,t-Math.abs(i)*.5);
        ctx.save();ctx.globalAlpha=teamAlpha*show;
        ctx.translate(i*59,(i?-22:-68)+3*sin(t*2+i)+18*(1-show));
        ctx.scale(i ? .74 : 1,i ? .74 : 1);
        light(0,0,69,1);
        ctx.fillStyle=i?'#a0e8ce':'#edfff8';
        ctx.fillRect(-1.5,-37,3,14);
        ctx.beginPath();ctx.arc(0,-39,4,0,tau);ctx.fill();
        ctx.beginPath();ctx.roundRect(-32,-25,64,49,16);ctx.fill();
        ctx.fillStyle='#0a2522';ctx.beginPath();ctx.roundRect(-24,-16,48,28,11);ctx.fill();
        ctx.fillStyle='#69edaa';
        const h=9-7*Math.pow(Math.max(0,cos(t*3+i)),32);
        for(const x of [-9,9]){ctx.beginPath();ctx.roundRect(x-3,-2-h/2,6,h,3);ctx.fill()}
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha=teamAlpha*smooth(1.8,2.5,t);
      labelAt(380,377,english?'Your team':'你的 Agent 团队','#c9f0dd',22);
      ['Nacos AI Registry','Higress'].forEach((name,i)=>{
        const show=smooth(1.6,2.45,t-i*.45);
        ctx.globalAlpha=teamAlpha*show;
        const x=i?467:80,y=461+24*(1-show);
        icon(images[i],x,y,56);
        labelAt(x+43,y-4,name,'#eefff5',23,'left');
        labelAt(x+43,y+28,i?(english?'Secure calls':'隔离调用凭证'):(english?'Asset discovery':'资产注册与发现'),'#a6dac1',20,'left');
      });
    }
    if(roster>0){
      ctx.globalAlpha=roster;
      featuredRuntimes.forEach((name,i)=>{
        const x=380+(i%3-1)*223;
        const appear=smooth(6.7,7.6,seconds-i*.17);
        const y=164+Math.floor(i/3)*165+18*(1-appear);
        ctx.globalAlpha=roster*appear;
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(.66,.66);
        const qoder=name==='Qoder';
        const appIcon=qoder || name==='Google Antigravity';
        if(!appIcon){
          ctx.fillStyle='#ffffff';ctx.beginPath();ctx.roundRect(-43,-43,86,86,21);ctx.fill();
        }
        icon(images[i+2],0,0,appIcon?108:80);
        ctx.restore();
        labelAt(x,y+66,name,'#d8e8e4',name.length>14?20:22);
      });
    }
    if(elapsed>=17 && elapsed<41.5)drawScenarios(ctx,elapsed-17,english,logo);
    const devices=smooth(17.35,18.15,t)-smooth(21.95,22.85,t);
    if(devices>0){
      ctx.save();
      ctx.globalAlpha=devices;
      const panel=(x:number,y:number,w:number,h:number,r:number,fill:string)=>{
        ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
      };
      const centers=[142,380,618];
      const steps=english?['Track progress','Check slides','Get notified']:['跟进进度','核对讲稿','接收提醒'];
      const names=['Web','iPhone','Watch'];
      const glyphs=[
        'M2 4H30V26H2Z M2 11H30 M6 7.5H8 M11 7.5H13',
        'M10 2H22Q25 2 25 5V27Q25 30 22 30H10Q7 30 7 27V5Q7 2 10 2 M13 26H19',
        'M10 6L12 1H20L22 6 M10 26L12 31H20L22 26 M11 6H21Q26 6 26 11V21Q26 26 21 26H11Q6 26 6 21V11Q6 6 11 6 M16 10V16L20 19'
      ];
      const hub=new Path2D('M243 177 C187 177 181 99 244 98 C269 63 304 67 325 81 C368 46 417 62 442 86 C483 64 515 82 523 102 C578 99 580 177 523 177 Z');
      ctx.fillStyle='#0c2b28';ctx.fill(hub);ctx.strokeStyle='#54c88e';ctx.lineWidth=1.6;ctx.stroke(hub);
      icon(logo,246,133,37);
      labelAt(409,143,english?'Cloud Agent Hub':'一套云端 Agent 中枢','#edfff6',23);
      centers.forEach((x,i)=>{
        const on=smooth(17.55+i*.18,18.4+i*.18,t);
        ctx.save();
        ctx.globalAlpha=devices*(.6+.4*on);
        const start=380+(i-1)*98;
        const end=[260,229,242][i];
        ctx.strokeStyle='#4cb08a';ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(start,177);ctx.bezierCurveTo(start,217,x,199,x,end);ctx.stroke();
        for(let j=0;j<2;j++){
          const u=((t*.7+i*.3+j*.5)%1);
          const v=i===1?1-u:u;
          const px=start+(x-start)*v*v*(3-2*v);
          const py=177*(1-v)**3+3*217*v*(1-v)**2+3*199*v*v*(1-v)+end*v**3;
          light(px,py,22,1);panel(px-3,py-3,6,6,3,'#caffdf');
        }
        const width=[88,122,118][i];
        ctx.save();ctx.translate(x-width/2,448);
        ctx.strokeStyle='#85f2b1';ctx.lineWidth=2.3;ctx.lineJoin='round';
        ctx.stroke(new Path2D(glyphs[i]));ctx.restore();
        labelAt(x+20,474,names[i],'#eefff7',25);
        labelAt(x,511,steps[i],'#a7e6c1',22);
        ctx.translate(x,333);ctx.scale(.77,.77);
        if(i===0){
          panel(-144,-94,288,188,12,'#91aea8');
          panel(-140,-90,280,180,9,'#f2fbf8');
          panel(-140,-90,280,28,8,'#c7ded7');
          for(let k=0;k<3;k++)panel(-128+13*k,-80,7,7,4,'#548073');
          icon(logo,-108,-32,28);
          labelAt(-83,-23,english?'Voice launch':'语音输入发布','#144135',21,'left');
          labelAt(-117,16,'VoiceInput.mp4','#3b6861',19,'left');
          panel(-117,38,234,28,8,'#d3eee2');
          panel(-117,38,234*on,28,8,'#087751');
          labelAt(0,59,t>20.5?(english?'Video ready':'短片已完成'):(english?'Editing':'短片剪辑中'),'#f0fff8',17);
          panel(-151,94,302,9,5,'#b6ccc6');
        }else if(i===1){
          panel(-64,-134,128,268,20,'#96aaa9');
          panel(-62,-132,124,264,19,'#071816');
          ctx.beginPath();ctx.roundRect(-59,-129,118,258,17);ctx.clip();
          if(slides.naturalWidth)ctx.drawImage(slides,-59,-129,118,258);
        }else{
          panel(-46,-118,92,236,26,'#45605b');
          panel(78,-42,10,31,5,'#839691');
          panel(-82,-86,164,172,40,'#adc6c0');
          panel(-78,-82,156,164,37,'#112520');
          panel(-73,-77,146,154,34,'#02100e');
          icon(logo,0,-46,30);
          labelAt(0,3,t>20.5?(english?'Video ready':'短片已完成'):(english?'Editing':'剪辑中'),'#fff',23);
          labelAt(0,38,t>20.5?(english?'Review':'待你确认'):'VoiceInput','#8af2b4',21);
        }
        ctx.restore();
      });
      ctx.restore();
    }
    const speech=smooth(22.45,23.1,t)-smooth(27.45,28.2,t);
    if(speech>0){
      ctx.globalAlpha=speech;
      const done=smooth(26.25,26.55,t);
      ctx.lineWidth=4;ctx.strokeStyle='#9fffcf';ctx.beginPath();
      ctx.roundRect(367,72,26,50,13);ctx.stroke();
      ctx.beginPath();ctx.arc(380,109,25,0,Math.PI);ctx.moveTo(380,134);ctx.lineTo(380,147);ctx.stroke();
      for(let i=0;i<65;i++){
        const z=i/64;
        const h=6+(1-done)*sin(z*Math.PI)*128*(.16+.84*Math.abs(sin(i*4.3+t*5)*cos(i*.4+t*2)));
        ctx.fillStyle=colors[Math.floor(z*2.99)];
        ctx.beginPath();ctx.roundRect(105+i*8.5,241-h/2,4,h,2);ctx.fill();
      }
      const words=english?'Show the demo first.':'把操作演示放在片头。';
      const text=words.slice(0,Math.ceil(words.length*smooth(23.1,26.15,t)));
      labelAt(380,382,text+(done?'':'│'),'#f2fffb',english?32:39);
      labelAt(380,447,done?(english?'Editable draft':'草稿可编辑，确认后发送'):(english?'Transcribing…':'正在转写…'),colors[0],23);
    }
    ctx.globalAlpha=1;
    const chapter=starts.reduce((index,at,i)=>elapsed>=at?i:index,0);
    const line = lines[chapter][chapter===3 ? scenarioIndex(elapsed-starts[3]) : 0];
    if (captions[chapter].textContent !== line) captions[chapter].textContent = line;
    if (currentChapter !== chapter) {
      choices[currentChapter].setAttribute('aria-current','false');
      currentChapter = chapter;
      choices[chapter].setAttribute('aria-current','true');
      title.textContent = choices[chapter].dataset.chapter!;
    }
    captions.forEach((el,i)=>{
      if(el.hidden !== (i!==chapter)) el.hidden=i!==chapter;
    });
    range.value=String(elapsed);
    range.style.setProperty('--p',elapsed/duration*100+'%');
    const label='0:'+String(Math.floor(elapsed)).padStart(2,'0')+' / 0:'+duration;
    if(timer.value!==label)timer.value=label;
  }
  function tick(now:number){
    if(!last)last=now;
    if(now-last>=32){
      time=(time+Math.min(now-last,100)/1000)%duration;
      last=now;draw(time);
    }
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);last=0;
    if(playing&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
    play.setAttribute('aria-label',english?(playing?'Pause':'Play'):(playing?'暂停':'播放'));
    play.querySelector('path')!.setAttribute('d',playing?'M5 3h3v14H5zm7 0h3v14h-3z':'M5 3l12 7-12 7Z');
  }
  new ResizeObserver(()=>{
    const scale=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(canvas.clientWidth*scale);canvas.height=Math.round(canvas.clientHeight*scale);
    draw(time);
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  play.onclick=()=>{playing=!playing;sync()};
  root.querySelector<HTMLButtonElement>('[data-restart]')!.onclick=()=>{time=0;playing=true;draw(0);sync()};
  function closePicker() {
    picker.open = false;
    summary.focus({preventScroll:true});
  }
  choices.forEach((choice,i)=>choice.onclick=()=>{
    time=[0,7.4,13.1,playing?17.3:22.9,45.1,playing?47.3:50.8,55][i];
    draw(time);
    sync();
    closePicker();
  });
  picker.onkeydown=event=>{
    if(event.key==='Escape' && picker.open) {
      event.preventDefault();
      closePicker();
    }
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      event.preventDefault();
      picker.open=true;
      const index=Array.from(choices).findIndex(choice=>choice===document.activeElement);
      const step=event.key==='ArrowDown'?1:-1;
      choices[index<0?currentChapter:(index+step+choices.length)%choices.length].focus();
    }
  };
  picker.addEventListener('focusout',event=>{
    if(event.relatedTarget instanceof Node && !picker.contains(event.relatedTarget)) picker.open=false;
  });
  document.addEventListener('pointerdown',event=>{
    if(picker.open && !picker.contains(event.target as Node)) picker.open=false;
  });
  for(const img of [logo,slides,...images]) img.onload=()=>draw(time);
  range.oninput=()=>{playing=false;time=range.valueAsNumber;draw(time);sync()};
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',()=>{if(reduce.matches){playing=false;sync()}});
}
