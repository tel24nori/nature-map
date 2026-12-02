# 自然界隈マップ（単独版PWA）

Museの外で動く独立したWebアプリ（PWA）版です。ビルド不要で、静的ホスティングにフォルダごと置くだけで動きます。将来CapacitorでラップしてiOS/Androidアプリ化する前提の構成です。

## ファイル構成

| ファイル | 役割 |
|---|---|
| `index.html` | アプリ本体（画面・ロジックすべて入り） |
| `manifest.webmanifest` | PWAマニフェスト（名前・アイコン・standalone表示） |
| `sw.js` | Service Worker（アプリ本体をキャッシュしオフライン起動に対応） |
| `icons/` | アプリアイコン（192/512/maskable/apple-touch） |
| `lib/` | 同梱Leaflet（leaflet.js / leaflet.css / images） |
| `README.md` | このファイル |

地図はLeaflet + OpenStreetMapタイルを使用しています。Leaflet本体（JS/CSS/画像）は `lib/` に同梱しているため、CDNに依存せずオフラインでもアプリが起動します（地図タイルのみオンライン時に取得）。

## 機能

- 全体マップ：画面いっぱいの対話式地図、ドラッグ・ピンチズーム、スポットピン表示、ピンタップでポップアップカード
- スポット検索・リスト：キーワード検索、カテゴリ（高原／夜景／その他）・府県の絞り込み
- 現在地：Geolocation APIで現在地マーカー表示、スポットまでの距離表示、「近い順」ソート
- お気に入り：★で登録、カテゴリチップで絞り込み表示
- スポット詳細：写真ギャラリー（最大4枚、横スワイプ＋枚数表示）、駐車場・料金・見頃・メモ、Googleマップへのルートリンク
- 共有：詳細画面の「共有」からWeb Share API（未対応環境ではクリップボードにコピー）
- スポットの追加・編集・削除：この端末のlocalStorageに保存。写真は最大1024pxに縮小して保存。座標はフォーム入力／地図で選ぶ／現在地を使う／Googleマップで調べるリンクから設定可能
- オフライン対応：Service Workerがアプリ本体をキャッシュ（地図タイルはオンライン時のみ）
- 初期データ：砥峰高原・曽爾高原の2件をプリセット（編集・削除可能）

## ローカルでの動かし方

Service Workerと現在地は `localhost` か `https` でないと動きません。

```bash
cd ~/workspace/nature-map-app
python3 -m http.server 8000
# ブラウザで http://localhost:8000 を開く
```

公開する場合は、フォルダ一式をHTTPS対応の静的ホスティング（Cloudflare Pages、Netlify、GitHub Pages等）にアップロードしてください。

## ホーム画面への追加

- iPhone（Safari）：共有ボタン →「ホーム画面に追加」
- Android（Chrome）：メニュー →「アプリをインストール」／「ホーム画面に追加」

## Capacitorでアプリ化する手順（概要）

前提：Mac + Xcode（iOS）、Node.js。**Apple Developer Programの登録（年99ドル）は、TestFlight配布やApp Store申請の直前で必要**で、開発・実機確認の段階では不要です。

```bash
# 1. プロジェクト用フォルダでCapacitorを初期化
npm init -y
npm install @capacitor/core @capacitor/cli
npx cap init ShizenMap jp.example.shizenmap --web-dir=.

# 2. このフォルダの中身（index.html等）を webDir に配置して同期
npx cap add ios
npx cap sync

# 3. Xcodeで開いて署名・実機確認
npx cap open ios
```

アプリ化の際の注意：

- Appleの審査では「Webサイトを表示するだけのアプリ」はリジェクト対象（ガイドライン4.2）。本アプリは現在地・距離表示、オフライン動作、端末内データ保存などネイティブ寄りの機能を備えていますが、申請時はそれらを審査ノートで明示してください。
- 位置情報の利用目的文（NSLocationWhenInUseUsageDescription）の設定が必要です。
- データは端末内localStorage保存のため、アプリ化してもデータは端末ごとに保持されます（アカウント同期はありません）。

## 今後の拡張候補

- スポットデータのクラウド同期（アカウントをまたいで使えるように）
- 「昼は高原→夜は夜景」のコース提案機能
- ユーザー投稿・レビュー機能
- プッシュ通知（見頃シーズンのお知らせ）
- 地図タイルのオフラインキャッシュ（エリア限定ダウンロード）
- App Store申請：開発者登録 → App Store Connectでアプリ情報・スクリーンショット・プライバシーポリシーURLを用意 → 審査提出
