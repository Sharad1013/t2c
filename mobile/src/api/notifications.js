import api from './client'

export const getNotifications = async () => (await api.get('/notifications')).data
// an empty list marks every notification as read
export const markNotificationsRead = async (ids = []) => (await api.patch('/notifications/read', { ids })).data
