import { useEffect, useRef } from "react";
import "./App.css";

export default function App() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const c = canvasRef.current, x = c.getContext('2d');
    // timerlar ro'yxati: komponent yopilganda hammasi tozalanadi
    const timers=[];
    const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
    const every=(fn,ms)=>{const id=setInterval(fn,ms);timers.push(id);return id};
    let frame;
    let W,H,rockets=[],parts=[];
    // telefonda portlashlar ekranga sig'ishi uchun kichraytiriladi
    const scale=()=>Math.max(.4,Math.min(1,W/900));
    function size(){
      const d=Math.min(devicePixelRatio||1,2);
      W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
    }
    size();addEventListener('resize',size);
    function launch(){
      const top=H*(.1+Math.random()*.4);
      rockets.push({x:W*(.1+Math.random()*.8),y:H,vy:-Math.sqrt(.16*(H-top)),hue:Math.random()*360});
    }
    function boom(r){
      const ring=Math.random()<.3,power=(Math.min(W,H)/80+4)*scale();
      for(let i=0;i<110;i++){
        const a=i/110*Math.PI*2,v=ring?power:Math.random()*power;
        parts.push({x:r.x,y:r.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,f:.008+Math.random()*.01,hue:r.hue+Math.random()*30});
      }
    }
    function line(o,len,color,width){
      x.strokeStyle=color;x.lineWidth=width;x.beginPath();
      x.moveTo(o.x,o.y);x.lineTo(o.x-(o.vx||0)*len,o.y-o.vy*len);x.stroke();
    }
    // 2026 rolls over to 2027 first, then the fireworks start
    later(()=>document.body.classList.add('go'),800);
    later(()=>{
      for(let i=0;i<4;i++)boom({x:W*(.1+Math.random()*.8),y:H*(.1+Math.random()*.6),hue:i*90});
      for(let i=0;i<5;i++)later(launch,i*300);
      const shots=every(()=>{if(!document.hidden)launch()},600);
      later(()=>clearInterval(shots),6000);
    },3000);
    // party poppers: big confetti blasts from both bottom corners, after the fireworks
    let confetti=[];
    function pop(){
      for(const side of [0,1])for(let i=0;i<150;i++){
        const a=.2+Math.random()*.75,v=(.4+Math.random()*.6)*Math.sqrt(H)*1.5;
        confetti.push({x:side*W,y:H,vx:(side?-1:1)*Math.sin(a)*v*Math.min(1,W/H+.25),vy:-Math.cos(a)*v,t:Math.random()*7,hue:Math.random()*360});
      }
    }
    later(pop,5500);
    // one grand finale: a huge triple burst plus poppers, then it all ends
    later(()=>{
      const k=(Math.min(W,H)/80+4)*scale();
      [[1.9,45],[1.3,330],[.7,190]].forEach(([m,hue])=>{
        for(let i=0;i<220;i++){
          const a=i/220*Math.PI*2,v=k*m*(.85+Math.random()*.15);
          parts.push({x:W/2,y:H/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1.3,f:.009,hue:hue+Math.random()*20});
        }
      });
      pop();
    },11500);
    let last=0;
    (function draw(now=0){
      frame=requestAnimationFrame(draw);
      if(now-last<23)return;
      last=Math.max(last+23,now-23);
      x.globalCompositeOperation='destination-out';
      x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,0,W,H);
      x.globalCompositeOperation='lighter';x.lineCap='round';
      rockets=rockets.filter(r=>{
        for(let k=0;k<2&&r.vy<-1;k++){r.y+=r.vy;r.vy+=.08;line(r,3,'#ffe9b0',2.5)}
        if(r.vy<-1)return true;
        boom(r);return false;
      });
      parts=parts.filter(p=>p.l>0);
      for(const p of parts){
        p.x+=p.vx;p.y+=p.vy;p.vx*=.97;p.vy=p.vy*.97+.05;p.l-=p.f;
        line(p,2,`hsla(${p.hue},100%,68%,${Math.max(p.l,0)})`,2.5);
      }
      x.globalCompositeOperation='source-over';
      confetti=confetti.filter(q=>q.y<H+30);
      for(const q of confetti){
        q.x+=q.vx;q.y+=q.vy;q.vx*=.95;q.vy=q.vy*.95+.45;q.t+=.25;
        x.fillStyle=`hsl(${q.hue},95%,62%)`;
        x.save();x.translate(q.x,q.y);x.rotate(q.t);const z=scale()<.7?.65:1;
        x.fillRect(-6*z,-3*z,12*z,(6*Math.abs(Math.cos(q.t))+1)*z);x.restore();
      }
    })();

    return ()=>{
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
      removeEventListener('resize',size);
      document.body.classList.remove('go');
    };
  }, []);

  return (
    <>
      <h1>Happy New Year</h1>
      <p aria-label="2027">
        202
        <span className="roll">
          <span>6</span>
          <span>7</span>
        </span>
      </p>
      <canvas ref={canvasRef} aria-hidden="true" />
    </>
  );
}
