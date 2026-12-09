// Gets a photo ready to upload: big phone photos are shrunk first, so uploads are quick.
// The server checks and re-encodes every photo again; nothing here is trusted by it.
import { ApiError } from '../../../../shared/api/errors'

const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 6 * 1024 * 1024
const SHRINK_ABOVE = 1.5 * 1024 * 1024
const MAX_SIDE = 2000

const rejected = (reason, action) =>
  new ApiError({ code: 'IMAGE_REJECTED', message: "We couldn't use that image.", reason, action })

async function shrink(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    return file // let the server say what's wrong with it
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp' // keeps transparency
  const smaller = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.9))
  return smaller && smaller.size < file.size ? smaller : file
}

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1))
  reader.onerror = () => reject(rejected('Your device could not read the file.', 'Choose the photo again.'))
  reader.readAsDataURL(blob)
})

export async function preparePhoto(file) {
  if (file.type && !TYPES.includes(file.type)) {
    throw rejected(`This is a ${file.type} file.`, 'Choose a JPG, PNG or WebP photo.')
  }
  const blob = file.size > SHRINK_ABOVE ? await shrink(file) : file
  if (blob.size > MAX_BYTES) throw rejected("It's larger than 6 MB.", 'Upload a smaller photo.')
  return toBase64(blob)
}
