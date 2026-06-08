// api/send-chat.js
const https = require('https');

function apiReq(method, url, body, token) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const opts = {
      hostname: u.hostname, path: u.pathname + u.search, method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token,
        ...(body && { 'Content-Length': Buffer.byteLength(body) }),
      }
    };
    const req = https.request(opts, r => {
      let d = '';
      r.on('data', c => d += c);
      r.on('end', () => {
        try {
          const p = JSON.parse(d);
          if (r.statusCode >= 400) reject(new Error(p.error?.message || 'HTTP ' + r.statusCode));
          else resolve(p);
        } catch(e) { reject(e); }
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const { message, liveChatId, accessToken } = req.body;
  if (!message || !liveChatId || !accessToken)
    return res.json({ success: false, error: '파라미터 없음' });

  try {
    const body = JSON.stringify({
      snippet: {
        liveChatId,
        type: 'textMessageEvent',
        textMessageDetails: { messageText: message },
      }
    });
    await apiReq('POST',
      'https://www.googleapis.com/youtube/v3/liveChat/messages?part=snippet',
      body, accessToken
    );
    res.json({ success: true });
  } catch(e) {
    res.json({ success: false, error: e.message });
  }
};
