import { request } from './http'

const BASE_URL = import.meta.env.VITE_WGER_BASE_URL
const LANGUAGE_ENGLISH = 2
const SEARCH_LIMIT = 30

// De wger API heeft geen werkende zoekfilter, dus de namenlijst wordt één keer
// opgehaald en lokaal doorzocht.
let translationsPromise = null

function loadTranslations() {
  if (!translationsPromise) {
    translationsPromise = request(
      `${BASE_URL}/exercise-translation/?language=${LANGUAGE_ENGLISH}&limit=1000`,
    ).catch((error) => {
      translationsPromise = null
      throw error
    })
  }
  return translationsPromise
}

function stripHtml(html = '') {
  return new DOMParser().parseFromString(html, 'text/html').body.textContent.trim()
}

// Browsers spelen H.264 overal af; veel wger-video's zijn HEVC (.MOV) en werken niet overal.
// Daarom eerst H.264/MP4, en binnen elke groep de kleinste bestanden.
const isWidelyPlayable = (video) => /h264|avc/i.test(video.codec || '') || /\.mp4$/i.test(video.video)

function normalizeMedia(info) {
  const images = [...(info.images || [])]
    .sort((a, b) => Number(b.is_main) - Number(a.is_main))
    .map((img) => ({
      url: img.image,
      small: img.thumbnails?.small || img.image,
      medium: img.thumbnails?.medium || img.image,
    }))

  const videos = [...(info.videos || [])]
    .sort(
      (a, b) =>
        Number(isWidelyPlayable(b)) - Number(isWidelyPlayable(a)) || a.size - b.size,
    )
    .map((v) => ({
      url: v.video,
      mb: Math.round(v.size / 1024 / 1024),
      playable: isWidelyPlayable(v),
    }))

  const authors = new Set(
    [info.license_author, ...(info.images || []).map((i) => i.license_author), ...(info.videos || []).map((v) => v.license_author)]
      .filter(Boolean),
  )

  return { images, videos, credit: [...authors].join(', '), license: info.license?.short_name || '' }
}

function normalize(info) {
  const translation =
    info.translations?.find((t) => t.language === LANGUAGE_ENGLISH) || info.translations?.[0]
  return {
    ...normalizeMedia(info),
    id: info.id,
    name: translation?.name || 'Onbekende oefening',
    description: stripHtml(translation?.description),
    category: info.category?.name || '',
    muscles: (info.muscles || []).map((m) => m.name_en || m.name),
    musclesSecondary: (info.muscles_secondary || []).map((m) => m.name_en || m.name),
    equipment: (info.equipment || []).map((e) => e.name),
  }
}

// Welke oefeningen hebben een video? (maar ~80 van de ~940), eenmalig opgehaald.
let videoIdsPromise = null

export function getVideoExerciseIds() {
  if (!videoIdsPromise) {
    videoIdsPromise = request(`${BASE_URL}/video/?limit=200`)
      .then((data) => [...new Set(data.results.map((v) => v.exercise))])
      .catch((error) => {
        videoIdsPromise = null
        throw error
      })
  }
  return videoIdsPromise
}

export async function getExercisesByIds(ids) {
  const details = await Promise.all(ids.map((id) => request(`${BASE_URL}/exerciseinfo/${id}/`)))
  return details.map(normalize)
}

export async function getCategories() {
  const data = await request(`${BASE_URL}/exercisecategory/`)
  return data.results
}

export async function browseExercises({ category, limit = 24, offset = 0 } = {}) {
  const params = new URLSearchParams({ language: LANGUAGE_ENGLISH, limit, offset })
  if (category) params.set('category', category)
  const data = await request(`${BASE_URL}/exerciseinfo/?${params}`)
  return {
    exercises: data.results.map(normalize),
    hasMore: Boolean(data.next),
  }
}

export async function searchExercises(term) {
  const query = term.trim().toLowerCase()
  const { results } = await loadTranslations()
  const ids = [
    ...new Set(
      results.filter((t) => t.name.toLowerCase().includes(query)).map((t) => t.exercise),
    ),
  ].slice(0, SEARCH_LIMIT)

  return getExercisesByIds(ids)
}
