import { clsx, type ClassValue } from 'clsx'

import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getPagination({
  perPage,
  total,
  currentPage,
}: {
  perPage: number
  total: number
  currentPage: number
}) {
  return {
    pages: Math.ceil(total / perPage),
    hasPrevious: currentPage > 1,
    hasNext: total >= currentPage * perPage,
    currentPage,
    total,
  }
}

export function getBaseUrl(url: Request['url']) {
  const urlObject = new URL(url)
  return `${urlObject.protocol}//${urlObject.host}`
}
