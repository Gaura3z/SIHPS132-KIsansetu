import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

let app: any = null;
let authInstance: any = null;

try {
  if (firebaseConfig && firebaseConfig.apiKey) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    authInstance = getAuth(app);
  }
} catch (err) {
  console.info('[KisanSetu Local Mode] Local execution active (Firebase Cloud optional).');
}

export const auth = authInstance;
export const googleAuthProvider = new GoogleAuthProvider();

