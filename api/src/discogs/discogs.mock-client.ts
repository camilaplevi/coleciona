import type { DiscogsHttpClient } from './discogs.client.js'
import type { RawArtistResponse, RawRelease, RawReleaseSearchResponse, RawSearchResponse } from './discogs.mapper.js'

/**
 * Substitui o DiscogsClient quando não há token: ambientes sem acesso à
 * internet, ou sem permissão para chamar uma API externa, usam isto. Os
 * dados são inventados, não vêm do catálogo real do Discogs — só existem
 * para a busca e a importação terem o que mostrar.
 */
export class MockDiscogsClient implements DiscogsHttpClient {
  async get<T>(path: string, params?: Record<string, string | number>): Promise<T> {
    if (path === '/database/search') {
      return (params?.type === 'release' ? MOCK_RELEASE_SEARCH : MOCK_ARTIST_SEARCH) as T
    }
    if (path.startsWith('/artists/')) return MOCK_ARTIST as T
    if (path.startsWith('/releases/')) return MOCK_RELEASE as T
    throw new Error(`MockDiscogsClient: sem simulação para "${path}"`)
  }
}

const MOCK_ARTIST_SEARCH: RawSearchResponse = {
  results: [{ id: 900001, title: 'Artista de Exemplo' }],
}

const MOCK_ARTIST: RawArtistResponse = {
  id: 900001,
  name: 'Artista de Exemplo',
}

const MOCK_RELEASE_SEARCH: RawReleaseSearchResponse = {
  results: [
    {
      id: 900002,
      title: 'Artista de Exemplo - Disco de Exemplo',
      year: '2000',
      label: ['Gravadora de Exemplo'],
      genre: ['Jazz'],
    },
  ],
}

const MOCK_RELEASE: RawRelease = {
  id: 900002,
  title: 'Disco de Exemplo',
  year: 2000,
  labels: [{ name: 'Gravadora de Exemplo' }],
  genres: ['Jazz'],
  artists: [{ id: 900001, name: 'Artista de Exemplo' }],
  tracklist: [
    { position: 'A1', title: 'Faixa de Exemplo 1', duration: '3:00', type_: 'track' },
    { position: 'A2', title: 'Faixa de Exemplo 2', duration: '4:15', type_: 'track' },
  ],
}
