# 🔥 Shoes-Store Database (`database/` — Firebase Cloud Firestore)

គម្រោង `Shoes-Store` ប្រើ **Firebase Cloud Firestore** (`stepup-shoes-store-2bd6b`) ជា Database គោល ដោយភ្ជាប់តាមរយៈ **Firebase Admin SDK** នៅក្នុង Node.js Backend (`backend/`)។

## ១. របៀបភ្ជាប់ Cloud Firestore លើ Local
1. ចូលទៅ **Firebase Console** → ជ្រើសរើស Project `stepup-shoes-store-2bd6b`។
2. ចូល **Project Settings → Service Accounts → Generate new private key**។
3. រក្សាទុកឯកសារ JSON នោះជា `Shoes-Store/backend/service-account.json` *(ឯកសារនេះត្រូវបានដាក់ក្នុង `.gitignore` រួចហើយ)*។
4. ក្នុង `Shoes-Store/backend/.env` កំណត់៖
   ```env
   FIREBASE_PROJECT_ID=stepup-shoes-store-2bd6b
   FIREBASE_SERVICE_ACCOUNT_PATH=./service-account.json
   ```

## ២. របៀបភ្ជាប់លើ Hosting (Railway / Render / Fly.io / VPS)
កំណត់ Environment Variables ៣ នេះលើ Hosting Dashboard (មិនបាច់ upload ឯកសារ JSON ទេ)៖
- `FIREBASE_PROJECT_ID=stepup-shoes-store-2bd6b`
- `FIREBASE_CLIENT_EMAIL=...`
- `FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"`

## ៣. របៀប Deploy Security Rules & Indexes
```bash
firebase deploy --only firestore
```
*(Rules ត្រូវបានចាក់សោ `allow read, write: if false;` សម្រាប់ client ខាងក្រៅទាំងអស់ ព្រោះរាល់ទិន្នន័យឆ្លងកាត់ Node.js Backend API តែមួយគត់)*
