const { setup, verify, hashPassword, checkPassword, send, method } = require('../lib/server');
module.exports = async (req,res) => {
  if (!method(req,res,['POST'])) return;
  try {
    const user=verify(req); if(user.role!=='owner') return send(res,403,{error:'ફક્ત Owner પાસવર્ડ બદલી શકે છે'});
    const password=String(req.body?.password || ''), current=String(req.body?.currentPassword || ''); if(password.length<8) return send(res,400,{error:'પાસવર્ડ ઓછામાં ઓછા 8 અક્ષરનો રાખો'});
    const sql=await setup(), rows=await sql`SELECT salt,password_hash FROM app_users WHERE role='owner'`; if(!rows.length || !checkPassword(current,rows[0].salt,rows[0].password_hash)) return send(res,401,{error:'વર્તમાન Owner પાસવર્ડ ખોટો છે'}); const h=hashPassword(password);
    await sql`UPDATE app_users SET salt=${h.salt},password_hash=${h.hash},updated_at=NOW() WHERE role='staff'`;
    return send(res,200,{ok:true});
  } catch(e){ return send(res,500,{error:e.message || 'Password update failed'}); }
};
