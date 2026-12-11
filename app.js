// =====================================================
// app.js —— 功能程式（像 PHP 的 add_api.php）
// 畫面互動、試算、AI 判斷、報修流程都在這裡
// 只更新資料時不用改這個檔案
// =====================================================
{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let favs=[];try{favs=JSON.parse(localStorage.getItem('hz-favs')||'[]')}catch(e){}
const state={};H.forEach(h=>state[h.id]={empty:false,sty:'原始'});

function room(h,o={}){
 const s=o.sty&&STY[o.sty]?STY[o.sty]:{wall:h.wall,floor:h.floor,sofa:'#c4704f'};
 const furn=o.empty?'':`<rect x="40" y="150" width="120" height="36" rx="8" fill="${s.sofa}"/><rect x="36" y="134" width="128" height="22" rx="8" fill="${s.sofa}" opacity=".85"/><rect x="180" y="168" width="70" height="8" rx="3" fill="#6b4f3a"/><rect x="186" y="176" width="6" height="14" fill="#6b4f3a"/><rect x="238" y="176" width="6" height="14" fill="#6b4f3a"/><ellipse cx="150" cy="200" rx="90" ry="8" fill="#000" opacity=".12"/><path d="M290 150c0-14 18-20 18-34 6 14 14 18 10 34z" fill="#5f8f5a"/><rect x="292" y="150" width="22" height="30" rx="3" fill="#d6cfc4"/>`;
 return `<svg viewBox="0 0 340 212" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="340" height="140" fill="${s.wall}"/><polygon points="0,140 340,140 340,212 0,212" fill="${s.floor}"/><path d="M0 140h340" stroke="#000" opacity=".12"/><g fill="#fff" opacity=".9"><rect x="40" y="30" width="110" height="70" rx="2"/></g><g stroke="${s.wall}" stroke-width="3"><path d="M95 30v70M40 65h110"/></g><rect x="40" y="30" width="110" height="70" fill="#bfe0f5" opacity=".35"/><rect x="230" y="50" width="52" height="90" fill="#7a2c2c"/><circle cx="274" cy="98" r="3" fill="#e9c46a"/><path d="M170 0v14" stroke="#555"/><ellipse cx="170" cy="20" rx="16" ry="6" fill="#fff"/><polygon points="0,212 70,140 0,140" fill="#000" opacity=".05"/>${furn}</svg>`}

// 有照片就顯示照片；AI 換裝或清空時改顯示插畫示意圖；照片載入失敗自動改回插畫
function pic(h,o={}){
 const showPhoto=h.img&&!o.empty&&(!o.sty||o.sty==='原始');
 return room(h,o)+(showPhoto?`<img class="photo" src="${esc(h.img)}" alt="${esc(h.t)}" loading="lazy" onerror="this.remove()">`:'')+(h.img&&!showPhoto?'<span class="aitag">AI 示意圖</span>':'');
}
function card(h){
 const st=state[h.id],f=favs.includes(h.id),d=h.o-h.p;
 return `<article class="card" id="c-${h.id}"><div class="pic">${pic(h,st)}<button class="fav" data-fav="${h.id}" aria-pressed="${f}">${f?'已追蹤':'追蹤'}</button><div class="ttl">${esc(h.t)}</div></div><div class="body"><div class="note">點下方按鈕，體驗 AI 功能</div><div class="ai"><button data-a="tour" data-id="${h.id}">AI 導覽</button><button data-a="style" data-id="${h.id}">AI 換裝</button><button data-a="clear" data-id="${h.id}">${st.empty?'還原家具':'AI 清空'}</button><button data-a="ask" data-id="${h.id}" style="grid-column:span 2">特色問 AI</button><button data-a="comm" data-id="${h.id}">社區問 AI</button></div><div class="price"><b>${h.p.toLocaleString()} 萬</b>${d>0?`<s>${h.o.toLocaleString()} 萬</s><span class="drop">↓${d} 萬</span>`:''}</div><p class="addr">新北市${h.z}${esc(h.road)}<br>建坪 ${h.ping} 坪／${h.f}／${h.r} 房 ${h.lv} 廳 ${h.b} 衛／屋齡 ${h.age} 年</p><div class="comm">${esc(h.c)}</div><div class="act"><button class="alt" data-a="book" data-id="${h.id}">預約看屋</button><button data-a="loanfor" data-id="${h.id}">算月付</button></div></div></article>`}

function renderRail(){
 const q=$('#q').value.trim();
 const list=H.filter(h=>!q||(h.z+h.road+h.c+h.t).includes(q));
 $('#rail').innerHTML=list.length?list.map(card).join(''):'<div class="empty">找不到符合的物件，換個關鍵字試試。</div>';
 $('#cnt').textContent=q?`找到 ${list.length} 間`:'精選物件';
}
function mini(h,extra){return `<div class="mini"><div class="pic">${pic(h,{})}</div><div class="t"><div style="font-weight:700">${esc(h.t)}</div><b>${extra}</b><div class="note">${h.z}／${h.ping} 坪／${h.f}</div></div></div>`}

function renderDeal(){
 const q=$('#dq').value.trim(),z=$('#dz').value;
 const rows=D.filter(d=>(!q||d[0].includes(q))&&(!z||DZ[d[0]]===z));
 $('#dt').innerHTML=rows.map(d=>`<tr><td>${esc(d[0])}<div class="note">${DZ[d[0]]}</div></td><td>${d[1]}</td><td class="n">${d[2]}</td><td class="n">${d[3].toLocaleString()} 萬</td><td class="n">${(d[3]/d[2]).toFixed(1)} 萬</td></tr>`).join('')||'<tr><td colspan="5" class="empty">沒有符合的成交紀錄</td></tr>';
 if(rows.length){const a=rows.reduce((s,d)=>s+d[3]/d[2],0)/rows.length;$('#dsum').textContent=`共 ${rows.length} 筆，平均單價每坪 ${a.toFixed(1)} 萬`}else $('#dsum').textContent='';
}
function renderAI(){
 const b=+$('#fb').value||0,r=+$('#fr').value,z=$('#fz').value,a=+$('#fa').value||99;
 const sc=H.map(h=>{let s=0;if(h.p<=b)s+=40;else s-=Math.min(40,(h.p-b)/10);if(h.r>=r)s+=25;if(!z||h.z===z)s+=20;if(h.age<=a)s+=15;return[h,Math.max(0,Math.round(s))]}).sort((x,y)=>y[1]-x[1]);
 $('#ailist').innerHTML=sc.map(([h,s])=>mini(h,`${h.p} 萬・符合度 ${s}%`)).join('');
}
function renderRent(){$('#rentlist').innerHTML=R.map(h=>mini({...h,t:h.t+(h.m?'（代管）':'')},`月租 ${h.p.toLocaleString()} 元`)).join('')}

const dlg=$('#dlg'),sheet=$('#sheet');
function open(html){sheet.oninput=null;sheet.onclick=null;sheet.innerHTML=`<button class="close" data-close>關閉</button>`+html;dlg.classList.add('on');sheet.querySelector('button').focus()}
function shut(){dlg.classList.remove('on')}
const pmt=(P,y,yrs,g)=>{const r=y/1200,n=yrs*12-g*12;return{gi:P*r,m:r?P*r/(1-(1+r)**-n):P/n}};
function loanUI(amt){open(`<h3>房貸試算</h3><div class="row"><label>貸款金額（萬）<input id="la" type="number" value="${amt}"></label><label>年利率（%）<input id="lr" type="number" value="2.2" step="0.05"></label></div><div class="row"><label>年限<select id="ly"><option>20</option><option selected>30</option><option>40</option></select></label><label>寬限期（年）<select id="lg"><option>0</option><option>1</option><option>2</option><option>3</option></select></label></div><div class="big" id="lo"></div><div class="note" id="lo2"></div>`);
 const f=()=>{const P=(+$('#la').value||0)*1e4,x=pmt(P,+$('#lr').value||0,+$('#ly').value,+$('#lg').value);$('#lo').textContent=`每月約 ${Math.round(x.m).toLocaleString()} 元`;$('#lo2').textContent=+$('#lg').value?`寬限期內每月只繳利息約 ${Math.round(x.gi).toLocaleString()} 元`:'本息平均攤還'};
 sheet.oninput=f;f()}
function downUI(){open(`<h3>自備款試算</h3><div class="row"><label>房屋總價（萬）<input id="dp" type="number" value="1500"></label><label>貸款成數<select id="dr"><option value="0.7">7 成</option><option value="0.8" selected>8 成</option></select></label></div><div class="big" id="do"></div><div class="note" id="do2"></div>`);
 const f=()=>{const p=+$('#dp').value||0,r=+$('#dr').value,d=p*(1-r),fee=p*0.03;$('#do').textContent=`自備款約 ${Math.round(d+fee)} 萬`;$('#do2').textContent=`頭期款 ${Math.round(d)} 萬＋稅費、仲介費等雜支約 ${Math.round(fee)} 萬（以總價 3% 粗估）`};
 sheet.oninput=f;f()}
function valueUI(){open(`<h3>售屋行情試算</h3><div class="row"><label>區域<select id="vz">${Object.keys(ZP).map(z=>`<option>${z}</option>`).join('')}</select></label><label>建坪<input id="vp" type="number" value="30"></label></div><div class="big" id="vo"></div><div class="note" id="vo2"></div>`);
 const f=()=>{const u=ZP[$('#vz').value],p=+$('#vp').value||0;$('#vo').textContent=`約 ${Math.round(u*p*0.92)}～${Math.round(u*p*1.08)} 萬`;$('#vo2').textContent=`示範行情：該區平均每坪 ${u} 萬`};
 sheet.oninput=f;f()}

document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.close!==undefined||e.target===dlg)return shut();
 if(b.dataset.t){document.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-selected',t===b));document.querySelectorAll('.panel').forEach(p=>p.hidden=p.id!=='p-'+b.dataset.t);return}
 if(b.dataset.fav){const i=b.dataset.fav;favs=favs.includes(i)?favs.filter(x=>x!==i):[...favs,i];try{localStorage.setItem('hz-favs',JSON.stringify(favs))}catch(e){}b.setAttribute('aria-pressed',favs.includes(i));b.textContent=favs.includes(i)?'已追蹤':'追蹤';return}
 if(b.dataset.tool){return({loan:()=>loanUI(1200),down:downUI,value:valueUI})[b.dataset.tool]()}
 const h=H.find(x=>x.id===b.dataset.id),a=b.dataset.a;if(!h)return;
 if(a==='clear'){state[h.id].empty=!state[h.id].empty;const c=$('#c-'+h.id);c.outerHTML=card(h);return}
 if(a==='style'){open(`<h3>AI 換裝：${esc(h.c)}</h3><div class="pic" id="sp" style="border-radius:14px;overflow:hidden">${pic(h,state[h.id])}</div><div class="styles">${Object.keys(STY).map(k=>`<button data-sty="${k}" aria-pressed="${state[h.id].sty===k}">${k}</button>`).join('')}</div><p class="note">選一種風格，看看裝潢後的樣子。</p>`);
  sheet.onclick=ev=>{const s=ev.target.closest('[data-sty]');if(!s)return;state[h.id].sty=s.dataset.sty;$('#sp').innerHTML=pic(h,state[h.id]);sheet.querySelectorAll('[data-sty]').forEach(x=>x.setAttribute('aria-pressed',x===s));$('#c-'+h.id).outerHTML=card(h)};return}
 if(a==='tour'){const st=[`歡迎來到「${h.c}」，這間位在${h.z}${h.road}，${h.f}，建坪 ${h.ping} 坪。`,`格局是 ${h.r} 房 ${h.lv} 廳 ${h.b} 衛，${h.sun}。`,`生活機能：${h.sch}；交通：${h.mrt}。`,`目前開價 ${h.p} 萬，換算每坪約 ${(h.p/h.ping).toFixed(1)} 萬${h.o>h.p?`，已降價 ${h.o-h.p} 萬`:''}。`];let i=0;
  open(`<h3>AI 導覽</h3><div class="pic" style="border-radius:14px;overflow:hidden">${pic(h,state[h.id])}</div><div class="bubble" id="tb"></div><button class="main" id="tn">下一段</button>`);
  const show=()=>{$('#tb').textContent=`（${i+1}/${st.length}）`+st[i];$('#tn').textContent=i<st.length-1?'下一段':'重新播放'};show();$('#tn').onclick=()=>{i=(i+1)%st.length;show()};return}
 if(a==='ask'||a==='comm'){const Q=a==='ask'?{'採光如何？':h.sun,'附近學校？':h.sch,'通勤方便嗎？':h.mrt,'單價划算嗎？':`每坪約 ${(h.p/h.ping).toFixed(1)} 萬，${h.z}示範行情每坪 ${ZP[h.z]} 萬。`}:{'管理費多少？':h.fee,'屋齡多久？':`屋齡約 ${h.age} 年`,'社區最近成交？':D.filter(d=>d[0]===h.c).map(d=>`${d[1]} 成交 ${d[3]} 萬（${d[2]} 坪）`).join('；')||'暫無資料'};
  open(`<h3>${a==='ask'?'特色問 AI':'社區問 AI'}：${esc(h.c)}</h3><div class="chips">${Object.keys(Q).map(k=>`<button data-q="${k}">${k}</button>`).join('')}</div><div id="ans"></div>`);
  sheet.onclick=ev=>{const q=ev.target.closest('[data-q]');if(!q)return;$('#ans').insertAdjacentHTML('beforeend',`<div class="bubble"><b>${esc(q.dataset.q)}</b><br>${esc(Q[q.dataset.q])}</div>`)};return}
 if(a==='loanfor')return loanUI(Math.round(h.p*0.8));
 if(a==='book'){open(`<h3>預約看屋：${esc(h.c)}</h3><form id="bf"><label>姓名<input required id="bn"></label><label>電話<input required type="tel" id="bt"></label><label>希望時段<select><option>平日晚上</option><option>週六</option><option>週日</option></select></label><button class="main">送出預約</button></form>`);
  $('#bf').onsubmit=ev=>{ev.preventDefault();$('#bf').outerHTML=`<div class="bubble">已記下 ${esc($('#bn').value)} 的預約需求。這是示範 App，資料不會真的送出。</div>`};return}
});
dlg.addEventListener('click',e=>{if(e.target===dlg)shut()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut();if(e.target.id==='rail'&&(e.key==='ArrowRight'||e.key==='ArrowLeft'))step(e.key==='ArrowRight'?1:-1)});
function step(d){const r=$('#rail');r.scrollBy({left:d*r.clientWidth*0.9,behavior:'smooth'})}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
const zs=Object.keys(ZP).map(z=>`<option>${z}</option>`).join('');$('#dz').insertAdjacentHTML('beforeend',zs);$('#fz').insertAdjacentHTML('beforeend',zs);
$('#q').oninput=renderRail;$('#dq').oninput=renderDeal;$('#dz').onchange=renderDeal;
['#fb','#fr','#fz','#fa'].forEach(s=>$(s).addEventListener('input',renderAI));
renderRail();renderDeal();renderAI();renderRent();
let cat='水';
let tks=[];try{tks=JSON.parse(localStorage.getItem('hz-tickets')||'[]')}catch(e){}
const ST=['已報修','已派工','處理中','已完成'];
const save=()=>{try{localStorage.setItem('hz-tickets',JSON.stringify(tks))}catch(e){}};
let cur=null;
function diagnose(txt){const hit=KB.find(x=>x.k.some(w=>txt.includes(w)));return hit||{t:cat+'類問題',self:false,s:['請盡量描述位置、發生時間與狀況，並拍照','管理人員會先電話了解再安排派工'],w:'',fee:'待現場評估'}}
function renderCats(){$('#xc').innerHTML=CAT.map(c=>`<button data-cat="${c}" aria-pressed="${c===cat}">${c}</button>`).join('')}
function renderTk(){
 $('#s1').textContent=tks.filter(t=>t.st<3&&!t.selfok).length;$('#s2').textContent=tks.filter(t=>t.st===3&&!t.selfok).length;$('#s3').textContent=tks.filter(t=>t.selfok).length;
 $('#xl').innerHTML=tks.length?tks.slice().reverse().map(t=>{const col=t.selfok?'#2e9b5b':['#e0342b','#ff7a1a','#2453d6','#2e9b5b'][t.st];return `<div class="tk"><div class="tk-h"><div><b>${esc(t.dt)}</b><div class="note">${esc(t.o)}・${esc(t.c)}・${esc(t.u)}</div></div><span class="badge" style="background:${col};color:#fff">${t.selfok?'房客自行排除':ST[t.st]}</span></div><div style="margin-top:6px">${esc(t.d)}</div>${t.selfok?'':`<div class="steps">${ST.map((s,i)=>`<div class="${i<=t.st?'on':''}"></div>`).join('')}</div><div class="sl">${ST.map(s=>`<span>${s}</span>`).join('')}</div>`}<div class="note" style="margin-top:6px">${esc(t.log[t.log.length-1])}</div>${t.selfok||t.st===3?'':`<div class="act"><button class="alt" data-tdel="${t.id}">取消報修</button><button data-tnext="${t.id}">管理員：${ST[t.st+1]}</button></div>`}</div>`}).join(''):'<div class="empty">目前沒有報修紀錄</div>';
}
function now(){const d=new Date();return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`}
function fixInit(){
 $('#xo').innerHTML=R.filter(r=>r.m).map(r=>`<option>${esc(r.t)}</option>`).join('');renderCats();renderTk();
 $('#xc').onclick=e=>{const b=e.target.closest('[data-cat]');if(b){cat=b.dataset.cat;renderCats()}};
 $('#xa').onclick=()=>{const d=$('#xd').value.trim();if(!d){$('#xr').innerHTML='<div class="diag">請先描述一下狀況。</div>';return}
  const g=diagnose(d);cur={g,d};
  $('#xr').innerHTML=`<div class="diag"><h4>AI 初判：${esc(g.t)}</h4>${g.w?`<p class="warn">⚠ ${esc(g.w)}</p>`:''}<div>${g.self?'可以先試試這些步驟：':'建議處理方式：'}</div><ul>${g.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="note">若需派工，預估費用約 ${esc(g.fee)} 元（示範數字，實際依現場報價）</div><div class="act">${g.self?'<button class="alt" id="xok">已自行排除</button>':''}<button id="xgo" ${g.self?'':'style="grid-column:span 2"'}>送出報修派工</button></div></div>`;
  const add=selfok=>{tks.push({id:Date.now(),dt:now(),o:$('#xo').value,c:cat,u:$('#xu').value.split('（')[0],d:cur.d,st:0,selfok,log:[selfok?`${now()} 房客依 AI 建議自行排除`:`${now()} 已收到報修：${cur.g.t}`]});save();renderTk();$('#xr').innerHTML=`<div class="diag">${selfok?'太好了，已記錄為自行排除。':'報修單已送出，管理人員會盡快聯絡你。'}</div>`;$('#xd').value=''};
  $('#xgo').onclick=()=>add(false);if($('#xok'))$('#xok').onclick=()=>add(true)};
 $('#xl').onclick=e=>{const n=e.target.closest('[data-tnext]'),x=e.target.closest('[data-tdel]');
  if(n){const t=tks.find(t=>t.id==n.dataset.tnext);t.st++;t.log.push(`${now()} ${['','已指派水電師傅，預計聯絡時間 24 小時內','師傅已到場處理中','維修完成，請房客確認'][t.st]}`);save();renderTk()}
  if(x){tks=tks.filter(t=>t.id!=x.dataset.tdel);save();renderTk()}};
}
fixInit();

}
