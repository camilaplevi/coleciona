import { Global, Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { AuthController } from './auth.controller.js'
import { AuthService } from './auth.service.js'
import { AuthMiddleware } from './auth.middleware.js'

/** Global porque o AuthMiddleware, aplicado em main.ts, usa o JwtService daqui. */
@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => {
        const secret = process.env.JWT_SECRET

        // Sem segredo, o login funciona e a sessão some sozinha: falha na subida.
        if (!secret || secret.length < 32) {
          throw new Error(
            'JWT_SECRET precisa estar no .env com pelo menos 32 caracteres. ' +
              'Gere um com: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'base64url\'))"',
          )
        }

        return { secret, signOptions: { expiresIn: '30d' } }
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthMiddleware],
  exports: [AuthService, AuthMiddleware, JwtModule],
})
export class AuthModule {}