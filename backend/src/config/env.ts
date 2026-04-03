import dotenv from 'dotenv'
dotenv.config()

// for validating the required environment variables for startup; with a clear message and fast failure if missing vars

const requireEnv = (key: string): string => {
  const value = process.env[key]
  if (value == undefined) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

export const env = {
  databaseUrl: requireEnv('DATABASE_URL'),
  jwtAccessSecret: requireEnv('JWT_ACCESS_SECRET'),
  jwtRefreshSecret: requireEnv('JWT_REFRESH_SECRET'),
  port: parseInt(process.env.PORT ?? '5000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
}