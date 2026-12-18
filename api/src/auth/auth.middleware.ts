import { Injectable, type NestMiddleware } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import type { NextFunction, Response } from 'express'
import { SESSION_COOKIE, type RequestWithUser } from './auth.types.js'

/**
 * Nunca rejeita: preenche req.user quando há sessão válida. Quem exige login é o
 * controller (requireUser), o que deixa a mesma rota servir visitante e logado.
 */
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly jwt: JwtService) {}

  use(req: RequestWithUser, _res: Response, next: NextFunction): void {
    const token = req.cookies?.[SESSION_COOKIE]

    if (typeof token === 'string' && token.length > 0) {
      try {
        const payload = this.jwt.verify<{ sub?: unknown }>(token)
        if (typeof payload.sub === 'string') {
          req.user = { id: payload.sub }
        }
      } catch {
        // Token inválido ou expirado é tratado como visitante, não como erro.
      }
    }

    next()
  }
}