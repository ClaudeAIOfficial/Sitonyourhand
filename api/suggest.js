export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, city, location, type, link, reason } = req.body || {};
  if (!name || !city || !location || !type || !reason) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) {
    return res.status(503).json({ error: 'Submission destination not configured' });
  }

  const safe = value => String(value || '').slice(0, 1000);
  const payload = {
    username: 'Bob Billboard Bot',
    embeds: [{
      title: 'New Bob billboard suggestion',
      color: 13172541,
      fields: [
        { name: 'Submitted by', value: safe(name), inline: true },
        { name: 'City', value: safe(city), inline: true },
        { name: 'Type', value: safe(type), inline: true },
        { name: 'Placement', value: safe(location) },
        { name: 'Link / coordinates', value: safe(link) || 'Not provided' },
        { name: 'Why it works', value: safe(reason) }
      ],
      timestamp: new Date().toISOString()
    }]
  };

  const response = await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    return res.status(502).json({ error: 'Failed to forward suggestion' });
  }

  return res.status(200).json({ ok: true });
}
