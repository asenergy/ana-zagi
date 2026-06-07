import { randomUUID } from 'node:crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config, publicApiBase, publicImageBase, r2Configured } from '../config.js';

const PRESIGN_TTL_SECONDS = 5 * 60;

type Kind = 'site-update' | 'portfolio' | 'avatar';

function extFromContentType(contentType: string): string {
  const lower = contentType.toLowerCase();
  if (lower.includes('jpeg') || lower.includes('jpg')) return 'jpg';
  if (lower.includes('png')) return 'png';
  if (lower.includes('webp')) return 'webp';
  if (lower.includes('heic')) return 'heic';
  return 'bin';
}

function buildKey(kind: Kind, userId: string, contentType: string): string {
  const ext = extFromContentType(contentType);
  return `${kind}/${userId}/${randomUUID()}.${ext}`;
}

let s3Client: S3Client | null = null;
function r2Client(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${config.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.R2_ACCESS_KEY_ID,
        secretAccessKey: config.R2_SECRET_ACCESS_KEY,
      },
    });
  }
  return s3Client;
}

export type PresignResult = {
  uploadUrl: string;
  key: string;
  publicUrl: string;
  expiresAt: string;
  mode: 'r2' | 'local';
  method: 'PUT';
  headers: Record<string, string>;
};

export async function presignUpload(
  kind: Kind,
  userId: string,
  contentType: string,
): Promise<PresignResult> {
  const key = buildKey(kind, userId, contentType);
  const expiresAt = new Date(Date.now() + PRESIGN_TTL_SECONDS * 1000).toISOString();
  const publicUrl = `${publicImageBase()}/${key}`;

  if (r2Configured) {
    const url = await getSignedUrl(
      r2Client(),
      new PutObjectCommand({
        Bucket: config.R2_BUCKET,
        Key: key,
        ContentType: contentType,
      }),
      { expiresIn: PRESIGN_TTL_SECONDS },
    );
    return {
      uploadUrl: url,
      key,
      publicUrl,
      expiresAt,
      mode: 'r2',
      method: 'PUT',
      headers: { 'content-type': contentType },
    };
  }

  return {
    uploadUrl: `${publicApiBase()}/uploads/local/${key}`,
    key,
    publicUrl,
    expiresAt,
    mode: 'local',
    method: 'PUT',
    headers: { 'content-type': contentType },
  };
}
