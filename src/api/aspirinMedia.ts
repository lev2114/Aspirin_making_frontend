// Same-origin route to MinIO. Preserve the bucket, object name, and signed query string.
export function aspirinMediaUrl(value: string | null | undefined): string | undefined {
  const path = value?.trim()
  if (!path) return undefined
  if (path.startsWith('/media/') || path.startsWith('/aspirin-s3/')) return path
  if (path.startsWith('/static/')) return `/api/aspirin-static/${path.slice('/static/'.length)}`
  try {
    const url = new URL(path)
    const minioOrigin = new URL(import.meta.env.VITE_ASPIRIN_S3_ORIGIN || 'http://localhost:9000').origin
    if (url.origin === minioOrigin || ['localhost', '127.0.0.1', 'minio'].includes(url.hostname) && url.port === '9000') {
      return `/aspirin-s3${url.pathname}${url.search}`
    }
    return path
  } catch { return path }
}
