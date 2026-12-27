import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'

// Чистимо DOM після кожного тесту (без globals: true RTL не робить це сам).
afterEach(() => {
  cleanup()
})

// React 19 у зовнішньому ранері: позначаємо act-середовище,
// щоб act(...) не попереджав про неправильне оточення.
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

globalThis.IS_REACT_ACT_ENVIRONMENT = true
