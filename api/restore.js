const { setup, verify, send, method } = require('../lib/server');
module.exports = async (req,res) => {
  if (!method(req,res,['POST'])) return;
  try {
    const user=verify(req); if(user.role!=='owner') return send(res,403,{error:'Backup restore ફક્ત Owner કરી શકે છે'});
    const sql=await setup(), sales=Array.isArray(req.body?.sales)?req.body.sales:[], exps=Array.isArray(req.body?.exps)?req.body.exps:[];
    await sql`DELETE FROM sales`; await sql`DELETE FROM expenses`;
    for(const x of sales) await sql`INSERT INTO sales (id,date,time,name,price,qty,total) VALUES (${Number(x.id)},${x.date},${x.time||'00:00'},${x.name},${Number(x.price)},${Number(x.qty)},${Number(x.total)})`;
    for(const x of exps) await sql`INSERT INTO expenses (id,date,time,name,amount) VALUES (${Number(x.id)},${x.date},${x.time||'00:00'},${x.name},${Number(x.amount)})`;
    return send(res,200,{ok:true});
  } catch(e){ console.error(e); return send(res,500,{error:e.message || 'Restore failed'}); }
};
