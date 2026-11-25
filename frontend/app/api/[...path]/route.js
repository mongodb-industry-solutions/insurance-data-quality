// Runtime proxy to the backend. BACKEND_URL is read at request time (not build time),
// so the same image works in staging and production.
export const dynamic = "force-dynamic";

const BACKEND_URL = () => process.env.BACKEND_URL || "http://127.0.0.1:8080";

async function proxy(request, { params }) {
  const { path } = await params;
  const url = new URL(request.url);
  const target = `${BACKEND_URL().replace(/\/$/, "")}/${path.join("/")}${url.search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const res = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: "no-store",
  });

  return new Response(res.body, {
    status: res.status,
    headers: { "content-type": res.headers.get("content-type") || "application/json" },
  });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };
