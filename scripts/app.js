import qs from './data.js'
import {launchConfetti} from './effects.js'

const $ = selector => document.querySelector(selector)
const key = 'pythonQuizLab.v1'
const state = {lang:'ru',theme:'dark',card:false,at:0,answers:{},checked:{},seed:Math.random()*1e8|0}
try { Object.assign(state,JSON.parse(localStorage.getItem(key))) } catch {}
const save = () => {try {localStorage.setItem(key,JSON.stringify(state))} catch {}}
const t = (ru,kk) => state.lang==='ru'?ru:kk
const size=25, hints=new Set()
const blocks=Array.from({length:Math.ceil(qs.length/size)},(_,b)=>
  qs.slice(b*size,(b+1)*size).map((_,i)=>b*size+i))
const block=()=>Math.floor(state.at/size)
const answered=i=>state.answers[i]!==undefined
const right=i=>qs[i].correct.includes(state.answers[i])
function order(i){
  let seed=state.seed+i*435991
  const values=[0,1,2,3,4]
  for(let n=4;n>0;n--){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const j=Math.floor(seed/4294967296*(n+1))
    ;[values[n],values[j]]=[values[j],values[n]]
  }
  return values
}
function add(parent,tag,cls,txt=''){
  const el=document.createElement(tag)
  el.className=cls
  el.textContent=txt
  parent.append(el)
  return el
}
function active(el,on){
  el.classList.toggle('active',on)
  el.setAttribute('aria-pressed',on)
}
function localize(){
  document.documentElement.lang=state.lang
  document.title=t('Python Quiz Lab · 298 вопросов','Python Quiz Lab · 298 сұрақ')
  const copy={
    '.intro-footer span':t('САМОСТОЯТЕЛЬНАЯ ПОДГОТОВКА','ӨЗДІК ДАЙЫНДЫҚ'),
    '.brand-copy small':t('Python · 298 вопросов','Python · 298 сұрақ'),
    '.eyebrow':t('Тренажёр · по 25 вопросов','Жаттығу · 25 сұрақтан'),
    '.hero h1':t('Тест по Python','Python бойынша тест'),
    '.hero p':t('Решай задания по порядку или выбери случайный вопрос. Язык можно менять в любой момент.','Тапсырмаларды ретімен орында немесе кездейсоқ сұрақты таңда. Тілді кез келген уақытта ауыстыра аласың.'),
    '.stat:first-child span':t('вопросов','сұрақ'),
    '.stat:nth-child(2) span':t('блоков','бөлім'),
    '.stat:last-child span':t('вариантов ответа','жауап нұсқасы'),
    '#bankInfo':t('58 примеров кода можно увеличить нажатием.','58 код суретін басып үлкейтуге болады.'),
    '#partHeading':t('Выбери блок вопросов','Сұрақтар бөлімін таңда'),
    '#partDescription':t('В последнем блоке 23 вопроса.','Соңғы бөлімде 23 сұрақ бар.'),
    '.view-switch-copy strong':t('Формат прохождения','Тест пішімі'),
    '.view-switch-copy span':t('Все вопросы блока или по одному','Бөлімдегі барлық сұрақ немесе бір-бірден'),
    '#listModeBtn':t('☷ Список','☷ Тізім'),'#cardModeBtn':t('▣ Карточки','▣ Карточкалар'),
    '#randomBtn':t('⤨ Случайный','⤨ Кездейсоқ'),'#resetBtn':t('↻ Сбросить','↻ Тазалау'),
    '#checkPartBtn':t('✓ Проверить блок','✓ Бөлімді тексеру'),
    '#resultPanel strong':t('Результат блока','Бөлім нәтижесі'),
    '#prevQuestionBtn':t('← Назад','← Артқа'),'#nextQuestionBtn':t('Далее →','Келесі →'),
    'p.footer-note':t('Python Quiz Lab · Прогресс сохраняется в этом браузере','Python Quiz Lab · Нәтиже осы браузерде сақталады'),
    '#topBtn':'↑'
  }
  for(const [s,v] of Object.entries(copy))$(s).textContent=v
  for(const [s,v] of Object.entries({'.language-switch':'Тіл','#themeToggle':'Тақырыпты ауыстыру','#partSelector':'Бөлімді таңдау','.view-switch':'Тест пішімі','.view-switch-buttons':'Көрініс','.quiz-toolbar':'Барысы','#cardNavigation':'Сұрақтарды ауыстыру','#topBtn':'Жоғары','.intro-screen':'Quiz Lab'})){
    const el=$(s)
    el.dataset.ru??=el.getAttribute('aria-label')
    el.setAttribute('aria-label',t(el.dataset.ru,v))
  }
  active($('#languageRuBtn'),state.lang==='ru')
  active($('#languageKkBtn'),state.lang==='kk')
  active($('#listModeBtn'),!state.card)
  active($('#cardModeBtn'),state.card)
  document.documentElement.dataset.theme=state.theme
  $('#themeToggle').textContent=state.theme==='dark'?'☀':'☾'
}
function progress(){
  const b=block(), ids=blocks[b], n=ids.filter(answered).length
  const pct=Math.round(100*n/ids.length)
  $('#partSelector').replaceChildren()
  blocks.forEach((rows,k)=>{
    const count=rows.filter(answered).length
    const btn=add($('#partSelector'),'button','part-btn')
    active(btn,b===k)
    btn.classList.toggle('complete',count===rows.length)
    add(btn,'span','part-label',(rows[0]+1)+' – '+(rows.at(-1)+1))
    add(btn,'span','part-meta',t('Ответы','Жауаптар')+' · '+count+' / '+rows.length)
    btn.onclick=()=>go(rows[0])
  })
  $('#questionCounter').textContent=state.card?t('Вопрос ','Сұрақ ')+(state.at+1)+' / '+qs.length:t('Блок ','Бөлім ')+(b+1)+' / '+blocks.length
  $('.counter-copy small').textContent=t('Выбрано ответов ','Жауап саны ')+n+' / '+ids.length
  $('#progressFill').style.width=pct+'%'
  $('#progressText').textContent=pct+'% '+t('завершено','аяқталды')
  $('#resultPanel').classList.toggle('visible',!!state.checked[b])
  const score=ids.filter(right).length
  $('#resultText').textContent=t('Верно ','Дұрыс ')+score+' / '+ids.length+' · '+Math.round(100*score/ids.length)+'% · '+t('Без ответа ','Жауапсыз ')+(ids.length-n)
  $('#cardNavigation').hidden=!state.card
  $('#cardPosition').textContent=(state.at+1)+' / '+qs.length
  $('#cardAnswered').textContent=t('В блоке ','Бөлімде ')+n+' / '+ids.length
  $('#prevQuestionBtn').disabled=state.at===0
  $('#nextQuestionBtn').disabled=state.at===qs.length-1
  save()
}
function mark(el,i){
  const reveal=state.checked[block()]||hints.has(i)
  for(const label of el.querySelectorAll('label')){
    const radio=label.querySelector('input')
    const ok=qs[i].correct.includes(+radio.value)
    label.classList.toggle('selected',radio.checked)
    label.classList.toggle('correct',!!reveal&&ok)
    label.classList.toggle('incorrect',!!reveal&&radio.checked&&!ok)
    label.querySelector('.option-marker').textContent=reveal&&ok?'✓':reveal&&radio.checked?'×':radio.dataset.letter
  }
}
function question(i){
  const q=qs[i],a=q[state.lang]
  const el=add($('#questionContainer'),'article','question-card')
  el.id='q'+(i+1)
  const header=add(el,'div','question-header')
  add(header,'span','question-number',t('ВОПРОС ','СҰРАҚ ')+(i+1))
  const hint=add(header,'button','hint-btn',t('Подсказка','Көмек'))
  active(hint,hints.has(i))
  hint.onclick=()=>{
    if(hints.has(i)) hints.delete(i)
    else hints.add(i)
    active(hint,hints.has(i))
    mark(el,i)
  }
  add(el,'h3','question-text',a[0])
  if(q.image){
    const link=add(el,'a','code-shot')
    link.href=q.image
    link.target='_blank'
    link.rel='noopener'
    const img=add(link,'img','')
    img.src=q.image
    img.alt=t('Увеличить код задания ','Кодты үлкейту · ')+(i+1)
  }
  const opts=add(el,'div','answer-options')
  order(i).forEach((j,k)=>{
    const label=add(opts,'label','option')
    const radio=add(label,'input','')
    radio.type='radio'
    radio.name='answer'+i
    radio.value=j
    radio.checked=state.answers[i]===j
    radio.dataset.letter='ABCDE'[k]
    add(label,'span','option-marker')
    add(label,'span','option-text',a[j+1])
    radio.onchange=()=>{
      state.at=i
      state.answers[i]=j
      mark(el,i)
      progress()
    }
  })
  mark(el,i)
}
function render(){
  localize()
  progress()
  $('#questionContainer').replaceChildren()
  ;(state.card?[state.at]:blocks[block()]).forEach(question)
  $('#loadingState').hidden=true
}
function go(i){
  if(!qs[i])return
  state.at=i
  render()
  if(!state.card&&i%size)$('#q'+(i+1)).scrollIntoView()
  else $('.quiz-toolbar').scrollIntoView()
}
for(const lang of ['Ru','Kk'])$('#language'+lang+'Btn').onclick=()=>{
  const current=[...document.querySelectorAll('article')].find(el=>el.getBoundingClientRect().bottom>100)
  const y=current?.getBoundingClientRect().top
  state.lang=lang.toLowerCase()
  render()
  if(current&&y<120)window.scrollBy({top:$('#'+current.id).getBoundingClientRect().top-y,behavior:'instant'})
}
$('#themeToggle').onclick=()=>{state.theme=state.theme==='light'?'dark':'light';localize();save()}
$('#listModeBtn').onclick=()=>{state.card=false;go(state.at)}
$('#cardModeBtn').onclick=()=>{state.card=true;go(state.at)}
$('#prevQuestionBtn').onclick=()=>go(state.at-1)
$('#nextQuestionBtn').onclick=()=>go(state.at+1)
$('#randomBtn').onclick=()=>go(Math.floor(Math.random()*qs.length))
$('#checkPartBtn').onclick=()=>{
  state.checked[block()]=true
  render()
  $('#resultPanel').scrollIntoView({block:'center'})
  if(blocks[block()].filter(right).length>=blocks[block()].length*.7)launchConfetti()
}
$('#resetBtn').onclick=()=>{
  if(!confirm(t('Сбросить ответы в этом блоке?','Осы бөлімнің жауаптары өшірілсін бе?')))return
  for(const i of blocks[block()]){delete state.answers[i];hints.delete(i)}
  delete state.checked[block()]
  go(block()*size)
}
$('#topBtn').onclick=()=>window.scrollTo({top:0,behavior:'smooth'})
render()
