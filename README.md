# envelope — 封筒宛名印刷ツール（フォーク）

宛先・送り主・用紙サイズを **URL パラメータ**で指定して、封筒（長形3号など）に直接印刷するための単一HTMLツール。
開いた瞬間にプレビューが完成し、「印刷」ボタンで `window.print()` を呼ぶ。

- 配信: Cloudflare Pages
- 想定URL: `https://envelope.chrogo.co.jp/`
- 外部依存なし・オフライン動作（`file://` でも動く）

## 元ツール

- 元ツール: https://misohena.github.io/js_envelope_print/envelope.html
- 元リポジトリ: https://github.com/misohena/js_envelope_print
- ライセンス: MIT License, Copyright (c) 2014 AKIYAMA Kouhei

縦書き・郵便番号1桁分割・縦中横のロジックは元実装をそのまま流用しています。

## 使い方

`index.html` を開き、URL にパラメータを付けて宛先・送り主を指定する。

```
https://envelope.chrogo.co.jp/?to_postcode=1358071&to_nameOrg=日本年金機構　東京広域事務センター&from_postcode=1650026&from_address=東京都中野区新井2-4-6-21&from_nameOrg=くろご株式会社&from_nameTitle=代表取締役&from_name=小田島　悠&paper=長形3号
```

### URLパラメータ

| パラメータ | 意味 |
|---|---|
| `to_postcode` / `from_postcode` | 郵便番号（ハイフンなし7桁） |
| `to_address` / `from_address` | 住所 |
| `to_nameOrg` / `from_nameOrg` | 組織名 |
| `to_nameTitle` / `from_nameTitle` | 肩書 |
| `to_name` / `from_name` | 個人名 |
| `paper` | 用紙（`長形3号` / `角形2号` など）。既定は長形3号（120×235mm） |

- 改行は `%0A`、全角スペースは URL エンコード推奨。
- パラメータを付けなければ空欄で開く（個人情報はHTMLに埋め込まれていない）。
- 画面の「この内容のURLを作る」ボタンで、現在の入力からパラメータ付きURLを生成・コピーできる。

## 印刷

ブラウザの「印刷」→ 用紙サイズを封筒に合わせる（既定は長形3号）。表（宛先）→裏（送り主）の2ページで出力される。

## 個人情報の扱い

個人情報（住所・氏名）はHTMLに含めない。URLパラメータで渡す。
**URLそのものが個人情報を含む**ため、共有・ブックマーク時は取り扱いに注意すること。
