# 📱 ឯកសារលក្ខណៈបច្ចេកទេសពេញលេញ៖ StepUp Shoes Mobile App (Flutter)

> **គម្រោង៖** កំណែកម្មវិធីទូរស័ព្ទ (iOS & Android) នៃគេហទំព័រពាណិជ្ជកម្មអេឡិចត្រូនិច **StepUp Shoes (`Shoes-Store`)**  
> **ទីតាំងកូដ Mobile៖** `Shoes-Store/mobile`  
> **គេហទំព័រ និងប្រភពរូបភាពរួម៖** https://shoes-store-silk.vercel.app/  
> **Backend API & Database៖** Node.js Express REST API (`/api/v1`) + Firebase Cloud Firestore (`stepup-shoes-store-2bd6b`)

---

## ១. ទិដ្ឋភាពទូទៅនៃកម្មវិធី (Project Overview)

កម្មវិធី **StepUp Shoes (StepUp Studio Mobile)** គឺជាកម្មវិធីទូរស័ព្ទ Cross-Platform បង្កើតឡើងដោយ **Flutter** សម្រាប់លក់ស្បែកជើងគ្រប់ប្រភេទនៅកម្ពុជា (Sneakers, Formal, Casual និង Sandals) ដែលធ្វើសមកាលកម្ម (Sync) ទិន្នន័យ រូបភាពស្បែកជើងពិត និងប្រព័ន្ធបញ្ជាទិញរួមគ្នាជាមួយកំណែគេហទំព័រ `Shoes-Store`។

| ធាតុ (Item) | លក្ខណៈបច្ចេកទេស (Specification) |
| :--- | :--- |
| **ឈ្មោះកម្មវិធី (App Name)** | StepUp Shoes (`stepup_shoes`) |
| **Package / Bundle ID** | `com.stepupshoes.stepup_shoes` |
| **ប្រព័ន្ធដំណើរការ (Platforms)** | Android (API 24+), iOS (iOS 14+) និង Web Preview |
| **Framework & SDK** | Flutter 3.47+ / Dart 3.13+ |
| **ភាសាគាំទ្រ (Bilingual)** | ភាសាខ្មែរ (`KH` - លំនាំដើម) និង ភាសាអង់គ្លេស (`EN`) ប្តូរភ្លាមៗដោយចុចតែម្តង |
| **រចនាបថពណ៌ (Theming)** | Dark Mode (លំនាំដើម `#0A0D14`) និង Light Mode (`#F8FAFC`) |
| **តួនាទីអ្នកប្រើប្រាស់ (Roles)** | អតិថិជន (`customer` / Guest) និង អ្នកគ្រប់គ្រងហាង (`admin`) |

---

## ២. ប្រព័ន្ធរចនា UI/UX (StepUp Studio Design System)

### ២.១ ក្ដារពណ៌ (Color Palette)
* **Brand Primary:** `#FF5722` (StepUp Orange) / Hover: `#F4511E`
* **Secondary & Status Accents:** Blue `#3B82F6`, Success Green `#10B981`, Star Gold `#F59E0B`, Admin Purple `#8B5CF6`, Danger `#EF4444`
* **Dark Theme (Default):** Background `#0A0D14`, Card/Surface `#0F172A`, Elevated Card `#162033`, Text `#FFFFFF` / `#94A3B8`
* **Light Theme:** Background `#F8FAFC`, Card/Surface `#FFFFFF`, Text `#0F172A` / `#475569`

### ២.២ ពុម្ពអក្សរ (Typography)
* ប្រើពុម្ពអក្សរ **`Kantumruy Pro`** (តាមរយៈ `google_fonts`) សម្រាប់អក្សរខ្មែរ និងអង់គ្លេស ផ្តល់ភាពច្បាស់ ងាយអានលើអេក្រង់ទូរស័ព្ទគ្រប់ទំហំ។

### ២.៣ របាររុករកផ្នែកខាងក្រោម ៦ ផ្ទាំង (6-Tab Bottom Navigation Bar)
1. **ទំព័រដើម (`Home`)** — Hero Carousel, Promo Codes, ប្រភេទទំនិញ និងស្បែកជើងពេញនិយម
2. **ស្បែកជើង (`Shop`)** — កាតាឡុកទាំងអស់ ស្វែងរក និងតម្រងលម្អិត
3. **កន្ត្រក (`Cart`)** — បញ្ជីទំនិញ + **Orange Count Badge**
4. **តាមដាន (`Track`)** — តាមដានស្ថានភាពដឹកជញ្ជូនផ្ទាល់
5. **ចូលចិត្ត (`Saved`)** — បញ្ជីស្បែកជើងដែលបានរក្សាទុក + **Rose Count Badge**
6. **ការកំណត់ (`Settings`)** — គណនី, ប្តូរភាសា/ពណ៌ផ្ទៃ, អំពីហាង និងផ្ទាំង Admin

---

## ៣. ស្ថាបត្យកម្មបច្ចេកទេស (Technical Architecture)

កម្មវិធីប្រើប្រាស់ **Feature-First Layered Architecture** ជាមួយ **Riverpod 3** និង **GoRouter**៖

```text
Shoes-Store/mobile/lib/
├── main.dart                              # Entrypoint & SharedPreferences init
├── app.dart                               # MaterialApp.router & Dark/Light ThemeMode
├── core/
│   ├── config/app_config.dart             # API Base URL, Vercel Image Sync & Legacy Mapping
│   ├── data/
│   │   ├── cambodia_locations.dart        # ២៥ រាជធានី-ខេត្ត និងខណ្ឌ/ស្រុកកម្ពុជា
│   │   └── seed_data.dart                 # ផលិតផលពិតទាំង ១២ ម៉ូដ (Offline Fallback)
│   ├── l10n/app_strings.dart              # ប្រព័ន្ធបកប្រែ ខ្មែរ (km) / អង់គ្លេស (en)
│   ├── models/models.dart                 # Product, Category, Brand, CartItem, Coupon, Review, Order, AppUser
│   ├── network/api_service.dart           # Dio REST Client + JWT Interceptor + Graceful Fallback
│   ├── providers/app_providers.dart       # Riverpod NotifierProviders (Theme, Lang, Auth, Cart, Wishlist, Catalog)
│   ├── router/app_router.dart             # GoRouter StatefulShellRoute (6 Tabs + Deep routes)
│   ├── theme/app_theme.dart               # Material 3 Dark & Light ThemeData
│   └── widgets/
│       ├── app_image.dart                 # CachedNetworkImage + Offline Asset Fallback
│       ├── product_card.dart              # StepUp Studio Card (Inline EU Size + Quick Add + Badges)
│       └── size_guide_sheet.dart          # គណនាប្រវែងជើង cm -> EU Size
└── features/
    ├── home/home_screen.dart              # StepUp Studio Header, Hero Carousel, Promo Box, Trending Grid
    ├── catalog/
    │   ├── shop_screen.dart               # Search, Category Chips & Filter Bottom Sheet
    │   └── product_detail_screen.dart     # Multi-image Gallery, Tap-to-Zoom, Color/Size, Reviews
    ├── cart/cart_screen.dart              # Free Shipping Progress, Inline Size Edit, Promo Validation
    ├── checkout/
    │   ├── checkout_screen.dart           # Cambodia Address Form + KHQR / COD / Bank Transfer
    │   └── order_confirmation_screen.dart # Order ID, Telegram Dispatched Alert & Receipt
    ├── orders/order_tracking_screen.dart  # 4-Stage Visual Stepper & Activity Timeline
    ├── wishlist/wishlist_screen.dart      # Saved Favorite Shoes Grid
    ├── auth/auth_screen.dart              # JWT Login & Register
    ├── profile/profile_screen.dart        # Account, Theme/Lang Switch & Admin Entry
    ├── info/about_contact_screen.dart     # Showroom Map, Phone/Email Launcher & 7-Day Policy
    └── admin/admin_dashboard_screen.dart  # Sales KPIs, Shoes CRUD + Phone Photo Upload, Orders & Coupons
```

### កញ្ចប់បណ្ណាល័យសំខាន់ៗ (`pubspec.yaml`)
* `flutter_riverpod: ^3.5.0` — គ្រប់គ្រង State ទាំងអស់
* `go_router: ^18.2.1` — គ្រប់គ្រងការប្តូរទំព័រ និង Bottom Navigation Shell
* `dio: ^5.11.1` — ភ្ជាប់ទៅកាន់ Node.js REST API (`/api/v1`)
* `cached_network_image: ^4.1.1` — ទាញ និងរក្សាទុក Cache រូបភាពស្បែកជើងពិតលើទូរស័ព្ទ
* `image_picker` — ជ្រើសរូបភាពពី Gallery ឬថតរូបផ្ទាល់ពីកាមេរ៉ាក្នុង Admin Dashboard
* `shared_preferences: ^2.5.6` — រក្សាទុក Cart, Wishlist, JWT Token, Theme និងភាសាក្នុងម៉ាស៊ីន
* `google_fonts: ^9.0.0`, `url_launcher: ^6.3.3`, `intl: ^0.20.3`

---

## ៤. លំហូរអេក្រង់ និងមុខងារលម្អិត (Functional Specification)

```mermaid
flowchart TD
    Boot["App Launch (SharedPreferences + Riverpod)"] --> Shell["6-Tab Main Shell"]
    Shell --> Home["1. Home (Hero Carousel + Promo + Trending)"]
    Shell --> Shop["2. Shop (Search + Filters)"]
    Shell --> Cart["3. Cart (Size/Qty + Promo Code)"]
    Shell --> Track["4. Track (Order ID / Phone)"]
    Shell --> Saved["5. Saved (Wishlist)"]
    Shell --> Settings["6. Settings / Profile"]

    Home --> Detail["Product Detail + Tap-to-Zoom"]
    Shop --> Detail
    Saved --> Detail
    Detail --> SizeGuide["Smart Size Guide (cm -> EU)"]
    Detail --> Cart

    Cart --> Checkout["Checkout (25 Provinces + KHQR/COD/Bank)"]
    Checkout --> Confirm["Order Confirmation + Telegram Alert"]
    Confirm --> Track

    Settings --> Auth["Login / Register (JWT)"]
    Settings --> About["About Showroom & 7-Day Policy"]
    Settings --> Admin["Admin Dashboard (role == admin)"]
```

### ៤.១ ផ្នែកអតិថិជន (Customer Features)

1. **ទំព័រដើម (`HomeScreen`)**
   * **Top Header:** Logo `STEPUP STUDIO`, ប៊ូតុង `KH | EN`, ប៊ូតុងប្តូរពណ៌ផ្ទៃ (Sun/Moon), ប៊ូតុងបន្ទាត់វាស់ជើង (Size Guide) និងប៊ូតុង `ចូល / Login`។
   * **Hero Product Carousel:** រូបភាពស្បែកជើងពិតពេញស៊ុម ជាមួយប៊ូតុង `<` `>`, ស្លាក `មកដល់ថ្មី ២០២៦ • ដឹកជញ្ជូនឥតគិតថ្លៃ`, តម្លៃបញ្ចុះរួច, ប៊ូតុង `ទិញឥឡូវ` និងរបារទំនុកចិត្ត (`១,៥០០+ គូ | សុទ្ធ ១០០% | KHQR`)។
   * **Exclusive Promo Codes:** កាតបញ្ចុះតម្លៃ `STEPUP10` (-10%) និង `WELCOME20` (-\$20) ជាមួយប៊ូតុង `ចម្លង / Copy`។
   * **Category Filter Pills & Trending Grid:** ចម្រោះរហ័ស (`ទាំងអស់`, `ស្បែកជើងកីឡា`, `ស្បែកជើងធ្វើការ`, `ស្បែកជើងស៊ក`, `ស្បែកជើងផ្ទាត់`) និងតារាងកាតផលិតផល ២ ជួរឈរ។

2. **កាតផលិតផល (`ProductCard`)**
   * បង្ហាញរូបភាពស្បែកជើងពិតពេញគែម (`BoxFit.cover`), ស្លាក `HOT`/`SALE`/`NEW`, ប៊ូតុងបេះដូងរក្សាទុក និងភាគរយបញ្ចុះតម្លៃ (`-15%`, `-26%`)។
   * បង្ហាញម៉ាក, ផ្កាយវាយតម្លៃ (`★ 4.9`), ចំណងជើងខ្មែរ/អង់គ្លេស និងតម្លៃ។
   * **ជ្រើសទំហំ EU ផ្ទាល់លើកាត** (`39`, `40`, `41`...) រួចចុចប៊ូតុង `+` ដើម្បីដាក់ចូលកន្ត្រកភ្លាមៗ។

3. **កាតាឡុក និងតម្រងលម្អិត (`ShopScreen`)**
   * ប្រអប់ស្វែងរក Real-time តាមឈ្មោះខ្មែរ, អង់គ្លេស, ម៉ាក ឬប្រភេទ។
   * **Filter Bottom Sheet:** ចម្រាញ់តាម Brand (Nike, Adidas, Puma, New Balance, Converse, StepUp Signature), ទំហំ **EU 38–45**, ចន្លោះតម្លៃ (`\$20` – `\$180`), និងតម្រៀបតាមប្រជាប្រិយភាព / តម្លៃទាប→ខ្ពស់ / ខ្ពស់→ទាប / ថ្មីបំផុត។

4. **ព័ត៌មានលម្អិតស្បែកជើង និងតារាងវាស់ទំហំ (`ProductDetailScreen` & `SizeGuideSheet`)**
   * Multi-image Gallery ដែលប្តូររូបតាមពណ៌ (`colorImages`) និងចុចពង្រីកមើលជិតបាន (**Tap-to-Zoom 4x** តាមរយៈ `InteractiveViewer`)។
   * សូចនាករចំនួនស្តុក (`មានក្នុងស្តុក`), ជម្រើសពណ៌, ជម្រើសទំហំ EU 38–45, ព័ត៌មានសម្ភារៈ និងភេទ។
   * **Smart Size Guide Modal:** បញ្ចូលប្រវែងជើងជា `cm` (ឧ. `26.0 cm`) គណនាចេញទំហំ `EU 41` ដោយស្វ័យប្រវត្តិ អមដោយតារាងប្រៀបធៀប EU / US / CM។
   * មើល និងសរសេរការវាយតម្លៃផ្កាយ (Customer Reviews) + បង្ហាញស្បែកជើងប្រហាក់ប្រហែល (Related Shoes)។

5. **កន្ត្រកទំនិញ (`CartScreen`)**
   * របារវឌ្ឍនភាព **ដឹកជញ្ជូនឥតគិតថ្លៃលើសពី `\$50`** (Free Shipping Progress Bar)។
   * កែប្រែចំនួន (`-` / `+`), **ប្តូរទំហំ EU ផ្ទាល់ក្នុងកន្ត្រក**, និងអូសដើម្បីលុប (Swipe-to-Delete)។
   * ផ្ទៀងផ្ទាត់កូដបញ្ចុះតម្លៃ (`STEPUP10`, `WELCOME20`, `FREESHIP`) ជាមួយ API។

6. **ការទូទាត់ និងដឹកជញ្ជូនទូទាំងកម្ពុជា (`CheckoutScreen` & `OrderConfirmationScreen`)**
   * បំពេញឈ្មោះ លេខទូរស័ព្ទ អ៊ីមែល និងជ្រើសរើសទីតាំងដឹកជញ្ជូនទាំង **២៥ រាជធានី-ខេត្ត** និងខណ្ឌ/ស្រុក (ថ្លៃដឹកជញ្ជូនភ្នំពេញ `\$1.50`, ខេត្ត `\$2.50`, ឥតគិតថ្លៃពេលទិញចាប់ពី `\$50`)។
   * វិធីទូទាត់ប្រាក់ទាំង ៣៖
     * **🇰🇭 KHQR (Bakong / ABA Pay / ACLEDA):** បង្ហាញប័ណ្ណ KHQR និងផ្ទៀងផ្ទាត់ការទូទាត់ស្វ័យប្រវត្តិ (`/payments/verify-khqr`)
     * **🚚 ទូទាត់ពេលទទួលទំនិញ (Cash on Delivery - COD)**
     * **🏦 ផ្ទេរប្រាក់តាមធនាគារ (Bank Transfer)**
   * បង្ហាញវិក្កយបត្របញ្ជាក់លេខកូដ `#STEP-YYYY-xxxx` (ចុច Copy បាន) និងសញ្ញាបញ្ជាក់ **Telegram Notification Dispatched** ទៅម្ចាស់ហាង។

7. **តាមដានការដឹកជញ្ជូន, បញ្ជីចូលចិត្ត និងគណនី (`OrderTracking`, `Wishlist`, `Auth`, `Profile`, `About`)**
   * **Live Tracking:** ស្វែងរកតាមលេខកូដ Order ID ឬលេខទូរស័ព្ទ បង្ហាញ ៤ ដំណាក់កាល (`Confirmed → Processing → Shipped → Delivered`) និង Activity Timeline។
   * **Auth & Profile:** ចុះឈ្មោះ / ចូលគណនី (JWT), ប្តូរភាសា, ប្តូរ Dark/Light Mode, មើលទីតាំង Showroom ភ្នំពេញ (Russian Federation Blvd) លើ Google Maps និងគោលការណ៍ប្តូរទំហំឥតគិតថ្លៃក្នុងរយៈពេល **៧ ថ្ងៃ**។

### ៤.២ ផ្នែកគ្រប់គ្រងរដ្ឋបាល (`AdminDashboardScreen` — សម្រាប់គណនី `admin`)
* **KPI Cards:** ចំណូលសរុប (`Total Sales`), ចំនួនការបញ្ជាទិញ (`Total Orders`), ចំនួនស្បែកជើងសរុប (`Total Shoes`), និងការជូនដំណឹងទំនិញជិតអស់ស្តុក (`Low Stock < 15`)។
* **Shoes CRUD & Phone Photo Upload:** បន្ថែម កែប្រែ លុបស្បែកជើង និងជ្រើសរូបពី Gallery ឬថតរូបផ្ទាល់ពីកាមេរ៉ាទូរស័ព្ទ Upload ទៅ `POST /admin/uploads/product-image`។
* **Orders Status Control:** ប្តូរស្ថានភាពការបញ្ជាទិញ (`Pending`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, `Cancelled`) ដែលភ្ជាប់ជាមួយការផ្ញើសារជូនដំណឹងតាម Telegram ស្វ័យប្រវត្តិ។
* **Coupons & Telegram Alert Test:** បង្កើតកូដបញ្ចុះតម្លៃ និងប៊ូតុងសាកល្បងបាញ់សារដំណឹងទៅ Telegram ម្ចាស់ហាងភ្លាមៗ។

---

## ៥. ប្រព័ន្ធធ្វើសមកាលកម្មរូបភាពស្បែកជើងពិត (Real Product Image Sync)

* កម្មវិធីទូរស័ព្ទប្រើប្រាស់ Origin រួម `https://shoes-store-silk.vercel.app` តាមរយៈ `AppConfig.resolveImageUrl()` ក្នុង `lib/core/config/app_config.dart`។
* ផលិតផលទាំង **១២ ម៉ូដ (`prod-1` – `prod-12`)** ប្រើប្រាស់រូបភាពស្បែកជើងពិត ២ មុំក្នុង ១ ម៉ូដ ដូចគ្នាបេះបិទនឹងគេហទំព័រ។
* មានតារាងបំប្លែង `_legacyToRealPhoto` សម្រាប់បំប្លែងផ្លូវរូបភាពចាស់ៗពី Database (`./products/*.png`) ទៅជារូបភាពពិតដោយស្វ័យប្រវត្តិ និងមាន Offline Fallback Asset ក្នុង `assets/products/` ពេលគ្មានអ៊ីនធឺណិត។
* បានកំណត់ `<uses-permission android:name="android.permission.INTERNET"/>` ក្នុង `AndroidManifest.xml` រួចរាល់សម្រាប់ Android Release APK។

---

## ៦. កិច្ចសន្យាភ្ជាប់ប្រព័ន្ធ REST API (`/api/v1`)

| ប្រភេទ | Method & Endpoint | ពិពណ៌នា |
| :--- | :--- | :--- |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout` | ចុះឈ្មោះ ចូលគណនី និងគ្រប់គ្រង JWT Token |
| **Catalog** | `GET /products`, `GET /products/:id`, `GET /categories`, `GET /brands` | ទាញបញ្ជីស្បែកជើង ប្រភេទ និងម៉ាក |
| **Reviews** | `GET /reviews`, `POST /reviews` | ទាញមើល និងបញ្ជូនការវាយតម្លៃផ្កាយ |
| **Coupons** | `POST /coupons/validate` | ផ្ទៀងផ្ទាត់កូដបញ្ចុះតម្លៃ (`code`, `subtotal`) |
| **Payment** | `POST /payments/verify-khqr` | ផ្ទៀងផ្ទាត់ការទូទាត់ KHQR (`amount`, `currency`) |
| **Orders** | `POST /orders`, `GET /orders/track/:query` | បញ្ជាទិញ និងតាមដានតាមលេខកូដ/លេខទូរស័ព្ទ |
| **Admin** | `GET /admin/dashboard`, `POST/PUT/DELETE /admin/products(/:id)`, `GET/PUT /admin/orders(/:id/status)`, `GET/POST /admin/coupons`, `POST /admin/telegram/test`, `POST /admin/uploads/product-image` | គ្រប់គ្រងហាង ការបញ្ជាទិញ រូបភាព និង Telegram (ត្រូវការ `Bearer <token>`) |

---

## ៧. របៀបដំណើរការ និង Build កម្មវិធី (Run & Build Guide)

```powershell
# ១. ចូលទៅកាន់ថតកម្មវិធី Flutter
cd Shoes-Store\mobile

# ២. ទាញយកកញ្ចប់បណ្ណាល័យ និងពិនិត្យកូដ
flutter pub get
flutter analyze
flutter test

# ៣. ដំណើរការកម្មវិធី (Android Emulator / iOS / Chrome)
flutter run

# ៤. ដំណើរការដោយភ្ជាប់ទៅ Backend API ផ្ទាល់ខ្លួន
flutter run --dart-define=API_BASE_URL=http://<YOUR_SERVER_IP>:5000/api/v1

# ៥. Build ឯកសារដំឡើង Android APK
flutter build apk --release
```
