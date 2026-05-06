import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { https } from 'firebase-functions';

initializeApp();
const db = getFirestore();

export const recordAlert = https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).send({ message: 'Method not allowed' });
    return;
  }

  const { userId, location, riskScore, status } = req.body;
  if (!userId || !location || !riskScore) {
    res.status(400).send({ message: 'Missing data' });
    return;
  }

  const alertsRef = db.collection('alerts');
  await alertsRef.add({
    userId,
    timestamp: Date.now(),
    location,
    riskScore,
    status: status || 'ALERT'
  });
  res.status(200).send({ success: true });
});
