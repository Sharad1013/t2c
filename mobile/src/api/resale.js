import api, { sendAndConfirm, sendForm } from './client'

export const getLiveListings = async (tag) =>
  (await api.get('/resale/live', { params: tag && tag !== 'all' ? { tag } : undefined })).data
export const getMyListings = async () => (await api.get('/resale/my-products')).data
export const getListing = async (id) => (await api.get(`/resale/${id}`)).data
export async function createListing(fields, images) {
  const before = (await getMyListings()).allResaleProducts.map((listing) => listing._id)
  return sendAndConfirm(
    () => sendForm('post', '/resale', fields, images.map((image) => ({ field: 'images', image }))),
    async () => (await getMyListings()).allResaleProducts.some((listing) => !before.includes(listing._id))
  )
}
export const deleteListing = async (id) => (await api.delete(`/resale/${id}`)).data
