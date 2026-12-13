import { dbCustomers } from '../../utils/mockDb'

export default defineEventHandler(() => {
  return dbCustomers
})
