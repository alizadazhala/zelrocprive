window.submitZelrocForm = async (path,fields) => {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch('https://zelroc-mail.alizadazhala.workers.dev/api/'+path,{
      method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',
      redirect:'error',signal:controller.signal,body:JSON.stringify(fields)
    });
    const data=await response.json().catch(()=>null);
    if(response.status!==202 || data?.accepted!==true || data.code!=='accepted'){
      const error=new Error('Delivery was not confirmed.');
      error.code=({400:'invalid',413:'size',429:'busy',503:'unavailable'})[response.status]||'service';
      throw error;
    }
    return data;
  }finally{clearTimeout(timer)}
};
