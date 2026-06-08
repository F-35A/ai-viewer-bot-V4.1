// api/youtube.js — 채팅 읽기 + LiveChatID 조회 통합
const https = require('https');

function apiReq(url, token) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = https.request({
      hostname: u.hostname, path: u.pathname + u.search, method: 'GET',
      headers: { 'Authorization': 'Bearer ' + token }
    }, r => {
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
    req.end();
  });
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { action, videoId, liveChatId, pageToken } = req.query;
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) return res.json({ success: false, error: '토큰 없음' });

  try {
    if (action === 'livechat-id') {
      const data = await apiReq(
        `https://www.googleapis.com/youtube/v3/videos?part=liveStreamingDetails&id=${videoId}`,
        token
      );
      const chatId = data?.items?.[0]?.liveStreamingDetails?.activeLiveChatId;
      return chatId
        ? res.json({ success: true, chatId })
        : res.json({ success: false, error: '라이브 중이 아니거나 영상 ID 오류' });
    }

    if (action === 'read-chat') {
      let url = `https://www.googleapis.com/youtube/v3/liveChat/messages?liveChatId=${liveChatId}&part=snippet,authorDetails&maxResults=20`;
      if (pageToken) url += `&pageToken=${pageToken}`;
      const data = await apiReq(url, token);
      const messages = (data.items || []).map(item => ({
        id:     item.id,
        author: item.authorDetails?.displayName || '익명',
        msg:    item.snippet?.textMessageDetails?.messageText || '',
      })).filter(m => m.msg);
      return res.json({ success: true, messages, nextPageToken: data.nextPageToken || '' });
    }

    res.json({ success: false, error: '알 수 없는 action' });
  } catch(e) {
    res.json({ success: false, error: e.message });
  }
};
