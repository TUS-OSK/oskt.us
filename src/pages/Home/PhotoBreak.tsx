import styled from '@emotion/styled'
import { type Photo } from 'src/data/photos'
import { TEAMS, teamPath } from 'src/data/teams'
import { color, mq, size, space } from 'src/design/tokens'
import { Container } from 'src/components/ui/layout'
import { withBasePath } from 'src/utils/basePath'
import { StyledLink } from 'src/utils/next/elements'

// 区画と区画のあいだに挟む活動写真。左右に寄せる位置を交互に変えて、並びが単調にならないようにする
export default function PhotoBreak({ photo, side }: { photo?: Photo; side: 'left' | 'right' }) {
  if (!photo) return null
  const team = TEAMS.find((t) => t.id === photo.team)
  return (
    <Container>
      <Figure data-side={side}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={withBasePath(photo.src)}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          decoding="async"
        />
        {team && (
          <figcaption>
            <StyledLink href={teamPath(team)}>{team.name}の活動 →</StyledLink>
          </figcaption>
        )}
      </Figure>
    </Container>
  )
}

const Figure = styled.figure`
  margin: ${space.lg} 0;
  width: 62%;
  &[data-side='right'] {
    margin-left: auto;
  }
  ${mq.sp} {
    width: 100%;
    margin: ${space.md} 0;
  }
  img {
    display: block;
    width: 100%;
    height: auto;
    max-height: 440px;
    object-fit: cover;
  }
  figcaption {
    margin-top: ${space.xs};
    font-size: ${size.sm};
    a {
      color: ${color.inkMuted};
      &:hover {
        color: ${color.accent};
      }
    }
  }
`
