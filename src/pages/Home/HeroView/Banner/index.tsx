import styled from '@emotion/styled'
import { useEffect, useRef, useState } from 'react'
import { withBasePath } from 'src/utils/basePath'
import type { BackgroundMode } from '../teams'
import { type InkLayer, type InkRenderer, startInkRenderer } from './inkRenderer'

const STATIC_INK = '/images/hero/ink_static.webp'

interface Props {
  mode: BackgroundMode
  onReady?: () => void
  /** background: トップのスライドの背景(字は出さない) / ink: 紹介文の横に置く字だけ */
  layer: Exclude<InkLayer, 'full'>
}

// 静止画を先に出し、WebGLの準備ができたら立体描画へ切り替える。
// WebGL2が使えない環境では静止画のまま表示される
export default function TopBanner({ mode, onReady, layer }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLImageElement>(null)
  const rendererRef = useRef<InkRenderer | null>(null)
  const modeRef = useRef(mode)
  const onReadyRef = useRef(onReady)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const frame = frameRef.current
    if (!canvas || !frame) return
    const renderer = startInkRenderer({
      canvas,
      frame,
      mode: modeRef.current,
      layer,
      textures: {
        inkA: withBasePath('/images/hero/ink_a.webp'),
        inkB: withBasePath('/images/hero/ink_b.webp'),
        soft: withBasePath('/images/hero/ink_soft.webp'),
        tropical: withBasePath('/images/hero/tropical.webp'),
        trails: withBasePath('/images/hero/trails.webp'),
      },
      onReady: () => {
        setReady(true)
        onReadyRef.current?.()
      },
    })
    rendererRef.current = renderer
    return () => renderer.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    modeRef.current = mode
    rendererRef.current?.setMode(mode)
  }, [mode])

  return (
    <>
      <Canvas ref={canvasRef} data-ready={ready} aria-hidden="true" />
      {layer === 'ink' ? (
        <Ink ref={frameRef} src={withBasePath(STATIC_INK)} alt="応用数学研究部" data-ready={ready} />
      ) : (
        // 背景だけのときも、描画側が大きさの基準にするので見えない枠を置く
        <Frame ref={frameRef} src={withBasePath(STATIC_INK)} alt="" aria-hidden="true" />
      )}
    </>
  )
}

const Canvas = styled.canvas`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  opacity: 0;
  transition: opacity 1.2s ease;
  &[data-ready='true'] {
    opacity: 1;
  }
`

// 描画側はこの要素の矩形に墨を合わせるので、位置と大きさはCSSだけで調整できる。
// 置き場所(親)いっぱいの高さで、真ん中に置く
const Ink = styled.img`
  position: absolute;
  z-index: 1;
  display: block;
  aspect-ratio: 1214 / 1843;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  height: 100%;
  transition: opacity 1.2s ease;
  &[data-ready='true'] {
    opacity: 0;
  }
`

const Frame = styled(Ink)`
  visibility: hidden;
`
