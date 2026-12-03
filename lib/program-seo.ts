import { getProgramDisplayName } from '@/lib/route-utils'

const siteBase = 'https://bilauitmcuti.com'

export function getProgramSeoDescription(programSlug: string): string {
  const name = getProgramDisplayName(programSlug)
  return `Kalendar akademik UiTM 2027 untuk ${name}. Lihat jadual pendaftaran, kuliah, peperiksaan, dan cuti semester.`
}

/** List-view meta description (differs from grid program routes). */
export function getProgramListSeoDescription(programSlug: string): string {
  const name = getProgramDisplayName(programSlug)
  return `Senarai kalendar akademik UiTM 2027 ${name}. Jadual tarikh pendaftaran, kuliah, peperiksaan, dan cuti semester dalam paparan senarai.`
}

export function getProgramPageTitle(programSlug: string): string {
  return `${getProgramDisplayName(programSlug)} - Kalendar Akademik`
}

export function getProgramListPageTitle(programSlug: string): string {
  return `${getProgramDisplayName(programSlug)} - Senarai Kalendar Akademik`
}

export function getProgramCanonicalUrl(programSlug: string): string {
  return `${siteBase}/${programSlug}`
}

export function getProgramListCanonicalUrl(programSlug: string): string {
  return `${siteBase}/${programSlug}/list`
}
