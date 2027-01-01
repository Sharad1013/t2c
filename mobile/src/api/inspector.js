import api, { sendForm } from './client'

export const registerInspector = (fields, files) => sendForm('post', '/inspectors/register', fields, files)
export const loginInspector = async (credentials) => (await api.post('/inspectors/login', credentials)).data
export const getLoggedInInspector = async () => (await api.get('/inspectors/me')).data
export const toggleAvailability = async () => (await api.patch('/inspectors/availability')).data
export const updateInspectorProfile = (fields, photo) =>
  sendForm('patch', '/inspectors/me', fields, photo ? [{ field: 'profilePhoto', image: photo }] : [])
