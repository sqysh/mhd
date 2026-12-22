import { upload } from '@vercel/blob/client'
import {
  BLOB_UPLOAD_LIMITS,
  BLOB_UPLOAD_ROUTE,
} from '../constants/blob.constants'

/**
 * Uploads a video or image file straight from the browser to Vercel Blob.
 * @param {File} file - The file to upload; its name should already be unique.
 * @param {(progress: number) => void} onProgress - Callback for upload progress (optional).
 * @returns {Promise<string>} - The public URL of the uploaded file.
 */
const uploadFile = async (
  file: File,
  onProgress: (progress: number) => void = () => {},
  type: 'image' | 'video' | 'document' = 'image'
): Promise<string> => {
  if (!file) {
    throw new Error('No file provided')
  }

  const blob = await upload(`${type}s/${file.name}`, file, {
    access: 'public',
    handleUploadUrl: BLOB_UPLOAD_ROUTE,
    contentType: file.type,
    multipart: file.size > BLOB_UPLOAD_LIMITS.multipartFromBytes,
    // hold at 95% until the caller has saved the URL
    onUploadProgress: ({ percentage }) => onProgress(Math.min(percentage, 95)),
  })

  return blob.url
}

export default uploadFile
