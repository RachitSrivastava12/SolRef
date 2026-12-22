// Small, dependency-free HTTP layer for the verification engine.
// Retries 429/5xx and network errors with exponential backoff, honours
// Retry-After, and never throws on a single source failing: callers get a
// { ok:false, error } result and record the source as "unavailable".

const UA = "solref-verifier/1 (+https://www.solref.fun)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function request(url, { method = "GET", body, headers = {}, retries = 4, timeoutMs = 20_000, accept = "application/json" } = {}) {
  let lastError = "unknown error";
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        method,
        body: body === undefined ? undefined : JSON.stringify(body),
        headers: { "user-agent": UA, accept, ...(body !== undefined ? { "content-type": "application/json" } : {}), ...headers },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status === 429 || res.status >= 500) {
        lastError = `HTTP ${res.status}`;
        const retryAfter = Number(res.headers.get("retry-after"));
        await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter, 60) * 1000 : 1000 * 2 ** attempt);
        continue;
      }
      if (!res.ok) return { ok: false, status: res.status, error: `HTTP ${res.status}` };
      const data = accept === "application/json" ? await res.json() : await res.text();
      return { ok: true, status: res.status, data };
    } catch (err) {
      lastError = err?.name === "TimeoutError" ? `timeout after ${timeoutMs}ms` : String(err?.message ?? err);
      await sleep(1000 * 2 ** attempt);
    }
  }
  return { ok: false, error: lastError };
}

export const getJson = (url, opts) => request(url, opts);
export const getText = (url, opts) => request(url, { ...opts, accept: "text/plain" });

export function githubHeaders() {
  const token = process.env.GITHUB_TOKEN;
  return { "x-github-api-version": "2022-11-28", accept: "application/vnd.github+json", ...(token ? { authorization: `Bearer ${token}` } : {}) };
}

export async function rpc(endpoint, method, params = []) {
  const res = await request(endpoint, { method: "POST", body: { jsonrpc: "2.0", id: 1, method, params } });
  if (!res.ok) return res;
  if (res.data.error) return { ok: false, error: `RPC ${res.data.error.code}: ${res.data.error.message}` };
  return { ok: true, data: res.data.result };
}
