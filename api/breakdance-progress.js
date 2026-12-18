const pendingHeaders = {
  'Cache-Control': 'public, max-age=0, must-revalidate',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=300',
};
const currentHeaders = {
  'Cache-Control': 'public, max-age=0, must-revalidate',
  'Vercel-CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=1800',
};

function readStartDate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value) ? value : null;
}

function todayInPacificTime(now) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const date = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return date.year + '-' + date.month + '-' + date.day;
}

function launchStatus(startDate, now) {
  if (!startDate) return { day: null, complete: false };
  const elapsed = (Date.parse(todayInPacificTime(now)) - Date.parse(startDate)) / 86_400_000;
  return {
    day: elapsed < 0 ? null : Math.min(30, elapsed + 1),
    complete: elapsed >= 30,
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  function sendSnapshot(data, headers) {
    for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
    return res.status(200).json(data);
  }

  const now = new Date();
  const startDate = readStartDate(process.env.FLARE_START_DATE);
  const { day, complete } = launchStatus(startDate, now);
  const snapshot = { day, startDate, complete, followers: null, source: null, checkedAt: null };

  if (complete) {
    const final = process.env.FLARE_FINAL_FOLLOWERS;
    if (final && /^\d+$/.test(final) && Number.isSafeInteger(Number(final))) {
      return sendSnapshot({ ...snapshot, followers: Number(final), source: 'final' }, currentHeaders);
    }
    return sendSnapshot(snapshot, pendingHeaders);
  }

  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return sendSnapshot(snapshot, pendingHeaders);
  const accountId = process.env.INSTAGRAM_ACCOUNT_ID?.trim();
  if (accountId && !/^\d+$/.test(accountId)) return sendSnapshot(snapshot, pendingHeaders);

  try {
    const profileUrl = accountId
      ? new URL('https://graph.facebook.com/v27.0/' + accountId)
      : new URL('https://graph.instagram.com/v27.0/me');
    profileUrl.searchParams.set('fields', 'username,followers_count');
    const response = await fetch(profileUrl, {
      headers: { Authorization: 'Bearer ' + token },
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      const profile = await response.json();
      if (profile.username?.toLowerCase() === 'bytylerd' &&
          Number.isSafeInteger(profile.followers_count) && profile.followers_count >= 0) {
        return sendSnapshot({
          ...snapshot, followers: profile.followers_count, source: 'instagram', checkedAt: now.toISOString(),
        }, currentHeaders);
      }
    }
  } catch {
    // Keep the offline snapshot when Instagram is temporarily unavailable.
  }
  return sendSnapshot(snapshot, pendingHeaders);
};
