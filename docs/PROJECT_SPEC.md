# WinWin Shop - პროექტის სპეციფიკაცია

## პროექტის მიმოხილვა

Next.js-ზე დაფუძნებული headless e-commerce მაღაზია, რომელიც WooCommerce API-ს იყენებს backend-ად.

## ტექნიკური სტეკი

| კომპონენტი | ტექნოლოგია |
|------------|------------|
| Frontend Framework | Next.js 14 (App Router) |
| Styling | TailwindCSS |
| State Management | Zustand (კალათა) |
| Backend/API | WooCommerce REST API + Store API |
| Deployment | Vercel |
| Language | TypeScript |

## ბიზნეს მოთხოვნები

### პროდუქტები
- **ტიპი:** ფიზიკური პროდუქტები
- **რაოდენობა:** ~2500 პროდუქტი
- **ვარიაციები:** დიახ (ზომა, ფერი, რაოდენობა)
- **კატეგორიები:** WooCommerce-დან

### Checkout
- **ტიპი:** Guest checkout only (რეგისტრაციის გარეშე)
- **გადახდა:** WooCommerce-ის არსებული payment gateways
- **მიტანა:** WooCommerce shipping zones/methods

### ლოკალიზაცია
- **ენა:** ქართული
- **ვალუტა:** WooCommerce-დან

---

## WooCommerce API არქიტექტურა

### ორი API - სხვადასხვა დანიშნულებით

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Next.js Frontend                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│   Store API (Public)                  REST API (Authenticated)       │
│   /wp-json/wc/store/v1/               /wp-json/wc/v3/                │
│   ─────────────────────               ───────────────────            │
│   • კალათა (cart)                     • Admin ფუნქციები              │
│   • Checkout                          • Webhooks                     │
│   • პროდუქტები (read-only)            • Reports                      │
│   • კატეგორიები                                                      │
│   • Shipping/Payment methods                                         │
│                                                                      │
│   ✅ არ საჭიროებს auth               🔐 საჭიროებს consumer key/secret│
│   ✅ უსაფრთხო frontend-ზე            ⚠️ მხოლოდ server-side           │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Store API Endpoints (Frontend-ისთვის)

#### Products
```
GET  /wp-json/wc/store/v1/products                    # პროდუქტების სია
GET  /wp-json/wc/store/v1/products/{id}               # კონკრეტული პროდუქტი
GET  /wp-json/wc/store/v1/products?category={id}      # კატეგორიით ფილტრაცია
GET  /wp-json/wc/store/v1/products?search={term}      # ძიება
```

#### Categories
```
GET  /wp-json/wc/store/v1/products/categories         # კატეგორიების სია
```

#### Cart
```
GET  /wp-json/wc/store/v1/cart                        # კალათის შიგთავსი
POST /wp-json/wc/store/v1/cart/add-item               # დამატება
POST /wp-json/wc/store/v1/cart/remove-item            # წაშლა
POST /wp-json/wc/store/v1/cart/update-item            # რაოდენობის ცვლილება
POST /wp-json/wc/store/v1/cart/apply-coupon           # კუპონი
POST /wp-json/wc/store/v1/cart/select-shipping-rate   # მიტანის მეთოდი
```

#### Checkout
```
GET  /wp-json/wc/store/v1/checkout                    # checkout მონაცემები
POST /wp-json/wc/store/v1/checkout                    # შეკვეთის გაფორმება
```

### REST API Endpoints (Server-side proxy)

```
GET  /wp-json/wc/v3/products                          # სრული პროდუქტის data
GET  /wp-json/wc/v3/products/{id}/variations          # ვარიაციები
GET  /wp-json/wc/v3/orders/{id}                       # შეკვეთის დეტალები
GET  /wp-json/wc/v3/payment_gateways                  # გადახდის მეთოდები
```

### Pagination

| პარამეტრი | Default | Maximum |
|-----------|---------|---------|
| `page` | 1 | - |
| `per_page` | 10 | 100 |

**Response Headers:**
- `X-WP-Total` - სულ პროდუქტები
- `X-WP-TotalPages` - გვერდების რაოდენობა

### Cart Token

Store API-ს კალათა მუშაობს **Cart Token**-ით:
1. პირველი `/cart` request-ზე header-ში მოდის `Cart-Token`
2. ეს token უნდა შევინახოთ (localStorage/cookie)
3. ყველა შემდეგ request-ზე ვაგზავნით: `Cart-Token: {token}`

---

## Data Fetching Strategy

2500 პროდუქტისთვის რეკომენდებული მიდგომა:

| გვერდი | Strategy | Cache | მიზეზი |
|--------|----------|-------|--------|
| მთავარი | ISR | 1 საათი | იშვიათად იცვლება |
| კატეგორიები | ISR | 1 საათი | იშვიათად იცვლება |
| პროდუქტების სია | SSR + Cache | 5 წუთი | ფილტრაცია/pagination |
| პროდუქტის გვერდი | SSR + Cache | 5 წუთი | ხშირი განახლება შეიძლება |
| კალათა | Client-side | - | რეალურ დროში |
| Checkout | Client-side | - | რეალურ დროში |

---

## ფოლდერის სტრუქტურა

```
winwin-next/
├── app/
│   ├── (shop)/
│   │   ├── page.tsx                 # მთავარი გვერდი
│   │   ├── products/
│   │   │   ├── page.tsx             # პროდუქტების სია
│   │   │   └── [slug]/
│   │   │       └── page.tsx         # პროდუქტის გვერდი
│   │   ├── category/
│   │   │   └── [slug]/
│   │   │       └── page.tsx         # კატეგორიის გვერდი
│   │   ├── cart/
│   │   │   └── page.tsx             # კალათა
│   │   ├── checkout/
│   │   │   └── page.tsx             # Checkout
│   │   └── order-received/
│   │       └── [id]/
│   │           └── page.tsx         # შეკვეთის დადასტურება
│   ├── api/
│   │   └── wc/
│   │       └── [...path]/
│   │           └── route.ts         # WooCommerce API proxy
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                          # Base UI (Button, Input, etc.)
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGallery.tsx
│   │   ├── ProductInfo.tsx
│   │   ├── VariationSelector.tsx
│   │   └── RelatedProducts.tsx
│   ├── cart/
│   │   ├── CartDrawer.tsx
│   │   ├── CartItem.tsx
│   │   └── CartSummary.tsx
│   ├── checkout/
│   │   ├── CheckoutForm.tsx
│   │   ├── ShippingForm.tsx
│   │   ├── PaymentMethods.tsx
│   │   └── OrderSummary.tsx
│   └── layout/
│       ├── Header.tsx
│       ├── Footer.tsx
│       ├── Navigation.tsx
│       └── MobileMenu.tsx
├── lib/
│   ├── woocommerce/
│   │   ├── store-api.ts             # Store API client
│   │   ├── rest-api.ts              # REST API client (server-only)
│   │   ├── types.ts                 # TypeScript types
│   │   └── config.ts                # API configuration
│   ├── utils/
│   │   ├── format.ts                # ფასის ფორმატირება
│   │   └── cn.ts                    # className helper
│   └── constants.ts
├── store/
│   ├── cart-store.ts                # Zustand cart state
│   └── ui-store.ts                  # UI state (drawers, modals)
├── hooks/
│   ├── use-cart.ts
│   ├── use-products.ts
│   └── use-checkout.ts
├── types/
│   └── woocommerce.ts               # WooCommerce types
├── docs/
│   ├── PROJECT_SPEC.md              # ეს ფაილი
│   ├── TASKS.md                     # თასქების სია
│   └── PROGRESS.md                  # პროგრესის ლოგი
├── CLAUDE.md                        # AI კონტექსტი
├── .env.local
├── .env.example
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Environment Variables

```env
# WooCommerce URLs
NEXT_PUBLIC_WORDPRESS_URL=https://your-wordpress-site.com
NEXT_PUBLIC_STORE_API_URL=https://your-wordpress-site.com/wp-json/wc/store/v1

# WooCommerce REST API (server-side only)
WC_CONSUMER_KEY=ck_xxxxxxxxxxxxxxxx
WC_CONSUMER_SECRET=cs_xxxxxxxxxxxxxxxx

# Site
NEXT_PUBLIC_SITE_URL=https://your-frontend-domain.com
```

---

## გვერდები და ფუნქციონალი

### 1. მთავარი გვერდი (`/`)
- Hero section
- გამორჩეული პროდუქტები (featured)
- კატეგორიები grid
- ახალი პროდუქტები
- CTA sections

### 2. პროდუქტების სია (`/products`)
- Grid view (responsive)
- ფილტრაცია:
  - კატეგორია
  - ფასის დიაპაზონი
  - ატრიბუტები (ზომა, ფერი)
- სორტირება (ფასი, თარიღი, პოპულარობა)
- Pagination
- ძიება

### 3. კატეგორიის გვერდი (`/category/[slug]`)
- კატეგორიის header (სახელი, აღწერა, სურათი)
- Subcategories
- პროდუქტების grid
- ფილტრაცია

### 4. პროდუქტის გვერდი (`/products/[slug]`)
- სურათების გალერეა (zoom, thumbnails)
- პროდუქტის სახელი და ფასი
- მოკლე აღწერა
- ვარიაციების არჩევა (dropdowns/swatches)
- რაოდენობის არჩევა
- კალათაში დამატება
- სრული აღწერა (tabs)
- მსგავსი პროდუქტები

### 5. კალათა (`/cart`)
- პროდუქტების სია
- თითოეული item: სურათი, სახელი, ვარიაცია, ფასი
- რაოდენობის +/- ღილაკები
- წაშლის ღილაკი
- Subtotal, Shipping estimate, Total
- კუპონის ველი
- Checkout ღილაკი

### 6. Checkout (`/checkout`)
- Billing ინფორმაცია:
  - სახელი, გვარი
  - ელფოსტა, ტელეფონი
  - ქვეყანა, ქალაქი, მისამართი
- Shipping მისამართი (same as billing checkbox)
- Shipping მეთოდის არჩევა
- Payment მეთოდის არჩევა
- Order summary
- შეკვეთის ღილაკი

### 7. შეკვეთის დადასტურება (`/order-received/[id]`)
- Thank you message
- შეკვეთის ნომერი
- შეკვეთის დეტალები
- გადახდის ინფორმაცია

---

## HTTP Status Codes (WooCommerce)

| კოდი | მნიშვნელობა |
|------|-------------|
| 200 | წარმატებული GET/PUT |
| 201 | რესურსი შეიქმნა |
| 400 | არასწორი პარამეტრები |
| 401 | ავტორიზაციის შეცდომა |
| 404 | რესურსი ვერ მოიძებნა |
| 500 | სერვერის შეცდომა |
