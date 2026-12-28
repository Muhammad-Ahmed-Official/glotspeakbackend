# GlotSpeak Backend Security Notes

Seekhne, reference aur kisi ko samjhane ke liye. Aakhri update: 2026-12-24.

**Stack:** Express 5, MongoDB (Mongoose), JWT, bcrypt, Zod. Frontend: ReactJS (web) aur React Native (mobile). Deploy: Vercel.

> Code ko padh kar check kiya gaya hai. Server chala kar test karna aap ke zimme hai; har task ke neeche test diye hain.

## Fehrist

1. [Zaroori lafz](#zaroori-lafz)
2. [Ek request ka safar](#ek-request-ka-safar)
3. [Task 1: Access Control](#task-1-broken-access-control)
4. [Task 2A: Sessions](#task-2a-sessions-aur-tokens)
5. [Task 2B: OTP aur Rate limit](#task-2b-otp-aur-rate-limit)
6. [Task 3: Injection](#task-3-injection)
7. [Task 4: Cryptography](#task-4-cryptographic-failures)
8. [Baqi kaam](#baqi-kaam)

---

## Zaroori lafz

| Lafz | Aasaan matlab |
|---|---|
| Authentication | Tum kaun ho (login) |
| Authorization | Tumhe kya karne ki ijazat hai |
| Access token | Har request ke saath jane wala chhoti umar ka pass |
| Refresh token | Naya access token lene ki parchi |
| Session | DB mein login ka record. Delete karo to login khatam |
| Hash | Data ka fingerprint. Wapas asli data nahi banta |
| SHA-256 | Tez hash |
| HMAC | Secret key wala hash |
| bcrypt | Jaan boojh kar slow hash, password ke liye |
| OTP | Email par aane wala 6 digit ka code |
| CSRF | Dusri website aap ke cookie se request bhej de |
| IDOR | ID badal kar kisi aur ka data dekh lena |

---

## Ek request ka safar

```
Request
  → CORS            (kaunsi website allowed hai)
  → express.json    (body padho, max 16kb)
  → Origin check    (CSRF se bachao)
  → verifyJwt       (kaun ho? session zinda hai?)
  → requireVerified (email verified?)
  → limitBy         (bohot zyada requests to nahi?)
  → validate        (data sahi shakal ka hai?)
  → Controller      (asli kaam)
```

Har route par saare steps nahi lagte. Public routes (signin, signup) par `verifyJwt` nahi hota.

---

## Task 1: Broken Access Control

**Masla:** server har request par ijazat check na kare.

**Misaal:** koi kisi aur ki email se account banaye aur verify kiye baghair poori app use kare.

| Fix | File |
|---|---|
| `requireVerified` middleware | `src/middlewares/auth.middleware.js` |
| Har query `req.user._id` se (IDOR se bachao) | controllers |
| `ALLOWED_UPDATES` (user `isVerified` khud na badal sake) | `user.controller.js` |
| Cookie mein `sameSite` | `auth.controller.js` |
| Origin check (CSRF) | `src/app.js` |
| `express.urlencoded` band | `src/app.js` |

**Yaad rakhne ki line:** frontend par bharosa nahi, har ijazat server check kare.

**Test**
- Unverified account se `GET /api/v1/stats` → 403
- `Origin: https://evil.com` ke saath POST → 403

---

## Task 2A: Sessions aur Tokens

**Masla:** logout ke baad bhi token chalta tha, aur mobile par login karne se web logout ho jata tha.

**Fix:** har login ka alag session record.

| File | Kaam |
|---|---|
| `src/models/session.model.js` | `userId`, `tokenHash`, `expiresAt` |
| `src/utils/session.js` | `createSession`, `rotateSession` |
| `auth.middleware.js` | har request par session check |
| `auth.controller.js` | logout = ek session delete, password reset = sab delete |

### Flow (misaal: Ali)

**Login**
1. Ali email aur password bhejta hai
2. Server bcrypt se password check karta hai
3. Session ID `S1` banti hai
4. Do tokens bante hain: access `AAA111`, refresh `RRR111` (dono ke andar `S1`)
5. DB mein sirf `hash(RRR111)` save hota hai
6. Ali ke phone ko dono tokens milte hain

**Normal request:** `AAA111` → signature sahi? → `S1` DB mein hai? → user hai? → data.

**Access token expire**
1. Server 401 deta hai
2. Phone `RRR111` bhejta hai
3. Server `hash(RRR111)` ko DB wale hash se milata hai
4. Match: naye tokens `AAA222`, `RRR222`; DB mein `hash(RRR222)`
5. `RRR111` ab bekaar

**Chori:** purana refresh token dobara aaye to session hi delete ho jata hai. Chor aur user dono logout; user password se wapas aa sakta hai.

### Frontend ke rules
- 401 par **ek hi** refresh call karo, baqi requests intezar karein
- Naya refresh token foran save karo
- React Native: `SecureStore`/Keychain, `AsyncStorage` nahi
- Web: cookies use karo, `localStorage` nahi

**Test**
- Login → logout → usi token se `GET /api/v1/user/me` → 401
- Do devices par login, dono chalein
- Ek refresh token do dafa → doosri dafa 401

---

## Task 2B: OTP aur Rate limit

**Masla:** OTP ke andaze la-mehdood the, aur memory wala limiter Vercel par bharosemand nahi.

### OTP (`src/utils/otp.js`)
- `issueOtp`: 6 digit random number, DB mein sirf HMAC, 10 minute expiry, koshish = 0
- `consumeOtp`: **pehle** koshish gino (max 5), phir match karo, sahi ho to OTP mita do

**HMAC kyun:** 6 digit OTP ka andaza aasaan hai. `OTP_SECRET` ke baghair DB leak se OTP nahi nikalta.

### Rate limit (`src/middlewares/rateLimit.middleware.js`)
Ginti MongoDB mein, 15-15 minute ke dabbon mein.

| Kis par ginti | Kis hamle se bachata hai |
|---|---|
| IP | ek hacker, bohot saari emails |
| Email | bohot saare IP, ek email |

**Nuqsan:** hacker jaan boojh kar ghalat koshishein kare to asli user bhi 15 minute tak ruk sakta hai.

### Email chhupana
`forgot-password` aur `resend-otp` har email ko same jawab dete hain, taake pata na chale ke kaun registered hai.

**Test**
- 5 ghalat OTP ke baad sahi OTP bhi fail
- 15 minute mein chauthi `resend-otp` → 429
- Ghalat email par `forgot-password` → 200

---

## Task 3: Injection

**Masla:** server data ki umeed kare aur hacker command bhej de.

**Misaal**
```json
{ "email": { "$ne": null }, "password": "Password@123" }
```
`$ne: null` = "koi bhi email". Check na ho to DB pehla user utha leta hai.

**Fix:** har input ka shape pehle se tay (Zod).

| File | Kaam |
|---|---|
| `src/validators/schemas.js` | saare rules ek jagah |
| `src/middlewares/validate.middleware.js` | ghalat data → 400, extra fields hata do |

| Route | Schema |
|---|---|
| signup | `signupSchema` |
| signin | `signinSchema` |
| verify-email | `otpSchema` |
| resend-otp, forgot-password | `emailSchema` |
| change-password | `resetSchema` |
| PATCH `/me` | `updateUserSchema` |
| PUT `/lessons/:lessonId` | `lessonSchema` |
| refresh-token | koi nahi |

**Zod zaroori hai?** Validation zaroori hai, Zod sirf use aasaan banata hai.

**Test**
- `"email": {"$ne": null}` → 400
- `"userName": "<script>"` → 400

---

## Task 4: Cryptographic Failures

| Cheez | DB mein kaise | Kyun |
|---|---|---|
| Password | bcrypt (cost 12) | andaza lag sakta hai, is liye slow |
| Refresh token | SHA-256 | andaza nahi lag sakta, tez theek |
| OTP | HMAC-SHA256 | chhota hai, secret chahiye |
| Access token | save nahi hota | sirf session check |

**Kiya gaya**
- Lambe JWT secrets
- `src/config/env.js`: secret missing ya kamzor ho to server start hi nahi hota (`app.js` ki pehli line)

Naya secret banane ke liye:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Test:** `OTP_SECRET` comment karo → server start na ho.

---

## Task 5: Security Misconfiguration

**Masla:** code sahi ho lekin setting ghalat ho.

| Masla | Fix (`src/app.js`) |
|---|---|
| `helmet()` neeche tha, error jawab par headers nahi lagte the | sab se pehle lagaya |
| Server apna naam batata tha (`X-Powered-By`) | `app.disable("x-powered-by")` |
| Tokens aur user data cache ho sakte the | `Cache-Control: no-store` |
| Bekaar `express.static("public")` | hata diya |
| Vercel ko `export default` chahiye | `export default app` (local ke liye `export { app }` bhi) |
| Vercel par DB connect nahi hota | `ensureDB()` (`src/db/index.js`) |

**Middleware ki tarteeb ahem hai**

```
helmet → no-store → CORS → Origin check → express.json → cookieParser → ensureDB → routes → 404 → error handler
```

**`ensureDB` kyun:** Vercel par `src/index.js` nahi chalti. Pehli request par connection banta hai, baqi requests wahi use karti hain. Fail ho to agli request dobara koshish karti hai.

**Test**
```bash
curl -i http://localhost:3000/api/v1/stats
```
`Strict-Transport-Security` aur `Cache-Control: no-store` hon, `X-Powered-By` na ho.

---

## Task 6: Security Logging aur Alerting

**Masla:** hamla ho aur koi record na ho. Logging building ka CCTV hai.

| File | Kaam |
|---|---|
| `src/utils/logger.js` | pino logger, `redact`, `maskEmail`, `securityLog` |
| `src/app.js` | `pino-http` (har request ka ID), 500 errors ka log |

| Event | Kab |
|---|---|
| `login_failed` | ghalat email ya password |
| `otp_failed` | ghalat ya expired OTP |
| `rate_limited` | limit cross hui |
| `refresh_reuse` | purana refresh token dobara aaya |
| `origin_blocked` | anjaan website se request |
| `password_changed` | password reset hua |

**Kabhi log na karein:** password, OTP, tokens, cookies, secrets.

**Dhyan:** controllers ke 500 errors tab log honge jab Task 7 mein `asyncHandler` theek ho.

---

## Task 7: Exception Handling

**Masla:** `asyncHandler` andar ka `error.message` seedha client ko bhejta tha, aur global error handler chalta hi nahi tha.

| Fix | File |
|---|---|
| `next(error)` | `src/utils/asyncHandler.js` |
| Ek hi jagah error jawab; 500 par sirf "Something went wrong" + `requestId` | `src/app.js` |
| Email fail ho to bhi same jawab, detail log mein | `auth.controller.js` |

**Yaad rakhne ki line:** user ko chhota jawab, poori detail sirf log mein.

---

## Task 8: Software aur Data Integrity

**Masla:** bahar se aane wale code ya data par baghair tasdeeq bharosa.

| Cheez | Haalat |
|---|---|
| JWT signature aur algorithm check | ho chuka |
| `package-lock.json` commit, deploy par `npm ci` | karna hai |
| Web app mein bahar ke `<script>` par `integrity` (SRI) | frontend mein dekhna |
| Webhooks (payment waghera) | abhi nahi hain. Aayen to signature + timestamp + duplicate check |

---

## Task 9: Supply Chain

**Masla:** aap ka code theek ho, lekin kisi package mein kamzori ya nuqsan-deh code ho.

| Kaam | Command ya file |
|---|---|
| Kamzoriyan check karna | `npm audit` (sirf production: `npm audit --omit=dev`) |
| Bekaar packages hatana | `npm uninstall uuid express-rate-limit` |
| Dev tool ko `devDependencies` mein rakhna | `npm install -D nodemon` |
| Har hafte update ki khabar | `.github/dependabot.yml` |
| Lock file se install | `npm ci` |

**Yaad rakhne ki line:** har package kisi aur ka code hai jo aap ke server par chalta hai.

`npm audit fix --force` bina parhe na chalayein, ye version badal kar app tod sakta hai.

---

## Task 10: Insecure Design

**Masla:** code bug-free ho, lekin soch mein hi khali jagah ho. Sawal: "asli user ban kar koi system ko kaise dhoka dega?"

| Dhoka | Rok |
|---|---|
| Bar bar `POST /activity` se ghanton ka jhoota waqt | din ki hadd (4 ghante) aur rate limit |
| `seconds: 0` bhej kar streak barhana | kam az kam 1 second |
| Naqli `lessonId` bana kar `lessonsCompleted` barhana | zyada se zyada 500 lessons, rate limit |

**Hadd:** `score` aur `seconds` ab bhi app bhejti hai. Agar inaam, leaderboard ya paise judein to lessons ki list aur score ka hisaab server par karna hoga.

---

## Baqi kaam

### Task 10 se
- [x] Automated tests: `node security-test.mjs` → 22 pass, 0 fail (local)
- [x] Manual: unverified user block (403), OTP 5 koshishon ke baad lock, password reset se logout (401), resend OTP
- [x] Manual: env check, log review
- [ ] Deploy ke baad: Vercel signin, web cookies, mobile login

### Task 4 se
- [ ] `.gitignore` banana (`node_modules/`, `.env`, `.env.*`, `!.env.example`)
- [ ] `.env.example` banana (sirf naam, values nahi)
- [ ] `ACCESS_TOKEN_EXPIRY` ko `1d` se `15m` karna, **jab** web aur mobile mein refresh flow ban jaye
- [ ] Vercel env mein naye secrets aur `OTP_SECRET` check karna

### Deploy se pehle
- [ ] Custom domain ya Vercel rewrite, warna web par cookies nahi chalengi (`*.vercel.app` alag sites hain)
- [ ] Vercel par deploy karke signin test karna
- [ ] Vercel dashboard mein saare env variables dalna
