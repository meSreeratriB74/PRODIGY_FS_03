const jwt = require('jsonwebtoken');
module.exports = function(req,res,next){
  const header = req.header('Authorization');
  if (!header) return res.status(401).json({ msg: 'No token' });
  const token = header.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ msg: 'Invalid token' });
  }
}
