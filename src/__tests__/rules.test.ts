import { parseState, type ReviewState, shouldAsk } from '../rules'

const DAY = 24 * 60 * 60 * 1000
const NOW = 1_800_000_000_000
const rules = { minMoments: 3, minDays: 3, minDaysBetween: 120 }
const ready: ReviewState = { firstOpenedAt: NOW - 3 * DAY, moments: 3 }

describe('shouldAsk', () => {
  it('asks at the third good moment, three days in', () => {
    expect(shouldAsk(ready, NOW, '1.0.0', rules)).toBe(true)
  })

  it('waits for enough good moments', () => {
    expect(shouldAsk({ ...ready, moments: 2 }, NOW, '1.0.0', rules)).toBe(false)
  })

  it('waits for enough days', () => {
    expect(shouldAsk({ ...ready, firstOpenedAt: NOW - 3 * DAY + 1 }, NOW, '1.0.0', rules)).toBe(false)
  })

  it('asks once a version', () => {
    expect(shouldAsk({ ...ready, askedVersion: '1.0.0' }, NOW, '1.0.0', rules)).toBe(false)
    expect(shouldAsk({ ...ready, askedVersion: '1.0.0' }, NOW, '1.1.0', rules)).toBe(true)
  })

  it('waits 120 days between asks, whatever the version', () => {
    const asked = { ...ready, firstOpenedAt: NOW - 200 * DAY, askedVersion: '1.0.0' }
    expect(shouldAsk({ ...asked, askedAt: NOW - 120 * DAY + 1 }, NOW, '1.1.0', rules)).toBe(false)
    expect(shouldAsk({ ...asked, askedAt: NOW - 120 * DAY }, NOW, '1.1.0', rules)).toBe(true)
    expect(shouldAsk({ ...asked, askedAt: NOW - 120 * DAY }, NOW, '1.0.0', rules)).toBe(false)
  })

  it("goes by the app's own numbers", () => {
    expect(shouldAsk({ firstOpenedAt: NOW, moments: 1 }, NOW, '1.0.0', { ...rules, minMoments: 1, minDays: 0 })).toBe(true)
    expect(shouldAsk(ready, NOW, '1.0.0', { ...rules, minMoments: 5 })).toBe(false)
    expect(shouldAsk(ready, NOW, '1.0.0', { ...rules, minDays: 7 })).toBe(false)
  })
})

describe('parseState', () => {
  it('reads back what was stored', () => {
    const state = { ...ready, askedVersion: '1.0.0', askedAt: NOW }
    expect(parseState(JSON.stringify(state))).toEqual(state)
  })

  it.each([null, '', 'not json', 'null', '3', '{}', '{"firstOpenedAt":"yesterday","moments":1}', '{"firstOpenedAt":1}'])('starts afresh from %p', (stored) => {
    expect(parseState(stored)).toBeNull()
  })
})
