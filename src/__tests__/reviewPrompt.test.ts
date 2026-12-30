import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Expo from 'expo'
import Constants from 'expo-constants'
import { Platform } from 'react-native'

import * as storage from '../__mocks__/async-storage'
import { createReviewPrompt, type ReviewPrompt } from '../index'

const { storeReview, requireOptionalNativeModule } = Expo as unknown as typeof import('../__mocks__/expo')
const constants = Constants as { expoConfig: { version?: string } | null }
const platform = Platform as { OS: string }

const KEY = '@rific/review-prompt'
const DAY = 24 * 60 * 60 * 1000
const FIRST_OPENED = new Date('2026-12-01T12:00:00Z').getTime()
const stored = (key = KEY) => JSON.parse(storage.stored.get(key) ?? 'null') as unknown
const settle = () => new Promise((resolve) => jest.requireActual<typeof import('timers')>('timers').setImmediate(resolve))
const moments = async (prompt: ReviewPrompt, count: number) => {
  const asked: boolean[] = []
  for (let i = 0; i < count; i++) asked.push(await prompt.goodMoment())
  return asked
}

beforeEach(() => {
  jest.clearAllMocks()
  jest.useFakeTimers({ now: FIRST_OPENED })
  storage.stored.clear()
  platform.OS = 'ios'
  constants.expoConfig = { version: '1.0.0' }
})

afterEach(() => {
  jest.useRealTimers()
})

describe('createReviewPrompt', () => {
  it('notes the day the app was first opened, and keeps it', async () => {
    createReviewPrompt()
    await settle()
    expect(stored()).toEqual({ firstOpenedAt: FIRST_OPENED, moments: 0 })

    jest.setSystemTime(FIRST_OPENED + DAY)
    createReviewPrompt()
    await settle()
    expect(stored()).toEqual({ firstOpenedAt: FIRST_OPENED, moments: 0 })
  })

  it('asks at the third good moment once three days have passed', async () => {
    const prompt = createReviewPrompt()
    await settle()
    jest.setSystemTime(FIRST_OPENED + 3 * DAY)
    expect(await moments(prompt, 3)).toEqual([false, false, true])
    expect(storeReview.requestReview).toHaveBeenCalledTimes(1)
    expect(requireOptionalNativeModule).toHaveBeenCalledWith('ExpoStoreReview')
  })

  it('counts the moments of the first days, and asks at the first one after them', async () => {
    const prompt = createReviewPrompt()
    expect(await moments(prompt, 5)).toEqual([false, false, false, false, false])
    jest.setSystemTime(FIRST_OPENED + 3 * DAY)
    expect(await prompt.goodMoment()).toBe(true)
  })

  it('counts across launches', async () => {
    await moments(createReviewPrompt(), 2)
    jest.setSystemTime(FIRST_OPENED + 4 * DAY)
    expect(await createReviewPrompt().goodMoment()).toBe(true)
  })

  it('asks again only in a later version, 120 days on, after three more good moments', async () => {
    const prompt = createReviewPrompt({ minDays: 0 })
    expect(await moments(prompt, 4)).toEqual([false, false, true, false])
    constants.expoConfig = { version: '1.1.0' }
    expect(await moments(prompt, 3)).toEqual([false, false, false])
    jest.setSystemTime(FIRST_OPENED + 119 * DAY)
    expect(await prompt.goodMoment()).toBe(false)
    jest.setSystemTime(FIRST_OPENED + 120 * DAY)
    expect(await prompt.goodMoment()).toBe(true)
    expect(storeReview.requestReview).toHaveBeenCalledTimes(2)
  })

  it('goes by the days between asks it is given', async () => {
    const prompt = createReviewPrompt({ minMoments: 1, minDays: 0, minDaysBetween: 0 })
    expect(await prompt.goodMoment()).toBe(true)
    constants.expoConfig = { version: '1.1.0' }
    expect(await prompt.goodMoment()).toBe(true)
  })

  it('counts every one of several moments at once, and asks only once', async () => {
    const prompt = createReviewPrompt({ minDays: 0 })
    const asked = await Promise.all([1, 2, 3, 4, 5].map(() => prompt.goodMoment()))
    expect(asked).toEqual([false, false, true, false, false])
    expect(stored()).toEqual({ firstOpenedAt: FIRST_OPENED, moments: 2, askedVersion: '1.0.0', askedAt: FIRST_OPENED })
  })

  it('keeps its count under the key it is given', async () => {
    await createReviewPrompt({ storageKey: 'mine' }).goodMoment()
    expect(stored('mine')).toEqual({ firstOpenedAt: FIRST_OPENED, moments: 1 })
    expect(stored()).toBeNull()
  })

  it('still asks where the app has no version, once', async () => {
    constants.expoConfig = null
    expect(await moments(createReviewPrompt({ minDays: 0, minMoments: 1 }), 2)).toEqual([true, false])
  })
})

describe('when it cannot ask', () => {
  const eager = () => createReviewPrompt({ minDays: 0, minMoments: 1 })

  it('does nothing on the web, storage included', async () => {
    platform.OS = 'web'
    expect(await eager().goodMoment()).toBe(false)
    expect(AsyncStorage.getItem).not.toHaveBeenCalled()
    expect(requireOptionalNativeModule).not.toHaveBeenCalled()
  })

  it('does nothing in a build without expo-store-review', async () => {
    requireOptionalNativeModule.mockReturnValueOnce(null)
    expect(await eager().goodMoment()).toBe(false)
  })

  it("doesn't use up the version's ask where the prompt isn't available, or fails", async () => {
    const prompt = eager()
    storeReview.isAvailableAsync.mockResolvedValueOnce(false)
    expect(await prompt.goodMoment()).toBe(false)
    expect(storeReview.requestReview).not.toHaveBeenCalled()
    storeReview.requestReview.mockRejectedValueOnce(new Error('in the background'))
    expect(await prompt.goodMoment()).toBe(false)
    expect(await prompt.goodMoment()).toBe(true)
  })

  it('survives storage that fails, and carries on once it works', async () => {
    jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('locked')).mockRejectedValueOnce(new Error('locked'))
    const prompt = eager()
    expect(await prompt.goodMoment()).toBe(false)
    expect(await prompt.goodMoment()).toBe(true)
  })
})
