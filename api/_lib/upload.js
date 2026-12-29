// Picture uploads go straight from the owner's browser to the Cloudflare R2 bucket.
// This file only writes a short-lived, single-file permission slip (a "presigned URL");
// the bucket's secret key never leaves the server.
import { createHash, createHmac, randomUUID } from "node:crypto";
import { fail } from "./core.js";

const TYPES = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
const hmac = (key, value) => createHmac("sha256", key).update(value).digest();
const hex = (value) => createHash("sha256").update(value).digest("hex");

export function uploadTicket(contentType, now = new Date()) {
  const { R2_ACCOUNT_ID: account, R2_ACCESS_KEY_ID: keyId, R2_SECRET_ACCESS_KEY: secret, R2_BUCKET: bucket } = process.env;
  if (!account || !keyId || !secret || !bucket) throw fail(501, "Picture uploads are not set up yet.");
  const ext = TYPES[contentType];
  if (!ext) throw fail(400, "Only WebP, JPEG or PNG pictures can be uploaded.");
  const key = `cms/${now.toISOString().slice(0, 7)}/${randomUUID()}.${ext}`;
  const host = `${account}.r2.cloudflarestorage.com`, path = `/${bucket}/${key}`;
  const stamp = now.toISOString().replace(/[-:]|\.\d{3}/g, ""), day = stamp.slice(0, 8), scope = `${day}/auto/s3/aws4_request`;
  const queryString = new URLSearchParams({
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256", "X-Amz-Credential": `${keyId}/${scope}`, "X-Amz-Date": stamp,
    "X-Amz-Expires": "300", "X-Amz-SignedHeaders": "content-type;host",
  });
  queryString.sort();
  const canonicalQuery = queryString.toString().replace(/\+/g, "%20");
  const canonical = ["PUT", path, canonicalQuery, `content-type:${contentType}`, `host:${host}`, "", "content-type;host", "UNSIGNED-PAYLOAD"].join("\n");
  const toSign = ["AWS4-HMAC-SHA256", stamp, scope, hex(canonical)].join("\n");
  const signingKey = hmac(hmac(hmac(hmac(`AWS4${secret}`, day), "auto"), "s3"), "aws4_request");
  const signature = createHmac("sha256", signingKey).update(toSign).digest("hex");
  const publicBase = (process.env.CMS_MEDIA_URL || "https://assets.novexarc.com").replace(/\/+$/, "");
  return { uploadUrl: `https://${host}${path}?${canonicalQuery}&X-Amz-Signature=${signature}`, publicUrl: `${publicBase}/${key}`, contentType };
}
