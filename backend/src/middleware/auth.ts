import { Request, Response, NextFunction } from 'express'
import type { IncomingHttpHeaders } from 'http'
import { AuthService } from '../services/auth.service'
import logger from '../utils/logger'

export interface AuthRequest extends Request {
  userId?: string
  headers: IncomingHttpHeaders
  body: any
  params: Record<string, string>
  query: Record<string, any>
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1] // Bearer TOKEN

    if (!token) {
      logger.warn('No token provided')
      return res.status(401).json({ error: 'Access token required' })
    }

    const decoded = AuthService.verifyAccessToken(token)
    req.userId = decoded.userId
    next()
  } catch (error: any) {
    logger.warn('Token verification failed:', error.message)
    res.status(403).json({ error: 'Invalid or expired token' })
  }
}

export const optionalAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (token) {
      const decoded = AuthService.verifyAccessToken(token)
      req.userId = decoded.userId
    }

    next()
  } catch (error) {
    // Optional auth, so we don't fail here
    next()
  }
}
