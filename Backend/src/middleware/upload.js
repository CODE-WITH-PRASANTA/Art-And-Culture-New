const multer = require("multer");
const sharp = require("sharp");
const path = require("path");
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET = process.env.R2_BUCKET || "theartandculture";
const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || "").replace(/\/+$/, "");

const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || "",
    secretAccessKey: R2_SECRET_ACCESS_KEY || "",
  },
});

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMime = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/svg+xml",
    "image/bmp",
    "image/tiff",
    "application/pdf",
  ];
  if (allowedMime.includes(file.mimetype) || file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file format. Only images (JPG, PNG, WEBP, GIF) and PDF files are allowed."));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB limit
  fileFilter,
});

const sanitizeName = (originalName, fallback = "file") => {
  const ext = path.extname(originalName || "");
  const base = path
    .basename(originalName || fallback, ext)
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return base || fallback;
};

const buildPublicUrl = (key) => {
  const cleanKey = String(key || "").replace(/^\/+/, "");
  return R2_PUBLIC_URL ? `${R2_PUBLIC_URL}/${cleanKey}` : `/${cleanKey}`;
};

const extractR2Key = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return "";
  const clean = fileUrl.trim();
  if (R2_PUBLIC_URL && clean.startsWith(`${R2_PUBLIC_URL}/`)) {
    return clean.slice(R2_PUBLIC_URL.length + 1).replace(/^\/+/, "");
  }
  const uploadsIdx = clean.indexOf("/uploads/");
  if (uploadsIdx !== -1) {
    return clean.slice(uploadsIdx + 1);
  }
  if (clean.startsWith("uploads/")) {
    return clean;
  }
  return "";
};

const uploadBufferToR2 = async (buffer, originalName, mimeType, moduleName = "general", options = {}) => {
  const safeName = sanitizeName(originalName, moduleName);
  const timestamp = Date.now();
  const rand = Math.round(Math.random() * 1e6);

  if (mimeType === "application/pdf") {
    const key = `uploads/${moduleName}/${timestamp}-${rand}-${safeName}.pdf`;
    await r2Client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: "application/pdf",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    return { key, url: buildPublicUrl(key), contentType: "application/pdf" };
  }

  let pipeline = sharp(buffer).rotate();
  if (options.avatar) {
    pipeline = pipeline.resize(400, 400, { fit: "cover", position: "center" });
  } else {
    pipeline = pipeline.resize({ width: 1600, withoutEnlargement: true });
  }
  const webpBuffer = await pipeline.webp({ quality: 82 }).toBuffer();

  const key = `uploads/${moduleName}/${timestamp}-${rand}-${safeName}.webp`;
  await r2Client.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: webpBuffer,
      ContentType: "image/webp",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return { key, url: buildPublicUrl(key), contentType: "image/webp" };
};

const uploadBase64ToR2 = async (dataUrl, moduleName = "general", prefix = "img", options = {}) => {
  if (!dataUrl || typeof dataUrl !== "string") return "";

  if (!dataUrl.startsWith("data:")) {
    return dataUrl;
  }

  try {
    const pdfMatch = dataUrl.match(/^data:application\/pdf;base64,(.+)$/);
    if (pdfMatch && pdfMatch[1]) {
      const buffer = Buffer.from(pdfMatch[1], "base64");
      const { url } = await uploadBufferToR2(buffer, `${prefix}.pdf`, "application/pdf", moduleName, options);
      return url;
    }

    const imgMatch = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!imgMatch || imgMatch.length < 3) return dataUrl;

    const buffer = Buffer.from(imgMatch[2], "base64");
    const { url } = await uploadBufferToR2(buffer, `${prefix}.${imgMatch[1]}`, `image/${imgMatch[1]}`, moduleName, options);
    return url;
  } catch (err) {
    console.error(`Error uploading base64 to R2 (${moduleName}):`, err);
    return dataUrl;
  }
};

const removeUploadedFile = async (fileUrl) => {
  const key = extractR2Key(fileUrl);
  if (!key) return false;

  try {
    await r2Client.send(
      new DeleteObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
      })
    );
    return true;
  } catch (err) {
    console.warn(`Failed to delete R2 object (${key}):`, err.message);
    return false;
  }
};

const uploadToR2Middleware = (moduleName = "gallery", options = {}) => async (req, res, next) => {
  if (!req.file || !req.file.buffer) {
    return next();
  }

  try {
    const { key, url, contentType } = await uploadBufferToR2(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      moduleName,
      options
    );

    req.file.filename = path.basename(key);
    req.file.key = key;
    req.file.url = url;
    req.file.relativeUrl = url;
    req.file.subfolder = moduleName;
    req.file.mimetype = contentType;

    next();
  } catch (error) {
    console.error("Error uploading file to R2:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to process and upload file to R2",
      error: error.message,
    });
  }
};

const convertToWebp = uploadToR2Middleware("gallery");
const convertAvatarToWebp = uploadToR2Middleware("avatars", { avatar: true });

module.exports = {
  r2Client,
  R2_BUCKET,
  R2_PUBLIC_URL,
  upload,
  uploadToR2Middleware,
  convertToWebp,
  convertAvatarToWebp,
  uploadBufferToR2,
  uploadBase64ToR2,
  removeUploadedFile,
  extractR2Key,
  buildPublicUrl,
};
