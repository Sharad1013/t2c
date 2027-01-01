import api from './client'

export const registerUser = async (user) => (await api.post('/users/', user)).data
export const loginUser = async (credentials) => (await api.post('/users/login', credentials)).data
export const getLoggedInUser = async () => (await api.get('/users/me')).data
export const updateUser = async (updates) => (await api.patch('/users/me', updates)).data
