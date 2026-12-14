# 🚀 النشر النهائي — رابط دائم لمتجر Beldi Store

النتيجة النهائية: رابط دائم ومجاني مثل
`https://beldi-store.vercel.app` — تضعه في Instagram / Facebook / WhatsApp ولا يتغير أبداً.

المدة المتوقعة: **5 إلى 10 دقائق**. كل خطوة مكتوبة بالضبط كما تنفّذها.

---

## الخطوة 1 — إنشاء قاعدة البيانات (مجانية)

1. افتح: https://neon.tech وسجّل بحساب **Google** أو **GitHub**.
2. اضغط **Create Project** → اختر الاسم `beldi-store` → Region: **EU (Frankfurt)**.
3. ستجد رابط الاتصال (Connection String) يبدأ بـ `postgresql://...`
4. اضغط على الأيقونة **Copy** بجانبه. (احتفظ به، نستعمله بعد قليل)

## الخطوة 2 — إنشاء حساب Vercel (مجاني)

1. افتح: https://vercel.com → **Sign Up** → اختر **Continue with GitHub** أو **Email**.
2. لا حاجة لبطاقة بنكية.

## الخطوة 3 — تجهيز المشروع من PowerShell

افتح **PowerShell** ونفّذ الأوامر واحدة واحدة (بعد كل أمر انتظر حتى ينتهي):

```powershell
cd C:\Users\PC\Desktop\beldi-store

# تثبيت أداة النشر
npm install -g vercel

# تسجيل الدخول (سيفتح المتصفح → وافق)
vercel login

# أول نشر (تجريبي) — اضغط Enter لكل سؤال يطرحه عليك
vercel
```

## الخطوة 4 — وضع البيانات السرية

```powershell
# عند السؤال الصق رابط قاعدة البيانات من Neon
vercel env add DATABASE_URL production

# كلمة مرور لوحة الإدارة (اختر كلمة قوية واحتفظ بها)
vercel env add ADMIN_PASSWORD production

# سر توقيع الجلسة (اكتب أي نص طويل عشوائي)
vercel env add AUTH_SECRET production
```

## الخطوة 5 — النشر النهائي 🎉

```powershell
vercel --prod
```

في نهاية الأمر سترى شيئاً مثل:

```
✅  Production: https://beldi-store.vercel.app
```

**هذا هو الرابط النهائي الدائم.** انسخه وضعه في كل حساباتك الاجتماعية.

---

## الخطوة 6 (اختيارية) — ربط نطاق خاص

إذا اشتريت نطاقاً (مثل `beldistore.ma`):

```powershell
vercel domains add beldistore.ma
```

ثم اتبع التعليمات لربط DNS، وفعّل **HTTPS** تلقائياً من Vercel.
بعد ذلك عدّل السطر `NEXT_PUBLIC_SITE_URL` داخل `vercel.json` إلى نطاقك.

---

## الخطوة 7 — Google Search Console (اختيارية)

1. افتح https://search.google.com/search-console
2. أضف نطاقك → التحقق بملف DNS.
3. أرسل خريطة الموقع: `https://beldi-store.vercel.app/sitemap.xml`

---

## ⚠️ تنبيهات مهمة قبل الإعلان

| الشيء | ما يجب فعله |
|---|---|
| كلمة مرور الإدارة | غيّر `ADMIN_PASSWORD` إلى كلمة قوية |
| أرقام التواصل | أدخل الهاتف/واتساب/إنستغرام/فيسبوك من `/admin` ← «التواصل والإعدادات» |
| الصور | استبدلها بصوركم الحقيقية من `/admin` ← «المنتجات والأسعار» |
| الطلبات | تُحفظ في قاعدة البيانات وتُتابع من `/admin` ← «الطلبات» |

---

## ❓مشاكل شائعة

* **`vercel` ليست معروفة** → أعد فتح PowerShell بعد التثبيت، أو نفّذ `npm install -g vercel` مجدداً.
* **خطأ قاعدة البيانات** → تأكد أن الرابط المنسوخ من Neon كامل ويبدأ بـ `postgresql://`.
* **الموقع يفتح لكن الطلبات لا تُحفظ** → تأكد من إضافة `DATABASE_URL` للـ **production** وليس فقط preview.
