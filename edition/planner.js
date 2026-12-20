import {scope} from './scope.js';
const host=document.querySelector('#planner');
const query=new URLSearchParams(location.search);
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London'}).format(new Date());
const data=await (await fetch('assets/planning-config.json')).json();
const variants=data.products.flatMap(p=>p.variants.map(v=>({...v,p})));
const selected=variants.find(v=>v.p.id===query.get('product'))||variants.find(v=>v.p.id==='bespoke');
const field=(label,name,type,props='')=>`<label>${label}<input type="${type}" name="${name}" ${props}></label>`;
const pick=(label,name,values)=>`<label>${label}<select name="${name}">${values.map(s=>'<option>'+s+'</option>').join('')}</select></label>`;
host.innerHTML=`<form autocomplete="off"><progress max="2" value="1" aria-label="Planning progress"></progress>
<section><h2 tabindex="-1">Your journey</h2><label>Choose a service<select name="variant">${variants.map(v=>`<option value="${v.id}">${v.p.title} · ${v.label} · ${v.amountGBP?'£'+v.amountGBP.toLocaleString('en-GB'):'By proposal'}</option>`).join('')}</select></label><p id="description"></p>
<div id="trip" class="zp-fields"><label class="zp-wide">Destinations, separated by commas<input type="text" name="places" maxlength="180" placeholder="Leave blank for recommendations"></label>
${field('Departure','start','date','required min="'+today+'"')+field('Return','end','date','required min="'+today+'"')+field('Adults','adults','number','required min="1" max="100" value="2"')+field('Children','children','number','required min="0" max="100" value="0"')+pick('Flexibility','flex',['Fixed dates','A few days','Flexible'])+field('Plan needed by (optional)','due','date','min="'+today+'"')+pick('Reason','reason',['Leisure','Celebration','Honeymoon','Family','Business'])+field('Departure city (optional)','origin','text','maxlength="70"')}</div>
<label class="zp-check"><input type="checkbox" name="custom">I would like a quotation for additional or urgent arrangements</label></section>
<section hidden><h2 tabindex="-1">Your planning summary</h2><div id="summary"></div></section>
<p role="alert"></p><div class="zp-actions"><button type="button" class="alt" hidden>Back</button><button type="submit">Continue</button><a class="zp-action" hidden>Enquire about this service</a></div></form>`;
const form=host.querySelector('form'),f=form.elements;
const sections=[...form.querySelectorAll('section')];
const [back,next]=form.querySelectorAll('button'), enquire=form.querySelector('a');
const error=form.querySelector('[role=alert]');
const choice=()=>variants.find(v=>v.id===f.variant.value);
const digital=()=>choice().p.mode==='digital';
let step=0;
function show(n){
 step=n;
 error.textContent='';
 sections.forEach((s,i)=>{s.hidden=i!==n;for(const e of s.querySelectorAll('input,select'))e.disabled=s.hidden||!!e.closest('[hidden]')});
 back.hidden=n===0;next.hidden=n===1;enquire.hidden=n!==1;
 form.querySelector('progress').value=n+1;
 if(n===1){
  const v=choice(),box=form.querySelector('#summary');
  box.replaceChildren();
  const line=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;box.append(el)};
  line('h3',v.p.title+' · '+v.label);
  if(!digital()){
   line('p',(f.places.value.trim()||'Destination suggestions')+' · '+f.start.value+' – '+f.end.value+' · '+(+f.adults.value + +f.children.value)+' travellers');
   line('p',[f.reason.value,f.origin.value,f.flex.value,f.due.value].filter(Boolean).join(' · '));
  }
  const result=assess();
  line('h3',result.route==='standard'?'Planning fee · £'+result.fee.toLocaleString('en-GB')+' GBP':digital()?'£250 per available edition':'An individual proposal');
  line('p',v.p.inclusions.join(' · '));
  line('p','We confirm your scope, planning fee and delivery in writing. You pay the fee upfront through Revolut. You book and pay for travel, stays and experiences separately with suppliers.');
  line('p','After we verify payment, our team contacts you for detailed preferences and begins research. No booking or payment is made on this page.');
  enquire.textContent=result.route==='standard'?'Request service confirmation':'Request a personal proposal';
  line('p','Continue to our general enquiry form. Only the service name carries over. Your answers remain on this page. We will contact you personally to discuss the details.');
  enquire.href='contact.html?kind='+encodeURIComponent(v.p.id==='dining-events'&&v.id==='dining-full'?'Private Celebration':v.p.title)+'&context='+encodeURIComponent(v.p.title+' · '+v.label)+'#private-enquiry';
 }
 sections[n].querySelector('h2').focus();
}
function assess(){
 return scope({variant:f.variant.value,destinations:f.places.value.split(',').map(s=>s.trim()).filter(Boolean),start:f.start.value,end:f.end.value,due:f.due.value,adults:+f.adults.value,children:+f.children.value,individual:f.reason.value==='Business'||f.custom.checked},data.products,today);
}
function describe(){
 form.querySelector('#description').textContent=choice().p.preview+(digital()?' Please enquire for confirmed edition dates.':'');
 form.querySelector('#trip').hidden=digital();
 for(const el of form.querySelectorAll('#trip input,#trip select'))el.disabled=digital();
}
f.variant.value=selected.id;
f.places.value=new Map([['paris','Paris'],['alta','Alta'],['st-moritz','St. Moritz'],['turks-caicos','Turks & Caicos']]).get(query.get('experience'))||'';
describe();
f.variant.onchange=describe;
back.onclick=()=>show(digital()?0:step-1);
form.onsubmit=e=>{e.preventDefault();try{assess();show(1)}catch{error.textContent='Check the destinations and travel dates. Allow time for planning before departure.'}};
