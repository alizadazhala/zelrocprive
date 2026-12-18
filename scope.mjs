export function day(value){
 if(!/^\d{4}-\d\d-\d\d$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)throw Error('Please check the date.');
 return Date.parse(value)/86400000;
}
export function scope(data,products,today,closed=[]){
 const product=products.find(p=>p.variants.some(v=>v.id===data.variant));
 if(!product)throw Error('Please select a service.');
 const variant=product.variants.find(v=>v.id===data.variant);
 const fee=variant.amountGBP;
 const proposal={variant:variant.id,route:'proposal',fee:null,currency:'GBP'};
 if(product.mode==='digital')return {...proposal,route:'edition',fee};
 const start=day(data.start),end=day(data.end),now=day(today);
 const count=data.destinations.length;
 if(!Array.isArray(data.destinations)||count>20||data.destinations.some(x=>typeof x!=='string'||!x.trim()||x.length>90||/[,;\n]/.test(x)))throw Error('Enter one place per destination field.');
 if(start<now||end<start)throw Error('Check your departure and return dates.');
 const due=data.due?day(data.due):start-1;
 if(due<now||due>=start)throw Error('Choose a planning deadline before departure.');
 if(![data.adults,data.children].every(n=>Number.isInteger(n)&&n>=0&&n<=100)||!data.adults)throw Error('Check your traveller numbers.');
 if(!['bundle','bespoke'].includes(product.id))return proposal;
 let earliest=now;
 for(let i=0;i<7;){
   earliest++;
   if(![0,6].includes(new Date(earliest*86400000).getUTCDay())&&!closed.includes(new Date(earliest*86400000).toISOString().slice(0,10)))i++;
 }
 const duration=end-start+1;
 if(!count||count>2||data.adults+data.children>4||duration>10||due<earliest||data.individual!==false||
    (product.id==='bundle'&&duration!==Number(variant.id.split('-')[1])))return proposal;
 return {variant:variant.id,route:'standard',fee,currency:'GBP'};
}
