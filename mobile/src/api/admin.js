import api, { sendForm } from './client'

const asFiles = (images) => images.map((image) => ({ field: 'images', image }))
const clean = (value) => (value === 'all' ? undefined : value)

export const getUsers = async () => (await api.get('/admin/users')).data
export const deleteUser = async (id) => (await api.delete(`/admin/users/${id}`)).data

export const getInspectors = async () => (await api.get('/admin/inspectors')).data
export const setInspectorStatus = async (id, status) =>
  (await api.patch(`/admin/inspectors/${id}`, { status })).data

export const getPickups = async ({ status, state, inspectorId }) =>
  (
    await api.get('/admin/pickups-status', {
      params: { status: clean(status), state: clean(state), inspectorId: clean(inspectorId) },
    })
  ).data

export const getAdminProducts = async () => (await api.get('/admin/products')).data
export const getAdminProduct = async (id) => (await api.get(`/admin/products/${id}`)).data
export const createProduct = (fields, images) => sendForm('post', '/admin/products', fields, asFiles(images))
export const updateProduct = async (id, fields, images = []) => {
  if (images.length) return sendForm('patch', `/admin/products/${id}`, fields, asFiles(images))
  return (await api.patch(`/admin/products/${id}`, fields)).data
}
export const deleteProduct = async (id) => (await api.delete(`/admin/products/${id}`)).data

export const getAdminListings = async (status) =>
  (await api.get('/admin/resaleProducts', { params: { status: clean(status) } })).data
export const updateListing = async (id, updates) =>
  (await api.patch(`/admin/resaleProducts/${id}`, updates)).data
export const deleteAdminListing = async (id) => (await api.delete(`/admin/resaleProducts/${id}`)).data
