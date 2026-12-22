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
 error.textContent='';
 try{
  const response=await fetch('https://formsubmit.co/ajax/info@zelrocprive.com',{
   method:'POST',credentials:'omit',headers:{'Content-Type':'application/json',Accept:'application/json'},
   body:JSON.stringify({name,phone:'+'+prefix+national,submitted_utc:new Date().toISOString(),
    _subject:'ZELRÔC PRIVÉ — Request a call',_template:'table',_url:'https://zelrocprive.com/request-a-call.html'}),
   signal:AbortSignal.timeout(30000)
  });
  const data=await response.json();
  if(!response.ok||![true,'true'].includes(data.success)||/activat|confirm your email/i.test(data.message||''))throw Error();
  form.reset();
  document.querySelector('#request-panel').hidden=true;
  const thanks=document.querySelector('#call-thanks');
  thanks.hidden=false;thanks.focus();
 }catch{
  error.textContent='We could not confirm receipt. Please try again shortly.';
  button.disabled=false;
 }finally{form.removeAttribute('aria-busy')}
});
