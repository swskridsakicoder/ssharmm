const env = (name: string) => process.env[name]?.trim() || undefined;

export type StorageDriver = "S3" | "LOCAL";

// Neon object storage injects standard AWS_* variables; explicit S3_* values take precedence.
export function storageConfig() {
  const endpoint = env("S3_ENDPOINT") ?? env("AWS_ENDPOINT_URL_S3");
  const bucket = env("S3_BUCKET");
  const explicitDriver = env("STORAGE_DRIVER")?.toUpperCase();
  const driver: StorageDriver = explicitDriver === "S3" || explicitDriver === "LOCAL"
    ? explicitDriver
    : endpoint || bucket ? "S3" : "LOCAL";

  const usesS3Keys = Boolean(env("S3_ACCESS_KEY_ID") || env("S3_SECRET_ACCESS_KEY"));
  const accessKeyId = usesS3Keys ? env("S3_ACCESS_KEY_ID") : env("AWS_ACCESS_KEY_ID");
  const secretAccessKey = usesS3Keys ? env("S3_SECRET_ACCESS_KEY") : env("AWS_SECRET_ACCESS_KEY");

  return {
    driver,
    bucket,
    endpoint,
    region: env("S3_REGION") ?? env("AWS_REGION") ?? "us-east-1",
    accessKeyId,
    secretAccessKey,
  };
}
