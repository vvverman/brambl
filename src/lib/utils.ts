import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(value: number): string {
  return value.toLocaleString()
}

export function formatRelativeDate(date: Date | string): string {
  const now = new Date()
  const d = typeof date === 'string' ? new Date(date) : date
  const diff = now.getTime() - d.getTime()

  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return 'только что'
  if (minutes < 60) return `${minutes} минут${minutes % 10 === 1 && minutes !== 11 ? 'а' : 'ы'} назад`
  if (hours < 24) return `${hours} час${hours % 10 === 1 && hours !== 11 ? '' : 'ов'} назад`
  if (days < 7) return `${days} день${days % 10 === 1 && days !== 11 ? '' : 'ей'} назад`
  return d.toLocaleDateString()
}
