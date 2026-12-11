const CAMPAIGN_URL = 'https://celebrate-christmas-with-deepraise.vercel.app/#create';
const suggestions=[
 ['Merry Christmas','May the joy of Christ fill your heart and home. Wishing you peace, love and happiness this Christmas!'],
 ['Faith and Blessings',"May the birth of Jesus remind you of God's endless love. May your days be filled with grace and blessings."],
 ['Family and Friends','Sending you warm Christmas wishes. May your home overflow with laughter, love and beautiful memories.'],
 ['New Beginnings','May this season bring renewed hope, fresh opportunities and countless reasons to be grateful.'],
 ['Short Greeting',"Merry Christmas and a blessed New Year! May God's goodness follow you always."]
];
const choice=document.getElementById('messageChoice'),message=document.getElementById('customMessage'),nameInput=document.getElementById('senderName'),recipient=document.getElementById('recipientName'),canvas=document.getElementById('cardCanvas'),ctx=canvas.getContext('2d');
suggestions.forEach(([label])=>{const o=document.createElement('option');o.value=label;o.textContent=label;choice.append(o)});
choice.addEventListener('change',()=>{const found=suggestions.find(x=>x[0]===choice.value);if(found)message.value=found[1];drawCard()});
let theme='evergreen';document.querySelectorAll('.theme').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.theme').forEach(b=>b.classList.remove('active'));btn.classList.add('active');theme=btn.dataset.theme;drawCard()}));
function roundedRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function wrapText(text,x,y,maxWidth,lineHeight,maxLines){ctx.font='32px Georgia';const words=text.split(/\s+/);let line='',lines=[];for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);if(lines.length>maxLines){lines=lines.slice(0,maxLines);let last=lines[maxLines-1];while(ctx.measureText(last+'…').width>maxWidth&&last.includes(' '))last=last.slice(0,last.lastIndexOf(' '));lines[maxLines-1]=last+'…'}lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lineHeight,{maxWidth}));return lines.length}
function drawCard(){const W=1080,H=1350;const palettes={evergreen:['#063c2c','#0d6044','#d9b66e','#fff5dc'],berry:['#551328','#8f243b','#e5c17c','#fff0e6'],night:['#111c43','#26366e','#d9c5ff','#fff7e8']}[theme];const [bg,bg2,gold,cream]=palettes;let grad=ctx.createLinearGradient(0,0,W,H);grad.addColorStop(0,bg);grad.addColorStop(1,bg2);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
// subtle festive lights and ornaments
for(let i=0;i<48;i++){const x=(i*197)%W,y=(i*293)%H;ctx.beginPath();ctx.arc(x,y,3+(i%3)*2,0,Math.PI*2);ctx.fillStyle=gold+'88';ctx.fill()}
ctx.strokeStyle=gold;ctx.lineWidth=3;roundedRect(34,34,W-68,H-68,20);ctx.stroke();ctx.lineWidth=1;roundedRect(52,52,W-104,H-104,15);ctx.stroke();
// decorative star motif
function star(cx,cy,outer,inner,points=5){ctx.beginPath();for(let i=0;i<points*2;i++){let a=-Math.PI/2+i*Math.PI/points,r=i%2?inner:outer;let x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fillStyle=gold;ctx.fill()}
star(540,165,38,16);star(180,245,17,7);star(900,255,20,8);ctx.textAlign='center';ctx.fillStyle=gold;ctx.font='bold 23px Arial';ctx.letterSpacing='7px';ctx.fillText('SEASON OF JOY',540,255);
ctx.fillStyle=cream;ctx.font='italic 86px Georgia';ctx.fillText('Merry Christmas',540,405);ctx.fillStyle=gold;ctx.fillRect(385,445,310,3);
ctx.fillStyle=cream;ctx.font='34px Georgia';const to=recipient.value.trim();ctx.fillText(to?`Dear ${to},`:'Warm Christmas wishes',540,535);
const msg=message.value.trim()||'May the joy of Christ fill your heart and home. Wishing you peace, love and happiness this Christmas!';ctx.fillStyle=cream;ctx.font='32px Georgia';const words=msg.split(/\s+/);let lines=[],line='';for(const word of words){const t=line?line+' '+word:word;if(ctx.measureText(t).width>790&&line){lines.push(line);line=word}else line=t}if(line)lines.push(line);if(lines.length>5){lines=lines.slice(0,5);lines[4]=lines[4].replace(/[.,!?]?$/,'…')}lines.forEach((l,i)=>ctx.fillText(l,540,625+i*54));
// simple Christmas tree illustration
const ty=1000;ctx.fillStyle=gold;ctx.fillRect(526,ty+120,28,65);for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(540,ty-5+i*70);ctx.lineTo(430-i*32,ty+115+i*34);ctx.lineTo(650+i*32,ty+115+i*34);ctx.closePath();ctx.fillStyle=i%2?bg2:bg;ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.stroke()}star(540,ty-25,25,11);ctx.fillStyle=gold;ctx.font='bold 24px Arial';ctx.fillText('WITH LOVE FROM',540,1190);ctx.fillStyle=cream;ctx.font='italic 48px Georgia';ctx.fillText(nameInput.value.trim()||'Your Name',540,1250);ctx.fillStyle=gold;ctx.font='18px Arial';ctx.fillText('CHRISTMAS WITH DEE PRAISE',540,1290);
}
document.getElementById('cardForm').addEventListener('submit',e=>{e.preventDefault();drawCard()});[nameInput,recipient,message].forEach(el=>el.addEventListener('input',drawCard));
function downloadCard(){drawCard();canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download='Christmas-with-Dee-Praise.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)},'image/jpeg',.88)}
document.getElementById('downloadBtn').addEventListener('click',downloadCard);
async function shareWhatsApp(){
 const who=nameInput.value.trim()||'I';
 const text=`🎄 ${who} ${who==='I'?'have':'has'} created a Christmas greeting with Dee Praise! Create your own personalised card here: ${CAMPAIGN_URL} Spread the Christmas joy! ✨`;
 drawCard();
 // On supported phones, share the actual 1080 x 1350 card image and campaign link together.
 if(navigator.share&&navigator.canShare&&window.File){
  canvas.toBlob(async blob=>{
   if(!blob){window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');return;}
   const file=new File([blob],'Christmas-with-Dee-Praise.jpg',{type:'image/jpeg'});
   try{
    if(navigator.canShare({files:[file]})){
     await navigator.share({files:[file],title:'Christmas with Dee Praise',text});
     return;
    }
   }catch(err){if(err&&err.name==='AbortError')return;}
   // Fallback for browsers that cannot share files: save the image and open WhatsApp with the link.
   downloadCard();
   window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');
   alert('Your Christmas card has been downloaded. Attach the image in WhatsApp, then send it with the prepared message.');
  },'image/jpeg',.88);
  return;
 }
 downloadCard();
 window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');
 alert('Your Christmas card has been downloaded. Attach the image in WhatsApp, then send it with the prepared message.');
}
document.getElementById('shareBtn').addEventListener('click',shareWhatsApp);
function tick(){const now=new Date(),year=now.getFullYear();let target=new Date(year,11,25);if(now>=target)target=new Date(year+1,11,25);let s=Math.max(0,Math.floor((target-now)/1000));const vals=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];document.getElementById('countdown').innerHTML=vals.map((v,i)=>`<b>${String(v).padStart(2,'0')}<small>${['Days','Hours','Mins','Secs'][i]}</small></b>`).join('')}
tick();setInterval(tick,1000);
// Browser audio autoplay is restricted; start a gentle original melody after the visitor's first tap.
let audioCtx=null,oscillators=[],musicOn=false;function startMusic(){if(musicOn)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx=audioCtx||new AC();audioCtx.resume();musicOn=true;const notes=[523.25,659.25,783.99,659.25,587.33,698.46,880,783.99];let n=0;function play(){if(!musicOn||!audioCtx)return;const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();osc.type='sine';osc.frequency.value=notes[n++%notes.length];gain.gain.setValueAtTime(.0001,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.035,audioCtx.currentTime+.04);gain.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.32);osc.connect(gain);gain.connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+.34);setTimeout(play,370)}play()}
function stopMusic(){musicOn=false;if(audioCtx)audioCtx.suspend()};const soundBtn=document.getElementById('soundToggle');soundBtn.addEventListener('click',()=>{if(musicOn){stopMusic();soundBtn.textContent='♫ Sound off';soundBtn.setAttribute('aria-pressed','false')}else{startMusic();soundBtn.textContent='♫ Sound on';soundBtn.setAttribute('aria-pressed','true')}});document.addEventListener('pointerdown',()=>{if(!musicOn){startMusic();soundBtn.textContent='♫ Sound on';soundBtn.setAttribute('aria-pressed','true')}},{once:true});
drawCard();

// Show the social follow invitation on every fresh page visit.
const socialPopup=document.getElementById('socialPopup');
function closeSocialPopup(){socialPopup.classList.remove('show');socialPopup.setAttribute('aria-hidden','true')}
document.getElementById('popupClose').addEventListener('click',closeSocialPopup);
document.getElementById('popupLater').addEventListener('click',closeSocialPopup);
socialPopup.addEventListener('click',e=>{if(e.target===socialPopup)closeSocialPopup()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSocialPopup()});
window.addEventListener('load',()=>{setTimeout(()=>{socialPopup.classList.add('show');socialPopup.setAttribute('aria-hidden','false')},1100)});
