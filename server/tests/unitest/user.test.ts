import { describe, expect, it } from 'vitest'
import { userSchema } from '@shared/schemas/user'

describe('userSchema', () => {
  it('valida un usuario válido', () => {
    const result = userSchema.safeParse({
      name: 'Ana',
      email: 'ana@mail.com',
      password: '123456'
    })
    expect(result.success).toBe(true)
  })
})