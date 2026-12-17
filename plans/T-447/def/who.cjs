// T-449: lấy sub của tài khoản đang chạy (không in token) để tra quyền kho.
module.exports = async ({ auth, log }) => {
  const p = JSON.parse(Buffer.from(auth.replace(/^Bearer /, '').split('.')[1], 'base64url').toString('utf8'));
  log('sub', p.sub, 'preferred_username', p.preferred_username);
};
