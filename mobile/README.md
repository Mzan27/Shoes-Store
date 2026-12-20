# 📱 StepUp Shoes Mobile App (Flutter)

> កំណែកម្មវិធីទូរស័ព្ទ (Android & iOS) នៃគម្រោងគេហទំព័រ **StepUp Shoes (`Shoes-Store`)** — គាំទ្រភាសាខ្មែរ/អង់គ្លេស (`KH`/`EN`), Dark/Light Mode, រូបភាពស្បែកជើងពិតដូចគេហទំព័រ និងការទូទាត់តាម **KHQR Bakong / COD / Bank Transfer**។

---

## 🌟 មុខងារសំខាន់ៗ (Key Features)

* **ទំព័រដើម (StepUp Studio Home):** Hero Product Carousel រូបភាពពិត, កូដប្រូម៉ូសិន Tap-to-copy (`STEPUP10`, `WELCOME20`), ប៊ូតុងចម្រោះប្រភេទស្បែកជើង និងកាត Trending Shoes ជាមួយការជ្រើសរើសទំហំ EU ផ្ទាល់លើកាត។
* **កាតាឡុក & តម្រងលម្អិត (Shop & Filters):** ស្វែងរក Real-time, ចម្រាញ់តាម Brand, ទំហំ **EU 38–45**, ចន្លោះតម្លៃ (`$20 – $180`) និងតម្រៀបទំនិញ។
* **ព័ត៌មានលម្អិត & តារាងវាស់ជើង (Product Detail & Size Guide):** ពង្រីករូបភាពជិត (**Tap-to-Zoom**), ប្តូររូបតាមពណ៌, គណនាប្រវែងជើង `cm → EU Size` ស្វ័យប្រវត្តិ និងការវាយតម្លៃផ្កាយ (Reviews)។
* **កន្ត្រក & ការទូទាត់ (Cart & Checkout):** ប្តូរទំហំ EU ក្នុងកន្ត្រក, ផ្ទៀងផ្ទាត់ Promo Code, ជ្រើសរើសអាសយដ្ឋាន **២៥ រាជធានី-ខេត្តកម្ពុជា** និងទូទាត់តាម **KHQR**, **COD** ឬ **Bank Transfer**។
* **តាមដានដឹកជញ្ជូនផ្ទាល់ (Live Order Tracking):** ស្វែងរកតាម Order ID ឬលេខទូរស័ព្ទ (ឧ. `#STEP-2026-8901`) បង្ហាញ ៤ ដំណាក់កាលដឹកជញ្ជូន។
* **ផ្ទាំងគ្រប់គ្រងរដ្ឋបាល (Admin Dashboard):** ស្ថិតិលក់សរុប, គ្រប់គ្រងស្បែកជើង (Add/Edit/Delete), ប្តូរស្ថានភាព Order (ភ្ជាប់ Telegram Alert) និងបង្កើតកូដបញ្ចុះតម្លៃ។

---

## 🚀 របៀបដំណើរការ (How to Run)

```powershell
cd Shoes-Store\mobile
flutter pub get
flutter run
```

* **តេស្តគណនី Admin:** ចូលទៅផ្ទាំង `ការកំណត់ (Settings)` → `ចូលគណនី (Sign In)` ដោយប្រើអ៊ីមែលដែលមានពាក្យ `admin` (ឧ. `admin@stepupshoes.com`)។
* **ភ្ជាប់ទៅ Backend API ផ្ទាល់ខ្លួន:**
  ```powershell
  flutter run --dart-define=API_BASE_URL=http://<YOUR_IP>:5000/api/v1
  ```
