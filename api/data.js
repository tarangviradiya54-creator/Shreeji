const { setup, verify, send, method } = require('../lib/server');
module.exports = async (req,res) => {
  if (!method(req,res,['GET'])) return;
  try { verify(req); } catch(e) { return send(res,401,{error:e.message || 'લોગિન જરૂરી છે'}); }
  try {
    const sql = await setup();
    const sales = await sql`SELECT id,date,time,name,price,qty,total FROM sales ORDER BY date,time`;
    const expenses = await sql`SELECT id,date,time,name,amount FROM expenses ORDER BY date,time`;
    return send(res,200,{sales,expenses});
  } catch(e) { console.error(e); return send(res,500,{error:e.message || 'Could not load data'}); }
};
