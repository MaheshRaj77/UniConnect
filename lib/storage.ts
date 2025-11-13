import { supabase } from './supabase';
import * as FileSystem from 'expo-file-system';

const STORAGE_BUCKET = 'post-images';

/**
 * Upload image to Supabase Storage
 */
export async function uploadImage(
  imageUri: string,
  userId: string
): Promise<{ publicUrl: string | null; error: string | null }> {
  try {
    // Generate unique filename
    const timestamp = Date.now();
    const fileName = `${userId}/${timestamp}-${Math.random().toString(36).substring(2, 15)}.jpg`;

    // Read file as base64
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    const fileContent = await FileSystem.readAsStringAsync(imageUri);

    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(fileName, decode(fileContent), {
        contentType: 'image/jpeg',
        upsert: false,
      });

    if (error) {
      return { publicUrl: null, error: error.message };
    }

    // Get public URL
    const { data: publicData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(data.path);

    return { publicUrl: publicData.publicUrl, error: null };
  } catch (error: any) {
    return { publicUrl: null, error: error.message };
  }
}

/**
 * Delete image from Supabase Storage
 */
export async function deleteImage(imageUrl: string): Promise<{ error: string | null }> {
  try {
    // Extract file path from URL
    const urlParts = imageUrl.split('/');
    const filePath = urlParts.slice(-2).join('/');

    const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([filePath]);

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

/**
 * Helper function to decode base64
 */
function decode(str: string): Uint8Array {
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    bytes[i] = str.codePointAt(i)!;
  }
  return bytes;
}
