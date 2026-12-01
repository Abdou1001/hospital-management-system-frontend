# دليل معمارية المشروع

هذا الدليل مرجع عملي مستخلص من هذا المستودع كما هو في 29 نوفمبر 2026. يصف نمط العمل القابل لإعادة الاستخدام، ويميّز قرارات نظام المستشفى عن القواعد العامة. لا يحمل كيانات المستشفى أو صلاحياته إلى مشروع آخر إلا عند الحاجة.

## المكدس المثبت فعليًا

| التقنية | دورها هنا | استخدامها في مشروع جديد |
|---|---|---|
| Node.js 26 / npm / ES Modules | runtime و`import`/`export` | ثبّت إصدار Node في Docker وCI؛ استخدم npm lockfile و`npm ci` للإنتاج. |
| Express 5 | HTTP، routers، middleware | مناسب لـREST API صغير إلى متوسط. |
| Supabase JS + PostgreSQL | استعلامات BaaS وStorage وRPC | استخدمه عند توفر PostgreSQL/Supabase؛ لا تضف ORM/repository دون حاجة. |
| Zod 4 | body validation عبر `parseAsync` | افصل schemas حسب المجال؛ validation للـquery/params غير موحد حاليًا ويُوصى به. |
| JWT + cookie-parser + bcrypt | جلسات Cookie وكلمات مرور | مناسب لتطبيق web بنفس الموقع؛ قيّم bearer/mobile strategy لمشروع آخر. |
| Redis/ioredis | cache-aside وTTL وإبطال cache | اختياري؛ لا تضفه إن لم توجد قراءات مناسبة للتخزين المؤقت. |
| Multer + Sharp + Supabase Storage | صور memory upload، تحويل WebP، تخزين | اختياري للملفات والصور فقط. |
| TextBee، Expo Push، Nodemailer | SMS/OTP، push، بريد | integrations خاصة بالمشروع وليست جزءًا إلزاميًا من المعمارية. |
| node-cron | jobs للإشعارات وoutbox | مناسب لمثيل واحد؛ للتوسع الأفقي استخدم worker/lock موزع. |
| Helmet، CORS، compression، hpp، express-rate-limit | HTTP hardening | defaults موصى بها مع ضبط CORS وproxy حسب النشر. |

لا يوجد ESLint أو Prettier أو مدير إصدارات Node أو CI configuration ظاهر. `load-test.js` هو k6 مستقل، بينما الاختبارات العادية هي `node --test test/`.

## البنية والمجلدات

```text
src/
  app.js                 # middleware وتركيب routers
  server.js              # listen، jobs، shutdown
  config/                # Supabase، Redis، keys/TTL، Storage buckets
  routes/                # ملف Express router لكل مورد
  controller/            # handlers مقسمة domain/action
  services/              # منطق الأعمال، DB، RPC، cache، integrations
  middlewares/           # auth، validation، uploads، errors، rate limits
  validations/           # Zod schemas بحسب المورد
  utils/                 # ApiError، pagination، OTP، phone، images
  jobs/                  # cron jobs
test/                    # node:test، domain-based tests
supabase/migrations/     # SQL versioned migrations
supabase/verification/   # فحوص SQL يدوية بعد migration
```

`controller/` و`services/` منقسمان إلى domains مثل `appointments/` و`auth/` و`doctors/`. ملفات route/validation غالبًا مفردة باسم المورد. لا توجد طبقة Repository ولا Models محلية؛ لا تضف واحدة افتراضيًا.

## تدفق الطلب والمسؤوليات

`Route → protect/allowedTo/upload/validate → Controller → Service → Supabase/Redis/provider`.

- **Route:** method/path وترتيب middleware؛ لا منطق أعمال.
- **Middleware:** `protect` يقرأ cookie `token`، يتحقق JWT، يجلب المستخدم الحي ويتأكد من `is_active`. `allowedTo` يفحص الدور المخزن. `validate` ينفذ Zod asynchronously. upload يستخدم `req.file`.
- **Controller:** `AsyncHandler`، يأخذ `req.params/query/body/user`، يستدعي service ويرسل JSON القياسي فقط.
- **Service:** يطبق قواعد الأعمال، ownership، استعلامات Supabase، RPC، cache، وصياغة `ApiError`.
- **Database:** CRUD البسيط من service؛ RPC PostgreSQL فقط عندما تتطلب العملية الذرية/القفل/عدة جداول ذلك، مثل booking وpassword reset.

الممارسة السائدة خدمات فعلية وليست repository، رغم أن بعض توثيق المشروع الأقدم يصف queries في controllers؛ المصدر الحالي يعتمد Controllers رفيعة وServices.

## قواعد الأسلوب

- أربع مسافات، ES modules، camelCase للـJS وsnake_case لمفاتيح DB/API.
- exports مسماة للـcontrollers/services؛ أسماء عملية مثل `getDoctorsInfo`, `updateDoctor`, `changeAppointmentStatus`.
- اجمع imports: framework/SDK ثم utilities ثم services/config حسب الملف. استخدم `async/await` و`ApiError(message, statusCode)`.
- أضف JSDoc إنجليزية لكل دالة جديدة أو معدلة: الهدف، params، return، وقيد أمني أو أعمال مهم. في التدفقات المركبة استخدم تعليقات قصيرة مرقمة.
- لا تكرر rules: ضع منطق الأعمال في service/shared helper، واستمد هوية المستخدم من `req.user` لا body.

```js
/** Creates a resource from validated input. @param {object} input - Validated data. @returns {Promise<object>} Created record. */
export const createResource = async (input) => {
    // 1. Validate database prerequisites
    // 2. Persist and invalidate affected cache
    return resource;
};
```

## اتفاقيات HTTP وvalidation

الاستجابة: list هو `{status,message,pagination,results}`، item/CRUD هو `{status,message,results}`، وبعض endpoints تستعمل `data` أو `count` كما يوثق API reference. الأخطاء التشغيلية `{status:"fail"|"error",message}`؛ Zod: `{status:"fail",errors:[{field,message}]}`. `ApiError` يحدد 400/401/403/404/409/500؛ rate limits تعيد 429.

استخدم Zod في `src/validations/` وطبقها بالترتيب `protect → allowedTo → upload → validate → controller`. schemas الحالية ليست strict كلها؛ لا تفترض رفض الحقول المجهولة إلا حيث يستخدم `.strict()`. FormData تصل نصوصًا؛ استعمل `z.coerce.number()` حيث يلزم. query/path validation غير موحد حاليًا؛ pagination صار يتحقق مركزيًا (page/limit أعداد صحيحة موجبة وlimit ≤100).

## الأمن والمصادقة

- JWT في cookie HttpOnly باسم `token`؛ لا يقبل middleware Bearer token.
- production cookie: `secure` عند `NODE_ENV=production`، `sameSite` من `COOKIE_SAME_SITE` (default `lax`)، domain اختياري. Frontend cross-origin يحتاج CORS origin مسموحًا و`credentials: "include"`، وقد يحتاج `SameSite=None` مع HTTPS.
- bcrypt cost 12؛ OTP hashed؛ لا تسجل OTP/JWT/password/headers/cookies.
- roles الحالية project-specific: `admin`, `doctor`, `reception`, `user`. ownership وdepartment permissions داخل services، لا UI.
- CORS origins ثابتة حاليًا في `app.js`؛ عدلها بالنشر. لا توجد CSRF token middleware؛ SameSite هو الحماية الموجودة، لذا قيّم CSRF عند تغيير topology.

## Cache، صور، Jobs

Redis cache-aside يفشل بأمان إلى DB إذا لم يكن جاهزًا. المفاتيح وTTL في `config/cache.js`; لا تخزن بيانات خاصة مشتركة. بعد mutations استخدم `deleteCache` أو `deleteByPattern`; الأخير يستعمل SCAN لا `KEYS`.

Multer يقبل JPEG/PNG/WebP/JPG حتى 5MB في memory؛ Sharp يدوّر/يقلص/يحّول WebP؛ services تقوم rollback للرفع عند فشل DB. استخدم signed URLs للوثائق الحساسة وpublic URLs فقط للصور العامة.

Jobs الحالية: discovery، reminders، outbox لإلغاء حجوزات الطبيب. shutdown يوقف cron ويغلق HTTP/Redis؛ multi-instance job leadership غير محلول محليًا.

## PostgreSQL وmigrations

استخدم constraints للفردية وRPC مع `SECURITY DEFINER`, fixed `search_path`, `REVOKE PUBLIC` و`GRANT service_role` للعمليات الحساسة. استخدم `FOR UPDATE` وبنفس lock ordering للعمليات المتزامنة. لا تغيّر أسعار تاريخية؛ خزّن snapshots عند إنشاء السجل.

ملف migration في Git **لا ينفذ تلقائيًا** في Supabase. راجع SQL، خذ backup، نفذه في staging عبر SQL Editor/CLI، شغّل `supabase/verification`، ثم انشر backend المعتمد عليه. migration الجديد `20261128000001_production_security_and_appointment_approval.sql` مطلوب قبل استعمال RPCs الجديدة.

## البيئة والنشر

أسماء متغيرات مؤكدة: `PORT`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SECRET_KEY_JWT`, `JWT_EXPIRES_IN`, `REDIS_URL` أو `REDIS_HOST`/`REDIS_PORT`, `TEXTBEE_API_KEY`, `EMAIL_HOST/PORT/USER/PASSWORD`, `NODE_ENV`, `MODE_DEV`, `TRUST_PROXY`, `COOKIE_SAME_SITE`, `COOKIE_DOMAIN`، ومتغيرات Meta اختيارية. لا توثق القيم. استخدم `.env` محليًا وsecret manager في الإنتاج.

Docker يستخدم Node 26 و`npm ci --omit=dev`. Compose يقيد backend بـ`127.0.0.1:5175` ويجعل Redis شبكة داخلية. وفّر reverse proxy/TLS وhealth checks على `/health` و`/ready` خارج التطبيق.

## الاختبار والأداء

`npm test` يشغل `node --test test/` فقط؛ لا تشغل `load-test.js` عبر Node لأنه k6. اختبر Zod/rules مع `node:test` وmock Supabase/providers؛ استخدم staging لاختبارات RPC/concurrency. راقب pagination، SQL aggregation، indexes عبر `EXPLAIN ANALYZE`، external timeouts، memory uploads، Redis latency، وoutbox lease.

## تخصيص مشروع جديد

**احتفظ افتراضيًا:** domains، Controller+Service، Zod، central errors، ES modules، JSDoc، response conventions، security-first، وعدم وجود Repository layer.

**خصص:** entities، roles، database provider، Redis/uploads/jobs/integrations/payments/RPCs وdeployment. لا تضف Redis أو Multer أو Sharp أو SMS/push أو RPC معقدًا إن لم تدعمه حاجة فعلية.

## Instructions for AI Coding Agents

1. اقرأ هذا الدليل ثم requirements الفعلية وملفات المجال المتأثرة.
2. اختر أقل التقنيات اللازمة، ونظم الملفات حسب domain.
3. أبق Controllers رفيعة وServices مركزة؛ لا تضف Repository.
4. تحقق من كل input بـZod، واستمد الهوية/الصلاحية من الخادم.
5. استخدم PostgreSQL transaction/RPC للأعمال الذرية فقط.
6. أضف JSDoc وتعليقات intent، واحفظ API interfaces عند refactor.
7. اختبر التعديل، لا تنفذ migrations/deploy بدون إذن، وبلّغ عن أي deviation أو اعتماد تشغيلي غير متحقق.
