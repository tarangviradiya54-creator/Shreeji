const { setup, sign, checkPassword, send, method } = require('../lib/server');
module.exports = async (req,res) => {
  if (!method(req,res,['POST'])) return;
  try {
    const sql = await setup();
    const role = req.body?.role;
    const password = String(req.body?.password || '');
    if (!['owner','staff'].includes(role) || !password) return send(res,400,{error:'Role અને password જરૂરી છે'});
    const rows = await sql`SELECT salt,password_hash FROM app_users WHERE role=${role}`;
    if (!rows.length || !checkPassword(password,rows[0].salt,rows[0].password_hash)) return send(res,401,{error:'પાસવર્ડ ખોટો છે'});
    return send(res,200,{token:sign({role}),role});
  } catch(e) { console.error(e); return send(res,500,{error:e.message || 'Login error'}); }
};
