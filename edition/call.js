const form=document.querySelector('#call-request');
const {client,code,number}=form.elements;
const button=form.querySelector('button'),error=form.querySelector('[role=alert]');
const digits=value=>value.replace(/\D/g,'');
form.addEventListener('input',e=>e.target.setCustomValidity(''));
form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(button.disabled)return;
 const name=client.value.trim(),prefix=digits(code.value),local=digits(number.value);
 if(!name)client.setCustomValidity('Please enter your name.');
 if(!/^\+?[1-9]\d{0,2}$/.test(code.value.trim()))code.setCustomValidity('Enter your country code, for example +44.');
 const national=prefix==='44'?local.replace(/^0/,''):local;
 if(!/^[0-9() .-]+$/.test(number.value)||national.length<6||prefix.length+national.length>15)number.setCustomValidity('Please check your number.');
 if(!form.reportValidity())return;
 button.disabled=true;
 form.setAttribute('aria-busy','true');
 button.textContent='Sending…';
 error.textContent='';
 const delay=setTimeout(()=>{button.textContent='Sending… Please keep this page open';},8000);
 const inputs=[client,code,number];
 inputs.forEach(input=>input.readOnly=true);
 try{
  await window.submitZelrocForm('request-call',{name,code:'+'+prefix,number:national,website:form.elements.website.value});
  form.reset();
  document.querySelector('#request-panel').hidden=true;
  const thanks=document.querySelector('#call-thanks');
  thanks.hidden=false;thanks.focus();
 }catch(problem){
  const reason=problem.name==='AbortError'?'The delivery service did not respond in time.':
   problem.code==='invalid'?'Please check your name and phone number.':
   problem.code==='busy'?'The delivery service is busy.':'The delivery service is unavailable.';
  error.textContent='We could not confirm your call request. '+reason+' Please try again later or contact info@zelrocprive.com.';
  inputs.forEach(input=>input.readOnly=false);
  button.textContent='Request a call';
  button.disabled=false;
 }finally{clearTimeout(delay);form.removeAttribute('aria-busy')}
});
if(window.submitZelrocForm)button.disabled=false;
