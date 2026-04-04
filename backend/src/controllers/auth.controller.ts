import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { prisma } from '../config/prisma'
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt'
import { registerSchema, loginSchema } from '../utils/validation'

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, 
}

export const register = async (req: Request, res: Response): Promise<void> => {
  console.log(process.env.DATABASE_URL)
  const result = registerSchema.safeParse(req.body)
  console.log('safeParse result:', JSON.stringify(result, null, 2))
  console.log('result.success:', result.success)
  if (!result.success) {
    console.log('zod errors:', JSON.stringify(result.error, null, 2))
  }

  if (!result.success) {
    res.status(400).json({
      message: 'Validation failed',
      errors: result.error.flatten().fieldErrors,
    })
    return
  }

  const { email, username, password } = result.data as {
    email: string
    username: string
    password: string
  }

  try {
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    })

    if (existingUser) {
      res.status(409).json({
        message: existingUser.email === email
          ? 'Email already in use'
          : 'Username already taken',
      })
      return
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: { email, username, passwordHash },
    })

    const accessToken = generateAccessToken({ userId: user.id, email: user.email })
    const refreshToken = generateRefreshToken({ userId: user.id })

    const tokenHash = await bcrypt.hash(refreshToken, 10)
    await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })

    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS)
    res.status(201).json({
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    console.error('Register error:', error instanceof Error ? error.message : error)
    console.error('Stack:', error instanceof Error ? error.stack : 'no stack')
    res.status(500).json({ message: 'Internal server error' })
  } 
}

export const login = async (req: Request, res: Response): Promise<void> => {
  const result = loginSchema.safeParse(req.body)

  if (!result.success) {
    res.status(400).json({
      message: 'Validation failed',
      errors: result.error.flatten().fieldErrors,
    })
    return
  }

  const { email, password } = result.data as {
    email: string
    password: string
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } })

    // check user exists and password matches in the same block; avoids leaking whether an email is registered via different error messages
    const passwordValid = user
      ? await bcrypt.compare(password, user.passwordHash)
      : false

    if (!user || !passwordValid) {
      res.status(401).json({ message: 'Invalid email or password' })
      return
    }

    const accessToken = generateAccessToken({ userId: user.id, email: user.email })
    const refreshToken = generateRefreshToken({ userId: user.id })

    const tokenHash = await bcrypt.hash(refreshToken, 10)
    await prisma.refreshToken.create({
      data: {
        tokenHash,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })

    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS)

    res.status(200).json({
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        createdAt: user.createdAt,
      },
    })
  } catch {
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const refresh = async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies?.refreshToken

  if (!token) {
    res.status(401).json({ message: 'No refresh token provided' })
    return
  }

  try {
    const payload = verifyRefreshToken(token)

    // find all non-expired refresh tokens for this user and check
    // if any of them match the incoming token via bcrypt compare
    const storedTokens = await prisma.refreshToken.findMany({
      where: {
        userId: payload.userId,
        expiresAt: { gt: new Date() },
      },
    })

    let matchedToken = null
    for (const stored of storedTokens) {
      const isMatch = await bcrypt.compare(token, stored.tokenHash)
      if (isMatch) {
        matchedToken = stored
        break
      }
    }

    if (!matchedToken) {
      res.status(401).json({ message: 'Invalid refresh token' })
      return
    }

    const user = await prisma.user.findUnique({ where: { id: payload.userId } })
    if (!user) {
      res.status(401).json({ message: 'User not found' })
      return
    }

    // rotation of refresh token
    await prisma.refreshToken.delete({ where: { id: matchedToken.id } })

    const newAccessToken = generateAccessToken({ userId: user.id, email: user.email })
    const newRefreshToken = generateRefreshToken({ userId: user.id })

    const newTokenHash = await bcrypt.hash(newRefreshToken, 10)
    await prisma.refreshToken.create({
      data: {
        tokenHash: newTokenHash,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })

    res.cookie('refreshToken', newRefreshToken, REFRESH_COOKIE_OPTIONS)
    res.status(200).json({ accessToken: newAccessToken })
  } catch {
    res.status(401).json({ message: 'Invalid or expired refresh token' })
  }
}

export const me = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, email: true, username: true, createdAt: true },
    })

    if (!user) {
      res.status(404).json({ message: 'User not found' })
      return
    }

    res.status(200).json({ user })
  } catch {
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const logout = async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies?.refreshToken

  if (token) {
    try {
      const payload = verifyRefreshToken(token)

      const storedTokens = await prisma.refreshToken.findMany({
        where: { userId: payload.userId },
      })

      for (const stored of storedTokens) {
        const isMatch = await bcrypt.compare(token, stored.tokenHash)
        if (isMatch) {
          await prisma.refreshToken.delete({ where: { id: stored.id } })
          break
        }
      }
    } catch {
      // the token may be expired or malformed; still proceed with logout
    }
  }

  res.clearCookie('refreshToken', REFRESH_COOKIE_OPTIONS)
  res.status(200).json({ message: 'Logged out successfully' })
}