/** Coleção via API. O front não conhece o banco: trabalha só com os tipos de domínio. */

import type {
  ArtistGroup,
  CollectionFilters,
  CollectionItem,
} from '@/types/catalog'
import { request, toQuery } from './http'

/**
 * A API aplica os filtros em SQL e devolve o formato de domínio (camelCase).
 * Quem pode ver a coleção (dono ou perfil público) é decidido pela API, não pelo front.
 */
export function fetchCollection(
  username: string,
  filters: CollectionFilters,
  signal?: AbortSignal,
): Promise<CollectionItem[]> {
  const path =
    `/perfis/${encodeURIComponent(username)}/colecao` +
    toQuery({
      busca: filters.search,
      gravadora: filters.label ?? undefined,
      estilos: filters.styleSlugs,
      decadas: filters.decades.map(String),
      ordenar: filters.sort,
    })

  return request<CollectionItem[]>(path, { signal })
}

/** Adiciona um disco à coleção de quem está logado. */
export function addToCollection(albumId: string): Promise<CollectionItem> {
  return request<CollectionItem>('/colecao', {
    method: 'POST',
    body: JSON.stringify({ albumId }),
  })
}

export function removeFromCollection(itemId: string): Promise<void> {
  return request<void>(`/colecao/${itemId}`, { method: 'DELETE' })
}

/**
 * Agrupa por artista, com os discos de cada um por ano. Coletâneas sem crédito único ficam fora.
 * Fica no cliente de propósito: trocar "agrupar por" não precisa de ida ao servidor. Acima de
 * uns 2 mil discos, vale paginar e agrupar no backend.
 */
export function groupByArtist(items: CollectionItem[]): ArtistGroup[] {
  const groups = new Map<string, ArtistGroup>()

  for (const item of items) {
    const artist = item.album.primaryArtist
    if (!artist) continue

    let group = groups.get(artist.id)
    if (!group) {
      group = { artist, items: [] }
      groups.set(artist.id, group)
    }
    group.items.push(item)
  }

  const collator = new Intl.Collator('pt-BR', { sensitivity: 'base' })

  return [...groups.values()]
    .sort((a, b) => collator.compare(a.artist.name, b.artist.name))
    .map((group) => ({
      ...group,
      items: group.items.sort(
        (a, b) => (a.album.releaseYear ?? 0) - (b.album.releaseYear ?? 0),
      ),
    }))
}