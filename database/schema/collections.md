# 🗄️ Firestore Collections Schema (`stepup-shoes-store-2bd6b`)

All collections are accessed exclusively by the Node.js Express Backend via **Firebase Admin SDK** (`firebase-admin`).

| Collection | Document ID | Fields |
| :--- | :--- | :--- |
| `users` | `usr-*` / Auto | `name`, `email`, `role` (`admin` \| `customer`), `passwordHash`, `createdAt` |
| `categories` | `sneakers`, `formal`, ... | `name`, `khmerName`, `icon`, `description` |
| `brands` | `nike`, `adidas`, ... | `name`, `logo` |
| `products` | `prod-*` | `name`, `khmerName`, `brand`, `category`, `price`, `originalPrice`, `discountPercent`, `rating`, `reviewCount`, `stock`, `isFeatured`, `isNewArrival`, `badge`, `sizes[]`, `colors[]`, `material`, `gender`, `description`, `images[]`, `createdAt` |
| `orders` | `STEP-YYYY-xxxx` | `customerName`, `customerPhone`, `customerEmail`, `shippingAddress{}`, `items[]`, `subtotal`, `discountAmount`, `couponCode`, `shippingFee`, `totalAmount`, `paymentMethod`, `paymentStatus`, `orderStatus`, `trackingNumber`, `telegramNotified`, `timeline[]`, `createdAt` |
| `coupons` | `STEPUP10`, ... | `code`, `discountType`, `discountValue`, `minSpend`, `description`, `active` |
| `reviews` | `rev-*` | `productId`, `customerName`, `rating`, `comment`, `status`, `date`, `createdAt` |
| `settings` | `store` | `storeName`, `contactEmail`, `contactPhone`, `address`, `freeShippingThreshold`, `shippingFeePhnomPenh`, `shippingFeeProvince`, `khqrMerchantName`, `telegramBotToken`, `telegramChatId` |
| `telegram_logs` | `tg-*` | `orderId`, `recipient`, `message`, `status`, `timestamp`, `createdAt` |
