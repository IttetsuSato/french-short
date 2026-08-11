# french-short

フランス語ショート動画を **Remotion + ElevenLabs** で量産するプロジェクトです。  
台本は JSON 形式で、セリフ・字幕・BGM・効果音の重なりをイベント参照で表現します。

## セットアップ

```bash
npm install
cp .env.example .env
# .env に ElevenLabs の API キーと話者ごとの Voice ID を設定
```

## 音声生成

JSON 台本の `speech` イベントから ElevenLabs で MP3 を生成:

```bash
npm run generate:voiceover
# または任意の JSON を指定
npm run generate:voiceover -- scripts/my-script.json
```

生成先（同じ id で揃う）:

- `scripts/sample.json` → `manifest/sample.json` + `public/voiceover/sample/*.mp3`（固定）
- それ以外 → `manifest/<YYYYMMDD-HHmmss>.json` + `public/voiceover/<YYYYMMDD-HHmmss>/*.mp3`

- `manifest/<id>.json` — メタデータ + 生成時の台本スナップショット（`script`。speech に `audioFile` 付き）
- `public/voiceover/<id>/*.mp3` — セリフごとの音声（ファイル名はイベント ID）

同一 generate 内で `speaker` + `text` が同じものは API を 1 回だけ呼び、各イベント ID の MP3 に書き出します。

## 開発

Remotion Studio でプレビュー（1080×1920 縦型）。使う manifest は `--manifest=<id>` で指定（省略時は `sample`）:

```bash
npm run dev
npm run dev -- --manifest=sample
npm run dev -- --manifest=20260809-040046
```

Studio で scrub が重いときは `.env` の `ENABLE_BGM` を省略（Studio デフォルトオフ）か `false` にする。`npm run render` は env に関係なく常に BGM オン。セーフエリアガイドは `SHOW_SAFE_AREA_GUIDE=true`。

## レンダリング

```bash
npm run render
npm run render -- --manifest=20260809-040046
```

出力: `out/<manifest-id>.mp4`（例: `out/20260810-213457.mp4`）

## キャラクター素材の抽出

PSD（ゆっくり立ち絵）からパーツ PNG を書き出します:

```bash
npm run extract:characters
```

前提: `public/assets/characters/` に `アリスゆっくり.psd` / `パチュリーゆっくり.psd` を配置。

生成物:

- `public/assets/characters/alice/` — パーツ PNG・`default.png`・`manifest.json`
- `public/assets/characters/patchouli/` — 同上

## 台本形式（JSON）

台本制作時は、この README を参照してください。  
LLM には秒数を書かせず、イベント同士の関係（`start.ref` / 字幕は `end.ref` も）だけを出力させます。セリフの実際の長さは `generate:voiceover` 後に Remotion が音声から解決します。

### 全体構造

| プロパティ | 説明 |
| --- | --- |
| `version` | フォーマットのバージョン（現在は `1`） |
| `events` | イベント一覧 |

### Event 共通プロパティ

| プロパティ | 説明 |
| --- | --- |
| `id` | イベント ID（一意） |
| `type` | `speech` / `subtitle` / `bgm` / `sfx` |
| `start` | 開始位置（参照 + 任意の `offset`） |

### `speech`

読み上げ用。画面字幕は出しません（字幕は `subtitle` で別指定）。

| プロパティ | 説明 |
| --- | --- |
| `speaker` | 話者 ID（`alice` / `patchouli`） |
| `text` | 読み上げテキスト |
| `expression` | （任意）表情 ID。省略時はキャラのデフォルト |

### `subtitle`

画面に出す字幕。表示区間は `start` と `end` の両方で指定します。

| プロパティ | 説明 |
| --- | --- |
| `variant` | 見た目の種類（`question` / `question_anchor` / `answer`） |
| `text` | 表示テキスト |
| `end` | 終了位置（参照 + 任意の `offset`）。形式は `start` と同じ |

#### `variant`

| `variant` | 見た目 |
| --- | --- |
| `question` | 画面上半分の大きな白いボックスに黒文字（質問の紹介） |
| `question_anchor` | 右上の小さな白いボックスに黒文字（お題として常時表示）。文言は `フランス語 /\n日本語` 形式 |
| `answer` | 画面上半分の大きな黒いボックスに白文字 |

### `expression`（表情）

| `expression` | 説明 |
| --- | --- |
| `default` | キャラ固有の既定表情 |
| `jito` | ジト目 |
| `smile` | 笑顔 |
| `angry` | 怒り |
| `surprised` | 驚き |
| `sad` | 悲しみ |
| `smug` | ニヤつき |

### `bgm` / `sfx`

| プロパティ | 説明 |
| --- | --- |
| `file` | `public/` 以下の相対パス（例: `sfx/right.mp3`） |

### `start` / `end`（時刻参照）

秒数ではなく参照で指定します。`end` は `subtitle` でのみ必須です。

| `ref` の値 | 意味 |
| --- | --- |
| `video.start` | 動画の先頭 |
| `<eventId>.start` | 指定イベントの開始時刻 |
| `<eventId>.end` | 指定イベントの終了時刻 |

`offset`（秒）で前後にずらせます。効果音をセリフと重ねるときや、字幕の表示区間を微調整するときに使います。

### 使用できる音声ファイル

`file` には `public/` からの相対パスを書きます（日本語ファイル名もそのまま指定可。`encodeURI` は不要）。

#### SFX（`public/sfx/`）

| ファイル名 | 台本での `file` | 説明 |
| --- | --- | --- |
| `announcement.mp3` | `sfx/announcement.mp3` | ファンファーレ |
| `right.mp3` | `sfx/right.mp3` | 正解音 |
| `bomb2.mp3` | `sfx/bomb2.mp3` | 爆音 |
| `「わぁーーっ♪」.mp3` | `sfx/「わぁーーっ♪」.mp3` | わぁーという声 |
| `ジャジャーン.mp3` | `sfx/ジャジャーン.mp3` | ジャジャーン |
| `ジャン！.mp3` | `sfx/ジャン！.mp3` | ジャン |
| `ドンドンパフパフ.mp3` | `sfx/ドンドンパフパフ.mp3` | ドンドンパフパフ |
| `ピコッ.mp3` | `sfx/ピコッ.mp3` | ピコッ |
| `レベルアップ.mp3` | `sfx/レベルアップ.mp3` | レベルアップ |
| `中歓声.mp3` | `sfx/中歓声.mp3` | 中くらいの歓声 |
| `大歓声.mp3` | `sfx/大歓声.mp3` | 大きな歓声 |
| `決定ボタンを押す3.mp3` | `sfx/決定ボタンを押す3.mp3` | 決定ボタン |
| `特大歓声.mp3` | `sfx/特大歓声.mp3` | 特大の歓声 |
| `男声「オーッ！」.mp3` | `sfx/男声「オーッ！」.mp3` | 男声「オーッ！」 |
| `男衆「イエーイ！」.mp3` | `sfx/男衆「イエーイ！」.mp3` | 男衆「イエーイ！」 |
| `黄色い悲鳴.mp3` | `sfx/黄色い悲鳴.mp3` | 黄色い悲鳴 |

#### BGM（`public/bgm/`）

| ファイル名 | 台本での `file` | 説明 |
| --- | --- | --- |
| `andriih-paris-france-music-571620.mp3` | `bgm/andriih-paris-france-music-571620.mp3` | BGM |

定数として `src/lib/constants.ts` の `AUDIO_ASSETS` / `SFX_FILE_PATHS` / `BGM_FILE_PATHS` にも同じパスが定義されています。

### 話者

| `speaker` | 表示名 | コンポーネント |
| --- | --- | --- |
| `alice` | アリス | `Alice` |
| `patchouli` | パチュリー | `Patchouli` |

立ち絵の位置はコンポジション側で `style` 指定します（キャラコンポーネント自身は位置を持ちません）。

### 例

```json
{
  "version": 1,
  "events": [
    {
      "id": "bgm_main",
      "type": "bgm",
      "file": "bgm/andriih-paris-france-music-571620.mp3",
      "start": {"ref": "video.start"}
    },
    {
      "id": "speech_intro",
      "type": "speech",
      "speaker": "alice",
      "expression": "smile",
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
      "id": "speech_reply",
      "type": "speech",
      "speaker": "patchouli",
      "expression": "jito",
      "text": "Un petit.",
      "start": {"ref": "speech_ja.end"}
    },
    {
      "id": "subtitle_q_fr",
      "type": "subtitle",
      "variant": "question",
      "text": "Quelle taille, s'il vous plaît ?\n ",
      "start": {"ref": "speech_intro.start"},
      "end": {"ref": "speech_intro.end"}
    },
    {
      "id": "subtitle_q_both",
      "type": "subtitle",
      "variant": "question",
      "text": "Quelle taille, s'il vous plaît ?\nサイズはどうしますか？",
      "start": {"ref": "speech_ja.start"},
      "end": {"ref": "speech_ja.end"}
    },
    {
      "id": "subtitle_topic",
      "type": "subtitle",
      "variant": "question_anchor",
      "text": "Quelle taille, s'il vous plaît ? /\nサイズはどうしますか？",
      "start": {"ref": "speech_reply.start"},
      "end": {"ref": "speech_reply.end"}
    },
    {
      "id": "subtitle_a",
      "type": "subtitle",
      "variant": "answer",
      "text": "Un petit.\n ",
      "start": {"ref": "speech_reply.start"},
      "end": {"ref": "speech_reply.end"}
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

- BGM と最初のセリフは動画開始と同時（アリスは笑顔）
- 2 つ目のセリフは 1 つ目の終了後に開始
- パチュリーの返答はジト目
- 字幕は `question`（紹介）→ `question_anchor`（お題）＋ `answer`（返答）で表示
- 仏語 speech 中は `フランス語\n `（改行＋スペース）、日本語 speech 中は `フランス語\n日本語` を表示。anchor は `フランス語 /\n日本語`
- 効果音は 1 つ目のセリフ開始から 0.2 秒後（重なり再生）

### LLM 向けルール

- 秒数は出力しない
- セリフの長さは推測しない
- すべてを `events` として出力する
- イベント同士の関係は `start.ref`（字幕は `end.ref` も）で表現する
- 画面に出す文言は `subtitle` イベントとして別途出力する（`speech` だけでは字幕にならない）
- 並列な演出は独立したイベントとして出力する
- `expression` は任意。使う場合は上表の ID のみ
- `subtitle.variant` は `question` / `question_anchor` / `answer` のみ
- 質問の初出は `question`、それ以降お題として残すなら `question_anchor` を使う
- 仏語 speech に対応する字幕は `フランス語\n `（末尾は改行＋スペース）。日本語 speech に対応する字幕は `フランス語\n日本語`
- `question_anchor` の `text` は `フランス語 /\n日本語` 形式（`/` の直後で改行）

## プロジェクト構成

```
scripts/
  sample.json                      # サンプル台本
  <name>.json                      # 各動画の台本
manifest/
  sample.json                      # デフォルト（generate 済み）
  <timestamp>.json                 # 生成ランのメタ + 台本スナップショット
tools/
  generate-voiceover.ts            # ElevenLabs 音声生成
  remotion-cli.ts                  # Studio / render（--manifest 対応）
  extract-character-parts.ts       # PSD → パーツ PNG
src/
  compositions/FrenchShort.tsx     # メインコンポジション
  components/
    character/
      Alice.tsx / Patchouli.tsx    # キャラ（config を持って CharacterFace を呼ぶ）
      characterFace/               # 顔合成・表情解決・口パク
    layer/                         # speech / subtitle / sfx / bgm などのレイヤー
    Subtitle.tsx                   # 字幕 UI
  lib/
    parse-script.ts                # JSON パーサー
    resolve-timeline.ts            # タイムライン解決
    load-manifest.ts               # manifest props の検証・音声パス解決
    constants.ts                   # 定数・音声アセットパス
public/
  assets/characters/               # PSD・抽出済みパーツ PNG
  voiceover/
    sample/                        # デフォルト音声
    <timestamp>/                   # 生成ランの mp3
  sfx/                             # 効果音 MP3
  bgm/                             # BGM MP3
```

## 参考

- [Remotion 公式ドキュメント](https://www.remotion.dev/docs/)
- [Notion: Video Script JSON Format](https://app.notion.com/p/393c4e7cf5958071babce8742f3673c6)
- [Notion: ショート作成の流れ](https://app.notion.com/p/35fc4e7cf595800db79ed950b2b5b545)
