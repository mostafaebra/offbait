# OFF BAIT Store

متجر streetwear: **React** + **FastAPI** + **MySQL 8**، ومعاه لوحة أدمن على `/admin` للمنتجات والصور والأسعار والطلبات.

> عندك النسخة الأولى (من غير أدمن)؟ روح على [الترقية من النسخة الأولى](#الترقية-من-النسخة-الأولى).

## التشغيل بـ Docker

محتاج Docker و Python. (لو `pip` رفض التسطيب برسالة `externally-managed-environment`، اعمل virtualenv الأول زي خطوات التطوير تحت.)

```bash
pip install cryptography
python backend/scripts/setup_env.py                      # بيعمل ملف .env بمفاتيح سرية (مرة واحدة)
docker compose up -d --build
```

افتح `http://localhost:8080` واستنى لحد ما المنتجات تظهر (أول مرة السيرفر بياخد شوية على ما يجهز الداتا بيز)، وبعدها اعمل حساب الأدمن:

```bash
docker compose exec backend python -m app.admin_cli create you@example.com
```

هيسألك على باسورد (١٢ حرف على الأقل) مرتين، ومش هيظهر وأنت بتكتبه. بعدها ادخل `http://localhost:8080/admin` وحط سعر المنتج.

> **من غير السعر الشراء مقفول.** المنتج بيظهر بـ `[PRICE]` لحد ما تحدده.

## التشغيل للتطوير (من غير Docker للكود)

محتاج Python 3.13 و Node 22 و MySQL 8.

```bash
# 1) الإعدادات وقاعدة البيانات (من فولدر المشروع)
python -m venv .venv
source .venv/bin/activate                  # على ويندوز: .venv\Scripts\activate
pip install -r backend/requirements-dev.txt
python backend/scripts/setup_env.py
docker compose up -d db                    # أو استخدم MySQL عندك (شوف تحت)

# 2) الباك اند
cd backend
alembic upgrade head
python -m app.seed                          # بيضيف منتج التصميم لو المتجر جديد
python -m app.admin_cli create you@example.com
uvicorn app.main:app --reload

# 3) الفرونت (ترمنال تاني)
cd frontend
npm ci
npm run dev                                # http://localhost:5173  والأدمن على /admin
```

لو بتستخدم MySQL متسطب عندك: اعمل داتا بيز `offbait` ويوزر `offbait` بالباسورد المكتوب في `MYSQL_PASSWORD` جوه `.env`، أو عدّل `DATABASE_URL`.

وثائق الـ API في وضع التطوير فقط (`ENVIRONMENT=development`): افتح `http://127.0.0.1:8000/api/docs` على السيرفر مباشرة (مش منفذ 8080). الصفحة للعرض، وزر **Try it out** مش هيشتغل لأن الطلبات لازم تتبعت متشفرة. Swagger بيتحمّل من الإنترنت.

## لوحة الأدمن (`/admin`)

الواجهة بالإنجليزي زي الموقع، وشغالة من الموبايل. مفيش أي لينك ليها في المتجر، بتكتب العنوان بنفسك.

**الحسابات بتتعمل من السيرفر بس** (مفيش تسجيل أدمن من الموقع):

```bash
docker compose exec backend python -m app.admin_cli create you@example.com   # حساب جديد، أو باسورد جديد لو الإيميل موجود
docker compose exec backend python -m app.admin_cli list
docker compose exec backend python -m app.admin_cli remove you@example.com
```

(من غير Docker: نفس الأوامر من فولدر `backend` من غير `docker compose exec backend`.) لو نسيت الباسورد اعمل `create` بنفس الإيميل، وكل الجلسات القديمة بتتقفل.

**عشان تنزّل منتج:**

1. **Products ← Add product**: الاسم والقسم والسعر والوصف، ودوس **Create product**.
2. **Add color**: اسم اللون ودرجته، المقاسات، وعدد القطع من كل مقاس، ودوس **Add color**.
3. ارفع **Front photo** (إجباري) و **Back photo** (اختياري).
4. دوس **Publish**. المنتج الجديد بيفضل مخفي لحد ما تنشره.

- **المخزون:** رقم = عدد القطع، `0` = خلص، فاضي = مش بتعدّه (مش بيخلص أبداً).
- **الصور:** JPG أو PNG أو WebP، أقل ضلع ٣٠٠ بكسل. الصور الكبيرة بتتصغر لوحدها قبل الرفع (الحد ٦ ميجا). صيغة **HEIC** بتاعة الآيفون مش مقبولة، فلو طلعلك خطأ حوّل الصورة JPG. أحسن شكل: صورة طولية ٤:٥ على خلفية سادة أو شفافة.
- كل لون ليه صورتين بس (قدام وضهر).
- **Size guide** (المقاسات بالسنتيمتر) في نفس صفحة المنتج، بعد ما تضيف الألوان.
- **Orders:** بحث وفلترة، تعليم الطلب fulfilled أو paid، أو إلغاؤه. **الإلغاء بيرجّع القطع للمخزون ومينفعش يتراجع فيه.**
- **Messages:** رسايل صفحة التواصل.

## الترقية من النسخة الأولى

1. خد باك أب للداتا بيز.
2. انسخ ملفات النسخة الجديدة فوق القديمة، **وسيب ملف `.env` بتاعك زي ما هو** (متعملش `setup_env.py` تاني).
3. مع Docker: `docker compose up -d --build` (جداول الأدمن بتتضاف لوحدها).
   من غير Docker: `pip install -r backend/requirements-dev.txt` وبعده من فولدر `backend`: `alembic upgrade head`، ومن `frontend`: `npm ci`.
4. اعمل حساب الأدمن (الأوامر فوق).

المنتج والسعر والطلبات اللي عندك بيفضلوا زي ما هم.

## كود الدخول (OTP)

الدخول بكود من ٦ أرقام على الإيميل. طول ما `SMTP_HOST` فاضي و `ENVIRONMENT=development` **مفيش إيميل بيتبعت**، والكود بيتطبع في لوج السيرفر تحت سطر `DEV MAIL (not sent)`:

```bash
docker compose logs backend        # أو بص في ترمنال uvicorn
```

عشان الإيميلات تتبعت بجد، املا `SMTP_HOST` و `SMTP_PORT` و `SMTP_USER` و `SMTP_PASSWORD` و `MAIL_FROM` في `.env` (السيرفر لازم يدعم STARTTLS، غالباً بورت 587)، وبعدها `docker compose up -d`.

## تقسيم المشروع

```
backend/app/
  core/            إعدادات، داتا بيز، تشفير، أخطاء، إيميل
  features/        Vertical slicing: كل feature فيها router / service / repository / schemas / models
    security/ auth/ catalog/ cart/ orders/ account/ contact/
    admin/         auth/ products/ orders/ messages/  (كل واحدة slice لوحدها)
frontend/src/
  app/             الراوتر والـ providers والـ layouts
  shared/          components (كل واحدة في فولدرها) + api + hooks + lib + config + styles
  pages/<Page>/    <Page>Page.jsx (main) + components/ + resources/
  pages/admin/     صفحات الأدمن بنفس التقسيمة
```

(`security` فيها router بس لأن ملهاش داتا، و `cart` ملهاش جداول لأن السلة بتتحفظ في المتصفح. وأي route جديد تحت `admin` بيتحمي تلقائي طالما متسجل في `features/admin/router.py`.)

**عشان تضيف feature:** فولدر جديد في `features/`، وسجّل الـ router في `app/main.py`. ولو ليها جداول، ضيف استيراد الـ models في `alembic/env.py` واعمل `alembic revision --autogenerate -m "..."`.

**عشان تضيف صفحة:** فولدر جديد في `pages/` وسطر في `src/app/router.jsx`.

## السرعة

- كل صفحة ملف JS لوحده بيتحمل لما تتفتح.
- الصور WebP بمقاسين، والملفات متكاشة ومضغوطة في nginx.
- الكتالوج متكاش دقيقة في المتصفح.
- كود الأدمن مش بيتحمل عند الزوار.
- الصور اللي بترفعها بتتحول WebP بمقاسين.

**لو هتكبر:** الصور على ديسك السيرفر (volume). لو هتشغل الباك اند على أكتر من جهاز، بدّل `backend/app/core/storage.py` بتخزين مشترك (S3 أو شبهه).

## الأمان

**التشفير:** كل بيانات الطلبات والردود متشفرة (ECDH P-256 + HKDF + AES-256-GCM) فوق HTTPS. السيرفر مش بيحفظ حاجة لكل يوزر، فتقدر تشغّل أكتر من نسخة بشرط إن كلهم ليهم نفس `SERVER_PRIVATE_KEY`.

**حدوده، لازم تعرفها:**

- اليوزر يقدر يشوف **بياناته هو** من متصفحه (المتصفح هو اللي بيشفر). التشفير بيخفي المحتوى في تبويب Network، مش بيخفيه عن صاحب الجهاز.
- الـ URL والـ headers بيفضلوا ظاهرين. عشان كده مفيش بيانات يوزر في عنوان أي طلب للـ API.
- `/api/security/public-key` و `/api/health` مش متشفرين (مفيهمش بيانات).
- ده **مش بديل عن HTTPS**. التشفير في المتصفح مش بيشتغل أصلاً غير على HTTPS أو `localhost`، فلو فتحت الموقع من الموبايل بـ `http://192.168.x.x` هيطلعلك خطأ.

**الباقي:** الأسعار والمخزون بيتحسبوا في السيرفر بس، الدخول بـ cookie `HttpOnly`، أكواد الدخول متخزنة hashed، وفيه حدود للمحاولات.

**الأدمن:**

- باسورد متخزن hashed (scrypt)، وجلسة ١٢ ساعة بـ cookie `HttpOnly` و `SameSite=Strict` مش بتتبعت مع طلبات المتجر.
- كل طلبات `/api/admin` (غير الدخول والخروج) محتاجة الجلسة دي.
- أي صورة مرفوعة السيرفر بيفتحها ويحفظها من جديد، فبيانات الموبايل (زي مكان التصوير) بتتشال.
- ملفات الصور نفسها **عامة** (أي حد معاه اللينك يفتحها، حتى لو المنتج مخفي)، وأسامي الملفات عشوائية.
- مفيش تحقق بخطوتين، فاستخدم باسورد طويل مش مستخدم في أي مكان تاني.

**الحدود الحالية:**

| الحاجة | الحد |
|---|---|
| أكواد الدخول | ٣ لكل إيميل و ١٠ لكل IP كل ١٠ دقايق |
| محاولات الكود الواحد | ٥ |
| الطلبات | ١٠ لكل IP في الساعة |
| رسايل التواصل | ٥ لكل IP في الساعة |
| دخول الأدمن الغلط (كل ١٥ دقيقة) | ٥ لنفس الإيميل من نفس الـ IP، و ٢٠ لكل IP، و ٥٠ لكل إيميل |

شبكات الموبايل ممكن تخلي ناس كتير على نفس الـ IP، فلو المبيعات زادت راجع الأرقام دي في ملفات `service.py`.

## الأخطاء

أي خطأ بيظهر لليوزر بالإنجليزي (زي لغة الموقع): **إيه اللي حصل، وليه، ويعمل إيه**. أعطال السيرفر معاها `Request ID` تدور بيه في اللوج، والتفاصيل الداخلية مش بتخرج للمتصفح.

## البيانات الناقصة (بين أقواس [ ])

| الحاجة | مكانها |
|---|---|
| السعر | لوحة الأدمن |
| الشحن، الاسترجاع، إيميل الدعم، لينكات السوشيال | `frontend/src/shared/config/store.js` |
| نصوص السياسات | `frontend/src/pages/Policy/resources/policies.js` |
| نصوص صفحة الشحن | `frontend/src/pages/Shipping/resources/content.js` |
| الخامة والمقاس والعناية | لوحة الأدمن |
| جدول المقاسات | لوحة الأدمن (Size guide) |
| مصاريف الشحن في الفاتورة | `SHIPPING_FEE` في `.env` (فاضي = "Confirmed before delivery") |
| إيميل يستقبل رسايل التواصل | `SUPPORT_EMAIL` في `.env` (الرسايل بتتحفظ في الداتا بيز في كل الأحوال) |

تعديل ملفات الفرونت أو `.env` مع Docker محتاج `docker compose up -d --build`.

## الدفع

**كاش عند الاستلام بس**، مفيش دفع أونلاين.

## قبل ما تنشره

- [ ] `ENVIRONMENT=production` و `COOKIE_SECURE=true`
- [ ] HTTPS شغال (إجباري)
- [ ] SMTP متظبط (من غيره محدش هيعرف يدخل)
- [ ] كل الأقواس `[ ]` اتملت والسعر متحدد
- [ ] باك أب دوري للداتا بيز **وللصور** (`docker compose cp backend:/app/uploads ./uploads-backup`)، ونسخة محفوظة من `.env`
- [ ] حساب الأدمن بباسورد قوي، واحذف أي حساب تجربة
- [ ] لو فيه proxy قدام nginx، يسمح برفع لحد 12MB على `/api/admin/colors/image`
- [ ] `.env` متترفعش على Git أبداً
- [ ] لو هتحط proxy بيعمل HTTPS **قدام** nginx بتاع المشروع: ظبط `real_ip` في `frontend/nginx.conf`، وإلا كل الزوار هيتحسبوا IP واحد وحدود المحاولات هتقفل عليهم

## الاختبارات

محتاجة داتا بيز **فاضية مخصوص للتجربة**، لأن الاختبارات بتمسح كل جداولها:

```bash
cd backend
TEST_DATABASE_URL="mysql+asyncmy://USER:PASSWORD@127.0.0.1:3306/offbait_test?charset=utf8mb4" pytest
```

(اعمل `offbait_test` الأول وادّي اليوزر صلاحية عليها. على PowerShell اكتب `$env:TEST_DATABASE_URL="..."` في سطر وبعده `pytest`.)
