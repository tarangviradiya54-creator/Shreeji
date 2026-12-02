const { setup, verify, send, method } = require('../lib/server');
module.exports = async (req,res) => {
  if (!method(req,res,['POST'])) return;
  try {
    verify(req); const sql = await setup();
    const sales = Array.isArray(req.body?.sales) ? req.body.sales : [];
    const expenses = Array.isArray(req.body?.exps) ? req.body.exps : [];
    for (const x of sales) await sql`INSERT INTO sales (id,date,time,name,price,qty,total) VALUES (${Number(x.id)},${x.date},${x.time},${x.name},${Number(x.price)},${Number(x.qty)},${Number(x.total)}) ON CONFLICT (id) DO UPDATE SET date=EXCLUDED.date,time=EXCLUDED.time,name=EXCLUDED.name,price=EXCLUDED.price,qty=EXCLUDED.qty,total=EXCLUDED.total,updated_at=NOW()`;
    for (const x of expenses) await sql`INSERT INTO expenses (id,date,time,name,amount) VALUES (${Number(x.id)},${x.date},${x.time},${x.name},${Number(x.amount)}) ON CONFLICT (id) DO UPDATE SET date=EXCLUDED.date,time=EXCLUDED.time,name=EXCLUDED.name,amount=EXCLUDED.amount,updated_at=NOW()`;
    return send(res,200,{ok:true});
  } catch(e) { console.error(e); return send(res,500,{error:e.message || 'Save failed'}); }
};
