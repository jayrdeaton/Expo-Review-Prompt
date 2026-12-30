export const storeReview = {
  isAvailableAsync: jest.fn(async () => true),
  requestReview: jest.fn(async () => {})
}

export const requireOptionalNativeModule = jest.fn((_name: string): typeof storeReview | null => storeReview)
