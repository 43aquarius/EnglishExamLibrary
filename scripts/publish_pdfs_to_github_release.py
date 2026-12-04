#!/usr/bin/env python3
"""把本地真题 PDF 库（upload/cet6_share）发布到 GitHub Release，供线上 /api/real-pdf 反代。

用法：
    GH_TOKEN=github_pat_xxx python3 scripts/publish_pdfs_to_github_release.py

发布完成后，在部署平台的环境变量里设置：
    PDF_BASE_URL=https://github.com/43aquarius/EnglishExamLibrary/releases/download/pdf-library-v1

之后线上访问 /api/real-pdf/**.pdf 会反向代理到 Release 资产，不再依赖 665MB 的本地文件。
"""

import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid

OWNER = "43aquarius"
REPO = "EnglishExamLibrary"
TAG = "pdf-library-v1"
PDF_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "upload", "cet6_share")
API = f"https://api.github.com/repos/{OWNER}/{REPO}"
BASE_URL = f"https://github.com/{OWNER}/{REPO}/releases/download/{TAG}"


def api(path: str, token: str, method: str = "GET", data: bytes | None = None,
        content_type: str = "application/json"):
    req = urllib.request.Request(
        API + path,
        data=data,
        method=method,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "pdf-release-publisher",
            **({"Content-Type": content_type} if content_type else {}),
        },
    )
    with urllib.request.urlopen(req, timeout=300) as resp:
        return resp.status, resp.read()


def main() -> int:
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    if not token:
        print("缺少 GH_TOKEN 环境变量（需要 repo 权限的 GitHub Token）", file=sys.stderr)
        return 2
    if not os.path.isdir(PDF_DIR):
        print(f"PDF 目录不存在: {PDF_DIR}", file=sys.stderr)
        return 2

    pdfs = []
    for dirpath, _, files in os.walk(PDF_DIR):
        for name in sorted(files):
            if name.lower().endswith(".pdf"):
                pdfs.append(os.path.join(dirpath, name))
    pdfs.sort()
    if not pdfs:
        print(f"未在 {PDF_DIR} 找到 PDF", file=sys.stderr)
        return 2
    print(f"共 {len(pdfs)} 个 PDF，总计 {sum(os.path.getsize(p) for p in pdfs) / 1e6:.1f} MB")

    # 复用已有 Release（幂等）
    try:
        _, body = api(f"/releases/tags/{TAG}", token)
        import json
        release = json.loads(body)
        release_id = release["id"]
        print(f"复用已有 Release: {TAG} (id={release_id})")
    except urllib.error.HTTPError as e:
        if e.code != 404:
            raise
        payload = urllib.parse.urlencode({"tag_name": TAG, "name": "CET-6 真题 PDF 库"}).encode()
        _, body = api("/releases", token, "POST", payload)
        import json
        release = json.loads(body)
        release_id = release["id"]
        print(f"已创建 Release: {TAG} (id={release_id})")

    # 已上传资产表
    _, body = api(f"/releases/{release_id}/assets?per_page=100", token)
    import json
    existing = {a["name"]: a["id"] for a in json.loads(body)}

    failed = []
    for idx, path in enumerate(pdfs, 1):
        name = os.path.basename(path)
        size = os.path.getsize(path)
        if name in existing:
            api(f"/releases/assets/{existing[name]}", token, "DELETE")
            print(f"[{idx}/{len(pdfs)}] 删除旧资产: {name}")
            existing.pop(name)
        boundary = "----pdfpub" + uuid.uuid4().hex
        with open(path, "rb") as fh:
            content = fh.read()
        body = (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="name"\r\n\r\n{name}\r\n'
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="file"; filename="{name}"\r\n'
            "Content-Type: application/pdf\r\n\r\n"
        ).encode() + content + f"\r\n--{boundary}--\r\n".encode()

        for attempt in range(1, 4):
            try:
                api(f"/releases/{release_id}/assets?name={urllib.parse.quote(name)}",
                    token, "POST", body, content_type=f"multipart/form-data; boundary={boundary}")
                print(f"[{idx}/{len(pdfs)}] 上传成功: {name} ({size / 1e6:.1f} MB)")
                break
            except Exception as exc:  # noqa: BLE001
                print(f"[{idx}/{len(pdfs)}] 第 {attempt} 次失败: {exc}")
                if attempt == 3:
                    failed.append(name)
                time.sleep(2)

    print()
    print(f"PDF_BASE_URL={BASE_URL}")
    if failed:
        print("失败文件：", file=sys.stderr)
        for name in failed:
            print("  -", name, file=sys.stderr)
        return 1
    print("全部上传完成。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
