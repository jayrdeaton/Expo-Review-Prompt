export const stored = new Map<string, string>()

export default {
  getItem: jest.fn(async (key: string) => stored.get(key) ?? null),
  setItem: jest.fn(async (key: string, value: string) => {
    stored.set(key, value)
  })
}
