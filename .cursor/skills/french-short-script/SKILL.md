---
name: french-short-script
description: Create, edit, and validate french-short video script JSON (event-timeline with Speech/Subtitle/Bgm/Sfx components). Use when the user asks to write or update a 台本 JSON under scripts/, or when explicitly invoking this skill.
disable-model-invocation: true
---

# french-short 台本 JSON

## When to use

- 新規台本を `scripts/<name>.json` に書く
- 既存台本を編集する
- スキーマ・字幕規約・参照チェーンを検証する

正規ドキュメント: [README.md](../../../README.md) の「台本形式」「LLM向けルール」  
完成例: [scripts/sample.json](../../../scripts/sample.json)  
型・パーサ: `src/lib/types.ts`, `src/lib/parse-script.ts`

このプロジェクトに scene / storyboard 型はない。すべてフラットな `events[]` の参照タイムライン。

## Hard rules（出力時に必ず守る）

- 秒数は出力しない
- セリフの長さは推測しない
- すべてを `events` として出力する
- イベント同士の関係は `start.ref`（字幕は `end.ref` も）で表現する
- 画面に出す文言は `Subtitle` イベントとして別途出力する（`Speech` だけでは字幕にならない）
- 並列な演出は独立したイベントとして出力する
- `Speech.text` には ElevenLabs の audio tags（`[cheerful]` など）を自然に使ってよい。字幕の `text` には書かない（画面に出る）
- 声の演技は audio tags、立ち絵は `expression`。視覚だけの tag（`[grinning]` 等）は使わない。詳細は README「audio tags」
- `props.expression` は任意。使う場合は許可 ID のみ
- `props.position`（Subtitle）は `top` / `center` のみ
- `props.variant`（Subtitle）は `primary` / `secondary` / `tertiary` のみ（`primary` は黒背景白文字、`secondary` は白背景黒文字、`tertiary` は白文字のみ）
- セリフ字幕は `center`、お題として残すなら `top`
- 仏語 speech に対応する字幕は `フランス語\n `（末尾は改行＋スペース）。日本語 speech に対応する字幕は `フランス語\n日本語`。`kenji` の場面説明は日本語のみでよい
- `position: top` のお題 `text` は `フランス語 /\n日本語` 形式（`/` の直後で改行）

## Schema

```ts
{ version: 2; events: ScriptEvent[] }  // events は非空、id は一意
```

共通骨格: `id`, `component`, `start`（Subtitle は `end` も）、`props`

| component | props 必須 | props 任意 |
| --- | --- | --- |
| `Speech` | `speaker`, `text`（audio tags 可。字幕には書かない） | `expression`（`kenji` には付けない） |
| `Subtitle` | `position`, `variant`, `text` | — |
| `Bgm` / `Sfx` / `Movie` / `Background` | `file` | — |

`start` / `end`:

```ts
{ ref: 'video.start' | `${eventId}.start` | `${eventId}.end`; offset?: number }
```

許可値:

- `speaker`: `alice` | `patchouli` | `kenji`（ナレーター。立ち絵なし。`expression` 不可）
- `position`: `top` | `center`
- `variant`: `primary` | `secondary` | `tertiary`
- `expression`: `default` | `jito` | `smile` | `angry` | `surprised` | `sad` | `smug` | `blush` | `pale` | `red` | `sparkle` | `heart` | `nervous` | `smug_tear` | `gaunt` | `nikkori` | `dark` | `bump` | `osoroshii`
- `file`: `public/` を除いた相対パス。日本語ファイル名もそのまま指定可。台本で使う正規アセット:
  - SFX: `sfx/announcement.mp3`, `sfx/right.mp3`, `sfx/bomb2.mp3`, `sfx/「わぁーーっ♪」.mp3`, `sfx/ジャジャーン.mp3`, `sfx/ジャン！.mp3`, `sfx/ドンドンパフパフ.mp3`, `sfx/ピコッ.mp3`, `sfx/レベルアップ.mp3`, `sfx/中歓声.mp3`, `sfx/大歓声.mp3`, `sfx/決定ボタンを押す3.mp3`, `sfx/特大歓声.mp3`, `sfx/男声「オーッ！」.mp3`, `sfx/男衆「イエーイ！」.mp3`, `sfx/黄色い悲鳴.mp3`
  - BGM: `bgm/andriih-paris-france-music-571620.mp3`
  - Movie: `movie/bakuhatsu.mp4`
  - Background: `assets/bg/35061631_m.jpg`, `assets/bg/izakaya_seat01.png`
  - 一覧の正典は README「使用できる音声・動画ファイル」と `src/lib/constants.ts` の `SFX_FILE_PATHS` / `BGM_FILE_PATHS` / `MOVIE_FILE_PATHS` / `BACKGROUND_FILE_PATHS`

JSON には `startSeconds` / `durationSeconds` / `language` / `audioFile` を書かない（解決後フィールド。`audioFile` は generate:voiceover の manifest スナップショットのみ）。

## 典型タイムライン（パターン）

`scripts/sample.json` の流れをデフォルトとする:

1. **導入**: FR Speech → JA Speech。それぞれ対応 `center` + `secondary` 字幕
2. **お題固定**: 3 通し目以降は `top` + `secondary` を長い区間で張り、返答字幕は各返答 Speech に合わせる
3. **返答セット**: FR answer Speech + JA answer Speech（字幕も FR のみ → 両言語の順。返答は `center` + `primary`）
4. **Sfx / Movie**: 正解・区切りは `right`、締めやオチは `bomb2` または `Movie`（爆発映像など）、冒頭は `announcement` など。重ならせるときは `offset`
5. **Bgm**: 使うなら `video.start` から 1 本（尺は動画長に含めない）
6. **Background**: 使うなら `Bgm` の近くに書く。`file` は `public/` 抜き。省略時はデフォルト背景
7. **場面転換**: 会話の途中で場所が変わるときは `speaker: kenji` の Speech で説明する。ナレーション中は立ち絵が出ない

ID 命名例: `speech_01`, `speech_scene_01`, `subtitle_01`, `subtitle_anchor`, `sfx_01`, `movie_01`, `bgm_main`, `bg_main`

## Workflow

### 新規作成

1. ユーザーのテーマ・フレーズ・話者・尺感（ざっくり）を確認。足りなければ短く聞く
2. Speech の並びを先に決め、`start.ref` で鎖をつなぐ
3. 各 Speech に対応する `Subtitle` を別イベントで追加（テキスト規約どおり）
4. 必要なら Sfx / Bgm / Movie を独立イベントで追加
5. `scripts/<name>.json` に UTF-8 JSON を書き出す（末尾カンマなし）
6. 下の検証チェックリストを通す
7. 完了報告ではパスとイベント概要のみ。勝手に `generate:voiceover` や Studio 配線はしない（依頼があれば）。音声は `npm run generate:voiceover -- scripts/<name>.json`（sample 以外は timestamp id）。プレビューは `npm run dev -- --manifest=<id>`（省略時 sample）

### 編集

1. 対象ファイルを読む
2. id 参照チェーンを壊さない（リネームしたら `.start` / `.end` 参照もすべて更新）
3. Speech を増減したら対応 Subtitle も増減する
4. 差分後に検証チェックリストを通す

### 検証

チェックリスト:

```
- [ ] version === 2 かつ events 非空
- [ ] 全 id が一意
- [ ] component が Speech | Subtitle | Bgm | Sfx | Movie | Background のみ
- [ ] 各イベントに props オブジェクトがある
- [ ] speaker / expression / variant / position が許可値のみ（`kenji` に `expression` を付けていない）
- [ ] 全イベントに start.ref。Subtitle は end.ref もある
- [ ] ref 先の eventId が存在する（video.start 以外）
- [ ] 秒数フィールドを書いていない
- [ ] Speech ごとに必要な Subtitle がある（画面に出す文言）
- [ ] 字幕テキスト規約（FRのみ / 両言語 / top お題）が正しい。audio tags は Speech のみ（字幕に `[cheerful]` 等を書かない）
- [ ] セリフは center、お題は top（必要な場合）
- [ ] file パスが public/ 抜きで、README / `SFX_FILE_PATHS` / `BGM_FILE_PATHS` / `MOVIE_FILE_PATHS` / `BACKGROUND_FILE_PATHS` にある正規アセット
```

任意の機械検証: パーサ相当で読み、失敗メッセージを直す。プロジェクト内では `parseScript` / Studio 読み込みで確認できる。

## 出力例（最小）

```json
{
  "version": 2,
  "events": [
    {
      "id": "speech_01",
      "component": "Speech",
      "start": {"ref": "video.start"},
      "props": {
        "speaker": "alice",
        "expression": "blush",
        "text": "[cheerful] Bonjour !"
      }
    },
    {
      "id": "speech_02",
      "component": "Speech",
      "start": {"ref": "speech_01.end"},
      "props": {
        "speaker": "alice",
        "text": "こんにちは！"
      }
    },
    {
      "id": "subtitle_01",
      "component": "Subtitle",
      "start": {"ref": "speech_01.start"},
      "end": {"ref": "speech_01.end"},
      "props": {
        "position": "center",
        "variant": "secondary",
        "text": "Bonjour !\n "
      }
    },
    {
      "id": "subtitle_02",
      "component": "Subtitle",
      "start": {"ref": "speech_02.start"},
      "end": {"ref": "speech_02.end"},
      "props": {
        "position": "center",
        "variant": "secondary",
        "text": "Bonjour !\nこんにちは！"
      }
    }
  ]
}
```

より長い構成は必ず [scripts/sample.json](../../../scripts/sample.json) に合わせる。
