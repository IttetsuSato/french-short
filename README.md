# french-short

楽しいフランス語チャンネル（[https://www.youtube.com/@tanoshi-francais](https://www.youtube.com/@tanoshi-francais)）のコンテンツを制作するプロジェクトです。  
Remotion ＋ElevenLabs で、一般的な動画編集ツールを使わずにJSON形式の台本から動画を生成することができます。

## 使い方

### 処理の流れ

1. `scripts/*.json` に台本を書く
2. `generate:voiceover` が ElevenLabs で音声を生成し、`manifest/<id>.json` と `public/voiceover/<id>/*.mp3` を出力する
3. Remotion が manifest を読み込み、音声長とイベント参照からタイムラインを解決する
4. Studio（`npm run dev`）でプレビュー、または `npm run render` で MP4 を出力する

```mermaid
flowchart TD
  A["台本作成<br/>scripts/*.json"] --> B["音声生成<br/>npm run generate:voiceover"]
  B -->|"ElevenLabs API"| C["manifest/＜id＞.json<br/>+ public/voiceover/＜id＞/*.mp3"]

  subgraph remotion ["Remotion"]
    D["プレビュー<br/>npm run dev -- --manifest=＜id＞"]
    E["レンダリング<br/>npm run render -- --manifest=＜id＞"] --> F["out/＜id＞.mp4"]
  end

  C --> D
  C --> E
```



### プロジェクト構成

```
scripts/
  <name>.json                      # 各動画の台本
manifest/
  <timestamp>.json                 # 動画生成用の冪等な宣言（台本 + 音声ファイル参照）
cli/
  generate-voiceover.ts            # ElevenLabs 音声生成
  regenerate-voiceover.ts          # 特定 Speech id の音声だけ再生成
  remotion-cli.ts                  # Studio / render（--manifest 対応）
  extract-character-parts.ts       # PSD → パーツ PNG
  lib/synthesize-speech.ts         # ElevenLabs TTS 共通
src/
  compositions/FrenchShort.tsx     # メインコンポジション
  components/
    character/
      Alice.tsx / Patchouli.tsx         # 顔のみ（config → CharacterFace）
      AliceFull.tsx / PatchouliFull.tsx # 全身立ち絵
      characterFace/                    # レイヤー合成・表情解決・口パク
    events/                        # 台本の component から指定（Speech / Subtitle / Bgm / Sfx / Movie + registry）
    stage/                         # 合成固定（Background / CharacterStage）
    Subtitle.tsx                   # 字幕 UI（Subtitle イベントが利用）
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

### セットアップ

```bash
npm install
cp .env.example .env
# .env に ElevenLabs の API キーと話者ごとの Voice ID を設定
```

### 音声生成

JSON 台本の `Speech` イベントから ElevenLabs で MP3 を生成:

```bash
npm run generate:voiceover
# または任意の JSON を指定
npm run generate:voiceover -- scripts/my-script.json
```

生成先（いずれも Git 管理。別環境では `git pull` 後に `npm run render` だけで同じ成果物を得られる）:

- `manifest/<YYYYMMDD-HHmmss>.json` + `public/voiceover/<YYYYMMDD-HHmmss>/*.mp3`
- `manifest/<id>.json` — 動画生成用の冪等な宣言（台本と Speech の `props.audioFile` など音声参照を含む）
- `public/voiceover/<id>/*.mp3` — セリフごとの音声（ファイル名はイベント ID）
- 同一 generate 内で `speaker` + `text` が同じものは API を 1 回だけ呼び、各イベント ID の MP3 に書き出す（APIリクエスト削減のため）

特定の Speech id の音声だけ再生成（既存 manifest が必要。無い場合は失敗して終了）:

```bash
npm run regenerate:voiceover -- speech_01
npm run regenerate:voiceover -- --manifest=20260809-040046 speech_03
```

- 対象: `manifest/<id>.json` と `public/voiceover/<id>/<speech-id>.mp3` のみ更新
- `manifest/<id>.json` が無い場合はエラーメッセージを出して終了
- 台本（`sourceScript`）に同 id があれば、そちらの文言で再生成する

### 開発

Remotion Studio でプレビュー。使う manifest は `--manifest=<id>` で指定（省略時は `sample`）:

```bash
npm run dev
npm run dev -- --manifest=sample
npm run dev -- --manifest=20260809-040046
```

プレビュー時のオプション（`.env`）:

- `ENABLE_BGM` — Studio ではデフォルトオフ。聴きたいときだけ `true`。レンダリングの処理でBGMが荒くなるため、開発環境ではオフにできるようにした。最終書き出し（`npm run render`）では常にオンで、`.env` は見ない
- `SHOW_SAFE_AREA_GUIDE` — ショート動画で要素を配置する目安。表示したいときだけ `true`

### レンダリング

```bash
npm run render
npm run render -- --manifest=20260809-040046
```

出力: `out/<manifest-id>.mp4`（例: `out/20260810-213457.mp4`）

### キャラクター素材の抽出

PSD からパーツ PNG を書き出します（顔のみ＝ゆっくり / 全身＝ゆっくりなし）:

```bash
npm run extract:characters
```

前提: `public/assets/characters/` に次を配置。

| PSD | 出力先 | 用途 |
| --- | --- | --- |
| `アリスゆっくり.psd` | `alice/` | 顔のみ |
| `パチュリーゆっくり.psd` | `patchouli/` | 顔のみ |
| `アリス.psd` | `alice-full/` | 全身立ち絵 |
| `パチュリー.psd` | `patchouli-full/` | 全身立ち絵 |

コンポーネント:

- 顔のみ: `Alice` / `Patchouli`
- 全身: `AliceFull` / `PatchouliFull` — `CharacterStage` はこちらを使用

### 台本形式（JSON）

台本制作時は、この README を参照してください。  
LLM には秒数を書かせず、イベント同士の関係（`start.ref` / 字幕は `end.ref` も）だけを出力させます。セリフの実際の長さは `generate:voiceover` 後に Remotion が音声から解決します。

#### 全体構造


| プロパティ     | 説明                    |
| --------- | --------------------- |
| `version` | フォーマットのバージョン（現在は `2`） |
| `events`  | イベント一覧                |


#### Event 共通プロパティ


| プロパティ       | 説明                                          |
| ----------- | ------------------------------------------- |
| `id`        | イベント ID（一意）                                 |
| `component` | `Speech` / `Subtitle` / `Bgm` / `Sfx` / `Movie` / `Background` |
| `start`     | 開始位置（参照 + 任意の `offset`）                     |
| `end`       | 終了位置（`Subtitle` のみ必須。形式は `start` と同じ）       |
| `props`     | コンポーネント固有のパラメータ                             |


#### `Speech`

読み上げ用。画面字幕は出しません（字幕は `Subtitle` で別指定）。


| `props`        | 説明                                      |
| -------------- | --------------------------------------- |
| `speaker`      | 話者 ID（`alice` / `patchouli` / `kenji`） |
| `text`         | 読み上げテキスト。ElevenLabs の audio tags をインラインで書いてよい |
| `expression`   | （任意）表情 ID。省略時はキャラのデフォルト。声の演技は audio tags 側 |


##### audio tags（ElevenLabs v3）

`Speech` の `text` は `eleven_v3` にそのまま渡る。角括弧の **audio tags** は、感情・口調・笑いなどの演技指示として読まれ、基本的には読み上げられない。許可リストはなく、**聴覚的な**自然言語なら自由に書いてよい（enum ではない）。

字幕の `text` には書かない（画面に出る）。立ち絵の表情は `expression`、声の演技は audio tags。両方使ってよい。

```text
[cheerful] Où est la gare ?
[surprised] ん、、？ここ？[confused] ここって、、壁だよ？
```

よく使う例（非網羅。類似の言い回しも可）:

| 種類 | 例 |
| --- | --- |
| 感情・口調 | `[happy]` `[cheerful]` `[sad]` `[excited]` `[angry]` `[annoyed]` `[surprised]` `[confused]` `[curious]` `[sarcastic]` `[mischievously]` `[thoughtful]` `[whispers]` `[shouts]` `[softly]` |
| 非言語 | `[laughs]` `[chuckles]` `[sighs]` `[clears throat]` `[exhales]` |
| 間 | `[short pause]` `[long pause]`（多用すると不安定になりやすい。基本は `...` や句読点） |

避けること:

- 視覚だけの指示（`[grinning]` `[standing]` `[pacing]`）や `[music]`
- SSML（v3 は非対応。ポーズは `...` や改行）
- 銃声・拍手などの効果音タグ。効果音は `Sfx` イベントを使う

効き方は Voice の感情レンジと `stability` に依存する。詳細は [Eleven v3 prompting](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices#prompting-eleven-v3)。実例は `scripts/ou-est-la-gare.json`。

#### `Subtitle`

画面に出す字幕。表示区間は `start` と `end` の両方で指定します。


| `props`     | 説明                                    |
| ----------- | ------------------------------------- |
| `position`  | 配置（`top` / `center`）                  |
| `variant`   | 見た目（`primary` / `secondary` / `tertiary`） |
| `text`      | 表示テキスト                                |


##### `position` / `variant`


| `position` | 配置                         |
| ---------- | -------------------------- |
| `center`   | 画面中央（セリフ字幕）                |
| `top`      | 画面上部（お題として常時表示）            |


| `variant`   | 見た目                      |
| ----------- | ------------------------ |
| `primary`   | 黒背景に白文字                  |
| `secondary` | 白背景に黒文字                  |
| `tertiary`  | 白文字のみ（背景なし）            |


#### `expression`（表情）


| `expression` | 説明 |
| --- | --- |
| `default` | キャラ固有の既定表情 |
| `jito` | ジト目 |
| `smile` | 笑顔 |
| `angry` | 怒り（怒りマーク付き） |
| `surprised` | 驚き（汗付き） |
| `sad` | 悲しみ（涙付き） |
| `smug` | ニヤつき |
| `blush` | 照れ笑い（赤らめ） |
| `pale` | 青ざめ＋ジト目 |
| `red` | 真っ赤＋閉じ目＋汗 |
| `sparkle` | キラキラ笑顔（目キラ） |
| `heart` | 好き（赤らめ＋目ハート） |
| `nervous` | 動揺（青ざめ＋汗） |
| `smug_tear` | ニヤ泣き |
| `gaunt` | げっそり（青ざめ） |
| `nikkori` | にっこり（閉じ目） |
| `dark` | 暗黒オーラ |
| `bump` | たんこぶ＋怒り＋汗 |
| `osoroshii` | 恐ろしい子…！ |


#### `Bgm` / `Sfx` / `Movie` / `Background`


| `props` | 説明                                                          |
| ------- | ----------------------------------------------------------- |
| `file`  | `public/` 以下の相対パス（例: `sfx/right.mp3`, `movie/bakuhatsu.mp4`, `assets/bg/izakaya_seat01.png`） |


`Movie` はフル画面で動画クリップを再生します（尺は動画ファイルから自動解決）。締めのオチ映像などに使います。

`Bgm` は任意で `end` を指定できます（形式は `start` と同じ）。省略時は動画末尾まで鳴り続けます。爆発オチの直前で止めたいときは `"end": {"ref": "movie_01.start"}` のように書きます。

`Background` も同様に `start` / 任意の `end` で背景画像を指定します。台本に無い場合はデフォルト背景（エッフェル塔）を使います。


#### `start` / `end`（時刻参照）

秒数ではなく参照で指定します。`end` は `Subtitle` で必須、`Bgm` / `Background` では任意です。


| `ref` の値          | 意味          |
| ----------------- | ----------- |
| `video.start`     | 動画の先頭       |
| `<eventId>.start` | 指定イベントの開始時刻 |
| `<eventId>.end`   | 指定イベントの終了時刻 |


`offset`（秒）で前後にずらせます。効果音をセリフと重ねるときや、字幕の表示区間を微調整するときに使います。

#### 使用できる音声・動画ファイル

`file` には `public/` からの相対パスを書きます（日本語ファイル名もそのまま指定可。`encodeURI` は不要）。

利用可能なファイルは次を参照してください。

- SFX: `public/sfx/`
- BGM: `public/bgm/`
- Movie: `public/movie/`
- Background: `public/assets/bg/`
- パス定数: `src/lib/constants.ts`（`AUDIO_ASSETS` / `MOVIE_ASSETS` / `BACKGROUND_ASSETS` / `SFX_FILE_PATHS` / `BGM_FILE_PATHS` / `MOVIE_FILE_PATHS` / `BACKGROUND_FILE_PATHS`）

#### 話者


| `speaker`   | 表示名   | コンポーネント（全身） | 顔のみ |
| ----------- | ----- | ------------ | --- |
| `alice`     | アリス   | `AliceFull`    | `Alice` |
| `patchouli` | パチュリー | `PatchouliFull` | `Patchouli` |
| `kenji`     | ナレーター | なし（音声のみ） | — |


立ち絵の位置はコンポジション側で固定されています。`kenji` は場面転換などのナレーション用で、立ち絵は出ません。ナレーション中はアリス／パチュリーも非表示になります。`expression` は付けられません。Voice ID は `.env` の `ELEVENLABS_VOICE_ID_KENJI` です。

#### 例

```json
{
  "version": 2,
  "events": [
    {
      "id": "bgm_main",
      "component": "Bgm",
      "start": {"ref": "video.start"},
      "props": {
        "file": "bgm/andriih-paris-france-music-571620.mp3"
      }
    },
    {
      "id": "speech_intro",
      "component": "Speech",
      "start": {"ref": "video.start"},
      "props": {
        "speaker": "alice",
        "expression": "smile",
        "text": "[cheerful] Quelle taille, s'il vous plaît ?"
      }
    },
    {
      "id": "speech_ja",
      "component": "Speech",
      "start": {"ref": "speech_intro.end"},
      "props": {
        "speaker": "alice",
        "text": "サイズはどうしますか？"
      }
    },
    {
      "id": "speech_reply",
      "component": "Speech",
      "start": {"ref": "speech_ja.end"},
      "props": {
        "speaker": "patchouli",
        "expression": "jito",
        "text": "Un petit."
      }
    },
    {
      "id": "subtitle_q_fr",
      "component": "Subtitle",
      "start": {"ref": "speech_intro.start"},
      "end": {"ref": "speech_intro.end"},
      "props": {
        "position": "center",
        "variant": "secondary",
        "text": "Quelle taille, s'il vous plaît ?\n "
      }
    },
    {
      "id": "subtitle_q_both",
      "component": "Subtitle",
      "start": {"ref": "speech_ja.start"},
      "end": {"ref": "speech_ja.end"},
      "props": {
        "position": "center",
        "variant": "secondary",
        "text": "Quelle taille, s'il vous plaît ?\nサイズはどうしますか？"
      }
    },
    {
      "id": "subtitle_topic",
      "component": "Subtitle",
      "start": {"ref": "speech_reply.start"},
      "end": {"ref": "speech_reply.end"},
      "props": {
        "position": "top",
        "variant": "secondary",
        "text": "Quelle taille, s'il vous plaît ? /\nサイズはどうしますか？"
      }
    },
    {
      "id": "subtitle_a",
      "component": "Subtitle",
      "start": {"ref": "speech_reply.start"},
      "end": {"ref": "speech_reply.end"},
      "props": {
        "position": "center",
        "variant": "primary",
        "text": "Un petit.\n "
      }
    },
    {
      "id": "ding",
      "component": "Sfx",
      "start": {"ref": "speech_intro.start", "offset": 0.2},
      "props": {
        "file": "sfx/right.mp3"
      }
    }
  ]
}
```

この例では:

- BGM と最初のセリフは動画開始と同時（アリスは笑顔。`[cheerful]` は音声の口調）
- 2 つ目のセリフは 1 つ目の終了後に開始
- パチュリーの返答はジト目
- 字幕は `position: center` + `variant: secondary`（紹介）→ `position: top` + `variant: secondary`（お題）＋ `position: center` + `variant: primary`（返答）で表示
- 仏語 speech 中は `フランス語\n` （改行＋スペース）、日本語 speech 中は `フランス語\n日本語` を表示。top のお題は `フランス語 /\n日本語`
- 効果音は 1 つ目のセリフ開始から 0.2 秒後（重なり再生）

#### LLM 向けルール

- 秒数は出力しない
- セリフの長さは推測しない
- すべてを `events` として出力する
- イベント同士の関係は `start.ref`（字幕は `end.ref` も）で表現する
- 画面に出す文言は `Subtitle` イベントとして別途出力する（`Speech` だけでは字幕にならない）
- 並列な演出は独立したイベントとして出力する
- `Speech.text` には ElevenLabs の audio tags（`[cheerful]` など）を使ってよい。字幕の `text` には書かない
- 声の演技は audio tags、立ち絵は `expression`。視覚だけの tag は使わない
- 場面転換は `speaker: kenji` の Speech で説明する（立ち絵なし、音声のみ。`expression` は付けない）

