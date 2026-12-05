#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const DEFAULT_ACCOUNT_ID = "4b778d140d5b413e08dc3a9508ce99af";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const publicDir = path.join(repoRoot, "public");

const CONTENT_TYPES = {
  html: "text/html; charset=utf-8",
  htm: "text/html; charset=utf-8",
  js: "application/javascript; charset=utf-8",
  mjs: "application/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json; charset=utf-8",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  ico: "image/x-icon",
  txt: "text/plain; charset=utf-8"
};

function scanPublicFiles() {
  const manifest = {};
  const files = [];

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const relPath = path.relative(publicDir, fullPath).replace(/\\/g, "/");
        const buf = fs.readFileSync(fullPath);
        const b64 = buf.toString("base64");
        const ext = path.extname(relPath).replace(/^\./, "").toLowerCase();
        const hash = crypto.createHash("sha256").update(b64 + ext).digest("hex").slice(0, 32);
        const manifestPath = `/${relPath}`;
        const contentType = CONTENT_TYPES[ext] || "application/octet-stream";

        manifest[manifestPath] = { hash, size: buf.length };
        files.push({ manifestPath, fullPath, hash, size: buf.length, contentType, b64 });
      }
    }
  }

  walk(publicDir);
  if (files.length === 0) {
    throw new Error(`No files found in ${publicDir}`);
  }
  return { manifest, files };
}

async function runUpload(args) {
  let accountId = DEFAULT_ACCOUNT_ID;
  let bucketsArg = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--account-id" && args[i + 1]) {
      accountId = args[++i];
    } else if (!bucketsArg) {
      bucketsArg = args[i];
    }
  }

  const uploadJwt = process.env.UPLOAD_JWT;
  if (!uploadJwt) {
    throw new Error("UPLOAD_JWT environment variable is required for upload");
  }
  if (!bucketsArg) {
    throw new Error("Missing <BUCKETS_JSON> argument");
  }

  const buckets = JSON.parse(bucketsArg);
  if (!Array.isArray(buckets)) {
    throw new Error("BUCKETS_JSON must be a JSON array of hash arrays");
  }

  const { files } = scanPublicFiles();
  const byHash = new Map(files.map((f) => [f.hash, f]));

  let completionJwt = uploadJwt;
  let bucketsUploaded = 0;

  for (const bucket of buckets) {
    if (!Array.isArray(bucket) || bucket.length === 0) continue;
    const form = new FormData();
    for (const hash of bucket) {
      const file = byHash.get(hash);
      if (!file) {
        throw new Error(`Hash ${hash} from Cloudflare bucket not found in ${publicDir}`);
      }
      form.append(hash, new Blob([file.b64], { type: file.contentType }), hash);
    }

    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/assets/upload?base64=true`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${uploadJwt}` },
        body: form
      }
    );
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(`Cloudflare asset upload failed (HTTP ${res.status}): ${JSON.stringify(data)}`);
    }
    if (data.result?.jwt) {
      completionJwt = data.result.jwt;
    }
    bucketsUploaded += 1;
  }

  console.log(JSON.stringify({ ok: true, bucketsUploaded, completionJwt }));
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (cmd === "manifest") {
    const { manifest, files } = scanPublicFiles();
    const summary = files.map(({ manifestPath, hash, size, contentType }) => ({
      manifestPath,
      hash,
      size,
      contentType
    }));
    console.log(JSON.stringify({ manifest, files: summary }, null, 2));
  } else if (cmd === "upload") {
    await runUpload(rest);
  } else {
    console.error("Usage:\n  node scripts/cf-assets.mjs manifest\n  UPLOAD_JWT=... node scripts/cf-assets.mjs upload '<BUCKETS_JSON>' [--account-id <id>]");
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
