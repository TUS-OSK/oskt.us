import styled from '@emotion/styled'
import type { ClubInfo, FlowItem } from 'api/club'
import { compareDesc } from 'date-fns'
import { PageHead } from 'src/components/Head'
import { FactList, WeekTable, NewsList, type NewsItem, TeamGrid, YearFlow } from 'src/components/ui/blocks'
import { Container, Section } from 'src/components/ui/layout'
import LinkButton, { ButtonRow } from 'src/components/ui/LinkButton'
import SiteShell from 'src/components/ui/SiteShell'
import { TEAMS } from 'src/data/teams'
import { color, font, mq, size, space } from 'src/design/tokens'
import Banner from './HeroView/Banner'
import OrganizationJsonLd from './OrganizationJsonLd'
import PhotoBreak from './PhotoBreak'
import TopSlider, { UNUSED_PHOTOS as P } from './TopSlider'

interface Props {
  club: ClubInfo
  flow: FlowItem[]
  news: NewsItem[]
}

export default function Home({ club, flow, news }: Props) {
  const latest = [...news].sort((a, b) => compareDesc(a.date, b.date)).slice(0, 5)
  return (
    <>
      <PageHead />
      <OrganizationJsonLd />
      <SiteShell>
        <TopSlider />

        <Intro aria-labelledby="intro-title">
          <IntroGrid>
            <div>
              <IntroTitle id="intro-title">
                数学とコードを、
                <br />
                いっしょに楽しもう。
              </IntroTitle>
              <IntroText>{club.caption}</IntroText>
              <ButtonRow>
                <LinkButton href="/about">応数研とは</LinkButton>
                <LinkButton href="/teams" variant="secondary">
                  班とプロジェクト
                </LinkButton>
              </ButtonRow>
            </div>
            {/* 書の「応用数学研究部」は、紹介文の横にそっと置く */}
            <InkBox>
              <Banner layer="ink" mode="seigaiha" />
            </InkBox>
          </IntroGrid>
        </Intro>
        <PhotoBreak photo={P[0]} side="right" />

        <Section id="facts" label="Basics" title="はじめての方へ" tone="surface">
          <FactList facts={club.facts} extra={{ 活動日: <WeekTable /> }} />
        </Section>

        <PhotoBreak photo={P[1]} side="left" />

        <Section
          id="teams"
          label="Teams"
          title="班とプロジェクト"
          lead="気になる班から、のぞいてみてくださいね。いくつ掛け持ちしても、新しく始めても大丈夫です！"
        >
          <TeamGrid teams={TEAMS} />
        </Section>

        <PhotoBreak photo={P[2]} side="right" />

        <Section id="flow" label="Every year" title="1年の流れ" narrow>
          <YearFlow items={flow} />
          <ButtonRow style={{ marginTop: 24 }}>
            <LinkButton href="/schedule" variant="text">
              年間スケジュール
            </LinkButton>
          </ButtonRow>
        </Section>

        <PhotoBreak photo={P[3]} side="left" />

        <Section id="news" label="News" title="お知らせ" narrow>
          <NewsList items={latest} />
          <ButtonRow style={{ marginTop: 24 }}>
            <LinkButton href="/news" variant="text">
              ニュースをすべて見る
            </LinkButton>
          </ButtonRow>
        </Section>

        <PhotoBreak photo={P[4]} side="right" />
        {P.slice(5).map((p, i) => (
          <PhotoBreak key={p.src} photo={p} side={i % 2 ? 'right' : 'left'} />
        ))}

        <Join aria-labelledby="join-title">
          <Container narrow>
            <JoinTitle id="join-title">
              見学は、
              <br />
              いつでも気軽にどうぞ。
            </JoinTitle>
            <JoinText>
              Discord
              サーバーに入るだけで見学できます。勉強会の様子を見たり、気になることを部員に聞いたりできます。入部するかどうかは、そのあとゆっくり決めてくださいね。
            </JoinText>
            <ButtonRow>
              <LinkButton href="/pay">入部・見学</LinkButton>
              <LinkButton href="/faq" variant="secondary">
                よくある質問
              </LinkButton>
            </ButtonRow>
          </Container>
        </Join>
      </SiteShell>
    </>
  )
}

const Intro = styled.section`
  padding: ${space.lg} 0 ${space.xl};
  ${mq.sp} {
    padding: ${space.xl} 0 ${space.lg};
  }
`

const IntroGrid = styled(Container)`
  position: relative;
  display: grid;
  grid-template-columns: 1fr 260px;
  align-items: center;
  gap: ${space.lg};
  ${mq.sp} {
    grid-template-columns: 1fr;
    gap: ${space.md};
  }
`

const InkBox = styled.div`
  position: relative;
  height: 300px;
  /* スマホでは見出しの右上に小さく添える */
  ${mq.sp} {
    position: absolute;
    top: -8px;
    right: 12px;
    width: 96px;
    height: 140px;
  }
`

const IntroTitle = styled.h2`
  margin: 0 0 ${space.md};
  font-family: ${font.serif};
  font-weight: 600;
  font-size: ${size.xl};
  ${mq.sp} {
    padding-right: 100px;
    min-height: 140px;
  }
  line-height: 1.4;
`

const IntroText = styled.p`
  margin: 0 0 ${space.lg};
  max-width: 40em;
  color: ${color.inkMuted};
  line-height: 2.1;
`

const Join = styled.section`
  padding: ${space.xxl} 0;
  text-align: left;
  border-top: solid 1px ${color.line};
`

const JoinTitle = styled.h2`
  margin: 0 0 ${space.sm};
  font-family: ${font.serif};
  font-weight: 600;
  font-size: ${size.xl};
`

const JoinText = styled.p`
  margin: 0 0 ${space.lg};
  color: ${color.inkMuted};
  line-height: 2;
`
