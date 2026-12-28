// ===== Раздел «Моё»: слова, повторение, письмо, чтение =====
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){alert('Не удалось сохранить на телефоне.')}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const myList=()=>get('ae-words',[]),saveW=w=>put('ae-words',w),top1=()=>back('mine()','Моё');
function mine(){const w=myList(),due=w.filter(x=>x.next<=Date.now()).length;view('<h1>🎒 Моё</h1>'+row('myWords()','📝 Мои слова',`Сохранено: ${w.length}`)+row('review()','🔁 Повторить сегодня',`Ждут повторения: ${due}`)+row('writing()','✍️ Писать','Темы с самопроверкой')+row('reading()','📖 Читать','Короткие тексты с вопросами'))}
async function translate(t){const k=t.toLowerCase(),hit=DATA.vo.concat(DATA.ph).find(x=>x.en.toLowerCase()==k);if(hit)return hit.ru;
 const r=await fetch('https://api.mymemory.translated.net/get?langpair=en|ru&q='+encodeURIComponent(t)),j=await r.json();if(j.responseStatus!=200)throw 0;return j.responseData.translatedText}
async function addWord(t){t=(t||'').trim();if(!t)return false;const w=myList();if(w.some(x=>x.en.toLowerCase()==t.toLowerCase()))return true;
 w.unshift({en:t,ru:'',box:0,next:Date.now()});saveW(w);try{const ru=await translate(t),n=myList(),x=n.find(a=>a.en==t);if(x){x.ru=ru;saveW(n)}}catch(e){}return true}
function myWords(){view(top1()+'<h1>📝 Мои слова</h1><input id="nw" placeholder="Слово или фраза по-английски" autocapitalize="off"><button class="btn" onclick="addTyped()">Добавить и перевести</button><small>Или выдели слово в уроке и нажми «В мои слова».</small>'+myList().map((x,i)=>row(`wordPage(${i})`,esc(x.en),esc(x.ru||'перевода пока нет'))).join(''))}
async function addTyped(){const b=$('nw');if(await addWord(b.value))myWords()}
function wordPage(i){const w=myList(),x=w[i];if(!x)return myWords();const re=new RegExp('\\b'+x.en.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i');
 const ex=lessons().flatMap(l=>l.body.filter(s=>s[0]=='>'&&re.test(s.split('|')[0])).map(s=>[...s.slice(1).split('|'),l])).slice(0,3);
 view(back('myWords()','Мои слова')+`<h1>${esc(x.en)}</h1><button class="btn" id="sp">🔊 Слушать</button><p id="msg"></p><input id="tr" value="${esc(x.ru)}" placeholder="Перевод"><button class="btn g" id="sv">Сохранить перевод</button><button class="btn" id="au">Перевести заново</button>`+
 (ex.length?'<h3>Примеры из уроков</h3>'+ex.map(([en,ru,l])=>`<button class="box" onclick="libLes(${l.i})">${en}<small>${ru||''}</small><small>Урок: ${l.title}</small></button>`).join(''):'')+
 '<button class="btn" id="cl">📋 Скопировать вопрос для Claude</button><button class="btn r" id="del">Удалить</button><small>Автоперевод делает MyMemory, он может ошибаться в авиационных терминах.</small>');
 const save=ru=>{x.ru=ru;saveW(w);wordPage(i)};$('sp').onclick=()=>speak(x.en);$('sv').onclick=()=>save($('tr').value);
 $('au').onclick=async()=>{try{save(await translate(x.en))}catch(e){$('msg').textContent='Перевести не получилось. Нужен интернет, или исчерпан дневной лимит.'}};
 $('cl').onclick=()=>copy(`Объясни по-русски «${x.en}» в авиационном английском: перевод, когда говорят, 3 примера с переводом.`);
 $('del').onclick=()=>{w.splice(i,1);saveW(w);myWords()}}
function copy(t){navigator.clipboard?.writeText(t).then(()=>alert('Скопировано. Вставь в чат с Claude.'),()=>prompt('Скопируй текст:',t))}
function review(){const w=myList(),i=w.findIndex(x=>x.next<=Date.now());if(i<0)return view(top1()+'<h1>🔁 Повторение</h1><p>На сегодня всё повторено.</p>');const x=w[i];
 view(top1()+`<div class="box big">${esc(x.en)}</div><div id="ans"></div><div class="dock"><button class="glass" id="shw">Показать перевод</button></div>`);
 $('shw').onclick=()=>{$('ans').innerHTML=`<div class="box big">${esc(x.ru||'перевода нет')}</div><div class="row"><button class="btn r" id="no">Забыл</button><button class="btn g" id="yes">Помню</button></div>`;
  const rate=ok=>{x.box=ok?Math.min(x.box+1,4):0;x.next=Date.now()+[0,1,3,7,21][x.box]*864e5+(ok?0:6e4);saveW(w);review()};$('no').onclick=()=>rate(false);$('yes').onclick=()=>rate(true)}}
const TOPICS=['Describe an abnormal situation you have experienced or imagined.','Why did you choose aviation?','What would you do if the weather closed your destination?','Write a short report about a bird strike.','Free writing: your day in English.'];
function writing(){const d=get('ae-texts',{});view(top1()+'<h1>✍️ Писать</h1>'+TOPICS.map((t,i)=>row(`write(${i})`,t,d[i]?d[i].split(/\s+/).filter(Boolean).length+' слов':'Пока пусто')).join(''))}
function write(i){view(back('writing()','Темы')+`<h3>${TOPICS[i]}</h3><textarea id="tx" rows="10" style="width:100%;font:16px sans-serif;padding:14px;border-radius:18px;background:var(--card);color:var(--text)">${esc(get('ae-texts',{})[i]||'')}</textarea><small id="cnt"></small><details class="box"><summary>Проверь себя</summary><p>• Есть начало, причина, пример, вывод?<br>• Времена согласованы?<br>• Есть because, however, so?<br>• Артикли a и the на месте?</p></details><button class="btn" id="chk">📋 Скопировать на проверку Claude</button>`);
 const a=$('tx'),n=()=>$('cnt').textContent='Слов: '+a.value.split(/\s+/).filter(Boolean).length+'. Сохраняется само.';a.oninput=()=>{const d=get('ae-texts',{});d[i]=a.value;put('ae-texts',d);n()};n();
 $('chk').onclick=()=>copy(`Проверь мой текст по авиационному английскому (цель ИКАО 5), объясни ошибки по-русски.\nТема: ${TOPICS[i]}\n\n${a.value}`)}
const TEXTS=[['Rough engine','Shortly after take-off the pilot noticed that the engine was running rough. He lowered the nose, informed the tower and turned back. After landing, a mechanic found water in the fuel.','Why did the pilot turn back?|The engine was running rough.','What did the mechanic find?|Water in the fuel.'],
['Fog at destination','The forecast had promised good weather, but fog formed an hour before arrival. The crew held for twenty minutes and then diverted to the alternate aerodrome, where an extra bus was waiting.','How long did they hold?|Twenty minutes.','Why did they divert?|Because of fog at the destination.'],
['Bird strike','During the final approach a large bird hit the left wing. The aircraft remained controllable, so the pilot continued the landing and reported the strike. The inspection showed a small dent.','Why did he continue?|The aircraft remained controllable.','What was the damage?|A small dent.'],
['Sick passenger','Halfway through the flight a passenger complained of chest pain. The captain declared Pan-Pan, asked for priority and requested an ambulance. A nurse on board helped until landing.','What did the captain request?|Priority and an ambulance.','Who helped the passenger?|A nurse on board.']];
function reading(){view(top1()+'<h1>📖 Читать</h1>'+TEXTS.map((t,i)=>row(`readText(${i})`,t[0],'Выделяй незнакомые слова')).join(''))}
function readText(i){const[t,body,...q]=TEXTS[i];view(back('reading()','Тексты')+`<h1>${t}</h1><div class="box">${body}</div>`+q.map(s=>`<details class="box"><summary>${s.split('|')[0]}</summary><p>${s.split('|')[1]}</p></details>`).join(''))}
// кнопка для выделенного слова
const pick=document.createElement('button');pick.className='pick';pick.textContent='＋ В мои слова';pick.hidden=true;document.body.appendChild(pick);let chosen='';
document.addEventListener('selectionchange',()=>{const s=String(getSelection()).trim();if(s&&s.length<=60&&/[a-z]/i.test(s)&&!/[а-яё]/i.test(s)&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){chosen=s;pick.textContent='＋ В мои слова';pick.hidden=false}else setTimeout(()=>{if(!String(getSelection()))pick.hidden=true},400)});
pick.addEventListener('pointerdown',e=>{e.preventDefault();addWord(chosen);pick.textContent='✓ Добавлено';setTimeout(()=>{pick.hidden=true},900)});
