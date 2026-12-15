import { storageConfig } from "../src/lib/storage/config";

const errors: string[] = [];
const isVercel = Boolean(process.env.VERCEL);

if (!process.env.DATABASE_URL?.trim()) {
  errors.push("DATABASE_URL обязателен: укажите PostgreSQL (Neon/Supabase или свой).");
} else if (!/^postgres(ql)?:\/\//.test(process.env.DATABASE_URL.trim())) {
  errors.push("DATABASE_URL должен начинаться с postgres:// или postgresql://.");
}

const publicUrl = process.env.APP_URL?.trim()
  || process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  || process.env.VERCEL_URL?.trim();
if (!publicUrl) {
  errors.push("APP_URL обязателен: публичный адрес сайта.");
}

const storage = storageConfig();

if (storage.driver === "S3" && !storage.bucket) {
  errors.push("S3_BUCKET обязателен для S3-хранилища.");
}

if (isVercel) {
  if (storage.driver !== "S3") {
    errors.push("На Vercel нужно S3-хранилище: подключите Neon Storage (AWS_ENDPOINT_URL_S3) или задайте STORAGE_DRIVER=S3.");
  }
  if (Number(process.env.MAX_UPLOAD_MB || 4) > 4) {
    console.warn("MAX_UPLOAD_MB > 4 МБ. Vercel ограничивает тело запроса ~4.5 МБ; большие файлы будут отклонены.");
  }
}

if (storage.driver === "S3" && Boolean(storage.accessKeyId) !== Boolean(storage.secretAccessKey)) {
  errors.push("Ключ доступа S3 и секрет задаются вместе (S3_* или AWS_*).");
}

if (errors.length) {
  console.error("Ошибка окружения: проверьте переменные.");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Окружение готово${isVercel ? " для Vercel" : ""}.`);
