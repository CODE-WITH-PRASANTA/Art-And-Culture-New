require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const { r2Client, R2_BUCKET, R2_PUBLIC_URL } = require("../src/middleware/upload");

const uploadsDir = path.resolve(__dirname, "../uploads");

const MIME_MAP = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

const walkFiles = (dir, list = []) => {
  if (!fs.existsSync(dir)) return list;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, list);
    } else if (entry.isFile()) {
      list.push(full);
    }
  }
  return list;
};

const uploadLocalFiles = async () => {
  const files = walkFiles(uploadsDir);
  console.log(`Found ${files.length} local files in ${uploadsDir}`);
  let uploaded = 0;

  for (const filePath of files) {
    const rel = path.relative(uploadsDir, filePath).replace(/\\/g, "/");
    const key = `uploads/${rel}`;
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_MAP[ext] || "application/octet-stream";
    const body = fs.readFileSync(filePath);

    await r2Client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    uploaded++;
  }

  console.log(`Uploaded ${uploaded} files to R2 bucket "${R2_BUCKET}".`);
};

const rewriteString = (val) => {
  if (typeof val !== "string" || !R2_PUBLIC_URL) return { value: val, changed: false };
  let next = val;

  // Rewrite http(s)://localhost:<port>/uploads/... -> R2_PUBLIC_URL/uploads/...
  next = next.replace(/https?:\/\/localhost:\d+(\/uploads\/[^\s"'<>]+)/gi, `${R2_PUBLIC_URL}$1`);

  // Rewrite standalone relative /uploads/... or embedded src="/uploads/..."
  if (next.startsWith("/uploads/")) {
    next = `${R2_PUBLIC_URL}${next}`;
  } else {
    next = next.replace(/(["'(])(\/uploads\/[^\s"'<>)]+)/g, `$1${R2_PUBLIC_URL}$2`);
  }

  return { value: next, changed: next !== val };
};

const rewriteValue = (val) => {
  if (typeof val === "string") {
    return rewriteString(val);
  }
  if (Array.isArray(val)) {
    let anyChanged = false;
    const mapped = val.map((item) => {
      const res = rewriteValue(item);
      if (res.changed) anyChanged = true;
      return res.value;
    });
    return { value: mapped, changed: anyChanged };
  }
  if (val && typeof val === "object" && !(val instanceof Date) && !val._bsontype) {
    let anyChanged = false;
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      const res = rewriteValue(v);
      if (res.changed) anyChanged = true;
      out[k] = res.value;
    }
    return { value: out, changed: anyChanged };
  }
  return { value: val, changed: false };
};

const migrateMongoUrls = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  let totalUpdated = 0;

  for (const colInfo of collections) {
    const col = db.collection(colInfo.name);
    const docs = await col.find({}).toArray();
    for (const doc of docs) {
      const { _id, ...rest } = doc;
      const { value: rewritten, changed } = rewriteValue(rest);
      if (changed) {
        await col.replaceOne({ _id }, { _id, ...rewritten });
        totalUpdated++;
      }
    }
  }

  console.log(`Updated ${totalUpdated} MongoDB documents with R2 CDN URLs.`);
  await mongoose.disconnect();
};

(async () => {
  try {
    await uploadLocalFiles();
    await migrateMongoUrls();
    console.log("Migration complete.");
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  }
})();
