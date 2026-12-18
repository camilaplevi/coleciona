import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { PrismaClient } from '../generated/prisma/client.js'
import { PrismaPg } from '@prisma/adapter-pg'

/**
 * Cliente com escopo de usuário. Cada operação de `forUser(id)` roda numa transação que
 * fixa `app.current_user_id`, base das políticas de RLS. Sem esse valor, a requisição é anônima.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
    })
  }

  async onModuleInit(): Promise<void> {
    await this.$connect()
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect()
  }

  // userId nulo significa visitante não autenticado.
  forUser(userId: string | null) {
    return this.$extends({
      query: {
        $allModels: {
          $allOperations: async ({ args, query }) => {
            // Mesma conexão para as duas instruções. O TRUE do set_config limita o valor
            // à transação; sem isso a conexão voltaria ao pool contaminada.
            const [, result] = await this.$transaction([
              this.$executeRaw`SELECT set_config('app.current_user_id', ${userId ?? ''}, TRUE)`,
              query(args),
            ])
            return result
          },
        },
      },
    })
  }
}

export type ScopedPrisma = ReturnType<PrismaService['forUser']>