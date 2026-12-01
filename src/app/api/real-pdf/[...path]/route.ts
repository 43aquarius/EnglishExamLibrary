import { NextRequest, NextResponse } from 'next/server'
import { createReadStream, statSync } from 'fs'
import { join, normalize, resolve } from 'path'
import { Readable } from 'stream'

// PDF 根目录：项目内 upload/cet6_share/
// 通过相对当前工作目录解析，避免硬编码绝对路径
const PDF_ROOT = resolve(process.cwd(), 'upload/cet6_share')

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

  let stat
  try {
    stat = statSync(full)
  } catch {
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
