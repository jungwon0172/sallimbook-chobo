(function(){
'use strict';
var d=document,$=function(s,r){return(r||d).querySelector(s)},$$=function(s,r){return[].slice.call((r||d).querySelectorAll(s))};
function get(k,f){try{var v=JSON.parse(localStorage.getItem('sb_'+k));return v===null?f:v}catch(e){return f}}
function set(k,v){try{localStorage.setItem('sb_'+k,JSON.stringify(v));return true}catch(e){toast('이 브라우저에서는 저장할 수 없어요.');return false}}
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function toast(m){var o=$('.toast');if(o)o.remove();var t=el('div','toast',m);t.setAttribute('role','status');d.body.appendChild(t);setTimeout(function(){t.remove()},2600)}
function norm(s){return(s||'').toLowerCase().replace(/[\s·,.\-()'"?!]/g,'')}
/* 어두운 화면 */
var tb=$('#theme');if(tb)tb.addEventListener('click',function(){var n=d.documentElement.dataset.theme==='dark'?'light':'dark';d.documentElement.dataset.theme=n;try{localStorage.setItem('sb_theme',n)}catch(e){}lab()});
function lab(){if(tb)tb.setAttribute('aria-label',d.documentElement.dataset.theme==='dark'?'밝은 화면으로 바꾸기':'어두운 화면으로 바꾸기')}lab();
/* 저장, 읽음 */
var id=d.body.dataset.id,saved=get('saved',[]),read=get('read',[]);
var sv=$('#save');if(sv){var sy=function(){var on=saved.indexOf(id)>=0;sv.setAttribute('aria-pressed',on);sv.textContent=on?'★ 저장했어요':'☆ 저장하기'};sy();sv.addEventListener('click',function(){var i=saved.indexOf(id);i>=0?saved.splice(i,1):saved.push(id);if(set('saved',saved)){sy();toast(i>=0?'저장함에서 뺐어요.':'저장함에 넣었어요.')}})}
var rb=$('#done');function markRead(on){var i=read.indexOf(id);if(on&&i<0)read.push(id);if(!on&&i>=0)read.splice(i,1);set('read',read);if(rb){rb.setAttribute('aria-pressed',on);rb.textContent=on?'✓ 읽었어요':'다 읽었어요'}}
if(rb){if(read.indexOf(id)>=0)markRead(true);rb.addEventListener('click',function(){markRead(read.indexOf(id)<0)})}
$$('.card[data-id]').forEach(function(c){if(read.indexOf(c.dataset.id)>=0)c.appendChild(el('span','rd','읽음'))});
$$('[data-print]').forEach(function(b){b.addEventListener('click',function(){window.print()})});
var ob=[];addEventListener('beforeprint',function(){$$('details').forEach(function(x){if(!x.open){x.open=true;ob.push(x)}})});addEventListener('afterprint',function(){ob.forEach(function(x){x.open=false});ob=[]});
/* 만화 넘김 점 */
$$('.comic').forEach(function(c){var ds=$$('i',c.nextElementSibling);if(!ds.length)return;c.addEventListener('scroll',function(){var w=c.firstElementChild.offsetWidth+12,i=Math.min(ds.length-1,Math.round(c.scrollLeft/w));ds.forEach(function(x,k){x.className=k===i?'on':''})},{passive:true})});
/* 카드 거르기 */
$$('[data-filter]').forEach(function(box){var t=$(box.dataset.filter),items=$$('[data-c]',t);$$('button',box).forEach(function(b){b.addEventListener('click',function(){$$('button',box).forEach(function(x){x.setAttribute('aria-pressed',x===b)});items.forEach(function(i){i.hidden=b.value&&i.dataset.c.split(' ').indexOf(b.value)<0});t.dispatchEvent(new Event('refilter'))})})});
/* 목록 검색 */
$$('input[data-list]').forEach(function(q){var t=$(q.dataset.list),items=$$('[data-k]',t),n=$('#cnt'),e=$('#none');function run(){var v=norm(q.value),c=0;items.forEach(function(i){var ok=!v||norm(i.dataset.k).indexOf(v)>=0;i.style.display=ok?'':'none';if(ok&&!i.hidden)c++});if(n)n.textContent=c+'개';if(e)e.hidden=c>0}q.addEventListener('input',run);t.addEventListener('refilter',run);var p=new URLSearchParams(location.search).get('q');if(p)q.value=p;run()});
/* 체크 저장 */
$$('[data-check]').forEach(function(box){var k='check_'+box.dataset.check,st=get(k,{}),cs=$$('input[type=checkbox]',box),bar=$('.bar i',box),tx=$('.ct',box);function up(){var n=cs.filter(function(c){return c.checked}).length;if(bar)bar.style.width=(n/cs.length*100)+'%';if(tx)tx.textContent=cs.length+'개 중 '+n+'개 끝'}cs.forEach(function(c){c.checked=!!st[c.value];c.addEventListener('change',function(){if(c.checked)st[c.value]=1;else delete st[c.value];set(k,st);up()})});var r=$('.reset',box);if(r)r.addEventListener('click',function(){st={};set(k,st);cs.forEach(function(c){c.checked=false});up();toast('처음 상태로 돌렸어요.')});up()});
/* 이달 표시 */
var now=new Date(),mo=now.getMonth()+1;$$('[data-month]').forEach(function(m){if(+m.dataset.month===mo)m.classList.add('now')});
$$('[data-monthbox]').forEach(function(b){b.hidden=+b.dataset.monthbox!==mo});
/* 검색 */
var sr=$('#results');if(sr){var qi=$('#q'),SYN={'빨래':'세탁','세탁':'빨래','냄새':'쉰내','쉰내':'냄새','계란':'달걀','달걀':'계란','두꺼비집':'차단기','전등':'전구','화장실':'욕실','욕실':'화장실','후라이팬':'프라이팬','분리배출':'분리수거','분리수거':'분리배출','하수구':'배수구','얼룩':'자국','곰팡이':'줄눈'},data=null;
function show(){var v=qi.value.trim();sr.textContent='';var st=$('#sstat');if(!v){st.textContent='찾고 싶은 말을 적어보세요. 예: 곰팡이, 달걀, 쉰내';return}
 var ts=v.split(/\s+/).map(norm).filter(Boolean),hit=[];
 data.forEach(function(p){var s=0,ok=ts.every(function(t){var a=[t];if(SYN[t])a.push(norm(SYN[t]));var b=0;a.forEach(function(w,i){var m=i?0.6:1;if(p._t.indexOf(w)>=0)b=Math.max(b,10*m);if(p._k.indexOf(w)>=0)b=Math.max(b,5*m);if(p._b.indexOf(w)>=0)b=Math.max(b,2*m)});s+=b;return b>0});if(ok)hit.push([s+(p.w||0),p])});
 hit.sort(function(a,b){return b[0]-a[0]});st.textContent=hit.length?hit.length+'개를 찾았어요.':'찾는 내용이 없어요. 짧은 낱말로 바꿔보거나 아래 증상으로 찾기를 써보세요.';
 hit.slice(0,40).forEach(function(h){var p=h[1],li=el('li'),a=el('a','',p.t);a.href=p.u;li.appendChild(a);li.appendChild(el('span','tag',p.c));li.appendChild(el('p','',p.d));sr.appendChild(li)})}
fetch('/assets/search.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){data=j;data.forEach(function(p){p._t=norm(p.t);p._k=norm(p.k);p._b=norm(p.d+p.b)});var p=new URLSearchParams(location.search).get('q');if(p)qi.value=p;show();qi.addEventListener('input',show)}).catch(function(){$('#sstat').textContent='검색 자료를 불러오지 못했어요. 새로고침해 주세요.'});
$('#sf').addEventListener('submit',function(e){e.preventDefault();history.replaceState(null,'','?q='+encodeURIComponent(qi.value));if(data)show()})}
/* 저장함 */
var sl=$('#savedlist');if(sl){fetch('/assets/search.json').then(function(r){return r.json()}).then(function(j){function fill(t,ids,msg){t.textContent='';var n=0;ids.slice().reverse().forEach(function(i){var p=j.filter(function(x){return x.i===i})[0];if(!p)return;n++;var li=el('li'),a=el('a','',p.t);a.href=p.u;li.appendChild(a);t.appendChild(li)});if(!n)t.appendChild(el('li','',msg))}fill(sl,saved,'아직 저장한 글이 없어요. 글 위쪽의 저장하기를 눌러보세요.');fill($('#readlist'),read,'아직 읽음으로 표시한 글이 없어요.')});
$('#wipe').addEventListener('click',function(){Object.keys(localStorage).filter(function(k){return k.indexOf('sb_')===0}).forEach(function(k){localStorage.removeItem(k)});location.reload()})}
/* 세제 섞기 */
var mx=$('#mix');if(mx){var M=JSON.parse($('#mixdata').textContent),A=$('#ma'),B=$('#mb'),o=$('#mr');function rm(){var r=M[A.value+'|'+B.value];if(!A.value||!B.value){o.hidden=true;return}o.hidden=false;o.className='res l'+r[0];o.textContent='';o.appendChild(el('h2','',r[1]));o.appendChild(el('p','',r[2]));if(r[0]===3){var a=el('a','','이미 섞었다면 바로 여기를 보세요');a.href='/rescue/mixed-chemicals.html';o.appendChild(a)}}A.addEventListener('change',rm);B.addEventListener('change',rm);rm()}
/* 얼룩 */
var ss=$('#stain');if(ss){var S=JSON.parse($('#staindata').textContent);function rs(){var f=ss.elements,r=$('#sr2'),s=S[f.stain.value],fb=f.fabric.value,old=f.old.value==='1',st=[];r.textContent='';r.hidden=false;r.className='res';
 r.appendChild(el('h2','',s[0]+' + '+$('#stain [name=fabric]:checked').nextElementSibling.textContent));
 if(fb==='dry'){st=['물을 묻히지 말고 마른 흰 천으로 눌러 흡수해요.','문지르거나 약품을 바르지 않아요.','세탁소에 "'+s[0]+'"가 언제 묻었는지 말하고 맡겨요.']}
 else if(fb==='wool'){st=[s[3]==='기름'?'마른 천이나 휴지로 눌러 기름을 흡수해요.':'마른 천으로 누른 뒤 찬물을 묻힌 천으로 톡톡 두드려요.','울·실크용 중성세제를 찬물에 풀어 묻은 곳만 살살 눌러요. 효소 세제와 표백제는 쓰지 않아요.','찬물로 헹구고 수건으로 눌러 물기를 뺀 뒤 뉘어 말려요.','남았으면 더 만지지 말고 세탁소에 맡겨요.']}
 else{st=[old?'이미 말랐어요. '+(s[3]==='기름'?'주방세제를 먼저 바르고 15분 불려요.':'찬물에 30분 담가 불려요.'):s[1],s[2],s[3]==='기름'?'라벨에 적힌 가장 높은 온도 안쪽으로 세탁해요.':(s[3]==='단백질'?'찬물이나 30도 이하로 세탁해요.':'라벨 온도 안쪽으로 세탁해요.')];
  if(s[3]!=='기름')st.push(fb==='white'?'색이 남으면 산소계 표백제를 제품 표시대로 풀어 30분 담가요.':fb==='color'?'색이 남으면 안쪽에 먼저 시험한 뒤 산소계 표백제를 짧게 써요. 락스는 안 돼요.':'색이 남으면 라벨을 보고 산소계 표백제를 써요. 락스와 뜨거운 물은 피해요.');
  else st.push('자국이 남으면 주방세제를 한 번 더 바르고 다시 세탁해요.');
  st.push('젖은 채 밝은 곳에서 확인해요. 자국이 남았으면 건조기에 넣지 말고 되풀이해요.')}
 var ol=el('ol');st.forEach(function(x){ol.appendChild(el('li','',x))});r.appendChild(ol);r.appendChild(el('p','hint','옷마다 다를 수 있어요. 안 보이는 안쪽에 먼저 시험하고 케어라벨을 따르세요.'))}
 ss.addEventListener('change',rs);rs()}
/* 루틴 */
var rt=$('#routine');if(rt){var D=['월','화','수','목','금','토','일'];
function plan(){var f=rt.elements,sz=+f.size.value,cook=+f.cook.value,pet=f.pet.checked,ho=f.home.checked;var cap=D.map(function(_,i){return+f['m'+i].value}),rday=+f.rday.value;
 var T=[['재활용 정리해 내놓기',10,1,rday],['화장실 청소',[10,15,25][sz],3],['바닥 쓸고 밀기',[10,15,25][sz],2],['빨래 돌리고 널기',15,2],['냉장고 보고 장보기 목록 쓰기',10,1],['침구 베갯잇 바꾸기',5,1],['먼지 닦기',[5,10,15][sz],1]];
 if(cook>0)T.push(['가스레인지와 싱크대 닦기',cook>1?15:10,2]);if(pet)T.push(['바닥 털 한 번 더 치우기',[5,10,15][sz],2],['반려동물 물건 빨기',10,1]);if(sz>0||ho)T.push(['빨래 한 번 더 돌리기',15,1]);
 var week=D.map(function(){return[]}),left=cap.slice(),miss=[];
 T.sort(function(a,b){return(b[3]!=null)-(a[3]!=null)||b[2]-a[2]||b[1]-a[1]});
 T=T.reduce(function(a,t){if(t[3]==null&&t[1]>=20&&Math.max.apply(0,left)<=30){var h=Math.ceil(t[1]/10)*5;a.push([t[0]+' 절반',h,t[2]],[t[0]+' 나머지',h,t[2]])}else a.push(t);return a},[]);
 T.forEach(function(t){var best=-1;if(t[3]!=null)best=t[3];else{for(var i=0;i<7;i++)if(left[i]>=t[1]&&(best<0||week[i].length<week[best].length||(week[i].length===week[best].length&&left[i]<left[best])))best=i}
  if(best<0){miss.push(t);return}week[best].push(t);left[best]-=t[1]});return{w:week,miss:miss,cap:cap}}
function draw(p){var b=$('#wk');b.textContent='';p.w.forEach(function(ts,i){var r=el('div');r.appendChild(el('span','d',D[i]));r.appendChild(el('span','',ts.length?ts.map(function(t){return t[0]}).join(', '):'쉬는 날'));var s=ts.reduce(function(a,t){return a+t[1]},0);r.appendChild(el('span','m',s?s+'분':''));b.appendChild(r)});
 var m=$('#miss');m.hidden=!p.miss.length;m.textContent=p.miss.length?'시간이 모자라 넣지 못했어요: '+p.miss.map(function(t){return t[0]+'('+t[1]+'분)'}).join(', ')+'. 하루를 늘리거나 2주에 한 번 하세요.':''}
var cur;function go(save){cur=plan();draw(cur);if(save){var o={};$$('select,input',rt).forEach(function(i){if(i.type==='radio'){if(i.checked)o[i.name]=i.value}else if(i.type==='checkbox')o[i.name]=i.checked;else o[i.name]=i.value});set('routine',{f:o,w:cur.w.map(function(x){return x.map(function(t){return[t[0],t[1]]})})})}}
var sv0=get('routine',null);if(sv0&&sv0.f)$$('select,input',rt).forEach(function(i){var v=sv0.f[i.name];if(v===undefined)return;if(i.type==='radio')i.checked=i.value===v;else if(i.type==='checkbox')i.checked=v;else i.value=v});
go(false);rt.addEventListener('change',function(){go(true)});
$('#rsave').addEventListener('click',function(){go(true);toast('이 기기에 저장했어요. 오늘 할 일에서도 보여요.')});
$('#ics').addEventListener('click',function(){go(true);var z=function(n){return('0'+n).slice(-2)},L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//sallimbook//routine//KO'],E=['MO','TU','WE','TH','FR','SA','SU'],ty=(now.getDay()+6)%7,st=now.toISOString().replace(/[-:]|\.\d+/g,'');
 cur.w.forEach(function(ts,i){if(!ts.length)return;var x=new Date(now);x.setDate(x.getDate()+((i-ty+7)%7));var ds=x.getFullYear()+z(x.getMonth()+1)+z(x.getDate()),mi=ts.reduce(function(a,t){return a+t[1]},0),em=Math.min(20*60+mi,1439);L.push('BEGIN:VEVENT','UID:sallim-'+i+'-'+x.getTime()+'@sallimbook','DTSTAMP:'+st,'DTSTART:'+ds+'T200000','DTEND:'+ds+'T'+z(Math.floor(em/60))+z(em%60)+'00','RRULE:FREQ=WEEKLY;BYDAY='+E[i],'SUMMARY:'+ts.map(function(t){return t[0]}).join(' / '),'END:VEVENT')});L.push('END:VCALENDAR');
 var a=el('a');a.href=URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'}));a.download='sallimbook-routine.ics';d.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)})}
/* 오늘 할 일 */
var td=$('#today');if(td){var X=JSON.parse($('#todaydata').textContent),wd=(now.getDay()+6)%7,N=['월','화','수','목','금','토','일'];$('#tdate').textContent=mo+'월 '+now.getDate()+'일 '+N[wd]+'요일';var r0=get('routine',null),list=[];
 if(r0&&r0.w){(r0.w[wd]||[]).forEach(function(t){list.push([t[0],t[1]+'분',''])});$('#tsrc').textContent=list.length?'직접 만든 루틴에서 가져왔어요.':'루틴에서 오늘은 쉬는 날이에요. 아래 5분만 해도 충분해요.'}else{list.push(X.week[wd])}
 var mm=X.month[mo-1];list.push([mm[now.getDate()%mm.length][0],'이달의 할 일',mm[now.getDate()%mm.length][1]]);X.daily.forEach(function(x){list.push(x)});
 var key='today',st=get(key,{}),ks=now.getFullYear()+'-'+mo+'-'+now.getDate();if(st.d!==ks)st={d:ks,c:{}};
 list.forEach(function(t){var li=el('li'),l=el('label'),c=el('input');c.type='checkbox';c.checked=!!st.c[t[0]];c.addEventListener('change',function(){st.c[t[0]]=c.checked;set(key,st)});var s=el('span','',t[0]+(t[1]?' ('+t[1]+')':''));l.appendChild(c);l.appendChild(s);li.appendChild(l);if(t[2]){var a=el('a','hint','방법 보기');a.href=t[2];a.style.marginLeft='33px';li.appendChild(a)}td.appendChild(li)})}
/* 문의 */
var cp=$('#copy');if(cp)cp.addEventListener('click',function(){var t=cp.dataset.v;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('이메일 주소를 복사했어요.')},function(){toast(t)})});
/* 홈 화면에 추가 */
var ib=$('#install'),ev;addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;if(ib)ib.hidden=false});if(ib)ib.addEventListener('click',function(){if(ev){ev.prompt();ev=null;ib.hidden=true}});
if('serviceWorker'in navigator&&location.protocol==='https:')addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});
})();
