import * as ImagePicker from 'expo-image-picker';
import { api, apiBaseUrl } from './client';

export type UploadKind = 'site-update' | 'portfolio' | 'avatar';

export type Presign = {
  uploadUrl: string;
  key: string;
  publicUrl: string;
  expiresAt: string;
  mode: 'r2' | 'local';
  method: 'PUT';
  headers: Record<string, string>;
};

export async function presignUpload(kind: UploadKind, contentType: string): Promise<Presign> {
  return api<Presign>('/uploads/presign', {
    method: 'POST',
    body: { kind, contentType },
  });
}

async function putBytes(presign: Presign, uri: string): Promise<void> {
  const fileRes = await fetch(uri);
  const blob = await fileRes.blob();
  const res = await fetch(presign.uploadUrl, {
    method: 'PUT',
    headers: presign.headers,
    body: blob,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Upload failed (${res.status}): ${text}`);
  }
}

export type PickAndUploadResult = {
  key: string;
  publicUrl: string;
  localUri: string;
} | null;

export async function pickAndUpload(kind: UploadKind): Promise<PickAndUploadResult> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
    allowsEditing: false,
  });
  if (result.canceled || result.assets.length === 0) return null;

  const asset = result.assets[0]!;
  const contentType = asset.mimeType || 'image/jpeg';

  const presign = await presignUpload(kind, contentType);
  await putBytes(presign, asset.uri);
  return { key: presign.key, publicUrl: presign.publicUrl, localUri: asset.uri };
}

export const uploadsBaseUrl = apiBaseUrl;
