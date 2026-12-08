/**
 * Firebase Cloud Functions v2 adapter for Yuktimarg server-side APIs.
 * Keeps GEMINI_API_KEY and contact submissions strictly server-side.
 */
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { onRequest } from 'firebase-functions/v2/https';
import { handleAiSupportRequest, handleContactRequest } from './handlers.mjs';

if (getApps().length === 0) {
  initializeApp();
}

async function verifyOptionalAuth(req) {
  const header = req.headers?.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  try {
    return await getAuth().verifyIdToken(token);
  } catch {
    return null;
  }
}

export const api = onRequest({ cors: false }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const authUser = await verifyOptionalAuth(req);
  const path = req.path || '';

  if (path.endsWith('/ai-support')) {
    const result = await handleAiSupportRequest({ body: req.body, authUser });
    res.status(result.status).json(result.payload);
    return;
  }

  if (path.endsWith('/contact')) {
    const result = await handleContactRequest({
      body: req.body,
      authUser,
      db: getFirestore(),
    });
    res.status(result.status).json(result.payload);
    return;
  }

  res.status(404).json({ error: 'Not found' });
});
