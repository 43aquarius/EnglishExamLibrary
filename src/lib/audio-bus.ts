'use client'

// 跨组件音频跳转事件总线
// QuestionCard / 逐句列表等组件通过 passageId 定位到对应 AudioPlayer 并 seek

type SeekHandler = (seconds: number) => void

const handlers = new Map<string, Set<SeekHandler>>()

export function registerSeekHandler(passageId: string, fn: SeekHandler): () => void {
  let set = handlers.get(passageId)
  if (!set) {
    set = new Set()
    handlers.set(passageId, set)
  }
  set.add(fn)
  return () => {
    set!.delete(fn)
  }
}

/** 让指定 passage 的播放器跳到某时间点（若正在播放则继续播放） */
export function seekPassageAudio(passageId: string, seconds: number) {
  const set = handlers.get(passageId)
  if (!set) return false
  let handled = false
  set.forEach((fn) => {
    fn(seconds)
    handled = true
  })
  return handled
}
