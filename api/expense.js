const { setup, verify, send, method } = require('../lib/server');
module.exports = async (req,res) => {
  if (!method(req,res,['DELETE'])) return;
  try { verify(req); const sql=await setup(); await sql`DELETE FROM expenses WHERE id=${Number(req.query.id)}`; return send(res,200,{ok:true}); }
  catch(e){ return send(res,500,{error:e.message || 'Delete failed'}); }
};
