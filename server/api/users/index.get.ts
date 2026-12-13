import { dbUsers } from '../../utils/mockDb'

export default defineEventHandler(() => {
  return dbUsers
})
