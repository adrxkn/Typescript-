import jwt from 'jsonwebtoken'
import { env } from '../config/env'

interface AccessTokenPayload {
  userId: string
  email: string
}

interface RefreshTokenPayload {
  userId: string
}

export const generateAccessToken = (payload: AccessTokenPayload): string => {
  return jwt.sign(payload, env.jwtAccessSecret, { expiresIn: '15m' })
}

export const generateRefreshToken = (payload: RefreshTokenPayload): string => {
  return jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: '7d' })
}

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  return jwt.verify(token, env.jwtAccessSecret) as AccessTokenPayload
}

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  return jwt.verify(token, env.jwtRefreshSecret) as RefreshTokenPayload
}