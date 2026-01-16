# WinWin Shop - თასქების სია

> ეს ფაილი შეიცავს პროექტის ყველა თასქს. თითოეულ სესიაში Claude-მა უნდა წაიკითხოს და განაახლოს.

## სტატუსები

- `[ ]` - დაუწყებელი
- `[~]` - მიმდინარე (in progress)
- `[x]` - დასრულებული
- `[!]` - დაბლოკილი / პრობლემა

---

## ფაზა 1: პროექტის Setup

### 1.1 Next.js პროექტის ინიციალიზაცია
- [x] `npx create-next-app@latest` - Next.js 14 with App Router
- [x] TypeScript კონფიგურაცია
- [x] TailwindCSS setup
- [x] ESLint/Prettier კონფიგურაცია
- [x] ფოლდერის სტრუქტურის შექმნა

### 1.2 Environment Setup
- [x] `.env.example` ფაილის შექმნა
- [x] `.env.local` კონფიგურაცია (user-ის მიერ)
- [x] Environment variables validation

### 1.3 Dependencies
- [x] Zustand (state management)
- [x] clsx + tailwind-merge (className helper)
- [x] zod (validation)
- [x] react-hook-form (forms)

---

## ფაზა 2: WooCommerce API Integration

### 2.1 API Clients
- [x] `lib/woocommerce/config.ts` - კონფიგურაცია
- [x] `lib/woocommerce/store-api.ts` - Store API client
- [x] `lib/woocommerce/rest-api.ts` - REST API client (server-only)
- [x] API error handling

### 2.2 TypeScript Types
- [x] `types/woocommerce.ts` - ძირითადი ტიპები
  - [x] Product type
  - [x] ProductVariation type
  - [x] Category type
  - [x] Cart type
  - [x] CartItem type
  - [x] Order type
  - [x] ShippingMethod type
  - [x] PaymentGateway type

### 2.3 API Functions
- [x] Products
  - [x] `getProducts(params)` - პროდუქტების სია
  - [x] `getProduct(slug)` - ერთი პროდუქტი
  - [x] `getProductVariations(productId)` - ვარიაციები
  - [x] `searchProducts(query)` - ძიება
- [x] Categories
  - [x] `getCategories()` - კატეგორიების სია
  - [x] `getCategory(slug)` - ერთი კატეგორია
- [x] Cart (Store API)
  - [x] `getCart()` - კალათის შიგთავსი
  - [x] `addToCart(productId, quantity, variation)` - დამატება
  - [x] `updateCartItem(key, quantity)` - რაოდენობის ცვლილება
  - [x] `removeFromCart(key)` - წაშლა
  - [x] `applyCoupon(code)` - კუპონი
- [x] Checkout (Store API)
  - [x] `getCheckout()` - checkout მონაცემები
  - [x] `placeOrder(orderData)` - შეკვეთის გაფორმება

### 2.4 Cart Token Management
- [x] Cart Token-ის შენახვა localStorage-ში
- [x] Token-ის გაგზავნა headers-ში
- [x] Token-ის განახლება

---

## ფაზა 3: State Management

### 3.1 Cart Store (Zustand)
- [x] `store/cart-store.ts`
  - [x] Cart state
  - [x] Add to cart action
  - [x] Update quantity action
  - [x] Remove item action
  - [x] Clear cart action
  - [x] Sync with WooCommerce

### 3.2 UI Store
- [x] `store/ui-store.ts`
  - [x] Cart drawer open/close
  - [x] Mobile menu open/close
  - [x] Search modal open/close

---

## ფაზა 4: UI Components

### 4.1 Base UI Components
- [x] `components/ui/Button.tsx`
- [x] `components/ui/Input.tsx`
- [x] `components/ui/Select.tsx`
- [x] `components/ui/Skeleton.tsx`
- [x] `components/ui/Badge.tsx`
- [x] `components/ui/Modal.tsx`
- [x] `components/ui/Drawer.tsx`

### 4.2 Layout Components
- [x] `components/layout/Header.tsx`
  - [x] Logo
  - [x] Navigation
  - [x] Search
  - [x] Cart icon with count
- [x] `components/layout/Footer.tsx`
- [x] `components/layout/Navigation.tsx`
- [x] `components/layout/MobileMenu.tsx`

### 4.3 Product Components
- [x] `components/product/ProductCard.tsx`
- [x] `components/product/ProductGrid.tsx`
- [x] `components/product/ProductGallery.tsx`
- [x] `components/product/ProductInfo.tsx`
- [x] `components/product/VariationSelector.tsx`
- [x] `components/product/AddToCartButton.tsx`
- [x] `components/product/RelatedProducts.tsx`
- [x] `components/product/ProductFilters.tsx`
- [x] `components/product/ProductSort.tsx`
- [x] `components/product/Pagination.tsx`

### 4.4 Cart Components
- [x] `components/cart/CartDrawer.tsx`
- [x] `components/cart/CartItem.tsx`
- [x] `components/cart/CartSummary.tsx`
- [x] `components/cart/CouponForm.tsx`

### 4.5 Checkout Components
- [x] `components/checkout/CheckoutForm.tsx`
- [x] `components/checkout/BillingForm.tsx`
- [x] `components/checkout/ShippingForm.tsx`
- [x] `components/checkout/ShippingMethods.tsx`
- [x] `components/checkout/PaymentMethods.tsx`
- [x] `components/checkout/OrderReview.tsx`
- [x] `components/checkout/PlaceOrderButton.tsx`

---

## ფაზა 5: Pages

### 5.1 Layout
- [x] `app/layout.tsx` - Root layout
- [x] `app/(shop)/layout.tsx` - Shop layout with header/footer

### 5.2 მთავარი გვერდი
- [x] `app/(shop)/page.tsx`
  - [x] Hero section
  - [x] Featured products
  - [x] Categories grid
  - [x] New arrivals

### 5.3 პროდუქტების გვერდები
- [x] `app/(shop)/products/page.tsx` - პროდუქტების სია
  - [x] Products grid
  - [x] Filters sidebar
  - [x] Sorting
  - [x] Pagination
- [x] `app/(shop)/products/[slug]/page.tsx` - პროდუქტის გვერდი
  - [x] Product gallery
  - [x] Product info
  - [x] Variations
  - [x] Add to cart
  - [x] Related products

### 5.4 კატეგორიების გვერდი
- [x] `app/(shop)/category/[slug]/page.tsx`
  - [x] Category header
  - [x] Subcategories
  - [x] Products grid

### 5.5 კალათა
- [x] `app/(shop)/cart/page.tsx`
  - [x] Cart items list
  - [x] Quantity controls
  - [x] Remove items
  - [x] Coupon form
  - [x] Cart totals
  - [x] Checkout button

### 5.6 Checkout
- [x] `app/(shop)/checkout/page.tsx`
  - [x] Multi-step or single page checkout
  - [x] Billing form
  - [x] Shipping form
  - [x] Shipping method selection
  - [x] Payment method selection
  - [x] Order review
  - [x] Place order

### 5.7 Order Confirmation
- [x] `app/(shop)/order-received/[id]/page.tsx`
  - [x] Thank you message
  - [x] Order details
  - [x] Payment info

---

## ფაზა 6: Search & Filtering

### 6.1 Search
- [x] Search input in header
- [x] Search results page or modal
- [ ] Search suggestions (optional)

### 6.2 Filtering
- [x] Filter by category
- [x] Filter by price range
- [x] Filter by attributes
- [x] URL-based filters (query params)

### 6.3 Sorting
- [x] Sort by price (low to high)
- [x] Sort by price (high to low)
- [x] Sort by date (newest)
- [x] Sort by popularity

---

## ფაზა 7: Optimization

### 7.1 Performance
- [x] Image optimization (next/image)
- [x] Lazy loading
- [x] ISR/SSR caching strategy
- [x] API response caching

### 7.2 SEO
- [x] Meta tags
- [x] Open Graph
- [x] Structured data (JSON-LD)
- [x] Sitemap generation

### 7.3 Error Handling
- [x] Error boundaries
- [x] 404 page
- [x] API error handling
- [x] Loading states

---

## ფაზა 8: Testing & Deployment

### 8.1 Testing
- [ ] API integration tests
- [ ] Component tests (optional)
- [ ] E2E tests (optional)

### 8.2 Deployment
- [ ] Vercel project setup
- [ ] Environment variables
- [ ] Domain configuration
- [ ] CORS setup on WordPress

---

## დამატებითი (Nice-to-have)

- [ ] Wishlist functionality
- [ ] Product reviews display
- [ ] Recently viewed products
- [ ] Newsletter signup
- [ ] Social sharing
- [ ] PWA support
