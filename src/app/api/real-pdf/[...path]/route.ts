import { NextRequest, NextResponse } from 'next/server'
import { createReadStream, statSync } from 'fs'
import { createHash } from 'crypto'
import { join, normalize, resolve } from 'path'
import { Readable } from 'stream'

// PDF 根目录：项目内 upload/cet6_share/
// 通过相对当前工作目录解析，避免硬编码绝对路径
const PDF_ROOT = process.env.PDF_ROOT
  ? resolve(process.env.PDF_ROOT)
  : resolve(process.cwd(), 'upload/cet6_share')

// 生产环境没有 665MB 的本地 PDF 库（部署包只允许几十 MB），
// 本地文件不存在时反向代理远端 Release。
// 默认指向 GitHub Release；可用 PDF_BASE_URL 覆盖，设为空字符串可禁用。
const DEFAULT_PDF_BASE_URL =
  'https://github.com/43aquarius/EnglishExamLibrary/releases/download/pdf-library-v1'
const PDF_BASE_URL = (
  process.env.PDF_BASE_URL !== undefined ? process.env.PDF_BASE_URL : DEFAULT_PDF_BASE_URL
).replace(/\/+$/, '')

export const dynamic = 'force-dynamic'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: pathSegments } = await params
  // 拼接用户请求的相对路径
  const relPath = pathSegments.map(decodeURIComponent).join('/')

  // 安全检查：规范化路径，防止目录遍历
  const full = normalize(join(PDF_ROOT, relPath))
  if (!full.startsWith(PDF_ROOT)) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  // 仅允许 .pdf 文件
  if (!full.toLowerCase().endsWith('.pdf')) {
    return new NextResponse('Only PDF allowed', { status: 400 })
  }

  // 本地文件优先（沙箱/开发环境）；不存在时反代远端（部署包里没有 665MB 的 PDF）
  let stat
  try {
    stat = statSync(full)
  } catch {
    stat = null
  }

  if (!stat && PDF_BASE_URL) {
    const filename = pathSegments[pathSegments.length - 1]
    // GitHub Release 资产名只允许 ASCII，统一用「文件名 SHA-1 前 12 位」生成稳定名称，
    // 与 scripts/publish_pdfs_to_github_release.py 的命名规则保持一致。
    const asset = `pdf-${createHash('sha1').update(filename, 'utf8').digest('hex').slice(0, 12)}.pdf`
    const remoteUrl = `${PDF_BASE_URL}/${encodeURIComponent(asset)}`
    const range = req.headers.get('range')
    try {
      const upstream = await fetch(remoteUrl, {
        headers: range ? { range } : {},
        // 代理链路不做缓存，由浏览器/CDN 缓存
        cache: 'no-store',
      })
      if (!upstream.ok && upstream.status !== 206) {
        return new NextResponse(upstream.status === 404 ? 'Not Found' : 'Upstream Error', {
          status: upstream.status === 404 ? 404 : 502,
        })
      }
      const headers = new Headers()
      // Release 资产默认返回 application/octet-stream，这里统一按 PDF 返回以便浏览器内联预览
      headers.set('Content-Type', 'application/pdf')
      headers.set('Accept-Ranges', 'bytes')
      headers.set('Cache-Control', 'public, max-age=86400, immutable')
      const contentRange = upstream.headers.get('content-range')
      if (contentRange) headers.set('Content-Range', contentRange)
      const contentLength = upstream.headers.get('content-length')
      if (contentLength) headers.set('Content-Length', contentLength)
      const disposition = req.nextUrl.searchParams.get('download') !== null ? 'attachment' : 'inline'
      headers.set(
        'Content-Disposition',
        `${disposition}; filename*=UTF-8''${encodeURIComponent(filename)}`
      )
      return new NextResponse(upstream.body, { status: upstream.status, headers })
    } catch {
      return new NextResponse('Upstream Unreachable', { status: 502 })
    }
  }

  if (!stat) {
    return new NextResponse('Not Found', { status: 404 })
  }

  // 读取范围（支持 PDF 分页加载）
  const range = req.headers.get('range')
  const fileSize = stat.size

  // 默认：全文件 200 + Content-Disposition
  // 如果带 Range，回 206 Partial Content
  const headers = new Headers()
  headers.set('Content-Type', 'application/pdf')
  headers.set('Accept-Ranges', 'bytes')
  headers.set('Cache-Control', 'public, max-age=86400, immutable')

  // filename for download (use last segment)
  const filename = pathSegments[pathSegments.length - 1]
  const download = req.nextUrl.searchParams.get('download')
  if (download !== null) {
    headers.set(
      'Content-Disposition',
      `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`
    )
  } else {
    headers.set('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(filename)}`)
  }

  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range)
    if (m) {
      const start = m[1] ? parseInt(m[1], 10) : 0
      const end = m[2] ? parseInt(m[2], 10) : fileSize - 1
      if (start >= 0 && end < fileSize && start <= end) {
        const chunkSize = end - start + 1
        headers.set('Content-Range', `bytes ${start}-${end}/${fileSize}`)
        headers.set('Content-Length', String(chunkSize))
        const stream = createReadStream(full, { start, end })
        // @ts-ignore - web stream adapter
        const webStream = Readable.toWeb(stream) as unknown as ReadableStream
        return new NextResponse(webStream, { status: 206, headers })
      }
    }
  }

  headers.set('Content-Length', String(fileSize))
  const stream = createReadStream(full)
  // @ts-ignore - convert Node stream to Web stream
  const webStream = Readable.toWeb(stream) as unknown as ReadableStream
  return new NextResponse(webStream, { status: 200, headers })
}
