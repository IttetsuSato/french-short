---
name: french-short-script
description: Create, edit, and validate french-short video script JSON (event-timeline with speech/subtitle/bgm/sfx). Use when the user asks to write or update a 台本 JSON under scripts/, or when explicitly invoking this skill.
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
- 画面に出す文言は `subtitle` イベントとして別途出力する（`speech` だけでは字幕にならない）
- 並列な演出は独立したイベントとして出力する
- `expression` は任意。使う場合は許可 ID のみ
- `subtitle.variant` は `question` / `question_anchor` / `answer` のみ
- 質問の初出は `question`、それ以降お題として残すなら `question_anchor` を使う
- 仏語 speech に対応する字幕は `フランス語\n `（末尾は改行＋スペース）。日本語 speech に対応する字幕は `フランス語\n日本語`
- `question_anchor` の `text` は `フランス語 /\n日本語` 形式（`/` の直後で改行）

## Schema

```ts
{ version: 1; events: ScriptEvent[] }  // events は非空、id は一意
```

| type | 必須 | 任意 |
| --- | --- | --- |
| `speech` | `id`, `speaker`, `text`, `start` | `expression` |
| `subtitle` | `id`, `variant`, `text`, `start`, `end` | — |
| `bgm` / `sfx` | `id`, `file`, `start` | — |

`start` / `end`:

```ts
{ ref: 'video.start' | `${eventId}.start` | `${eventId}.end`; offset?: number }
```

許可値:

- `speaker`: `alice` | `patchouli`
- `variant`: `question` | `question_anchor` | `answer`
- `expression`: `default` | `jito` | `smile` | `angry` | `surprised` | `sad` | `smug`
- `file`: `public/` を除いた相対パス。日本語ファイル名もそのまま指定可。台本で使う正規アセット:
  - SFX: `sfx/announcement.mp3`, `sfx/right.mp3`, `sfx/bomb2.mp3`, `sfx/「わぁーーっ♪」.mp3`, `sfx/ジャジャーン.mp3`, `sfx/ジャン！.mp3`, `sfx/ドンドンパフパフ.mp3`, `sfx/ピコッ.mp3`, `sfx/レベルアップ.mp3`, `sfx/中歓声.mp3`, `sfx/大歓声.mp3`, `sfx/決定ボタンを押す3.mp3`, `sfx/特大歓声.mp3`, `sfx/男声「オーッ！」.mp3`, `sfx/男衆「イエーイ！」.mp3`, `sfx/黄色い悲鳴.mp3`
  - BGM: `bgm/andriih-paris-france-music-571620.mp3`
  - 一覧の正典は README「使用できる音声ファイル」と `src/lib/constants.ts` の `SFX_FILE_PATHS` / `BGM_FILE_PATHS`

JSON には `startSeconds` / `durationSeconds` / `language` / `audioFile` を書かない（解決後フィールド）。

## 典型タイムライン（パターン）

`scripts/sample.json` の流れをデフォルトとする:

1. **導入**: FR speech → JA speech。それぞれ対応 `question` 字幕
2. **お題固定**: 3 通し目以降は `question_anchor` を長い区間で張り、`answer` は各返答 speech に合わせる
3. **返答セット**: FR answer speech + JA answer speech（字幕も FR のみ → 両言語の順）
4. **SFX**: 正解・区切りは `right`、締めやオチは `bomb2`、冒頭は `announcement` など。重ならせるときは `offset`
5. **BGM**: 使うなら `video.start` から 1 本（尺は動画長に含めない）

ID 命名例: `speech_01`, `subtitle_01`, `subtitle_anchor`, `sfx_01`, `bgm_main`

## Workflow

### 新規作成

1. ユーザーのテーマ・フレーズ・話者・尺感（ざっくり）を確認。足りなければ短く聞く
2. speech の並びを先に決め、`start.ref` で鎖をつなぐ
3. 各 speech に対応する `subtitle` を別イベントで追加（テキスト規約どおり）
4. 必要なら sfx / bgm を独立イベントで追加
5. `scripts/<name>.json` に UTF-8 JSON を書き出す（末尾カンマなし）
6. 下の検証チェックリストを通す
7. 完了報告ではパスとイベント概要のみ。勝手に `generate:voiceover` や Studio 配線はしない（依頼があれば）。音声は `npm run generate:voiceover -- scripts/<name>.json`（sample 以外は timestamp id）。プレビューは `npm run dev -- --manifest=<id>`（省略時 sample）

### 編集

1. 対象ファイルを読む
2. id 参照チェーンを壊さない（リネームしたら `.start` / `.end` 参照もすべて更新）
3. speech を増減したら対応 subtitle も増減する
4. 差分後に検証チェックリストを通す

### 検証

チェックリスト:

```
- [ ] version === 1 かつ events 非空
- [ ] 全 id が一意
- [ ] type が speech | subtitle | bgm | sfx のみ
- [ ] speaker / expression / variant が許可値のみ
- [ ] 全イベントに start.ref。subtitle は end.ref もある
- [ ] ref 先の eventId が存在する（video.start 以外）
- [ ] 秒数フィールドを書いていない
- [ ] speech ごとに必要な subtitle がある（画面に出す文言）
- [ ] 字幕テキスト規約（FRのみ / 両言語 / anchor）が正しい
- [ ] 初出 question → 以降 question_anchor（必要な場合）
- [ ] file パスが public/ 抜きで、README / `SFX_FILE_PATHS` / `BGM_FILE_PATHS` にある正規アセット
```

任意の機械検証: パーサ相当で読み、失敗メッセージを直す。プロジェクト内では `parseScript` / Studio 読み込みで確認できる。

## 出力例（最小）

```json
{
  "version": 1,
  "events": [
    {
      "id": "speech_01",
      "type": "speech",
      "speaker": "alice",
      "expression": "smile",
      "text": "Bonjour !",
      "start": {"ref": "video.start"}
    },
    {
      "id": "speech_02",
      "type": "speech",
      "speaker": "alice",
      "text": "こんにちは！",
      "start": {"ref": "speech_01.end"}
    },
    {
      "id": "subtitle_01",
      "type": "subtitle",
      "variant": "question",
      "text": "Bonjour !\n ",
      "start": {"ref": "speech_01.start"},
      "end": {"ref": "speech_01.end"}
    },
    {
      "id": "subtitle_02",
      "type": "subtitle",
      "variant": "question",
      "text": "Bonjour !\nこんにちは！",
      "start": {"ref": "speech_02.start"},
      "end": {"ref": "speech_02.end"}
    }
  ]
}
```

より長い構成は必ず [scripts/sample.json](../../../scripts/sample.json) に合わせる。
