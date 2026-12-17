import contact from '_configs/contact.json'

// 部室・X・メールアドレス。フッターとご連絡ページで使う。
// メールアドレスは、HTML や JS から「…@…」の形で拾われないように、
// アカウント名(mailUser)とドメイン(mailDomain)に分けて書いておき、
// 画面を開いたあとに MailAddress(src/components/ui/MailAddress.tsx)で組み立てて表示する。
export default contact as { clubroom: string; twitterId: string; mailUser: string; mailDomain: string }
