const { verify, send, method } = require('../lib/server');
module.exports = async (req,res) => {
  if (!method(req,res,['GET'])) return;
  try { const user=verify(req); return send(res,200,{role:user.role}); }
  catch(e) { return send(res,401,{error:e.message || 'Session expired'}); }
};
