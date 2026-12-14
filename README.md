# Beldi Store — متجر الحبوب البلدية المغربية

متجر إلكتروني مغربي متكامل (Next.js App Router + PostgreSQL + Drizzle ORM) لبيع الحبوب البلدية
والمنتجات الطبيعية المغربية: القمح، الشعير، الذرة، الفارينة، الخلطات، السلو البلدي، البروتين
الطبيعي، وباقات Packs — مع هدايا مجانية وتوصيل مجاني لجميع أنحاء المغرب.

---

## 1) شجرة الملفات

```
beldi-store/
├─ .env                                  ← DATABASE_URL + ADMIN_PASSWORD + AUTH_SECRET
├─ package.json
├─ tsconfig.json
├─ next.config.ts
├─ postcss.config.mjs
├─ drizzle.config.json
├─ public/
│  └─ images/
│     ├─ scene-field.jpg                 ← المشهد 1: الفلاح والأرض (الغلاف)
│     ├─ scene-harvest.jpg               ← المشهد 2: الحصاد
│     ├─ scene-milling.jpg               ← المشهد 3: التحضير والطحن
│     ├─ scene-table.jpg                 ← المشهد 5: المائدة المغربية
│     ├─ sheet-grains.jpg                ← صور القمح، الشعير، الذرة، الفارينة
│     ├─ sheet-mixes.jpg                 ← صور الخلطات، السلو، البروتين
│     ├─ sheet-packs.jpg                 ← صور بعض الباقات
│     └─ sheet-gifts.jpg                 ← صور Pack 4، النخالة، البلبولة
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx                      ← الجذر: الخطوط، RTL، JSON-LD، الهيدر، الفوتر
│  │  ├─ globals.css                     ← الهوية البصرية (ألوان، خطوط، حركات)
│  │  ├─ page.tsx                        ← الصفحة الرئيسية + المقدمة السينمائية
│  │  ├─ products/page.tsx               ← جميع المنتجات
│  │  ├─ packs/page.tsx                  ← الباقات الأربع + جدول المقارنة
│  │  ├─ product/[slug]/page.tsx         ← تفاصيل المنتج + جدول الأسعار + الطلب
│  │  ├─ cart/page.tsx                   ← سلة المشتريات
│  │  ├─ checkout/page.tsx               ← إتمام الطلب (الدفع عند الاستلام)
│  │  ├─ track/page.tsx                  ← تتبع الطلب
│  │  ├─ about/page.tsx                  ← من نحن
│  │  ├─ contact/page.tsx                ← اتصل بنا
│  │  ├─ privacy/page.tsx                ← سياسة الخصوصية
│  │  ├─ terms/page.tsx                  ← شروط البيع والتوصيل
│  │  ├─ not-found.tsx                   ← صفحة 404
│  │  ├─ sitemap.ts                      ← sitemap.xml
│  │  ├─ robots.ts                       ← robots.txt
│  │  ├─ admin/page.tsx                  ← لوحة الإدارة
│  │  └─ api/
│  │     ├─ health/route.ts              ← فحص الصحة
│  │     ├─ orders/route.ts              ← إنشاء الطلب + التتبع (تحقق الأسعار في الخادم)
│  │     ├─ contact/route.ts             ← نموذج الاتصال
│  │     └─ admin/
│  │        ├─ login/route.ts            ← الدخول (كلمة مرور + كوكي موقّع)
│  │        ├─ logout/route.ts           ← الخروج
│  │        ├─ state/route.ts            ← كل بيانات اللوحة
│  │        └─ update/route.ts           ← تعديل المنتجات/الأسعار/الطلبات/المشاهد…
│  ├─ components/
│  │  ├─ Brand.tsx                       ← الشعار SVG + نقش الزليج + صور المنتجات
│  │  ├─ Header.tsx                      ← الهيدر + تبديل اللغات
│  │  ├─ Footer.tsx                      ← الفوتر + التواصل
│  │  ├─ Providers.tsx                   ← اللغة + السلة + حركات الظهور
│  │  ├─ CinematicIntro.tsx              ← المقدمة السينمائية (5 مشاهد)
│  │  ├─ ProductCard.tsx                 ← بطاقة المنتج + شارات الهدايا
│  │  ├─ ProductConfigurator.tsx         ← جدول الأسعار (وزن × طحن) + الإضافة للسلة
│  │  ├─ CartView.tsx                    ← السلة
│  │  ├─ CheckoutView.tsx                ← إتمام الطلب
│  │  ├─ TrackView.tsx                   ← تتبع الطلب
│  │  ├─ HomeText.tsx                    ← نصوص الواجهة
│  │  ├─ InfoPage.tsx                    ← صفحات المعلومات + نموذج الاتصال
│  │  └─ admin/AdminApp.tsx              ← لوحة الإدارة كاملة
│  ├─ db/
│  │  ├─ index.ts                        ← اتصال قاعدة البيانات
│  │  ├─ schema.ts                       ← جداول Drizzle
│  │  └─ bootstrap.ts                    ← إنشاء الجداول + زرع الكتالوج تلقائياً
│  ├─ lib/
│  │  ├─ catalog-data.ts                 ← كل المنتجات والأسعار والأوزان والمكونات
│  │  ├─ catalog.ts                      ← قراءة الكتالوج + منطق الهدايا
│  │  ├─ i18n.ts                         ← الترجمات (ع / fr / en)
│  │  └─ auth.ts                         ← جلسة الإدارة الموقّعة
│  └─ types/css.d.ts                     ← دعم متغيرات CSS
└─ README.md
```

---

## 2) التشغيل على Windows (PowerShell)

افتح PowerShell داخل المجلد:

```powershell
cd C:\Users\PC\Desktop\beldi-store

# 1) تثبيت الحزم
npm install

# 2) إعداد قاعدة البيانات (PostgreSQL يجب أن يكون مثبتاً وشغالاً)
#    عدّل سطر DATABASE_URL داخل ملف .env إذا كانت كلمة المرور مختلفة
notepad .env

# 3) تشغيل الموقع للتطوير
npm run dev
# ثم افتح: http://localhost:3000

# 4) التحقق من الأنواع والبناء
npx next typegen
npm exec tsc -- --noEmit
npm run build
npm run start
```

إذا لم تكن قاعدة البيانات جاهزة بعد، أنشئ قاعدة `app_db`:

```powershell
psql -U postgres -c "CREATE DATABASE app_db;"
```

> الجداول تُنشأ تلقائياً عند أول زيارة (عبر `src/db/bootstrap.ts`)، وتُزرع بيانات المنتجات
> والأسعار تلقائياً — لا حاجة لأي أمر يدوي.

---

## 3) لوحة الإدارة

* الرابط: `http://localhost:3000/admin`
* كلمة المرور: قيمة `ADMIN_PASSWORD` داخل ملف `.env` (الافتراضية للتطوير: `beldi2026`).
* **قبل النشر غيّر كلمة المرور و`AUTH_SECRET`.**
* من اللوحة يمكن تعديل: المنتجات، الأسعار، المخزون، الصور، الهدايا، مشاهد المقدمة،
  شركات التوصيل، بيانات التواصل، حالة الطلبات، والرسائل.

---

## 4) الاختبار السريع

1. **الأسعار**: افتح `/product/qamh-bladi` وبدّل الوزن من 13kg إلى 30kg والسعر يتغير
   حسب الجدول (غير مطحون 140→220 / مطحون 160→255).
2. **الشعير**: 13kg غير مطحون 145 / مطحون 130 (الترتيب: غير مطحون ثم مطحون).
3. **الذرة**: 5kg → 30kg (115→355 / 130→420).
4. **الفارينة**: منتج مستقل عن النخالة.
5. **الباقات**: `/packs` — Économique 169/195، Pack 2 165/189، Famille 159/189، Pack 4 185/219.
6. **الهدايا**: أضف القمح → النخالة تظهر في المنتج والسلة والملخص. أضف الشعير → البلبولة.
   أضف Pack Famille → الهديتين معاً.
7. **التوصيل**: في السلة و`/checkout` التوصيل = 0 DH / مجاني.
8. **الطلب**: أكمل `/checkout` (الدفع عند الاستلام) وستحصل على رقم طلب `BS-XXXXX`.
9. **التتبع**: `/track` مع رقم الطلب والهاتف.
10. **اللغات**: أزرار ع / FR / EN في الهيدر (العربية RTL افتراضياً).
11. **المقدمة**: تشتغل تلقائياً في أول زيارة، ويمكن إعادتها أو إيقافها من الصفحة الرئيسية.

---

## 5) النشر

```powershell
npm run build
npm run start
```

* اربط النطاق عبر مزود الاستضافة، وفعّل **HTTPS**.
* عدّل `NEXT_PUBLIC_SITE_URL` في `.env` إلى نطاقك (مثال: `https://beldistore.ma`).
* أرسل `https://beldistore.ma/sitemap.xml` إلى Google Search Console بعد التحقق من النطاق.
* الصور الحالية مولدة كصور توضيحية واقعية — يمكن استبدالها بصور منتجاتكم الحقيقية من
  لوحة الإدارة (حقل «الصورة» لكل منتج) أو باستبدال الملفات داخل `public/images`.

> ملاحظة: الصور في هذه النسخة مولدة بالذكاء الاصطناعي كصور توضيحية للتصميم، وليست صوراً
> فعلية لمخزون المتجر.
