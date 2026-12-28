// Security tests. Sirf LOCAL server aur TEST database par chalayein.
// Chahiye: ek VERIFIED test account, env mein TEST_EMAIL aur TEST_PASSWORD.
const BASE = process.env.BASE_URL || "http://localhost:3000";
const { TEST_EMAIL: email, TEST_PASSWORD: password } = process.env;

if (!email || !password) {
    console.log("Pehle TEST_EMAIL aur TEST_PASSWORD set karein");
    process.exit(1);
}

let passed = 0;
let failed = 0;

const check = (name, ok, got) => {
    ok ? passed++ : failed++;
    console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  (mila: ${got})`}`);
};

const call = async (method, path, { body, raw, token, headers = {} } = {}) => {
    const res = await fetch(BASE + path, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
            ...headers,
        },
        body: raw ?? (body && JSON.stringify(body)),
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, json, headers: res.headers };
};

const expect = (name, res, status) => check(name, res.status === status, res.status);
const login = () => call("POST", "/api/v1/auth/signin", { body: { email, password } });
const stamp = Date.now();

console.log("\n-- Task 5: Configuration --");
const plain = await call("GET", "/api/v1/stats");
expect("Token ke baghair 401", plain, 401);
check("HSTS header hai", !!plain.headers.get("strict-transport-security"), "nahi");
check("Cache-Control: no-store", plain.headers.get("cache-control") === "no-store", plain.headers.get("cache-control"));
check("X-Powered-By nahi", !plain.headers.get("x-powered-by"), plain.headers.get("x-powered-by"));

console.log("\n-- Task 1: Access control --");
expect("Anjaan origin block", await call("POST", "/api/v1/auth/signin", { headers: { Origin: "https://evil.com" } }), 403);

console.log("\n-- Task 3: Injection --");
expect("NoSQL injection reject", await call("POST", "/api/v1/auth/signin", { body: { email: { $ne: null }, password: "x" } }), 400);
expect("Script wala username reject", await call("POST", "/api/v1/auth/signup", {
    body: { userName: "<script>", email: `x${stamp}@example.com`, password: "Test@12345", channel: "google" },
}), 400);

console.log("\n-- Task 7: Errors --");
expect("Ghalat JSON par 400", await call("POST", "/api/v1/auth/signin", { raw: "{bad" }), 400);
expect("Ghalat route par 404", await call("GET", "/api/v1/nahi-hai"), 404);

console.log("\n-- Task 2: Sessions --");
const first = await login();
const second = await login();
expect("Login", first, 200);
if (first.status !== 200 || second.status !== 200) {
    console.log("Login fail hua, aage ke test nahi ho sakte. Account/password ya rate limit check karein.");
    process.exit(1);
}
const a = first.json.data;
const b = second.json.data;

expect("Do devices: pehla chalta hai", await call("GET", "/api/v1/stats", { token: a.accessToken }), 200);
expect("Do devices: doosra chalta hai", await call("GET", "/api/v1/stats", { token: b.accessToken }), 200);

const rotated = await call("POST", "/api/v1/auth/refresh-token", { body: { refreshToken: a.refreshToken } });
expect("Refresh chalta hai", rotated, 200);
expect("Purana refresh token reject", await call("POST", "/api/v1/auth/refresh-token", { body: { refreshToken: a.refreshToken } }), 401);
expect("Reuse ke baad session khatam", await call("GET", "/api/v1/stats", { token: rotated.json.data?.accessToken }), 401);

console.log("\n-- Task 10: Business limits --");
const token = b.accessToken;
expect("seconds 0 reject", await call("POST", "/api/v1/activity", { token, body: { seconds: 0 } }), 400);
for (let i = 0; i < 5; i++) await call("POST", "/api/v1/activity", { token, body: { seconds: 3600 } });
const weekly = await call("GET", "/api/v1/activity/weekly", { token });
const today = weekly.json.data?.week?.at(-1)?.seconds;
check("Din ki hadd 4 ghante", today === 14400, today);

console.log("\n-- Task 2: Logout --");
expect("Logout", await call("POST", "/api/v1/auth/logout", { token }), 200);
expect("Logout ke baad token bekaar", await call("GET", "/api/v1/stats", { token }), 401);

console.log("\n-- Task 2: Brute force --");
const fake = `nobody${stamp}@example.com`;
expect("Anjaan email par bhi 200", await call("POST", "/api/v1/auth/forgot-password", { body: { email: fake } }), 200);
let last;
for (let i = 0; i < 3; i++) last = await call("POST", "/api/v1/auth/forgot-password", { body: { email: fake } });
expect("4th forgot-password par 429", last, 429);
for (let i = 0; i < 11; i++) last = await call("POST", "/api/v1/auth/signin", { body: { email: `b${stamp}@example.com`, password: "x" } });
expect("11va signin par 429", last, 429);

console.log(`\nNateeja: ${passed} pass, ${failed} fail\n`);
process.exit(failed ? 1 : 0);
