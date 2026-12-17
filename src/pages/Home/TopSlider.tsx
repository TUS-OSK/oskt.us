import styled from '@emotion/styled'
import { useEffect, useState } from 'react'
import { PHOTOS, photosOf } from 'src/data/photos'
import { teamPath, TEAMS as ALL_TEAMS } from 'src/data/teams'
import { color, ease, mq, size, width } from 'src/design/tokens'
import { withBasePath } from 'src/utils/basePath'
import { StyledLink } from 'src/utils/next/elements'
import { pageTo } from 'src/utils/urls'
import Banner from './HeroView/Banner'
import { type BackgroundMode, INTRO, TEAMS } from './HeroView/teams'

// トップのスライド。1枚目は部全体、2枚目からは班ごとの「表紙」(班の名前・短い言葉・問いかけ・写真)。
// 背景には、いま見せている班の応用数学のモチーフ(勾配降下法・ラングトンのアリ…)を描く。
// マウスを乗せる・フォーカスすると止まり、動きを減らす設定の人には自動で送らない

interface SlideData {
  name: string
  phrase: string
  question: string
  mode: BackgroundMode
  href: string
  more: string
  photo?: { src: string; alt: string }
}

const SLIDES: SlideData[] = [
  { ...INTRO, mode: 'seigaiha', href: pageTo('about'), more: '応数研について' },
  ...TEAMS.map((t, i) => {
    const team = ALL_TEAMS[i]
    const photo = photosOf(team.id)[0]
    return {
      name: t.name,
      phrase: t.phrase,
      question: t.question,
      mode: t.mode,
      href: teamPath(team),
      more: `${t.name}について`,
      ...(photo ? { photo: { src: photo.src, alt: photo.alt } } : {}),
    }
  }),
]

/** スライドで使わなかった写真(トップの下の方に散らして置く) */
export const UNUSED_PHOTOS = PHOTOS.filter((p) => !SLIDES.some((s) => s.photo?.src === p.src))

const INTERVAL_MS = 7000

export default function TopSlider() {
  const count = SLIDES.length
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setTimeout(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count)
    }, INTERVAL_MS)
    return () => window.clearTimeout(id)
  }, [index, paused, count])

  const go = (i: number) => setIndex((i + count) % count)

  return (
    <Wrap>
      <VisuallyHidden as="h1">東京理科大学 応用数学研究部</VisuallyHidden>
      <Frame
        aria-roledescription="スライド"
        aria-label="部と班の紹介"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <Banner layer="background" mode={SLIDES[index].mode} />
        {SLIDES.map((s, i) => {
          const active = i === index
          return (
            <Slide key={s.name} data-active={active} aria-hidden={!active}>
              <Copy>
                <Name>{s.name}</Name>
                <Phrase>{s.phrase}</Phrase>
                <Question>{s.question}</Question>
                <More href={s.href} tabIndex={active ? undefined : -1}>
                  {s.more}詳しくみる
                </More>
              </Copy>
              {s.photo && (
                <PhotoBox>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={withBasePath(s.photo.src)} alt={s.photo.alt} loading="lazy" decoding="async" />
                </PhotoBox>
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
        {SLIDES.map((s, i) => (
          <Dot key={s.name} type="button" aria-label={s.name} aria-current={i === index} onClick={() => go(i)} />
        ))}
      </Dots>
    </Wrap>
  )
}

const WHITE = 'rgba(255, 255, 255, 0.92)'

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
  height: clamp(420px, 46vw, 540px);
  overflow: hidden;
  background: #0d0d12;
  ${mq.sp} {
    height: 560px;
  }
`

const Slide = styled.div`
  position: absolute;
  z-index: 2;
  inset: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 40px;
  padding: 0 72px;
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
  ${mq.sp} {
    grid-template-columns: 1fr;
    grid-template-rows: 1fr auto;
    align-items: end;
    gap: 20px;
    padding: 20px 20px 28px;
  }
`

const Copy = styled.div`
  color: ${WHITE};
  ${mq.sp} {
    order: 2;
  }
`

const Name = styled.p`
  margin: 0 0 8px;
  font-size: ${size.sm};
  color: ${color.accent};
`

const Phrase = styled.p`
  margin: 0 0 12px;
  font-size: clamp(24px, 2.6vw, 34px);
  font-weight: 600;
  line-height: 1.4;
`

const Question = styled.p`
  margin: 0 0 24px;
  font-size: 15px;
  line-height: 1.8;
  color: rgba(255, 255, 255, 0.78);
  ${mq.sp} {
    font-size: 14px;
    margin-bottom: 16px;
  }
`

const More = styled(StyledLink)`
  display: inline-block;
  padding: 10px 24px;
  font-size: 14px;
  color: #0d0d12;
  background: ${WHITE};
  &:hover {
    background: ${color.accent};
  }
`

const PhotoBox = styled.div`
  height: 72%;
  ${mq.sp} {
    order: 1;
    height: 100%;
    min-height: 0;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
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
  ${mq.sp} {
    top: 30%;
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

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`
