import { describe, expect, it } from 'vitest'
import { fitSize } from './photo'

describe('fitSize', () => {
  it('shrinks landscape images to the max side', () => {
    expect(fitSize(4000, 3000)).toEqual({ w: 1280, h: 960 })
  })
  it('shrinks portrait images to the max side', () => {
    expect(fitSize(3000, 4000)).toEqual({ w: 960, h: 1280 })
  })
  it('never enlarges small images', () => {
    expect(fitSize(800, 600)).toEqual({ w: 800, h: 600 })
  })
  it('supports a custom max', () => {
    expect(fitSize(4000, 2000, 400)).toEqual({ w: 400, h: 200 })
  })
})
