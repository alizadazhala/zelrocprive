/* Paid-service UI. The server, never a return URL, authorises payment and fulfilment. */
(()=>{
 const form=document.querySelector('[data-planning-purchase]'),orderPage=document.querySelector('[data-order-status]');
 if(!form&&!orderPage)return;
 const $=s=>document.querySelector(s);let config;
 const money=n=>'£'+n.toLocaleString('en-GB');
 const revolut=url=>{try{const u=new URL(url);return u.origin==='https://checkout.revolut.com'&&/^\/pay\/[a-zA-Z0-9-]+\/?$/.test(u.pathname)&&!u.username&&!u.password;}catch{return false;}};
 const api=()=>{const value=config.apiBase;if(!value||!/^\/api\/[a-zA-Z0-9/_-]+$/.test(value))throw Error('Secure purchase verification is not connected yet. Please contact us.');return value.replace(/\/$/,'');};
 const request=async(path,body,token)=>{let r;try{r=await fetch(api()+path,{method:body?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json',...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});}catch{throw Error('We could not connect securely. Your details remain on this page; please try again or email us.');}let d;try{d=await r.json();}catch{throw Error('We could not verify this request. Please contact us.');}if(!r.ok)throw Error('We could not confirm this request. Your details remain on this page; please try again or email us.');return d;};
 const find=(id,variant)=>{const p=config.products.find(x=>x.id===id);return {p,v:p?.variants.find(x=>x.id===variant)};};
 const publicReady=(p,v)=>Boolean(config.legalApproved&&config.fulfilmentReady&&config.apiBase&&p&&v&&revolut(v.revolutPaymentLink)&&v.amountGBP>=200&&p.mode!=='addon'&&p.mode!=='quote'&&(p.mode!=='digital'||v.pdfReady&&v.dates));
 fetch('assets/planning-config.json?v=20261209-1',{credentials:'omit',cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Service details are temporarily unavailable. Please email us.');return r.json();}).then(async d=>{
  config=d;
  if(form){
   const product=form.elements.product,variant=form.elements.variant,buy=$('[data-planning-buy]'),status=$('[data-payment-status]');
   const selected=new URLSearchParams(location.search).get('product');if(config.products.some(p=>p.id===selected))product.value=selected;
   const render=change=>{const p=config.products.find(p=>p.id===product.value);if(change)variant.replaceChildren(...p.variants.map(v=>new Option(v.label,v.id)));const v=p.variants.find(v=>v.id===variant.value);$('[data-checkout-total]').textContent=p.mode==='quote'?'Price agreed in writing':p.mode==='addon'?'Add concierge support · '+money(v.amountGBP)+(v.wasGBP?' (was '+money(v.wasGBP)+')':''):money(v.amountGBP)+' total';$('[data-checkout-delivery]').textContent=p.delivery;$('[data-addon-notice]').hidden=p.mode!=='addon';$('[data-digital-consent]').hidden=p.mode!=='digital';form.elements.digitalConsent.required=p.mode==='digital';form.elements.digitalConsent.disabled=p.mode!=='digital';$('[data-service-consent]').hidden=p.mode==='digital';form.elements.earlyStart.required=p.mode!=='digital';form.elements.earlyStart.disabled=p.mode==='digital';buy.hidden=p.mode==='addon'||p.mode==='quote';buy.disabled=!publicReady(p,v);$('[data-checkout-notice]').textContent=p.mode==='digital'?(v.dates?'Edition dates: '+v.dates:'Enquire about the next dated edition.'):p.preview;status.textContent=buy.disabled?'Enquire to agree your service and receive secure payment instructions.':'Your payment will be taken by Revolut. Review the agreed total before continuing.';};
   product.addEventListener('change',()=>render(true));variant.addEventListener('change',()=>render(false));render(true);
   let pending=false;
   form.addEventListener('submit',async e=>{e.preventDefault();if(pending||!form.reportValidity())return;const {p,v}=find(product.value,variant.value);if(!publicReady(p,v)){status.textContent='Payment is not configured for this service. No payment has been taken.';return;}pending=true;buy.disabled=true;status.textContent='Preparing your secure Revolut payment…';
    try{const data=new FormData(form);const result=await request('/prepare-order',{productId:p.id,variantId:v.id,email:String(data.get('email')).trim(),termsVersion:config.version,agreements:{terms:data.has('terms'),feePolicy:data.has('feePolicy'),immediateDigital:data.has('digitalConsent'),earlyService:data.has('earlyStart')}});if(!revolut(result.paymentUrl)||result.paymentUrl!==v.revolutPaymentLink||!result.reference)throw Error('The secure payment details could not be verified. No payment has been taken here.');location.assign(result.paymentUrl);}catch(err){status.textContent=err.message;buy.disabled=!publicReady(p,v);}finally{pending=false;}
   });
  }
  if(orderPage){
   const token=new URLSearchParams(location.hash.slice(1)).get('order');if(!token||!/^[A-Za-z0-9_-]{32,256}$/.test(token))return;
   try{const order=await request('/order',null,token);const {p,v}=find(order.productId,order.variantId);if(!p||!v||order.state!=='completed'||order.currency!=='GBP'||typeof order.amountGBP!=='number'||!Number.isFinite(order.amountGBP)||v.amountGBP===null||order.amountGBP!==v.amountGBP)throw Error('Payment has not yet been confirmed. Please wait for your verified confirmation email or contact us.');
    orderPage.textContent='Payment verified. '+(order.confirmationEmailSent===true?'Your confirmation email has been sent.':'Your confirmation email is being prepared; contact us if it does not arrive.');
    const confirmed=$('[data-confirmed-order]');if(confirmed){confirmed.hidden=false;$('[data-confirmed-delivery]').textContent=p.delivery;const links=$('[data-order-downloads]');for(const file of order.downloads||[]){const u=new URL(file.url,location.origin);if(u.origin!==location.origin||!u.pathname.startsWith('/api/planning/download/'))continue;const li=document.createElement('li'),a=document.createElement('a');a.href=u.href;a.textContent=String(file.label||'Your document');li.append(a);links.append(li);}const q=$('[data-questionnaire-link]');q.hidden=!['bespoke','bundle','quote'].includes(p.mode);q.href='preference-questionnaire.html#order='+encodeURIComponent(token);}
    const questionnaire=$('[data-preference-form]');if(questionnaire&&['bespoke','bundle','quote'].includes(p.mode)){
     const syncDeclaration=()=>{
      const required=questionnaire.elements.international.value==='Yes';
      questionnaire.querySelector('[data-declaration]').hidden=!required;
      questionnaire.elements.insurance.disabled=!required;
     };
     questionnaire.elements.international.addEventListener('change',syncDeclaration);
     syncDeclaration();
     questionnaire.hidden=false;questionnaire.addEventListener('submit',async e=>{e.preventDefault();const status=$('[data-preference-status]'),button=questionnaire.querySelector('button[type=submit]');if(!questionnaire.reportValidity())return;const data=Object.fromEntries(new FormData(questionnaire));if(data.needs?.trim()&&!data.sensitiveConsent){status.textContent='Please confirm your consent before sharing dietary or accessibility information, or leave that field empty.';return;}button.disabled=true;try{const result=await request('/preferences',data,token);if(result.accepted!==true)throw Error('We could not confirm receipt. Please try again.');status.textContent='Your preferences have been received. '+(typeof result.deliveryDate==='string'?'Your confirmed delivery date: '+result.deliveryDate:'We will confirm your delivery date personally.');}catch(err){status.textContent=err.message;button.disabled=false;}});
    }
   }catch(err){orderPage.textContent=err.message;}
  }
 }).catch(err=>{const status=$('[data-payment-status]')||orderPage;if(status)status.textContent=err.message;});
})();
