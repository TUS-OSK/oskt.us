import styled from '@emotion/styled'
import { ReactNode, useEffect, useState } from 'react'
import { type Photo } from 'src/data/photos'
import { TEAMS, teamPath } from 'src/data/teams'
import { color, ease, mq, size, width } from 'src/design/tokens'
import { withBasePath } from 'src/utils/basePath'
import { StyledLink } from 'src/utils/next/elements'

interface Props {
  /** 1枚目(墨のアニメーションと班の言葉) */
  first: ReactNode
  photos: Photo[]
}

// 1枚目はアニメーションが一巡するくらい長めに見せ、写真は短めに送る
const FIRST_MS = 20000
const PHOTO_MS = 6000

const teamOf = (id: string) => TEAMS.find((t) => t.id === id)

// トップのスライド。墨のアニメーションも活動写真と同じ「1枚」として扱う。
// 全部のスライドを重ねておき、表示中のものだけ見せる(アニメーションを毎回作り直さないため)。
// マウスを乗せる・フォーカスすると止まり、動きを減らす設定の人には自動で送らない
export default function TopSlider({ first, photos }: Props) {
  const count = photos.length + 1
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setTimeout(
      () => {
        if (!document.hidden) setIndex((i) => (i + 1) % count)
      },
      index === 0 ? FIRST_MS : PHOTO_MS,
    )
    return () => window.clearTimeout(id)
  }, [index, paused, count])

  const go = (i: number) => setIndex((i + count) % count)

  return (
    <Wrap>
      <Frame
        aria-roledescription="スライド"
        aria-label="応用数学研究部の紹介と活動の様子"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <Slide data-active={index === 0} aria-hidden={index !== 0}>
          {first}
        </Slide>
        {photos.map((p, i) => {
          const team = teamOf(p.team)
          const active = index === i + 1
          return (
            <Slide key={p.src} data-active={active} aria-hidden={!active}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={withBasePath(p.src)} alt={p.alt} loading="lazy" decoding="async" />
              {team && (
                <Caption href={teamPath(team)} tabIndex={active ? undefined : -1}>
                  {team.name} →
                </Caption>
              )}
            </Slide>
          )
        })}
        <Nav type="button" data-side="prev" aria-label="前へ" onClick={() => go(index - 1)}>
          ‹
        </Nav>
        <Nav type="button" data-side="next" aria-label="次へ" onClick={() => go(index + 1)}>
          ›
        </Nav>
      </Frame>
      <Dots>
        {Array.from({ length: count }, (_, i) => (
          <Dot
            key={i}
            type="button"
            aria-label={`${i + 1}枚目`}
            aria-current={i === index}
            onClick={() => go(i)}
          />
        ))}
      </Dots>
    </Wrap>
  )
}

const Wrap = styled.div`
  box-sizing: border-box;
  max-width: ${width.page};
  margin: 0 auto;
  padding: 24px 24px 0;
  ${mq.sp} {
    padding: 0;
  }
`

const Frame = styled.div`
  position: relative;
  height: clamp(440px, 52vw, 600px);
  overflow: hidden;
  background: #0d0d12;
  ${mq.sp} {
    height: 560px;
  }
`

const Slide = styled.div`
  position: absolute;
  inset: 0;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.6s ${ease},
    visibility 0s linear 0.6s;
  &[data-active='true'] {
    opacity: 1;
    visibility: visible;
    transition: opacity 0.6s ${ease};
  }
  & > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`

const Caption = styled(StyledLink)`
  position: absolute;
  left: 16px;
  bottom: 16px;
  padding: 6px 12px;
  font-size: ${size.sm};
  color: ${color.ink};
  background: rgba(13, 13, 18, 0.75);
  &:hover {
    color: ${color.accent};
  }
`

const Nav = styled.button`
  position: absolute;
  z-index: 3;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 56px;
  font-size: 28px;
  line-height: 1;
  color: rgba(255, 255, 255, 0.8);
  background: rgba(13, 13, 18, 0.4);
  border: none;
  cursor: pointer;
  &[data-side='prev'] {
    left: 0;
  }
  &[data-side='next'] {
    right: 0;
  }
  &:hover {
    background: rgba(13, 13, 18, 0.7);
  }
`

const Dots = styled.div`
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 12px 0 0;
`

const Dot = styled.button`
  width: 8px;
  height: 8px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: ${color.lineStrong};
  cursor: pointer;
  &[aria-current='true'] {
    background: ${color.ink};
  }
`
