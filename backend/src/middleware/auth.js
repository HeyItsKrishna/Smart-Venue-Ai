const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'smartvenue-admin-2024';

function adminAuth(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (!token || token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized. Admin token required.' });
  }
  next();
}

module.exports = { adminAuth };
