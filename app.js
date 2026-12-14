"use strict";

// Fictional BYN inputs for the interactive demo. No live price source.
const catalog = [
  {
    name: 'Смартфон',
    models: [['iPhone 15', 1360, 1], ['iPhone 14', 1100, .85], ['iPhone 13', 840, .72], ['Samsung Galaxy S24', 1250, .95], ['Xiaomi 14', 960, .78]],
    repairs: [
      ['Разбит экран','Замена экрана','Дисплейный модуль',300,90],
      ['Быстро разряжается','Замена аккумулятора','Аккумулятор',120,50],
      ['Не работает камера','Замена камеры','Модуль камеры',210,75],
      ['Не работает разъём зарядки','Замена разъёма','Разъём зарядки',80,70]
    ]
  },{
    name: 'Ноутбук',
    models: [['MacBook Air M2',2100,1],['MacBook Pro M3',3600,1.35],['Lenovo IdeaPad 5',1320,.65],['ASUS Zenbook 14',1850,.87],['HP Pavilion 15',1170,.6]],
    repairs: [
      ['Повреждён экран','Замена экрана','Матрица дисплея',570,130],
      ['Плохо держит заряд','Замена аккумулятора','Аккумулятор',260,80],
      ['Не работает клавиатура','Замена клавиатуры','Клавиатура',180,120],
      ['Сильно греется','Обслуживание системы охлаждения','Термопаста',20,90]
    ]
  },{
    name:'Планшет',
    models:[['iPad Air 5',1250,1],['iPad 10',880,.73],['iPad Pro 11″',1820,1.26],['Samsung Galaxy Tab S9',1450,.9],['Xiaomi Pad 6',740,.66]],
    repairs:[
      ['Треснул экран','Замена экрана','Дисплейный модуль',350,90],
      ['Быстро разряжается','Замена аккумулятора','Аккумулятор',160,70],
      ['Не работает динамик','Замена динамика','Динамик',70,60],
      ['Не работает разъём зарядки','Замена разъёма','Разъём зарядки',60,95]
    ]
  },{
    name:'Умные часы',
    models:[['Apple Watch Series 9',690,1],['Apple Watch SE 2',430,.7],['Samsung Galaxy Watch6',470,.82],['Huawei Watch GT 4',410,.65]],
    repairs:[
      ['Треснул экран','Замена экрана','Дисплейный модуль',175,65],
      ['Быстро разряжаются','Замена аккумулятора','Аккумулятор',65,55],
      ['Не работает кнопка','Замена кнопки','Кнопка',45,70],
      ['Повреждён ремешок','Замена ремешка','Ремешок',50,10]
    ]
  }
];
const money = x => new Intl.NumberFormat('ru-RU').format(x);
const round10 = x => Math.round(x / 10) * 10;
const byn = x => money(x) + ' BYN';
function price(device, model, issue){
  const item=catalog[device], [name,base,factor]=item.models[model], work=item.repairs[issue];
  const parts=work ? round10(work[3]*factor) : 0;
  const labor=work ? work[4] : 0;
  const total=parts+labor;
  const value=work ? base-total-round10(base*.05) : round10(base*(issue===-1?1:.86));
  const tolerance=round10(value*.065);
  return {name,work,parts,labor,total,sale:money(value-tolerance)+'–'+byn(value+tolerance)};
}
const $ = selector => document.querySelector(selector);
const headerMenu = $('.menu');
const navigation = $('#navigation');
function menu(open){
  headerMenu.setAttribute('aria-expanded',String(open));
  navigation.classList.toggle('open',open);
}
headerMenu.addEventListener('click',()=>menu(!navigation.classList.contains('open')));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && navigation.classList.contains('open')){menu(false);headerMenu.focus()}
});
document.addEventListener('click',e=>{if(!headerMenu.contains(e.target))menu(false)});
window.matchMedia('(max-width:54rem)').addEventListener('change',()=>menu(false));
const flow=$('#flow'), panel=$('#panel');
const demo=price(0,0,0);
$('#repair-example').textContent= '≈ ' + byn(demo.total);
$('#sale-example').textContent=demo.sale;

let state;
const action=(id,label,cls='btn')=>'<button type="button" class="'+cls+'" data-action="'+id+'">'+label+'</button>';
function field(id,label,choices,selected){
  return '<label class="field">'+label+'<select id="'+id+'">'+choices.map(([value,name])=>'<option value="'+value+'"'+(selected===value?' selected':'')+'>'+name+'</option>').join('')+'</select></label>';
}
function show(title,html,keepFocus){
  panel.innerHTML='<h2 id="flow-title" tabindex="-1">'+title+'</h2>'+html;
  if(!flow.open) flow.showModal();
  flow.scrollTop=0;
  const focus=keepFocus ? panel.querySelector(keepFocus):$('#flow-title');
  focus.focus({preventScroll:true});
}
function start(mode,device=null,issue=null){
  state={mode,device,model:0,issue:issue ?? (mode==='sale'?-1:0),hasQuote:false};
  if(mode==='contact')return contact();
  if(mode==='example'){state.device=0;state.mode='repair';return result()}
  if(device===null)return choose();
  configure();
}
function choose(){
  const desc=state.mode==='sale'?'Что вы хотите продать?':'Что нужно отремонтировать?';
  show(desc,$('.devices .categories').outerHTML);
}
function configure(keepFocus){
  const d=catalog[state.device], isSale=state.mode==='sale';
  const choices=d.repairs.map((issue,i)=>[i,issue[0]]);
  if(isSale)choices.unshift([-1,'Всё работает, без повреждений'],[-2,'Есть потёртости и царапины']);
  const toggle='<div class="tabs" role="group" aria-label="Услуга">'+
    '<button data-mode="repair" aria-pressed="'+(!isSale)+'">Ремонт</button>'+
    '<button data-mode="sale" aria-pressed="'+isSale+'">Продажа</button></div>';
  show(d.name,toggle+
    field('model','Модель',d.models.map(([name],i)=>[i,name]),state.model)+
    field('issue',isSale?'Состояние устройства':'Что случилось?',choices,state.issue)+
    '<p class="note">В демоверсии показаны примеры моделей и условные цены в BYN.</p>'+
    action('result',isSale?'Узнать цену выкупа':'Посмотреть смету')+
    action('choose','Выбрать другое устройство','textbtn'),keepFocus);
}
function line(label,amount,emphasis=false){
  return '<div'+(emphasis?' class="sum"':'')+'><dt>'+label+'</dt><dd>'+amount+'</dd></div>';
}
function result(){
  state.hasQuote=true;
  const data=price(state.device,state.model,state.issue), work=data.work;
  const isSale=state.mode==='sale';
  const condition=work ? work[0] : state.issue===-1?'Всё работает, без повреждений':'Есть потёртости и царапины';
  const estimate=work ? '<dl class="amounts">'+line(work[2],byn(data.parts))+line('Работа мастера',byn(data.labor))+line('Всего за ремонт',byn(data.total),true)+'</dl>':'';
  const valuation='<div class="quote">'+(work?'Выкуп без ремонта':'Ориентир для продажи')+'<strong>'+data.sale+'</strong></div>';
  const labels='<p>'+data.name+' · '+condition+'</p>';
  const details=isSale ? valuation+(work?'<p>'+work[1]+' обойдётся примерно в <b>'+byn(data.total)+'</b>.</p>'+action('compare','Посмотреть смету ремонта','change'):'') : estimate+valuation;
  show(isSale?'Оценка для продажи':work[1],labels+details+
    '<p class="note">Это пример расчёта. Мастер уточнит стоимость после диагностики.</p>'+
    action('contact',isSale?'Обсудить продажу':'Записаться на диагностику')+
    action('configure','Изменить расчёт','textbtn'));
}
function contact(){
  const has=state.hasQuote;
  const header=has?catalog[state.device].models[state.model][0]+' · '+(state.mode==='sale'?'Продажа':'Диагностика'):'Выберите удобный способ связи.';
  show('Связаться с мастером','<p>'+header+'</p>'+
    field('channel','Способ связи',[[0,'Звонок'],[1,'Сообщение в Telegram']],state.channel??0)+
    field('time','Когда удобно?',[[0,'Утром, с 9 до 12'],[1,'Днём, с 12 до 17'],[2,'Вечером, с 17 до 20']],state.time??1)+
    '<label class="field">Телефон для примера<input value="+375 (XX) XXX-XX-XX" readonly aria-describedby="privacy"></label>'+
    '<p class="note" id="privacy">Демоверсия не принимает контактные данные. Заявка останется на экране и никуда не отправится.</p>'+
    action('done','Посмотреть заявку')+(has?action('result','Вернуться к расчёту','textbtn'):''));
}
function done(){
  const channel=$('#channel').selectedOptions[0].textContent;
  const time=$('#time').selectedOptions[0].textContent;
  const rows=state.hasQuote?line('Модель',catalog[state.device].models[state.model][0])+line('Услуга',state.mode==='sale'?'Оценка для продажи':'Диагностика'):'';
  show('Пример заявки','<dl class="amounts">'+rows+line('Связь',channel)+line('Время',time)+'</dl>'+
    '<p>Заявка не отправлена. В рабочей версии мастер получит эти сведения вместе с вашим номером телефона.</p>'+
    action('close','Готово')+action('contact','Изменить детали','textbtn'));
}
const actions={choose,configure:()=>configure(),result,contact,done,compare:()=>{state.mode='repair';result()},close:()=>flow.close()};
flow.addEventListener('change',e=>{
  if(['issue','model','time','channel'].includes(e.target.id))state[e.target.id]=Number(e.target.value);
});
flow.addEventListener('click',e=>{
  if(e.target===flow) flow.close();
  const b=e.target.closest('button');
  if(!b)return;
  const {action,mode,device}=b.dataset;
  if(action)actions[action]();
  if(device!==undefined)start(state.mode,Number(device));
  if(mode && state.mode!==mode){
    state.mode=mode;
    if(state.issue<0)state.issue=0;
    configure('[data-mode="'+mode+'"]');
  }
});
document.querySelectorAll('[data-go]').forEach(el=>el.addEventListener('click',()=>start(el.dataset.go)));
document.querySelectorAll('[data-part]').forEach(el=>el.addEventListener('click',()=>start('repair',0,Number(el.dataset.part))));
document.querySelectorAll('.devices [data-device]').forEach(el=>el.addEventListener('click',()=>start('repair',Number(el.dataset.device))));
