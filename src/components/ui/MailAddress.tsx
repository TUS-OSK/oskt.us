import { useEffect, useState } from 'react'
import contact from 'src/data/contact'

// メールアドレスを、ページを開いたあと(ブラウザの中)で組み立てて表示する。
// 書き出した HTML にはアドレスが入らないので、HTML から「…@…」を拾う収集ツールには見つからない。
// 人が見る分には、今までどおりクリックでメールを書ける。
export default function MailAddress() {
  const [address, setAddress] = useState<string | null>(null)
  useEffect(() => {
    setAddress([contact.mailUser, contact.mailDomain].join(String.fromCharCode(64)))
  }, [])
  if (!address) return <span>(メールアドレスを読み込み中…)</span>
  return <a href={`mailto:${address}`}>{address}</a>
}
