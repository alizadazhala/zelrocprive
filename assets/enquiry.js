/* Enquiries are submitted directly through FormSubmit; no credentials live in the browser. */
(function (root) {
  function buildEnquiryEmail(data, context = '') {
    const value = name => String(data.get(name) || '').trim();
    const type = value('nature') || 'Travel enquiry — help me explore';
    const adults = value('adults'), children = value('children');
    const total = adults ? Number(adults) + Number(children || 0) : null;
    const services = data.getAll('services').map(String).filter(Boolean);
    const subject = `${type} — ${value('name')}`;
    const body = [
      'Hello ZELRÔC PRIVÉ,', '', 'I would like your help with the following enquiry.', '',
      `Enquiry type: ${type}`,
      `Starting point / property of interest: ${context || 'Open to suggestions'}`,
      `Destination(s) / locations: ${value('destination') || 'Please help me choose'}`,
      `Dates / approximate timing: ${value('dates') || 'Not decided yet'}`,
      `Date flexibility: ${value('flexibility') || 'Not decided yet'}`, '',
      ...Object.entries({channel:'Preferred contact',callTime:'Call time and zone',occasion:'Occasion',city:'Event city',eventDate:'Celebration date',guests:'Guests',styleChoice:'Style',wishes:'Wishes',surprise:'Surprises',budget:'Experience budget'}).filter(([key])=>value(key)).map(([key,label])=>label+' — '+value(key)),
      'OUR GROUP',
      `Adults: ${adults || 'To confirm'}`,
      `Children: ${children || (adults ? 'None indicated — to confirm' : 'To confirm')}`,
      `Children’s ages at travel: ${value('ages') || 'Not specified'}`,
      `Total travellers: ${total === null ? 'To confirm' : total + (children ? '' : ' adults; children to confirm')}`, '',
      'WHAT WE WOULD LIKE ARRANGED',
      ...(services.length ? services.map(service => `• ${service}`) : ['Please suggest a suitable plan.']), '',
      'WHAT WE WOULD LIKE YOU TO FIND OR PLAN',
      value('message') || 'We would welcome your recommendations.', '',
      `Cuisine / dining atmosphere: ${value('cuisines') || 'Open to suggestions'}`,
      `Accommodation preferences: ${value('stay') || 'Open to suggestions'}`,
      `Practical requirements: ${value('requirements') || 'Not specified'}`,
      `Occupation: ${value('occupation') || 'Not provided'}`,
      `Company: ${value('company') || 'Not applicable / not specified'}`, '',
      'Please share suitable options and the arrangements you can coordinate.', '',
      'Kind regards,', value('name'), `Reply email: ${value('email')}`, `Mobile number: ${value('phone')}`,
    ].join('\n');
    return {subject, body, href: `mailto:info@zelrocprive.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`};
  }
  function deliveryError(code) {
    const error = new Error('Delivery was not confirmed.');
    error.code = code;
    return error;
  }
  async function sendEnquiry(email, guest, fetcher = root.fetch.bind(root), signal) {
    // Provide an explicit public form URL: privacy settings and local previews may omit Referer.
    const response = await fetcher('https://formsubmit.co/ajax/info@zelrocprive.com', {
      method: 'POST', headers: {'Content-Type':'application/json', 'Accept':'application/json'},
      credentials: 'omit', cache: 'no-store', referrerPolicy: 'strict-origin-when-cross-origin',
      body: JSON.stringify({name:guest.name, email:guest.email, phone:guest.phone, _replyto:guest.email||undefined,
        _url:'https://zelrocprive.com/contact.html',
        _subject:'ZELRÔC PRIVÉ — '+email.subject.replace(/[\r\n]+/g, ' '), message:email.body, _template:'table'}), signal
    });
    let result;
    try { result = await response.json(); } catch { throw deliveryError(response.status === 429 ? 'busy' : 'service'); }
    const message = String(result?.message || '');
    if (/activat|actived|confirm your email/i.test(message)) throw deliveryError('activation');
    if (/referer|referrer|web server|browsed as html/i.test(message)) throw deliveryError('origin');
    if (/captcha|robot|spam/i.test(message)) throw deliveryError('verification');
    if (response.status === 429) throw deliveryError('busy');
    if (!response.ok || !(result?.success === true || result?.success === 'true')) throw deliveryError('service');
    return result;
  }
  root.ZelrocEnquiry = {buildEnquiryEmail, sendEnquiry};
  if (typeof document === 'undefined') return;
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  if (location.hash === '#private-enquiry') {
    form.setAttribute('tabindex', '-1');
    requestAnimationFrame(() => {
      form.scrollIntoView({behavior: 'instant', block: 'start'});
      form.focus({preventScroll: true});
    });
  }
  const status = form.querySelector('[data-form-status]');
  const button = form.querySelector('[type="submit"]');
  let sending = false;
  const recovery = form.querySelector('[data-enquiry-recovery]');
  const preview = form.querySelector('[data-enquiry-copy]');
  const copyStatus = form.querySelector('[data-enquiry-copy-status]');
  function prepareRecovery(email) {
    if (!recovery) return;
    preview.value = email.body;
    form.querySelector('[data-enquiry-email-fallback]').href = email.href;
    recovery.hidden = false;
  }
  form.querySelector('[data-enquiry-copy-button]')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(preview.value);
      copyStatus.textContent = 'Your enquiry is copied. Paste it into email or chat when you are ready.';
    } catch {
      preview.focus(); preview.select();
      copyStatus.textContent = 'Select and copy the enquiry below, then paste it into email or chat.';
    }
  });
  const params = new URLSearchParams(location.search);
  const context = (params.get('context') || '').slice(0, 500);
  const requestedKind = params.get('kind');
  const kind = requestedKind === 'The Social Calendar' ? 'Events & Experiences' : requestedKind;
  const nature = form.elements.namedItem('nature');
  if (kind && [...nature.options].some(option => option.value === kind)) nature.value = kind;
  if (kind === 'Dining & Nightlife') { const dining = form.querySelector('input[name="services"][value="Dining reservations"]'); if (dining) dining.checked = true; }
  if (/Thoughtful gestures/.test(context)) { const gifts = form.querySelector('input[name="services"][value="Celebrations & thoughtful gifts"]'); if (gifts) gifts.checked = true; }
  if (context) {
    const note = form.querySelector('[data-enquiry-context]');
    note.hidden = false; note.textContent = `Your starting point: ${context}`;
  }
  const f=form.elements;
  let delivered=false;
  function syncFields(){
    const method=f.channel.value, call=method==='Personal phone call', wa=method==='WhatsApp message';
    f.email.required=method==='Email correspondence';
    f.phone.required=call||wa;
    f.phone.setCustomValidity('');
    f.callTime.disabled=form.querySelector('#call').hidden=!call;
    f.whatsapp.disabled=form.querySelector('#wa').hidden=!wa;
    f.whatsapp.required=wa;
    const party=form.querySelector('#party');
    party.hidden=party.disabled=!['Private Celebration','The Occasion'].includes(nature.value);
  }
  syncFields();
  form.addEventListener('change',syncFields);
  function invalidate() {
    if(delivered)return;
    if (sending) return;
    status.textContent = ''; button.disabled = false; button.textContent = 'Submit Your Private Enquiry';
    if (recovery && !recovery.hidden) {
      prepareRecovery(buildEnquiryEmail(new FormData(form), context));
      if (copyStatus) copyStatus.textContent = '';
    }
    form.querySelectorAll('[required]').forEach(field => field.setCustomValidity(''));
  }
  // Optional fields can still be invalid; reveal their section before native validation focuses them.
  form.addEventListener('invalid', event => {
    let section = event.target.closest('details');
    while (section) { section.open = true; section = section.parentElement.closest('details'); }
  }, true);
  form.addEventListener('input', invalidate);
  form.addEventListener('change', invalidate);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (delivered || sending || button.disabled) return;
    for (const field of form.querySelectorAll('[required]')) field.setCustomValidity(field.value.trim() ? '' : 'Please complete this field.');
    const phone=form.elements.phone, digits=phone.value.replace(/\D/g,'');
    if(phone.value && (!/^\+[1-9][0-9 ()-]+$/.test(phone.value.trim())||digits.length<7||digits.length>15)) phone.setCustomValidity('Include + and your country code, followed by your number.');
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    // Honeypot is deliberately excluded from the message and service payload.
    if (data.get('_honey')) return;
    const email = buildEnquiryEmail(data, context);
    sending = true; button.disabled = true; button.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    const fields = [...form.querySelectorAll('input,select,textarea,fieldset')].filter(field => !field.disabled);
    fields.forEach(field => field.disabled = true);
    if (recovery) recovery.hidden = true;
    status.textContent = 'Sending your enquiry…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      await sendEnquiry(email, {name:String(data.get('name')).trim(),email:String(data.get('email')).trim(),phone:String(data.get('phone')).trim()}, root.fetch.bind(root), controller.signal);
      delivered=true;
      status.textContent=['Your Journey Begins Here.', 'Thank you, '+data.get('name')+'. Our delivery service has accepted your enquiry.',[data.get('nature'),data.get('city')||data.get('destination'),data.get('occasion'),data.get('channel')].filter(Boolean).join(' · '),'Our team will be in touch personally through your preferred channel to discuss your experience and the next steps.'].join('\n\n');
      const home=document.createElement('a');
      home.href='index.html';home.textContent='Return home →';status.after(home);
      status.focus();
      button.textContent = 'Enquiry Submitted';
    } catch (error) {
      const reasons = {
        activation: 'Our enquiry delivery service needs an inbox confirmation.',
        origin: 'The delivery service could not verify this page.',
        verification: 'The delivery service requested additional verification.',
        busy: 'The delivery service is receiving too many requests.',
        service: 'The delivery service did not accept this enquiry.'
      };
      const reason = error.name === 'AbortError' ? 'The delivery service took too long to respond.' : reasons[error.code] || 'The connection to our delivery service was interrupted.';
      status.textContent = 'We could not confirm delivery. ' + reason + ' Your details are still here. Try again, or use email or chat below.';
      prepareRecovery(email);
      button.disabled = false; button.textContent = 'Try Again';
    } finally {
      clearTimeout(timeout); sending = false; form.removeAttribute('aria-busy');
      if(!delivered)fields.forEach(field => field.disabled = false);
    }
  });
})(typeof window === 'undefined' ? globalThis : window);
