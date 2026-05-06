import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { https, logger } from 'firebase-functions';
import { defineString } from 'firebase-functions/params';

initializeApp();
const db = getFirestore();

// Twilio credentials stored as Firebase environment config / secrets
const TWILIO_SID    = defineString('TWILIO_SID');
const TWILIO_TOKEN  = defineString('TWILIO_TOKEN');
const TWILIO_FROM   = defineString('TWILIO_FROM');

interface AlertPayload {
  userId: string;
  location: { lat: number; lng: number };
  riskScore: number;
  status: string;
  nearestHospital?: { name: string; phone?: string };
  nearestPolice?:   { name: string; phone?: string };
  contacts?: { name: string; phone: string }[];
  timestamp?: number;
}

/**
 * sendEmergencyAlert — called from the client on HIGH alert.
 * 1. Saves the alert record to Firestore.
 * 2. Sends SMS to all emergency contacts via Twilio.
 */
export const sendEmergencyAlert = https.onCall(async (data: AlertPayload, context) => {
  const {
    userId, location, riskScore, status,
    nearestHospital, nearestPolice, contacts = [], timestamp
  } = data;

  if (!userId || !location) {
    throw new https.HttpsError('invalid-argument', 'Missing required fields');
  }

  const ts = timestamp ?? Date.now();
  const osmLink = `https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}&zoom=15`;

  // 1 — persist to Firestore
  await db.collection('alerts').add({
    userId, location, riskScore, status: status || 'HIGH', timestamp: ts
  });

  // 2 — build SMS body
  const body = [
    `🚨 EMERGENCY ALERT — AIVER`,
    `Time: ${new Date(ts).toLocaleString()}`,
    `Risk: ${riskScore}%  |  Status: ${status}`,
    `Location: ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`,
    `Map: ${osmLink}`,
    nearestHospital ? `Nearest hospital: ${nearestHospital.name}` : '',
    nearestPolice   ? `Nearest police: ${nearestPolice.name}`     : ''
  ].filter(Boolean).join('\n');

  // 3 — send SMS via Twilio REST API to each contact
  const sid   = TWILIO_SID.value();
  const token = TWILIO_TOKEN.value();
  const from  = TWILIO_FROM.value();

  if (!sid || !token || !from) {
    logger.warn('Twilio credentials not configured — skipping SMS');
    return { success: true, smsSent: 0 };
  }

  const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;
  const authHeader = 'Basic ' + Buffer.from(`${sid}:${token}`).toString('base64');

  let smsSent = 0;
  for (const contact of contacts) {
    if (!contact.phone) continue;
    try {
      const params = new URLSearchParams({ To: contact.phone, From: from, Body: body });
      const res = await fetch(twilioUrl, {
        method: 'POST',
        headers: { Authorization: authHeader, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
      });
      if (res.ok) smsSent++;
      else logger.warn(`SMS failed for ${contact.phone}:`, await res.text());
    } catch (err) {
      logger.error(`SMS error for ${contact.phone}:`, err);
    }
  }

  logger.info(`Emergency alert saved. SMS sent: ${smsSent}/${contacts.length}`);
  return { success: true, smsSent };
});

// Legacy HTTP endpoint kept for backwards compat
export const recordAlert = https.onRequest(async (req, res) => {
  if (req.method !== 'POST') { res.status(405).send({ message: 'Method not allowed' }); return; }
  const { userId, location, riskScore, status } = req.body;
  if (!userId || !location || !riskScore) { res.status(400).send({ message: 'Missing data' }); return; }
  await db.collection('alerts').add({ userId, timestamp: Date.now(), location, riskScore, status: status || 'HIGH' });
  res.status(200).send({ success: true });
});
