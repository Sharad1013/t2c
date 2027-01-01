import Ionicons from '@expo/vector-icons/Ionicons'
import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { colors } from '../theme'
import { pickFromGallery, takePhoto } from '../utils/images'
import { Appear } from './motion'
import { Button, Field, Notice, styles as ui } from './ui'

// cameraOnly: inspectors must take a new photo, so they never see the gallery
export default function PhotoPicker({ label, hint, images, onChange, max = 3, disabled = false, cameraOnly = false }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const room = max - images.length

  const add = async (getPhotos) => {
    setError('')
    setBusy(true)
    try {
      const photos = await getPhotos()
      if (photos.length) onChange([...images, ...photos].slice(0, max))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Field label={label} hint={hint}>
      {images.length > 0 && (
        <View style={ui.rowWrap}>
          {images.map((image, index) => (
            <Appear pop key={image.uri}>
              <Image transition={250} source={{ uri: image.uri }} style={styles.thumb} accessibilityLabel={`Photo ${index + 1}`} />
              <Pressable
                onPress={() => onChange(images.filter((item) => item.uri !== image.uri))}
                disabled={disabled}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Remove photo ${index + 1}`}
                style={styles.remove}
              >
                <Ionicons name="close" size={16} color="#fff" />
              </Pressable>
            </Appear>
          ))}
        </View>
      )}
      {room > 0 && (
        <View style={ui.row}>
          <Button
            title={cameraOnly ? 'Take a photo' : 'Camera'}
            icon="camera-outline"
            variant="secondary"
            style={ui.flex}
            disabled={disabled}
            loading={busy}
            onPress={() => add(takePhoto)}
          />
          {!cameraOnly && (
            <Button
              title="Gallery"
              icon="images-outline"
              variant="secondary"
              style={ui.flex}
              disabled={disabled || busy}
              onPress={() => add(() => pickFromGallery(room))}
            />
          )}
        </View>
      )}
      <Notice type="error" message={error} onClose={() => setError('')} />
    </Field>
  )
}

const styles = StyleSheet.create({
  thumb: { width: 92, height: 92, borderRadius: 14, backgroundColor: colors.raised },
  remove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc2626',
  },
})
