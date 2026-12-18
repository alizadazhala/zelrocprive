import {scope} from './scope.mjs';
const root=document.querySelector('#brief');
const params=new URLSearchParams(location.search);
const quick=['contact','membership-enquiry'].includes(root.dataset.kind);
const partnership=params.get('kind')==='partnership';
const products=(await (await fetch('assets/planning-config.json')).json()).products;
const choices=products.flatMap(p=>p.variants.map(v=>({...v,p})));
const selected=choices.find(v=>v.p.id===params.get('product'))||choices.find(v=>v.p.id==='bespoke');
const destinations=new Map([['st-moritz','St. Moritz'],['alta','Alta'],['paris','Paris'],['turks-caicos','Turks & Caicos']]);
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London'}).format(new Date());
const date=n=>new Date(Date.parse(today)+n*86400000).toISOString().slice(0,10);
const interests=['Exceptional dining','Art and culture','Wine experiences','International events','Sporting occasions','Private aviation','Yacht experiences','Wellness and spa','Nature and adventure','Romantic experiences','Shopping and fashion','Nightlife','Private villas and residences','Family experiences','Business travel'];
const input=(name,label,type='text',attrs='required')=>`<label>${label}<input type="${type}" name="${name}" maxlength="90" ${attrs}></label>`;
const pick=(name,label,items)=>`<label>${label}<select name="${name}">${items.map(v=>'<option>'+v+'</option>').join('')}</select></label>`;
const note=(name,label)=>`<label class="zp-wide">${label}<textarea maxlength="500" name="${name}"></textarea></label>`;
const check=(name,label)=>`<label class="zp-check"><input type="checkbox" name="${name}">${label}</label>`;
const section=(id,title,inner)=>`<section id="${id}" hidden><h2 tabindex="-1">${title}</h2><div class="zp-fields">${inner}</div></section>`;
const contact=input('person','Name')+input('email','Email','email')+input('phone','Telephone (optional unless calling)','tel','pattern="[+0-9 ()\\-]{7,25}"')+pick('channel','Preferred contact',['Email','Telephone']);
root.innerHTML=`<form autocomplete="off" novalidate>
 <p id="step"></p><progress aria-label="Journey progress"></progress>
 ${quick?'':section('journey','Your journey',`<label class="zp-wide">Planning service<select name="variant">${choices.map(v=>`<option value="${v.id}">${v.p.title} · ${v.label} · ${v.amountGBP?'£'+v.amountGBP.toLocaleString('en-GB'):'By proposal'}</option>`).join('')}</select></label>
 <div class="zp-wide" id="description"></div><div id="trip" class="zp-wide">
 ${check('ideas','I would like destination suggestions')}
 <div id="places" class="zp-fields">${input('count','Number of destinations','number','min="1" max="20" value="1" required')}</div>
 <div class="zp-fields">${input('start','Departure','date','min="'+today+'" required')+input('end','Return','date','min="'+today+'" required')+pick('flex','Date flexibility',['Fixed dates','A few days','A few weeks','Flexible'])+input('due','Plan needed by (optional)','date','min="'+today+'"')+input('adults','Adults','number','min="1" max="100" value="2" required')+input('children','Children','number','min="0" max="100" value="0" required')+input('origin','Departing from (optional)','text','')+pick('reason','Reason for travel',['Leisure','Celebration','Honeymoon','Family','Business','Other'])}</div>
 ${check('custom','I need a proposal for extra services or urgent assistance.')}</div>`)}
 ${quick?'':section('preferences','Your preferences',interests.map((t,i)=>check('i'+i,t)).join('')+pick('stay','Accommodation',['Open to suggestions','Hotel','Resort','Villa or residence','Chalet','Already arranged'])+input('budget','Indicative trip budget, excluding our fee (optional)','text','')+note('notes','What would make the trip yours? (optional)'))}
 ${section('details',quick?'A personal enquiry':'Your details',(quick?pick('topic','I’m interested in',['Travel planning','Dining & events','Business travel','Membership','Private partnerships','Other']):'')+contact+note('requirements',quick?'Your idea or collaboration':'Other essential requirements (optional)'))}
 ${section('review',quick?'Review your enquiry':'Review your journey','<div class="zp-wide" id="summary"></div>')}
 <p role="alert"></p><div class="zp-actions"><button type="button" class="alt" id="back">Back</button><button type="submit">Continue</button><button type="button" class="alt" id="example">Use example details</button></div></form>`;
const $=s=>root.querySelector(s),form=$('form'),f=form.elements;
let index=0,steps,ref;
const field=n=>f.namedItem(n);
const val=n=>field(n)?.value.trim()||'';
const chosen=()=>choices.find(v=>v.id===val('variant'));
function places(){
 const n=Number(val('count'));
 $('#places').hidden=field('ideas').checked;
 if(!Number.isInteger(n)||n<1||n>20)return;
 for(let i=1;i<=20;i++){
  if(i<=n&&!field('place'+i))$('#places').insertAdjacentHTML('beforeend',input('place'+i,i===1?'Destination or country':'Destination '+i));
  if(field('place'+i))field('place'+i).parentElement.hidden=i>n;
 }
}
function describe(){
 const v=chosen();
 $('#description').textContent=v.p.preview+' '+(v.p.mode==='digital'?'Edition dates and download availability await confirmation.':'');
 $('#trip').hidden=v.p.mode==='digital';
}
if(quick&&params.has('context')){
 const summary=document.createElement('p');
 summary.textContent='Your selection · '+params.get('context').slice(0,180);
 $('#details .zp-fields').prepend(summary);
}
if(quick)field('topic').value=partnership?'Private partnerships':root.dataset.kind==='membership-enquiry'?'Membership':'Travel planning';
else{
 field('variant').value=selected.id;
 field('variant').onchange=()=>{describe();show()};
 field('count').oninput=field('ideas').onchange=places;
 places();describe();
 field('place1').value=destinations.get(params.get('experience'))||'';
}
function assess(){
 const data={variant:val('variant'),start:val('start'),end:val('end'),due:val('due'),adults:+val('adults'),children:+val('children'),individual:field('custom').checked||val('reason')==='Business'||field('i14').checked,
 destinations:field('ideas').checked?[]:Array.from({length:+val('count')},(_,i)=>val('place'+(i+1)))};
 return scope(data,products,today);
}
function review(){
 const panel=$('#summary');
 panel.replaceChildren();
 const add=(tag,text)=>{const t=document.createElement(tag);t.textContent=text;panel.append(t);return t};
 if(quick&&params.has('context'))add('p',$('#details p').textContent);
 const dl=add('dl','');
 for(const step of steps.slice(0,-1)){
  const group=$('#'+step);
  for(const el of group.querySelectorAll('input,select,textarea')){
   if(el.parentElement.hidden||el.closest('#places[hidden], #trip[hidden]')||!val(el.name)||el.type==='checkbox'&&!el.checked)continue;
   const dt=document.createElement('dt'),dd=document.createElement('dd');
   dt.textContent=el.type==='checkbox'?el.parentElement.textContent:el.parentElement.firstChild.textContent;
   dd.textContent=el.type==='checkbox'?'Yes':el.selectedOptions?.[0].textContent||val(el.name);
   dl.append(dt,dd);
  }
  const edit=add('button','Edit '+group.querySelector('h2').textContent.toLowerCase());
  edit.className='alt';edit.type='button';edit.onclick=()=>{index=steps.indexOf(step);show(true)};
 }
 if(quick){add('p','Preview only. No enquiry will be sent.');return}
 const result=assess(),v=chosen();
 const fee='£'+v.amountGBP?.toLocaleString('en-GB');
 add('h3',result.route==='standard'?'Planning fee · '+fee+' GBP':result.route==='edition'?'Edition availability · £250':'Your personal proposal');
 add('p',result.route==='standard'?'Your example fits the standard planning limits. Our team will confirm availability and delivery in writing before payment.':result.route==='edition'?'We will confirm the edition and its travel dates before offering a download.':'Your journey deserves an individually considered proposal. Our team will confirm the ideal approach, fee and delivery around your preferences.');
 add('p',v.p.inclusions.join(' · '));
 add('p','Travel, accommodation, tickets and dining are paid directly to suppliers. Availability is confirmed separately. No payment or contract is created by this preview.');
 add('p','For distance purchases, cancellation rights may apply for 14 days. Starting services early requires an express request. You may owe a proportionate amount for work done. Immediate digital supply needs your express consent and acknowledgement of the loss of cancellation rights.');
 panel.insertAdjacentHTML('beforeend','<a class="zp-link" target="_blank" rel="noopener" href="terms-and-conditions.html">Read terms and cancellation details</a>');
}
function show(focus=false){
 steps=quick?['details','review']:chosen().p.mode==='digital'?['journey','details','review']:['journey','preferences','details','review'];
 for(const s of form.querySelectorAll('section'))s.hidden=s.id!==steps[index];
 $('#step').textContent='Step '+(index+1)+' of '+steps.length;
 $('progress').max=steps.length;$('progress').value=index+1;
 $('#back').hidden=index===0;
 $('#example').hidden=index!==0;
 $('[role=alert]').textContent='';
 const last=steps[index]==='review';
 $('button[type=submit]').textContent=last?(quick?'Preview enquiry':'Preview next step'):'Continue';
 if(last)review();
 if(focus)$('#'+steps[index]+' h2').focus();
}
$('#example').onclick=()=>{
 field('person').value='Example Traveller';field('email').value='traveller@example.invalid';
 if(!quick){field('place1').value||='Paris';field('start').value=date(60);field('end').value=date(60+(chosen().p.mode==='bundle'?Number(chosen().id.slice(-1)):3)-1);field('i1').checked=true;}
 else field('requirements').value='An illustrative introduction for a spring event.';
};
$('#back').onclick=()=>{if(index>0){index--;show(true)}};
form.onsubmit=e=>{
 e.preventDefault();
 field('phone').required=val('channel')==='Telephone';
 for(const el of $('#'+steps[index]).querySelectorAll('input,select,textarea')){
  if(el.closest('[hidden]'))continue;
  el.setCustomValidity(el.required&&!val(el.name)?'Please complete this field.':'');
  if(!el.reportValidity())return;
 }
 if(!quick)try{assess()}catch(err){$('[role=alert]').textContent=err.message;return}
 if(index<steps.length-1){index++;show(true);return}
 const ready=!quick&&assess().route==='standard';
 ref??='DEMO-'+crypto.randomUUID().slice(0,12).toUpperCase();
 root.innerHTML='<h2 tabindex="-1">'+(ready?'Awaiting payment':'Personal review')+'</h2><p>Example reference · '+ref+'</p><p>Preview only. No brief was sent or recorded. No payment has been taken.</p><p>'+(ready?'Once availability is confirmed, you would use the matched Revolut checkout. The ZELRÔC PRIVÉ Team will check your payment and contact you personally before planning begins.':'The ZELRÔC PRIVÉ Team would review your request and contact you personally about the next step.')+'</p><a class="zp-link" href="planning-services.html">Explore services</a>';
 $('h2').focus();
};
show();
