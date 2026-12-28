const { setup, verify, send, method } = require('../lib/server');
module.exports = async (req,res) => {
  if (!method(req,res,['POST'])) return;
  try {
    verify(req); const sql = await setup();
    const sales = Array.isArray(req.body?.sales) ? req.body.sales : [];
    const expenses = Array.isArray(req.body?.exps) ? req.body.exps : [];
    const queries = [
      ...sales.map(x => sql`INSERT INTO sales (id,date,time,name,price,qty,total) VALUES (${Number(x.id)},${x.date},${x.time},${x.name},${Number(x.price)},${Number(x.qty)},${Number(x.total)}) ON CONFLICT (id) DO UPDATE SET date=EXCLUDED.date,time=EXCLUDED.time,name=EXCLUDED.name,price=EXCLUDED.price,qty=EXCLUDED.qty,total=EXCLUDED.total,updated_at=NOW()`),
      ...expenses.map(x => sql`INSERT INTO expenses (id,date,time,name,amount) VALUES (${Number(x.id)},${x.date},${x.time},${x.name},${Number(x.amount)}) ON CONFLICT (id) DO UPDATE SET date=EXCLUDED.date,time=EXCLUDED.time,name=EXCLUDED.name,amount=EXCLUDED.amount,updated_at=NOW()`)
    ];
    // One round trip for all rows (all saved or none), instead of one request per row.
    if (queries.length) await sql.transaction(queries);
    return send(res,200,{ok:true});
  } catch(e) { console.error(e); return send(res,500,{error:e.message || 'Save failed'}); }
};
