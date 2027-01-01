import api, { SLOW_TIMEOUT } from './client'

export const askAssistant = async (question) =>
  (await api.post('/chat', { question }, { timeout: SLOW_TIMEOUT })).data
