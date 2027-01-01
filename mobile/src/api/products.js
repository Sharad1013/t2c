import api from './client'

export const getProducts = async () => (await api.get('/products')).data
export const getProduct = async (id) => (await api.get(`/products/${id}`)).data
export const buyProduct = async (id, quantity) => (await api.post(`/products/${id}`, { quantity })).data
