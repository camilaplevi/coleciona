import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { PrismaClient } from '../generated/prisma/client.js'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

/**
 * SQLite não tem RLS. A visibilidade de cada tela é decidida explicitamente
 * no service que a serve (ver CollectionService, ProfileService), não pelo
 * banco — por isso forUser() não precisa mais escopar nada na conexão.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? 'file:./dev.db' }),
    })
  }

  async onModuleInit(): Promise<void> {
    await this.$connect()
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect()
  }

  /**
   * userId não é mais usado aqui dentro — fica só para não precisar mudar
   * toda chamada a `forUser(viewerId)` espalhada pelos services.
   */
  forUser(_userId: string | null): this {
    return this
  }
}

export type ScopedPrisma = ReturnType<PrismaService['forUser']>