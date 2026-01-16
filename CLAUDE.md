# WinWin Shop - AI Assistant Context

> ეს ფაილი Claude-ს აძლევს კონტექსტს ყოველი ახალი სესიის დაწყებისას.

## პროექტის მოკლე აღწერა

**WinWin Shop** - Next.js 14 headless e-commerce მაღაზია WooCommerce backend-ით.

## ტექნოლოგიები

- **Frontend:** Next.js 14 (App Router), TypeScript, TailwindCSS
- **State:** Zustand
- **Backend:** WooCommerce REST API + Store API
- **Deploy:** Vercel

## მიმდინარე სტატუსი

**წაიკითხე `docs/PROGRESS.md` მიმდინარე სტატუსისთვის!**

## სწრაფი ნავიგაცია

| ფაილი | დანიშნულება |
|-------|-------------|
| `docs/PROJECT_SPEC.md` | სრული ტექნიკური სპეციფიკაცია |
| `docs/TASKS.md` | თასქების სია checkbox-ებით |
| `docs/PROGRESS.md` | პროგრესის ლოგი, სესიების ისტორია |

## ახალი სესიის დაწყებისას

1. **წაიკითხე `docs/PROGRESS.md`** - გაიგე რა ფაზაზეა პროექტი
2. **წაიკითხე `docs/TASKS.md`** - ნახე რომელი თასქებია დასრულებული
3. **გააგრძელე მიმდინარე თასქიდან**
4. **სესიის ბოლოს განაახლე PROGRESS.md**

## მნიშვნელოვანი წესები

### WooCommerce API

```
Store API (Public):     /wp-json/wc/store/v1/
                        - კალათა, checkout, პროდუქტები
                        - არ საჭიროებს authentication
                        - უსაფრთხო frontend-ზე

REST API (Private):     /wp-json/wc/v3/
                        - საჭიროებს consumer_key/secret
                        - მხოლოდ server-side!
```

### Cart Token

კალათა მუშაობს token-ით:
```typescript
// პირველი request
const response = await fetch('/wp-json/wc/store/v1/cart');
const cartToken = response.headers.get('Cart-Token');
// შენახვა localStorage-ში

// შემდეგი requests
fetch('/wp-json/wc/store/v1/cart/add-item', {
  headers: { 'Cart-Token': cartToken }
});
```

### Environment Variables

```env
NEXT_PUBLIC_WORDPRESS_URL=https://wordpress-site.com
NEXT_PUBLIC_STORE_API_URL=https://wordpress-site.com/wp-json/wc/store/v1
WC_CONSUMER_KEY=ck_xxx          # server-only
WC_CONSUMER_SECRET=cs_xxx       # server-only
```

## ბიზნეს მოთხოვნები (შეჯამება)

- ~2500 ფიზიკური პროდუქტი ვარიაციებით
- Guest checkout only
- WooCommerce-ის გადახდის მეთოდები
- ქართული ენა
- TailwindCSS დიზაინი

## ფოლდერის სტრუქტურა (დაგეგმილი)

```
app/
├── (shop)/
│   ├── page.tsx              # მთავარი
│   ├── products/
│   │   ├── page.tsx          # პროდუქტების სია
│   │   └── [slug]/page.tsx   # პროდუქტი
│   ├── category/[slug]/      # კატეგორია
│   ├── cart/                 # კალათა
│   ├── checkout/             # Checkout
│   └── order-received/[id]/  # დადასტურება
├── api/wc/                   # API proxy
components/
├── ui/                       # Button, Input, etc.
├── product/                  # ProductCard, Gallery, etc.
├── cart/                     # CartDrawer, CartItem
├── checkout/                 # CheckoutForm, etc.
└── layout/                   # Header, Footer
lib/
├── woocommerce/              # API clients
└── utils/
store/
├── cart-store.ts             # Zustand
└── ui-store.ts
```

---

## თასქების მართვა

თასქები განახლე `docs/TASKS.md`-ში:
- `[ ]` → `[x]` როცა დაასრულებ
- `[ ]` → `[~]` როცა დაიწყებ
- `[ ]` → `[!]` თუ დაბლოკილია

## სესიის დასრულებისას

**აუცილებლად განაახლე `docs/PROGRESS.md`:**
1. დაამატე ახალი სესიის ჩანაწერი
2. განაახლე "მიმდინარე სტატუსი"
3. განაახლე "შემდეგი სესიისთვის"
4. თუ რამე გადაწყვეტილება მიიღე, დაამატე "გადაწყვეტილებების" ცხრილში
