import api, { sendAndConfirm, sendForm } from './client'

const asFiles = (images) => images.map((image) => ({ field: 'images', image }))

// for households
export const getPickupHistory = async () => (await api.get('/pickups/')).data
export async function createPickup({ wasteTypes, notes, images }) {
  const before = (await getPickupHistory()).pickups.map((pickup) => pickup._id)
  return sendAndConfirm(
    () => sendForm('post', '/pickups/', { wasteTypes, notes }, asFiles(images)),
    async () => (await getPickupHistory()).pickups.some((pickup) => !before.includes(pickup._id))
  )
}
export const cancelPickup = async (id) => (await api.delete(`/pickups/${id}`)).data

// for inspectors
export const getInspectorPickups = async (inspectorId) => (await api.get(`/pickups/${inspectorId}`)).data
export const acceptPickup = async (id) => (await api.patch(`/pickups/${id}`)).data
// the backend finds the inspector from the login, so the id in this address is not used
const findMine = async (group, id) => (await getInspectorPickups('me'))[group]?.find((pickup) => pickup._id === id)
export const verifyPickupImages = (id, images) =>
  sendAndConfirm(
    () => sendForm('patch', `/pickups/${id}/verify-pickup-images`, {}, asFiles(images)),
    async () => (await findMine('currentAssignedPickups', id))?.pickedUpImageUrls?.length > 0
  )
export const confirmPickupOtp = async (id, otp) => (await api.patch(`/pickups/${id}/verify-otp`, { otp })).data
export const deliverPickup = (id, images) =>
  sendAndConfirm(
    () => sendForm('patch', `/pickups/delivered/${id}`, {}, asFiles(images)),
    async () => (await findMine('otherPickups', id))?.status === 'delivered'
  )
