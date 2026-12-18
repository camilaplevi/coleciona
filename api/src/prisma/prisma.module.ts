import { Global, Module } from '@nestjs/common'
import { PrismaService } from './prisma.service.js'

/** Global: acesso a banco é infraestrutura, então nenhum módulo precisa importá-lo. */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}