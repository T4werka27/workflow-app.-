import { dbRequests } from '../../utils/mockDb'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const query = getQuery(event)

  await new Promise(resolve => setTimeout(resolve, 350))

  if (query.simulateError === '429') {
    throw createError({
      statusCode: 429,
      message: 'Слишком много запросов (HTTP 429). Повторите попытку позже.'
    })
  }
  if (query.simulateError === '500') {
    throw createError({
      statusCode: 500,
      message: 'Временная ошибка сервера (HTTP 500) при загрузке карточки.'
    })
  }

  const found = dbRequests.find(r => r.id === id)
  if (!found) {
    throw createError({
      statusCode: 404,
      message: 'Заявка не найдена'
    })
  }

  return found
})
