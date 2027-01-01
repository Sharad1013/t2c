import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import * as ImagePicker from 'expo-image-picker'

const MAX_SIDE = 1600

// Phone photos can be over the backend's 5 MB limit, and iPhones may save HEIC files.
// This makes every photo a smaller JPEG before it is uploaded.
async function toUploadable(asset) {
  const context = ImageManipulator.manipulate(asset.uri)
  if (Math.max(asset.width || 0, asset.height || 0) > MAX_SIDE) {
    context.resize(asset.width >= asset.height ? { width: MAX_SIDE } : { height: MAX_SIDE })
  }
  const rendered = await context.renderAsync()
  const saved = await rendered.saveAsync({ compress: 0.75, format: SaveFormat.JPEG })
  const name = `photo-${Date.now()}-${Math.round(Math.random() * 1e6)}.jpg`
  return { uri: saved.uri, name, type: 'image/jpeg' }
}

export async function pickFromGallery(limit = 1) {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
  })
  if (result.canceled) return []
  return Promise.all(result.assets.slice(0, limit).map(toUploadable))
}

export async function takePhoto() {
  const permission = await ImagePicker.requestCameraPermissionsAsync()
  if (!permission.granted) {
    throw new Error('Camera access is off. Turn it on for this app in your phone settings.')
  }
  const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'] })
  if (result.canceled) return []
  return Promise.all(result.assets.map(toUploadable))
}
