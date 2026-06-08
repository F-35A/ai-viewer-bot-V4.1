module.exports = (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const { clientId, state } = req.body;
  if (!clientId) return res.json({ success: false, error: 'clientId 필요' });

  const host        = req.headers['x-forwarded-host'] || req.headers.host;
  const protocol    = req.headers['x-forwarded-proto'] || 'https';
  const redirectUri = `${protocol}://${host}/api/oauth-callback`;
  const scope       = 'https://www.googleapis.com/auth/youtube';

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth`
    + `?client_id=${encodeURIComponent(clientId)}`
    + `&redirect_uri=${encodeURIComponent(redirectUri)}`
    + `&response_type=code`
    + `&scope=${encodeURIComponent(scope)}`
    + `&access_type=offline`
    + `&prompt=consent`
    + `&state=${encodeURIComponent(state||'')}`;

  res.json({ success: true, authUrl, redirectUri });
};
