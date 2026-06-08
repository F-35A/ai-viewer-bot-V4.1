// api/oauth-callback.js
const https = require('https');

function tokenReq(body) {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'oauth2.googleapis.com', path: '/token', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }, r => {
      let d = '';
      r.on('data', c => d += c);
      r.on('end', () => {
        try {
          const p = JSON.parse(d);
          if (p.error) reject(new Error(p.error_description || p.error));
          else resolve(p);
        } catch(e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

module.exports = async (req, res) => {
  const { code, error, state } = req.query;

  if (error) {
    return res.send(`<html><body style="background:#0a0a0f;color:#ff3b3b;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;font-size:18px">
      ❌ 로그인 취소됨. 이 창을 닫고 다시 시도하세요.</body></html>`);
  }

  if (!code) return res.status(400).send('code 없음');

  // state에서 clientId, clientSecret, redirectUri 복원
  let clientId, clientSecret, redirectUri;
  try {
    const parsed = JSON.parse(Buffer.from(state, 'base64').toString());
    clientId     = parsed.clientId;
    clientSecret = parsed.clientSecret;
    redirectUri  = parsed.redirectUri;
  } catch {
    return res.status(400).send('state 파싱 오류');
  }

  try {
    const body = new URLSearchParams({
      code, client_id: clientId, client_secret: clientSecret,
      redirect_uri: redirectUri, grant_type: 'authorization_code'
    }).toString();

    const td = await tokenReq(body);

    // 토큰을 브라우저로 전달 (postMessage)
    res.send(`<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="background:#0a0a0f;color:#00e5ff;font-family:sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;gap:12px">
  <div style="font-size:32px">✅</div>
  <div style="font-size:20px;font-weight:700">로그인 성공!</div>
  <div style="font-size:13px;color:#5a5a7a">이 창을 닫아도 됩니다.</div>
  <script>
    // opener(메인 탭)으로 토큰 전달
    if (window.opener) {
      window.opener.postMessage({
        type: 'oauth-token',
        accessToken:  ${JSON.stringify(td.access_token)},
        refreshToken: ${JSON.stringify(td.refresh_token || '')},
        expiresIn:    ${td.expires_in || 3600}
      }, '*');
    }
    setTimeout(() => window.close(), 2000);
  </script>
</body></html>`);
  } catch(e) {
    res.send(`<html><body style="background:#0a0a0f;color:#ff3b3b;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;font-size:16px">
      ❌ 토큰 교환 실패: ${e.message}</body></html>`);
  }
};
