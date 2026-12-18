// Forma de req.user preenchida pelo AuthMiddleware.

import type { Request } from 'express'

export interface AuthenticatedUser {
  id: string
}

export interface RequestWithUser extends Request {
  user?: AuthenticatedUser
}

export const SESSION_COOKIE = 'coleciona_sessao'