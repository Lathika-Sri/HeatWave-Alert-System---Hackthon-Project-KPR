/**
 * SMS Alert Service — Twilio
 * Free trial: twilio.com (can send to verified numbers)
 */

const formatMessage = (name, level, score, city, recommendations) => {
  const emoji = { Low:'✅', Moderate:'⚠️', High:'🔶', Danger:'🚨' }[level] || '🌡';
  const topRec = recommendations.slice(0, 2).join(' ');
  return (
    `${emoji} HEATGUARD ALERT\n` +
    `Hi ${name}! Risk in ${city}: ${level} (Score: ${score}/100)\n` +
    `Action: ${topRec}\n` +
    `Stay safe! — HeatGuard System`
  );
};

const sendSMS = async ({ to, name, level, score, city, recommendations }) => {
  const sid   = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from  = process.env.TWILIO_FROM_NUMBER;

  const body = formatMessage(name, level, score, city, recommendations);

  // No Twilio credentials — simulate
  if (!sid || sid === 'your_twilio_account_sid') {
    console.log(`[SMS MOCK] To: ${to}\n${body}`);
    return { success: true, mock: true, message: 'SMS simulated (no Twilio credentials)', body };
  }

  try {
    const client = require('twilio')(sid, token);
    const msg = await client.messages.create({ body, from, to });
    return { success: true, sid: msg.sid, status: msg.status, body };
  } catch (err) {
    console.error('[Twilio Error]', err.message);
    throw new Error(`SMS failed: ${err.message}`);
  }
};

module.exports = { sendSMS, formatMessage };
