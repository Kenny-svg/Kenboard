export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export const fileExtension = (name) => {
  const i = name.lastIndexOf('.')
  return i > 0 ? name.slice(i + 1, i + 5) : 'file'
}
