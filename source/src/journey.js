/* ===== מסע התפקידים: a daily path through all the roles ===== */
(function(){
"use strict";
if(!window.ROLES||!ROLES.length||!window.FAMS)return;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function esc(x){return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function today(){return Math.floor((Date.now()-6e4*(new Date).getTimezoneOffset())/864e5)}
function rng(seed){var a=seed>>>0;return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(arr,r){var a=arr.slice(),f=r||Math.random;for(var i=a.length-1;i>0;i--){var j=Math.floor(f()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function rnd(n){return Math.floor(Math.random()*n)}
function icon(r,c){return window.stIcon?stIcon(r,c):'<span class="ric'+(c?" "+c:"")+'">'+(r.ic||"•")+"</span>"}

/* ---------- state ---------- */
var KEY="ra:journey";
function load(){var s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!s||typeof s!=="object")s={};s.v=1;if([2,3,5].indexOf(s.n)<0)s.n=3;
 ["met","miss","ask","days"].forEach(function(k){if(!s[k]||typeof s[k]!=="object")s[k]={}});
 if(!s.pk||!s.pk.ids||!s.pk.ids.length)s.pk=null;return s}
var S=load();
function save(){var k=Object.keys(S.days);if(k.length>150)k.sort(function(a,b){return a-b}).slice(0,k.length-150).forEach(function(d){delete S.days[d]});
 try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

var BY={},FORD=Object.keys(FAMS);ROLES.forEach(function(r,i){BY[r.id]=r;r.__i=i});
function R(id){return BY[id]}
function tier(r){var t=0;try{t=window.tierOf?tierOf(r,"all"):0}catch(e){}return t||(window.TIER&&TIER[r.id])||3}
function lrn(id){return !!S.met[id]||!!(window.isLearned&&isLearned(id))}
function count(){return ROLES.filter(function(r){return lrn(r.id)}).length}
function unmet(){return ROLES.filter(function(r){return !lrn(r.id)}).sort(function(a,b){return tier(a)-tier(b)||a.__i-b.__i})}
function doneToday(){return S.last===today()||!unmet().length}
var CH={1:"הליבה ★★★",2:"החשובים ★★",3:"המתמחים ★"};
var CHN={1:0,2:0,3:0};ROLES.forEach(function(r){CHN[tier(r)]++});
function chapter(){var u=unmet();return u.length?tier(u[0]):0}
var RANKS=[[0,"יוצאים לדרך"],[5,"סיירי תפקידים"],[15,"מכירים את הצוות"],[30,"נווטים במפה"],[50,"מחליפי כובעים"],[75,"רב-כובעים"],[100,"מנצחים על צוותים"],[ROLES.length,"אטלס מלא"]];
function rankOf(c){var k=RANKS[0];RANKS.forEach(function(x){if(c>=x[0])k=x});return k}
function nextRank(c){for(var i=0;i<RANKS.length;i++)if(RANKS[i][0]>c)return RANKS[i];return null}
function streak(){var t=today(),n=0;if(!S.days[t])t--;while(S.days[t]){n++;t--}return n}
var MON=["בינואר","בפברואר","במרץ","באפריל","במאי","ביוני","ביולי","באוגוסט","בספטמבר","באוקטובר","בנובמבר","בדצמבר"];
function eta(){var left=ROLES.length-count();if(!left)return"";var days=Math.ceil(left/S.n),start=S.last===today()?1:0,dt=new Date(Date.now()+(start+days-1)*864e5);
 return"בקצב של "+S.n+" ביום, תגיעו לכל "+ROLES.length+" בעוד "+days+(days===1?" יום":" ימי מסע")+", בערך ב-"+dt.getDate()+" "+MON[dt.getMonth()]+"."}

/* ---------- how roles relate (to avoid unfair distractors) ---------- */
function rel(a,b){function has(x,y){return (x.cf||[]).some(function(c){return c[0]===y.id})||(x.not&&x.not.indexOf(y.he+":")===0)}return has(a,b)||has(b,a)}

/* ---------- today's doors ---------- */
function doors(){
 var u=unmet(),N=S.n;if(!u.length)return[];
 if(u.length<=N)return[{k:"last",ids:u.map(function(r){return r.id}),t:"התחנה האחרונה",d:"עוד "+u.length+(u.length===1?" תפקיד":" תפקידים")+", ואחריהם המפה מלאה."}];
 var ch=tier(u[0]),inCh=u.filter(function(r){return tier(r)===ch}),g={};
 inCh.forEach(function(r){(g[r.f]=g[r.f]||[]).push(r)});
 var fams=Object.keys(g).sort(function(a,b){return g[b].length-g[a].length||FORD.indexOf(a)-FORD.indexOf(b)});
 function fill(ids,pool){pool.forEach(function(r){if(ids.length<N&&ids.indexOf(r)<0)ids.push(r)});return ids}
 var D=[];
 fams.slice(0,2).forEach(function(f){var ids=g[f].slice(0,N);fill(ids,u.filter(function(r){return r.f===f}));fill(ids,inCh);fill(ids,u);
  D.push({k:"fam",f:f,ids:ids.map(function(r){return r.id}),t:FAMS[f].n,d:ids.length+" תפקידים חדשים · "+FAMS[f].d})});
 var pool=fams.length>1?inCh:u,mix=[],seen={};
 shuffle(pool,rng(today()*7+count())).forEach(function(r){if(mix.length<N&&!seen[r.f]){mix.push(r);seen[r.f]=1}});
 fill(mix,shuffle(pool,rng(today()*11+3)));fill(mix,u);
 var mixIds=mix.map(function(r){return r.id}).sort().join();
 if(!D.some(function(d){return d.ids.slice().sort().join()===mixIds}))D.push({k:"mix",ids:mix.map(function(r){return r.id}),t:"הפתעה מעורבת",d:mix.length+" תפקידים מתחומים שונים. טוב לגיוון."});
 return D}

/* ---------- questions ---------- */
var FMT=["task","sit","duel","en","wrote","out","def","ask"];
var KIND={task:["🧰","מי מתאים למשימה?"],sit:["💬","מי יעזור כאן?"],duel:["⚖️","מי מהשניים?"],en:["🔤","השם באנגלית"],wrote:["✍️","מי כתב את זה?"],out:["📦","מי ימסור לכם את זה?"],def:["🩹","מי מונע את התקלה?"],ask:["❓","מי ישאל את זה קודם?"]};
function can(r,f){switch(f){
 case"task":return!!(r.px&&r.px.length);case"sit":return!!(r.wh&&r.wh.length);
 case"duel":return (r.cf||[]).some(function(c){return !!R(c[0])});case"en":return!!r.en;
 case"wrote":return!!(r.ex1&&r.exT);case"out":return!!r.out;case"def":return!!r.def;case"ask":return!!(r.q&&r.q.length)}return false}
function distract(r,pk,n){var used={},out=[];used[r.id]=1;
 function ok(x){return x&&!used[x.id]&&x.he!==r.he&&!rel(r,x)}
 function add(list,cap){var k=0;shuffle(list).forEach(function(x){if(out.length<n&&k<cap&&ok(x)){out.push(x.id);used[x.id]=1;k++}})}
 add((pk?pk.ids:[]).map(R),1);
 add(ROLES.filter(function(x){return x.f===r.f}),1);
 add(ROLES.filter(function(x){return lrn(x.id)}),n);
 add(ROLES,n);return out}
function enDistract(r,n){var used={},out=[];used[r.id]=1;
 function add(list){shuffle(list).forEach(function(x){if(out.length<n&&!used[x.id]&&x.en!==r.en&&x.he!==r.he){out.push(x.id);used[x.id]=1}})}
 add(ROLES.filter(function(x){return x.f===r.f}).slice(0));out=out.slice(0,2);used={};used[r.id]=1;out.forEach(function(id){used[id]=1});
 add(ROLES);return out}
function mkQ(id,f,pk){var r=R(id),q={t:f,r:id};
 if(f==="duel"){var cs=[];(r.cf||[]).forEach(function(c,i){if(R(c[0]))cs.push(i)});q.c=cs[rnd(cs.length)];var oid=r.cf[q.c][0];
  q.w=Math.random()<.5?0:1;q.o=Math.random()<.5?[id,oid]:[oid,id];q.a=q.o.indexOf(q.w===0?id:oid);return q}
 if(f==="en"){q.w=Math.random()<.5?0:1;q.o=shuffle([id].concat(enDistract(r,3)));q.a=q.o.indexOf(id);return q}
 if(f==="task")q.p=rnd(r.px.length);if(f==="sit")q.p=rnd(r.wh.length);if(f==="ask")q.p=rnd(r.q.length);
 q.o=shuffle([id].concat(distract(r,pk,3)));q.a=q.o.indexOf(id);return q}
function fmtsFor(r,avoid){return shuffle(FMT.filter(function(f){return can(r,f)&&f!==avoid}))}
function flashbacks(pk){var t=today(),K=S.n>=5?3:S.n===2?1:2;
 var c=ROLES.filter(function(x){return pk.ids.indexOf(x.id)<0&&lrn(x.id)&&S.ask[x.id]!==t});
 return c.map(function(x){var s=(S.miss[x.id]||0)*3,m=S.met[x.id];if(m!=null&&[1,2,3,6,7,8,13,14,15,28,29,30,31].indexOf(t-m)>=0)s+=2;
  var a=S.ask[x.id];s+=a==null?1.5:Math.min(3,(t-a)/4);return[x.id,s+Math.random()*.8]}).sort(function(a,b){return b[1]-a[1]}).slice(0,K).map(function(x){return x[0]})}
function mkQuiz(pk){var news=pk.ids,per={},cnt={};
 function pick(r,not){var all=fmtsFor(r,not),fs=all.filter(function(x){return x!=="en"||!cnt.en});if(!fs.length)fs=all;
  fs.sort(function(a,b){return (cnt[a]||0)-(cnt[b]||0)});var f=fs[0];cnt[f]=(cnt[f]||0)+1;return f}
 news.forEach(function(id){var r=R(id),f1=pick(r);per[id]=[f1,pick(r,f1)]});
 var r1=shuffle(news).map(function(id){return mkQ(id,per[id][0],pk)}),r2=shuffle(news).map(function(id){return mkQ(id,per[id][1],pk)});
 if(r2.length>1&&r2[0].r===r1[r1.length-1].r){var t=r2[0];r2[0]=r2[1];r2[1]=t}
 var fq=flashbacks(pk).map(function(id){return mkQ(id,pick(R(id)),pk)});fq.forEach(function(q){q.fb=1});
 var out=r1.slice();if(fq[0])out.push(fq[0]);r2.forEach(function(q,i){out.push(q);if(i===0&&fq[1])out.push(fq[1])});fq.slice(2).forEach(function(q){out.push(q)});
 return out}
function mkGuess(id,pk){var r=R(id),used={},o=[];used[id]=1;
 function add(list){shuffle(list).forEach(function(x){if(o.length<2&&!used[x.id]&&!rel(r,x)&&x.does!==r.does){o.push(x.id);used[x.id]=1}})}
 add(ROLES.filter(function(x){return x.f===r.f&&pk.ids.indexOf(x.id)<0}).slice(0));o=o.slice(0,1);
 add(ROLES.filter(function(x){return x.f!==r.f}));
 var opts=shuffle([id].concat(o));return{o:opts,a:opts.indexOf(id),ans:-1}}

/* ---------- overlay ---------- */
var SVGX='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
var SVGB='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
var HTML=document.documentElement,O=document.createElement("div");
O.className="gx jr";O.id="jrn";O.hidden=true;O.setAttribute("role","dialog");O.setAttribute("aria-modal","true");O.setAttribute("aria-label","מסע התפקידים");
O.innerHTML='<div class="gx-top"><button class="gx-x jr-x" aria-label="סגירה">'+SVGX+'</button><button class="gx-x jr-back" aria-label="חזרה" hidden>'+SVGB+'</button><div class="gx-seg jr-seg" aria-hidden="true"></div><span class="gx-n jr-n" aria-live="polite"></span></div><div class="gx-scroll jr-scroll"><div class="gx-body jr-body"></div></div><div class="gx-foot jr-foot" hidden><button class="go jr-go"></button></div>';
var SB=document.getElementById("sheetBg");if(SB&&SB.parentNode)SB.parentNode.insertBefore(O,SB);else document.body.appendChild(O);
var BODY=$(".jr-body",O),SC=$(".jr-scroll",O),SEG=$(".jr-seg",O),NUM=$(".jr-n",O),FOOT=$(".jr-foot",O),GO=$(".jr-go",O),BACK=$(".jr-back",O);
var view=null,footAct=null,from=null,reopen=false;

function seg(list){SEG.innerHTML=(list||[]).map(function(c){return'<i class="'+c+'"></i>'}).join("")}
function foot(label,act){footAct=act||null;FOOT.hidden=!label;if(label)GO.textContent=label}
function bar(a,b,cls){return'<div class="jr-bar'+(cls?" "+cls:"")+'" aria-hidden="true"><u style="width:'+(b?Math.round(a/b*100):0)+'%"></u></div>'}
function toast(m){var t=document.getElementById("toast");if(!t)return;t.textContent=m;t.classList.add("on");setTimeout(function(){t.classList.remove("on")},1800)}

function open(what){
 var rv=document.getElementById("rview");if(rv&&!rv.hidden){var x=$(".rv-x",rv);x&&x.click()}
 var gy=document.getElementById("gym");if(gy&&!gy.hidden){var gx=$(".gy-x",gy);gx&&gx.click()}
 var lr=document.getElementById("lrn");if(lr&&!lr.hidden){var lx=$(".lr-x",lr);lx&&lx.click()}
 O.hidden=false;HTML.classList.add("jr-on");
 view=null;from=null;if(what==="map")map(false);else route();
 setTimeout(function(){$(".jr-x",O).focus()},30)}
function close(){O.hidden=true;HTML.classList.remove("jr-on");NUM.textContent="";paint();if(window.renderHome)try{renderHome()}catch(e){}}
function route(){var pk=S.pk;
 if(pk&&pk.ph==="meet")return meet();
 if(pk&&pk.ph==="quiz")return quiz();
 if(pk&&pk.ph==="done"&&pk.d===today())return done();
 if(pk&&pk.ph==="done"){S.pk=null;save()}
 hub()}
function openRole(id){reopen=true;close();setTimeout(function(){var t=document.createElement("button");t.type="button";t.hidden=true;t.setAttribute("data-open",id);document.body.appendChild(t);t.click();t.remove()},40)}

/* ---------- progress card ---------- */
function progCard(){var c=count(),T=ROLES.length,rk=rankOf(c),nx=nextRank(c),ch=chapter(),st=streak(),ticks="";
 var c1=CHN[1],c2=CHN[1]+CHN[2];ticks='<i style="inset-inline-start:'+Math.round(c1/T*100)+'%"></i><i style="inset-inline-start:'+Math.round(c2/T*100)+'%"></i>';
 return'<div class="jr-prog"><div class="jr-pt"><span class="jr-rank">'+esc(rk[1])+'</span><b>'+c+'<small> מתוך '+T+' תפקידים</small></b></div>'+
  '<div class="jr-bar big" aria-hidden="true"><u style="width:'+Math.round(c/T*100)+'%"></u>'+ticks+'</div>'+
  '<div class="jr-chs" style="grid-template-columns:'+CHN[1]+'fr '+CHN[2]+'fr '+CHN[3]+'fr" aria-hidden="true"><span>ליבה</span><span>חשובים</span><span>מתמחים</span></div>'+
  '<p class="jr-pl">'+(ch?"עכשיו בפרק "+ch+": "+CH[ch]:"עברתם את כל המפה")+(nx&&nx[0]<T?' · עוד '+(nx[0]-c)+' לדרגה "'+esc(nx[1])+'"':"")+'</p>'+
  (c<T?'<p class="jr-eta">'+eta()+'</p>':"")+(st>=2?'<p class="jr-st">🔥 '+st+' ימים ברצף במסע</p>':"")+'</div>'}
function sizeHtml(){return'<div class="jr-size"><span>גודל תחנה</span><div class="jr-sz" role="group" aria-label="כמה תפקידים חדשים ביום">'+
 [[2,"קליל"],[3,"רגיל"],[5,"מתגלגל"]].map(function(x){return'<button data-size="'+x[0]+'" aria-pressed="'+(S.n===x[0])+'"><b>'+x[0]+'</b>'+x[1]+'</button>'}).join("")+'</div></div>'}

/* ---------- hub: pick a door ---------- */
function hub(){view="hub";BACK.hidden=true;seg([]);NUM.textContent="";foot(null);
 var c=count(),T=ROLES.length,h='<h1 class="jr-h1">מסע התפקידים</h1>';
 if(c>=T){BODY.innerHTML=h+'<div class="jr-end"><div class="jr-burst" aria-hidden="true">'+burst()+'</div><h2 class="jr-h2">הגעתם לכל '+T+' התפקידים</h2><p class="jr-line">כל השמיים זוהרים. מכאן החזרה היומית שומרת אותם בזיכרון, והסטודיו הופך אותם לפרומפטים.</p></div>'+progCard()+'<button class="jr-link" data-act="map">'+mapIc()+'<span><b>מפת המסע</b><small>כל התפקידים לפי פרקים ותחומים</small></span></button>';return}
 var dn=S.last===today(),ds=doors();
 h+=dn?'<div class="jr-okb">✓ התחנה של היום הושלמה. מכאן הכול בונוס, בלי לחץ.</div>':'<p class="jr-sub">כל יום תחנה קצרה: מנחשים, מכירים '+S.n+' תפקידים חדשים, ומשחקים איתם כמה דקות. התפקידים נדלקים בשמיים, וחוזרים אליכם בחזרה היומית. ככה מגיעים לכל '+T+'.</p>';
 h+=progCard();
 h+='<p class="jr-k">'+(dn?"בא לכם עוד? בחרו תחנת בונוס":"בחרו את התחנה של היום")+'</p><div class="jr-doors">'+ds.map(function(d,i){
  return'<button class="jr-door'+(i===0?" rec":"")+'" data-door="'+i+'"><span class="jr-dt"><b>'+(d.k==="mix"?"🎲 ":"")+esc(d.t)+'</b><small>'+esc(d.d)+'</small></span><span class="jr-dic" aria-hidden="true">'+d.ids.map(function(id){return'<i>'+(d.k==="mix"?"?":R(id).ic)+'</i>'}).join("")+'</span>'+(i===0&&ds.length>1?'<span class="jr-rec">מומלץ</span>':"")+'</button>'}).join("")+'</div>';
 h+='<p class="jr-note">בכל תחנה: ניחוש קצר לכל תפקיד, כרטיס של דקה, ומשחק של כמה דקות שמערבב גם תפקידים מימים קודמים. אם לא מסיימים, התחנה מחכה בדיוק איפה שעצרתם.</p>';
 h+=sizeHtml()+'<button class="jr-link" data-act="map">'+mapIc()+'<span><b>מפת המסע</b><small>כל '+T+' התפקידים לפי פרקים ותחומים</small></span></button>';
 BODY.innerHTML=h;SC.scrollTop=0}
function mapIc(){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/></svg>'}
function start(i){var d=doors()[i];if(!d)return;
 S.pk={d:today(),ids:d.ids,k:d.k,f:d.f||"",ph:"meet",i:0,g:{},q:null,qi:0,c0:count(),b:S.last===today()?1:0};
 d.ids.forEach(function(id){S.pk.g[id]=mkGuess(id,S.pk)});save();meet()}

/* ---------- meet: guess, then the one-minute card ---------- */
function sec(t,x,cls){return x?'<div class="jr-sec'+(cls?" "+cls:"")+'"><span class="t">'+t+'</span><p>'+esc(x)+'</p></div>':""}
function card(r){var h='<div class="jr-card" id="jrCard">';
 if(r.anc)h+='<p class="jr-anc"><span>בקיצור</span>'+esc(r.anc)+'</p>';
 h+=sec("מה הוא עושה",r.does);
 h+=sec("מתי קוראים לו",r.when);
 if(r.px&&r.px.length)h+='<div class="jr-chips"><span>למשל:</span>'+r.px.map(function(x){return'<i>'+esc(x)+'</i>'}).join("")+'</div>';
 if(r.ex0&&r.ex1)h+='<div class="jr-ba"><span class="t">אותה משימה, בלי ועם התפקיד'+(r.exT?": "+esc(r.exT):"")+'</span><div class="b"><span class="tt">בלי תפקיד</span><bdi dir="auto">'+esc(r.ex0)+'</bdi></div><div class="a"><span class="tt">עם '+esc(r.he)+'</span><bdi dir="auto">'+esc(r.ex1)+'</bdi></div></div>';
 h+=sec("לא לבלבל עם",r.not);
 var more=sec("הטיפ של המקצוען",r.k,"tip");
 if(r.enw&&r.enw.length)more+='<div class="jr-sec"><span class="t">מה אומר השם באנגלית</span><p class="jr-enw">'+r.enw.map(function(w){return'<bdi dir="ltr">'+esc(w[0])+'</bdi> = '+esc(w[1])}).join(" · ")+'</p></div>';
 if(more)h+='<details class="jr-more"><summary>עוד שני דברים קטנים</summary>'+more+'</details>';
 return h+'<button class="jr-full" data-full="'+r.id+'">לכרטיס המלא של '+esc(r.he)+'</button></div>'}
function meet(){view="meet";var pk=S.pk,n=pk.ids.length,id=pk.ids[pk.i],r=R(id),g=pk.g[id]||(pk.g[id]=mkGuess(id,pk));BACK.hidden=true;
 seg(pk.ids.map(function(x,i){return i<pk.i?"ok":i===pk.i?"cur":""}));NUM.textContent=(pk.i+1)+"/"+n;
 var h='<p class="jr-kind">'+(pk.b?"תחנת בונוס · ":"")+'תפקיד חדש '+(pk.i+1)+' מתוך '+n+'</p>';
 h+='<div class="jr-who">'+icon(r,"lg")+'<div><b>'+esc(r.he)+'</b><i dir="ltr">'+esc(r.en)+(r.ab?" · "+esc(r.ab):"")+'</i><small>'+esc(FAMS[r.f].n)+' · '+["","★★★","★★","★"][tier(r)]+'</small></div></div>';
 h+='<p class="gx-q big">'+(g.ans<0?"לפני שמגלים: מה לדעתכם הוא עושה?":"מה לדעתכם הוא עושה?")+'</p><div class="gx-opts jr-g">'+g.o.map(function(oid,k){
  var cls=g.ans<0?"":k===g.a?"ok":k===g.ans?"no":"";return'<button data-g="'+k+'"'+(cls?' class="'+cls+'"':"")+(g.ans>=0?" disabled":"")+'>'+esc(R(oid).does)+'</button>'}).join("")+'</div>';
 if(g.ans>=0){var ok=g.ans===g.a;
  h+='<div class="gx-fb '+(ok?"ok":"no")+'" role="status"><p class="gx-v"><span class="'+(ok?"gx-ok":"gx-no")+'">'+(ok?"ניחוש מצוין.":"לא נורא, בשביל זה מנחשים.")+'</span> ניחוש לפני שלומדים עוזר לזכור, גם כשהוא לא מדויק. עכשיו הכרטיס:</p></div>'+card(r);
  foot(pk.i<n-1?"לתפקיד הבא":"למשחק הקצר","meet")}
 else{h+='<p class="jr-hint">אין כאן ציון. זה רק ניחוש של שנייה, והתשובה תופיע מיד.</p>';foot(null)}
 BODY.innerHTML=h}

/* ---------- quiz ---------- */
function rTile(id,hideEn){var r=R(id);return icon(r)+'<b>'+esc(r.he)+'</b>'+(hideEn?"":'<i dir="ltr">'+esc(r.en)+'</i>')}
function qBody(q){var r=R(q.r),h='<div class="gx-kind"><span class="gx-ki" aria-hidden="true">'+KIND[q.t][0]+'</span>'+KIND[q.t][1]+(q.fb?'<span class="jr-fbt">מתחנה קודמת</span>':q.rq?'<span class="jr-fbt">עוד הזדמנות</span>':"")+'</div>';
 switch(q.t){
 case"task":h+='<p class="gx-task"><span>המשימה</span>'+esc(r.px[q.p])+'</p><p class="gx-q">איזה תפקיד הייתם נותנים ל-AI?</p>';break;
 case"sit":h+='<p class="gx-task"><span>המצב</span>'+esc(r.wh[q.p][0])+'</p><p class="jr-quote">״'+esc(r.wh[q.p][1])+'״</p><p class="gx-q">למי כדאי לקרוא?</p>';break;
 case"duel":var c=r.cf[q.c],o=R(c[0]);h+='<p class="gx-q big">'+esc(r.he)+' או '+esc(o.he)+'?</p><p class="gx-q">מי מהשניים:</p><p class="jr-quote">״'+esc(q.w===0?c[2]:c[1])+'״</p>';break;
 case"en":h+=q.w===0?'<p class="gx-q">איך אומרים באנגלית:</p><p class="jr-word">'+esc(r.he)+'</p>':'<p class="gx-q">מה זה בעברית:</p><p class="jr-word" dir="ltr">'+esc(r.en)+'</p>';break;
 case"wrote":h+='<p class="gx-task"><span>המשימה</span>'+esc(r.exT)+'</p><p class="gx-q">ה-AI כתב, עם תפקיד:</p><p class="jr-quote"><bdi dir="auto">'+esc(r.ex1)+'</bdi></p><p class="gx-q">איזה תפקיד הוא קיבל?</p>';break;
 case"out":h+='<p class="gx-task"><span>מה מקבלים בסוף</span>'+esc(r.out)+'</p><p class="gx-q">איזה תפקיד מוסר תוצר כזה?</p>';break;
 case"def":h+='<p class="gx-task"><span>בלי תפקיד, ה-AI נוטה לתת</span>'+esc(r.def)+'</p><p class="gx-q">איזה תפקיד מתקן בדיוק את זה?</p>';break;
 case"ask":h+='<p class="gx-q">לפני שמתחיל לעבוד, הוא ישאל אתכם:</p><p class="jr-quote">״'+esc(r.q[q.p])+'״</p><p class="gx-q">מי שואל ככה?</p>';break}
 var ans=q.ans!=null,cls=function(k){return !ans?"":k===q.a?"ok":k===q.ans?"no":""};
 if(q.t==="en")h+='<div class="gx-opts">'+q.o.map(function(id,k){var x=R(id);return'<button data-a="'+k+'"'+(cls(k)?' class="'+cls(k)+'"':"")+(ans?" disabled":"")+(q.w===0?' dir="ltr"':"")+'>'+esc(q.w===0?x.en:x.he)+'</button>'}).join("")+'</div>';
 else h+='<div class="gx-four'+(q.o.length===2?" jr-two":"")+'">'+q.o.map(function(id,k){return'<button data-a="'+k+'"'+(cls(k)?' class="'+cls(k)+'"':"")+(ans?" disabled":"")+'>'+rTile(id)+'</button>'}).join("")+'</div>';
 if(ans)h+=fb(q);return h}
function line(r,txt){return'<p class="gx-nb">'+icon(r)+'<span><b>'+esc(r.he)+'</b>: '+esc(txt)+'</span></p>'}
function fb(q){var r=R(q.r),ok=q.ans===q.a,pick=R(q.o[q.ans]),right=R(q.o[q.a]),h='<div class="gx-fb '+(ok?"ok":"no")+'" role="status"><p class="gx-v"><span class="'+(ok?"gx-ok":"gx-no")+'">'+(ok?["נכון.","בדיוק.","יפה מאוד.","כן, זה הוא."][rnd(4)]:"כמעט. התשובה מסומנת בירוק.")+'</span></p>';
 if(q.t==="duel"){var c=r.cf[q.c],o=R(c[0]);h+=line(r,c[2])+line(o,c[1])}
 else if(q.t==="en"){h+='<p class="gx-y"><b>'+esc(r.he)+'</b> = <bdi dir="ltr">'+esc(r.en)+'</bdi></p>';if(r.enw&&r.enw.length)h+='<p class="gx-y jr-enw">'+r.enw.map(function(w){return'<bdi dir="ltr">'+esc(w[0])+'</bdi> = '+esc(w[1])}).join(" · ")+'</p>';if(!ok)h+=line(pick,pick.en+" · "+pick.does)}
 else{h+=line(right,right.does);if(!ok&&pick)h+=line(pick,pick.does);if(q.t==="wrote"&&r.ex0)h+='<p class="gx-y"><b>בלי תפקיד זה היה יוצא:</b> <bdi dir="auto">'+esc(r.ex0)+'</bdi></p>'}
 return h+'</div>'}
function quiz(){view="quiz";var pk=S.pk;BACK.hidden=true;
 if(!pk.q||!pk.q.length){pk.q=mkQuiz(pk);pk.qi=0;save()}
 var q=pk.q[pk.qi];
 seg(pk.q.map(function(x,i){return x.res===1?"ok":x.res===2?"no":i===pk.qi?"cur":""}));NUM.textContent=(pk.qi+1)+"/"+pk.q.length;
 var h=pk.qi===0&&q.ans==null?'<p class="jr-kind">משחק קצר · '+pk.q.length+' שאלות, בערך '+Math.max(2,Math.round(pk.q.length*.4))+' דקות</p>':"";
 BODY.innerHTML=h+qBody(q);
 foot(q.ans!=null?(pk.qi<pk.q.length-1?"הבא":"לסיום התחנה"):null,"quiz")}
function answer(k){var pk=S.pk,q=pk.q[pk.qi];if(q.ans!=null)return;q.ans=k;var ok=k===q.a;q.res=ok?1:2;S.ask[q.r]=today();
 if(!ok){S.miss[q.r]=(S.miss[q.r]||0)+1;
  if(!pk.q.some(function(x){return x.rq&&x.r===q.r})){var fs=fmtsFor(R(q.r),q.t),nq=mkQ(q.r,fs[0]||q.t,pk);nq.rq=1;pk.q.push(nq)}}
 save();quiz();var f=$(".gx-fb",BODY);if(f)setTimeout(function(){f.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"})},40)}

/* ---------- finish ---------- */
function finish(){var pk=S.pk,t=today(),c0=count();
 pk.ids.forEach(function(id){if(S.met[id]==null)S.met[id]=t});
 S.days[t]=(S.days[t]||0)+pk.ids.length;S.last=t;
 var base=pk.q.filter(function(q){return !q.rq});pk.ok=base.filter(function(q){return q.res===1}).length;pk.all=base.length;
 pk.ph="done";pk.c1=count();pk.c0=Math.min(pk.c0==null?c0:pk.c0,c0);save();
 pk.ids.forEach(function(id){if(window.isLearned&&!isLearned(id)&&window.toggleLearned)toggleLearned(id)});
 done();
 document.dispatchEvent(new CustomEvent("jrdone",{detail:{ids:pk.ids.slice()}}))}
function burst(){var s='<svg viewBox="0 0 120 120" width="120" height="120">';for(var i=0;i<12;i++){var a=i*30*Math.PI/180,x1=60+Math.cos(a)*22,y1=60+Math.sin(a)*22,x2=60+Math.cos(a)*(i%2?44:52),y2=60+Math.sin(a)*(i%2?44:52);s+='<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" class="'+(i%2?"b2":"b1")+'"/>'}
 return s+'<circle cx="60" cy="60" r="15" class="bc"/><path d="m53 60 5 5 9-10" class="bk"/></svg>'}
function done(){view="done";var pk=S.pk,T=ROLES.length,c1=count(),c0=pk.c0||0;BACK.hidden=true;seg([]);NUM.textContent="";foot(null);
 var ms=[],r0=rankOf(c0),r1=rankOf(c1);
 if(r1[0]>r0[0])ms.push("🏅 דרגה חדשה: "+r1[1]);
 [1,2,3].forEach(function(ch){var rs=ROLES.filter(function(r){return tier(r)===ch});if(pk.ids.some(function(id){return tier(R(id))===ch})&&rs.every(function(r){return lrn(r.id)}))ms.push("⭐ סיימתם את פרק "+ch+": "+CH[ch])});
 var fs={};pk.ids.forEach(function(id){fs[R(id).f]=1});Object.keys(fs).forEach(function(f){if(ROLES.filter(function(r){return r.f===f}).every(function(r){return lrn(r.id)}))ms.push("🧭 השלמתם תחום שלם: "+FAMS[f].n)});
 var nx=nextRank(c1);
 var h='<div class="jr-end"><div class="jr-burst" aria-hidden="true">'+burst()+'</div><h2 class="jr-h2">'+(pk.b?"תחנת הבונוס הושלמה":"התחנה הושלמה")+'</h2>'+
  '<p class="gx-score"><b>'+c1+'</b>מתוך '+T+' תפקידים במסע שלכם</p>'+bar(c1,T,"big")+
  (ms.length?'<div class="jr-ms">'+ms.map(function(m){return'<p>'+esc(m)+'</p>'}).join("")+'</div>':"")+
  '<p class="jr-line">'+pk.ok+' מתוך '+pk.all+' תשובות נכונות בניסיון הראשון.'+(pk.ok===pk.all?" מושלם.":" מה שהתבלבל יחזור אליכם בתחנות הבאות.")+'</p></div>';
 h+='<p class="gx-sh">פגשתם היום</p><div class="gx-rows">'+pk.ids.map(function(id){var r=R(id);return'<button class="gx-row" data-full="'+id+'">'+icon(r)+'<span class="gx-rt"><b>'+esc(r.he)+'</b><small>'+esc(r.anc||r.dHe||"")+'</small></span><span class="gx-rk ok">✓</span></button>'}).join("")+'</div>';
 h+='<div class="jr-prog sm"><p class="jr-pl">הדרגה שלכם: <b>'+esc(r1[1])+'</b>'+(nx&&nx[0]<=T&&nx[0]>c1?' · עוד '+(nx[0]-c1)+' ל"'+esc(nx[1])+'"':"")+'</p>'+(c1<T?'<p class="jr-eta">'+eta()+'</p>':"")+(streak()>=2?'<p class="jr-st">🔥 '+streak()+' ימים ברצף במסע</p>':"")+
  '<p class="jr-note">התפקידים נדלקו בשמיים, ויופיעו בחזרה היומית בימים הקרובים. ככה הם נשארים בזיכרון.</p></div>';
 h+='<div class="gx-endb">'+(c1<T?'<button class="go" data-act="bonus">עוד תחנה עכשיו</button>':'')+'<button class="abtn" data-act="map">למפת המסע</button></div><button class="jr-link plain" data-act="close">סיום להיום</button>';
 BODY.innerHTML=h;SC.scrollTop=0}

/* ---------- the map ---------- */
function map(push){if(view!=="map")from=push?view:null;view="map";BACK.hidden=!from;seg([]);NUM.textContent="";foot(null);
 var h='<h1 class="jr-h1">מפת המסע</h1><p class="jr-sub">כל התפקידים, לפי שלושה פרקים ולפי תחום. תפקיד צבעוני כבר במסע שלכם. אפשר לגעת בכל תפקיד, גם כזה שעוד לא הגעתם אליו, ולפתוח את הכרטיס שלו.</p>'+progCard();
 h+='<div class="jr-ranks" aria-label="הדרגות במסע">'+RANKS.map(function(x){var on=count()>=x[0];return'<span class="'+(on?"on":"")+'"><b>'+x[0]+'</b>'+esc(x[1])+'</span>'}).join("")+'</div>';
 [1,2,3].forEach(function(ch){var rs=ROLES.filter(function(r){return tier(r)===ch}),dn=rs.filter(function(r){return lrn(r.id)}).length;
  h+='<section class="jr-ch"><div class="jr-chh"><b>פרק '+ch+': '+CH[ch]+'</b><span>'+dn+' מתוך '+rs.length+'</span></div>'+bar(dn,rs.length);
  FORD.forEach(function(f){var fr=rs.filter(function(r){return r.f===f});if(!fr.length)return;var fd=fr.filter(function(r){return lrn(r.id)}).length;
   h+='<div class="jr-fam"><div class="jr-fh"><span>'+esc(FAMS[f].n)+'</span><small>'+fd+"/"+fr.length+'</small></div><div class="jr-ics">'+fr.map(function(r){var on=lrn(r.id);
    return'<button class="jr-ic'+(on?" on":"")+'" data-full="'+r.id+'">'+(on?icon(r):'<span class="jr-q" aria-hidden="true">'+r.ic+'</span>')+'<small>'+esc(r.he)+'</small></button>'}).join("")+'</div></div>'});
  h+='</section>'});
 BODY.innerHTML=h;SC.scrollTop=0}

/* ---------- events ---------- */
$(".jr-x",O).addEventListener("click",close);
BACK.addEventListener("click",function(){if(view==="map"&&from){from=null;route()}else close()});
GO.addEventListener("click",function(){var pk=S.pk;if(!pk)return hub();
 if(footAct==="meet"){pk.i++;if(pk.i>=pk.ids.length){pk.ph="quiz";pk.q=null}save();pk.ph==="quiz"?quiz():meet();SC.scrollTop=0}
 else if(footAct==="quiz"){pk.qi++;save();if(pk.qi>=pk.q.length)finish();else{quiz();SC.scrollTop=0}}});
BODY.addEventListener("click",function(e){var t;
 if(t=e.target.closest("[data-g]")){var pk=S.pk,g=pk&&pk.g[pk.ids[pk.i]];if(!g||g.ans>=0)return;g.ans=+t.dataset.g;save();meet();var c=$(".gx-fb",BODY);if(c)setTimeout(function(){c.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"})},40);return}
 if(t=e.target.closest("[data-a]")){answer(+t.dataset.a);return}
 if(t=e.target.closest("[data-door]")){start(+t.dataset.door);return}
 if(t=e.target.closest("[data-size]")){S.n=+t.dataset.size;save();hub();toast("מעכשיו: "+S.n+" תפקידים חדשים בכל תחנה");return}
 if(t=e.target.closest("[data-full]")){openRole(t.dataset.full);return}
 if(t=e.target.closest("[data-act]")){var a=t.dataset.act;
  if(a==="map")map(true);else if(a==="close")close();else if(a==="bonus"){S.pk=null;save();hub()}}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!O.hidden)close()});
document.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-jr]");if(t&&!O.contains(t)){e.preventDefault();e.stopPropagation();open(t.getAttribute("data-jr"))}},true);
/* coming back from a full role card reopens the journey */
var RV=document.getElementById("rview");
if(RV)new MutationObserver(function(){if(RV.hidden&&reopen){reopen=false;setTimeout(function(){open()},60)}}).observe(RV,{attributes:true,attributeFilter:["hidden"]});
document.addEventListener("learnedchange",paint);

/* ---------- home screen and practice entry ---------- */
function stepInfo(){var c=count(),T=ROLES.length,pk=S.pk,t=today();
 if(c>=T&&!(pk&&pk.ph!=="done"))return{d:1,b:"מסע התפקידים: הגעתם לכל "+T,s:"מכאן החזרה היומית שומרת אותם בזיכרון"};
 if(pk&&pk.ph==="meet")return{d:0,b:"מסע התפקידים: ממשיכים",s:"תפקיד "+(pk.i+1)+" מתוך "+pk.ids.length+" · התחנה מחכה איפה שעצרתם"};
 if(pk&&pk.ph==="quiz")return{d:0,b:"מסע התפקידים: המשחק הקצר",s:"שאלה "+(pk.qi+1)+" מתוך "+pk.q.length+" · עוד רגע התפקידים נדלקים"};
 if(S.last===t)return{d:1,b:"מסע התפקידים: התחנה הושלמה",s:c+" מתוך "+T+" · מחר עוד "+S.n+". בא לכם בונוס? געו כאן"};
 return{d:0,b:"מסע התפקידים: "+S.n+" תפקידים חדשים",s:c+" מתוך "+T+" · ניחוש, כרטיס ומשחק קצר, בערך 5 דקות"}}
function step(ht){var i=stepInfo();return'<li><button class="step jr-step'+(i.d?" done":"")+'" data-jr="go"><span class="ck">'+(i.d?"✓":"2")+'</span><span class="tx"><b>'+esc(i.b)+'</b><small>'+esc(i.s)+'</small></span>'+(ht||"")+'</button></li>'}
function hero(){var pk=S.pk,lbl=pk&&pk.ph!=="done"?"להמשיך את התחנה במסע":"להתחיל את התחנה של היום";return'<button class="go sky-go" data-jr="go"><span>'+lbl+'</span><b>+'+(pk&&pk.ph!=="done"?pk.ids.length:Math.min(S.n,ROLES.length-count()))+'</b></button>'}
function paint(){var i=stepInfo();$$(".jr-m").forEach(function(e){e.textContent=i.b.replace("מסע התפקידים: ","")+" · "+i.s})}
window.__JR={doneToday:doneToday,count:count,step:step,hero:hero,open:open,state:function(){return S},_t:{mkQ:mkQ,qBody:qBody,fb:fb,card:card,doors:doors,FMT:FMT,can:can}};
paint();
if(window.renderHome)try{renderHome()}catch(e){}
})();
