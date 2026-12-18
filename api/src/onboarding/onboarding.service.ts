import { BadRequestException, Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

/** Mínimo de escolhas para a personalização valer alguma coisa. */
const MIN_STYLES = 1
const SUGGESTED_ARTISTS = 24

@Injectable()
export class OnboardingService {
  constructor(private readonly prisma: PrismaService) {}

  // Artistas sugeridos são os de mais discos no catálogo: critério simples, sem dados de uso.
  async options(userId: string) {
    const db = this.prisma.forUser(userId)

    const [styles, artists] = await Promise.all([
      db.style.findMany({ orderBy: { name: 'asc' } }),
      db.artist.findMany({
        orderBy: { albums: { _count: 'desc' } },
        take: SUGGESTED_ARTISTS,
        select: { id: true, name: true, articleForm: true, imageUrl: true },
      }),
    ])

    return {
      styles: styles.map((style) => ({
        id: style.id,
        slug: style.slug,
        name: style.name,
      })),
      artists,
    }
  }

  /** O que a pessoa já escolheu. Permite reabrir o onboarding para editar. */
  async current(userId: string) {
    const db = this.prisma.forUser(userId)

    const [styles, artists] = await Promise.all([
      db.profileStyle.findMany({ where: { profileId: userId }, select: { styleId: true } }),
      db.profileArtist.findMany({ where: { profileId: userId }, select: { artistId: true } }),
    ])

    return {
      styleIds: styles.map((row) => row.styleId),
      artistIds: artists.map((row) => row.artistId),
    }
  }

  // Substitui em vez de acrescentar, numa transação: a tela envia a seleção inteira.
  async complete(userId: string, styleIds: string[], artistIds: string[]) {
    const uniqueStyles = [...new Set(styleIds)]
    const uniqueArtists = [...new Set(artistIds)]

    if (uniqueStyles.length < MIN_STYLES) {
      throw new BadRequestException('Escolha pelo menos um estilo.')
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.current_user_id', ${userId}, TRUE)`

      await tx.profileStyle.deleteMany({ where: { profileId: userId } })
      await tx.profileArtist.deleteMany({ where: { profileId: userId } })

      if (uniqueStyles.length) {
        await tx.profileStyle.createMany({
          data: uniqueStyles.map((styleId) => ({ profileId: userId, styleId })),
          // id inexistente vindo do cliente é ignorado, sem derrubar a transação.
          skipDuplicates: true,
        })
      }

      if (uniqueArtists.length) {
        await tx.profileArtist.createMany({
          data: uniqueArtists.map((artistId) => ({ profileId: userId, artistId })),
          skipDuplicates: true,
        })
      }

      await tx.profile.update({
        where: { id: userId },
        data: { onboardedAt: new Date() },
      })
    })

    return this.current(userId)
  }

  // Pular marca como concluído sem preferências. Forçar a escolha só polui a personalização.
  async skip(userId: string) {
    await this.prisma
      .forUser(userId)
      .profile.update({ where: { id: userId }, data: { onboardedAt: new Date() } })
  }
}