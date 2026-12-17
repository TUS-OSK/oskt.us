import styled from '@emotion/styled'
import { ReactNode } from 'react'
import { color, font, mq, size, space, width } from 'src/design/tokens'

/** ページ幅の箱。narrow は本文1カラムの幅 */
export const Container = styled.div<{ narrow?: boolean }>`
  box-sizing: border-box;
  max-width: ${(p) => (p.narrow ? `calc(${width.prose} + 48px)` : width.page)};
  margin: 0 auto;
  padding: 0 ${space.md};
`

interface PageHeaderProps {
  /** 以前の英字の小見出し。2026-12 から表示しない */
  label?: string
  title: string
  lead?: ReactNode
  narrow?: boolean
}

/** 下層ページの冒頭。見出しとリード文 */
export function PageHeader({ title, lead, narrow }: PageHeaderProps) {
  return (
    <HeaderBox>
      <Container narrow={narrow}>
        <Title>{title}</Title>
        {lead && <Lead>{lead}</Lead>}
      </Container>
    </HeaderBox>
  )
}

const HeaderBox = styled.div`
  padding: ${space.xxl} 0 ${space.xl};
  border-bottom: solid 1px ${color.line};

  ${mq.sp} {
    padding: ${space.xl} 0 ${space.lg};
  }
`

export const Label = styled.p`
  margin: 0 0 ${space.sm};
  font-family: ${font.label};
  font-size: ${size.xs};
  color: ${color.accent};
`

const Title = styled.h1`
  margin: 0;
  font-family: ${font.serif};
  font-weight: 600;
  font-size: ${size.xxl};
  line-height: 1.3;
`

const Lead = styled.p`
  margin: ${space.md} 0 0;
  max-width: 40em;
  color: ${color.inkMuted};
  font-size: ${size.md};
  line-height: 2;
`

interface SectionProps {
  label?: string
  title?: string
  lead?: ReactNode
  children: ReactNode
  narrow?: boolean
  id?: string
  /** 一段明るい面にする */
  tone?: 'base' | 'surface'
}

/** ページ内の1区画。見出しと中身 */
export function Section({ title, lead, children, narrow, id, tone = 'base' }: SectionProps) {
  return (
    <SectionBox id={id} data-tone={tone} aria-labelledby={title && id ? `${id}-title` : undefined}>
      <Container narrow={narrow}>
        {title && (
          <SectionHead>
            {title && <SectionTitle id={id ? `${id}-title` : undefined}>{title}</SectionTitle>}
            {lead && <SectionLead>{lead}</SectionLead>}
          </SectionHead>
        )}
        {children}
      </Container>
    </SectionBox>
  )
}

const SectionBox = styled.section`
  padding: ${space.xl} 0;
  &[data-tone='surface'] {
    background: ${color.surface};
    border-top: solid 1px ${color.line};
    border-bottom: solid 1px ${color.line};
  }
  ${mq.sp} {
    padding: ${space.lg} 0;
  }
`

const SectionHead = styled.div`
  margin-bottom: ${space.lg};
`

export const SectionTitle = styled.h2`
  margin: 0;
  font-family: ${font.serif};
  font-weight: 600;
  font-size: ${size.xl};
  line-height: 1.4;
`

const SectionLead = styled.p`
  margin: ${space.sm} 0 0;
  max-width: 40em;
  color: ${color.inkMuted};
  line-height: 2;
`

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`
