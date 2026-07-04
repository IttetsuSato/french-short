# french-short

フランス語ショート動画を **Remotion + ElevenLabs** で量産するプロジェクトです。  
台本は JSON 形式で、セリフ・BGM・効果音の重なりをイベント参照で表現します。

## セットアップ

```bash
npm install
cp .env.example .env
# .env に ElevenLabs の API キーと話者ごとの Voice ID を設定
```

## 開発

Remotion Studio でプレビュー（1080×1920 縦型）:

```bash
npm run dev
```

## 音声生成

JSON 台本の `speech` イベントから ElevenLabs で MP3 を生成:

```bash
npm run generate:voiceover
# または任意の JSON を指定
npm run generate:voiceover -- data/my-script.json
```

生成物:

- `public/voiceover/*.mp3` — セリフごとの音声（ファイル名はイベント ID）
- `public/voiceover/manifest.json` — メタデータ
- `src/data/voiceover-manifest.ts` — Remotion 用（自動生成）



## レンダリング

```bash
npm run render
```

出力: `out/french-short.mp4`

## 台本形式（JSON）

台本制作時は、この README を参照してください。  
LLM には秒数を書かせず、イベント同士の関係（`start.ref`）だけを出力させます。セリフの実際の長さは `generate:voiceover` 後に Remotion が音声から解決します。

### 全体構造


| プロパティ     | 説明                    |
| --------- | --------------------- |
| `version` | フォーマットのバージョン（現在は `1`） |
| `events`  | イベント一覧                |




### Event 共通プロパティ


| プロパティ   | 説明                       |
| ------- | ------------------------ |
| `id`    | イベント ID（一意）              |
| `type`  | `speech` / `bgm` / `sfx` |
| `start` | 開始位置（参照 + 任意の `offset`）  |




### `speech`


| プロパティ     | 説明                           |
| --------- | ---------------------------- |
| `speaker` | 話者 ID（`alice` / `patchouli`） |
| `text`    | 読み上げテキスト                     |




### `bgm` / `sfx`


| プロパティ  | 説明                                    |
| ------ | ------------------------------------- |
| `file` | `public/` 以下の相対パス（例: `sfx/right.mp3`） |




### `start`（開始位置）

秒数ではなく参照で指定します。


| `ref` の値          | 意味          |
| ----------------- | ----------- |
| `video.start`     | 動画の先頭       |
| `<eventId>.start` | 指定イベントの開始時刻 |
| `<eventId>.end`   | 指定イベントの終了時刻 |


`offset`（秒）で前後にずらせます。効果音をセリフと重ねるときに使います。

### 使用できる音声ファイル

`file` には `public/` からの相対パスを書きます。


| ファイル名              | パス                            | 説明      |
| ------------------ | ----------------------------- | ------- |
| `announcement.mp3` | `public/sfx/announcement.mp3` | ファンファーレ |
| `right.mp3`        | `public/sfx/right.mp3`        | 正解音     |
| `bomb2.mp3`        | `public/sfx/bomb2.mp3`        | 爆音      |
| `main.mp3`         | `public/bgm/main.mp3`         | BGM     |


台本では `sfx/announcement.mp3` のように `public/` を除いたパスを指定します。  
定数として `src/lib/constants.ts` の `AUDIO_ASSETS` にも同じパスが定義されています。

### 話者


| `speaker`   | 表示名   |
| ----------- | ----- |
| `alice`     | アリス   |
| `patchouli` | パチュリー |


字幕の言語（フランス語 / 日本語）はテキストから自動判定します。

### 例

```json
{
  "version": 1,
  "events": [
    {
      "id": "bgm_main",
      "type": "bgm",
      "file": "bgm/main.mp3",
      "start": {"ref": "video.start"}
    },
    {
      "id": "speech_intro",
      "type": "speech",
      "speaker": "alice",
      "text": "Quelle taille, s'il vous plaît ?",
      "start": {"ref": "video.start"}
    },
    {
      "id": "speech_ja",
      "type": "speech",
      "speaker": "alice",
      "text": "サイズはどうしますか？",
      "start": {"ref": "speech_intro.end"}
    },
    {
      "id": "ding",
      "type": "sfx",
      "file": "sfx/right.mp3",
      "start": {"ref": "speech_intro.start", "offset": 0.2}
    }
  ]
}
```

この例では:

- BGM と最初のセリフは動画開始と同時
- 2 つ目のセリフは 1 つ目の終了後に開始
- 効果音は 1 つ目のセリフ開始から 0.2 秒後（重なり再生）



### LLM 向けルール

- 秒数は出力しない
- セリフの長さは推測しない
- すべてを `events` として出力する
- イベント同士の関係は `start.ref` で表現する
- 並列な演出は独立したイベントとして出力する



## プロジェクト構成

```
data/
  sample.json                   # サンプル台本
src/
  compositions/FrenchShort.tsx  # メインコンポジション
  components/                   # 字幕・立ち絵
  data/sample-script.ts         # プレビュー用台本読み込み
  lib/
    parse-script.ts             # JSON パーサー
    resolve-timeline.ts         # タイムライン解決
    constants.ts                  # 定数・音声アセットパス
scripts/
  generate-voiceover.ts         # ElevenLabs 音声生成
public/
  voiceover/                    # 生成された MP3
  sfx/                          # 効果音 MP3
  bgm/                          # BGM MP3
```



## 今後の拡張

- [ ] 立ち絵 PNG を `public/assets/characters/` に配置
- [x] 効果音のタイムライン再生
- [x] BGM トラック
- [ ] 口パク（`visualizeAudio` ベース）
- [ ] Notion / LLM からの JSON 自動取り込み



## 参考

- [Remotion 公式ドキュメント](https://www.remotion.dev/docs/)
- [Notion: Video Script JSON Format](https://app.notion.com/p/393c4e7cf5958071babce8742f3673c6)
- [Notion: ショート作成の流れ](https://app.notion.com/p/35fc4e7cf595800db79ed950b2b5b545)

