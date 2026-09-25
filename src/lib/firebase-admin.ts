import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json';

let adminAuthInstance: any = null;
try {
  if (!getApps().length && firebaseConfig?.projectId) {
    initializeApp({
      projectId: firebaseConfig.projectId,
    });
  }
  adminAuthInstance = getApps().length ? getAuth() : null;
} catch (e) {
  console.info('[Firebase Admin] Initialization bypassed:', e);
}

export const adminAuth = adminAuthInstance;
