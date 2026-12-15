export function createLatestRequestGuard() {
  let latestId = 0

  return {
    next(): number {
      latestId += 1
      return latestId
    },
    isLatest(id: number): boolean {
      return id === latestId
    },
    reset() {
      latestId += 1
    }
  }
}
