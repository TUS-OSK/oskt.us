import { fontSettings } from 'src/utils/fonts'
import { css, Global } from '@emotion/react'
import type { AppProps } from 'next/app'

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Global
        styles={css`
          ${fontSettings()}
          body {
            font-family: 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', '游ゴシック体', 'Yu Gothic', YuGothic,
              'メイリオ', Meiryo, Osaka, sans-serif;
          }
          // NOTE: 初期スタイルの上書き
          body {
            margin: 0;
          }
        `}
      />
      <Component {...pageProps} />
    </>
  )
}

export default MyApp
