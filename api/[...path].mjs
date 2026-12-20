import { store } from '../backend/src/config/firestore.js';
import { createApp } from '../backend/src/app.js';

let appInstance = null;
let initPromise = null;

export default async function handler(req, res) {
  if (!appInstance) {
    if (!initPromise) {
      initPromise = store.init().then(() => {
        appInstance = createApp();
      });
    }
    await initPromise;
  }
  return appInstance(req, res);
}
