# french-short

フランス語ショート動画を **Remotion + ElevenLabs** で量産するプロジェクトです。  
ElevenLabs API にテキストを直接渡して音声を生成します。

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

TSV 台本から ElevenLabs で MP3 を生成:

```bash
npm run generate:voiceover
# または任意の TSV を指定
npm run generate:voiceover -- data/my-script.tsv
```

生成物:

- `public/voiceover/*.mp3` — セリフごとの音声
- `public/voiceover/manifest.json` — メタデータ
- `src/data/voiceover-manifest.ts` — Remotion 用（自動生成）

## プレビュー

音声生成後、Remotion Studio で確認:

```bash
npm run dev
```

```bash
npm run render
```

出力: `out/french-short.mp4`

## 台本形式（TSV）

```tsv
発言者	セリフ
アリス	Quelle taille, s'il vous plaît ?
アリス	サイズはどうしますか？
SE	テッテレー
パチュリー	Un petit.
パチュリー	スモールで
SE	ピロリーン
```

- 話者: `アリス` / `パチュリー`（`src/lib/constants.ts` で定義）
- 効果音: 話者 `SE` + 効果音名（`テッテレー` / `ピロリーン` / `ドカーン`）。`public/sfx/` の MP3 を再生
- 音声: 話者ごとに Voice ID を設定（`ELEVENLABS_VOICE_ID_ALICE` / `ELEVENLABS_VOICE_ID_PATCHOULI`）。`eleven_multilingual_v2` によりフランス語・日本語は同一ボイスで読み上げ
- 字幕スタイル: 言語は自動判定（フランス語 / 日本語）。`SE` 行は字幕なし



## プロジェクト構成

```
src/
  compositions/FrenchShort.tsx  # メインコンポジション
  components/                   # 字幕・立ち絵・シーン
  data/sample-script.ts         # プレビュー用サンプル台本
  lib/                          # 型・定数・TSVパーサー
scripts/
  generate-voiceover.ts         # ElevenLabs 音声生成
data/
  sample.tsv                    # サンプル台本
public/
  voiceover/                    # 生成された MP3
  sfx/                          # 効果音 MP3
```



## 今後の拡張

- [ ] 立ち絵 PNG を `public/assets/characters/` に配置
- [x] 効果音（テッテレー、ピロリーン等）の `Sequence` 追加
- [ ] BGM トラック
- [ ] 口パク（`visualizeAudio` ベース）
- [ ] Notion / LLM からの TSV 自動取り込み



## 参考

- [Remotion 公式ドキュメント](https://www.remotion.dev/docs/)
- [Notion: ショート作成の流れ](https://app.notion.com/p/35fc4e7cf595800db79ed950b2b5b545)

