import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import {initializeCanvas, readPsd, type Layer, type Psd} from 'ag-psd';
import {PNG} from 'pngjs';

initializeCanvas(
  () => null as never,
  (width, height) =>
    ({
      width,
      height,
      data: new Uint8ClampedArray(width * height * 4),
      colorSpace: 'srgb',
    }) as ImageData,
);

const projectRoot = process.cwd();
const sourceDir = path.join(projectRoot, 'public', 'assets', 'characters');
const outputRoot = sourceDir;

type ImageDataLike = {
  width: number;
  height: number;
  data: Uint8ClampedArray | Buffer;
};

type PartRecord = {
  id: string;
  group: string;
  name: string;
  file: string;
  defaultVisible: boolean;
  left: number;
  top: number;
  width: number;
  height: number;
};

type CharacterManifest = {
  characterId: string;
  source: string;
  width: number;
  height: number;
  parts: PartRecord[];
  defaultComposite: string;
};

const CHARACTER_IDS: Record<string, string> = {
  // 顔のみ（ゆっくり）
  アリスゆっくり: 'alice',
  パチュリーゆっくり: 'patchouli',
  // 全身立ち絵
  アリス: 'alice-full',
  パチュリー: 'patchouli-full',
};

const GROUP_ALIASES: Record<string, string> = {
  くち: 'mouth',
  目: 'eyes',
  眉: 'brows',
  '眉 ': 'brows',
  その他: 'extras',
  うしろ: 'back',
  'フォルダー 1': 'face',
};

const sanitize = (name: string): string => {
  const cleaned = name
    .replace(/^[*!]+/u, '')
    .replace(/\s*のコピー(?:\s*\d+)?$/u, '')
    .trim()
    .split('')
    .map((char) => {
      const code = char.charCodeAt(0);
      if (code < 32 || '<>:"/\\|?*'.includes(char)) {
        return '_';
      }
      return char;
    })
    .join('')
    .replace(/\s+/gu, '_')
    .replace(/_+/gu, '_')
    .replace(/^_|_$/gu, '');

  return cleaned || 'layer';
};

const uniqueName = (base: string, used: Set<string>): string => {
  if (!used.has(base)) {
    used.add(base);
    return base;
  }

  let index = 2;
  while (used.has(`${base}_${index}`)) {
    index += 1;
  }

  const next = `${base}_${index}`;
  used.add(next);
  return next;
};

const createBlank = (width: number, height: number): ImageDataLike => ({
  width,
  height,
  data: new Uint8ClampedArray(width * height * 4),
});

const blendSourceOver = (
  dest: ImageDataLike,
  src: ImageDataLike,
  offsetX: number,
  offsetY: number,
) => {
  for (let y = 0; y < src.height; y += 1) {
    const dy = y + offsetY;
    if (dy < 0 || dy >= dest.height) {
      continue;
    }

    for (let x = 0; x < src.width; x += 1) {
      const dx = x + offsetX;
      if (dx < 0 || dx >= dest.width) {
        continue;
      }

      const si = (y * src.width + x) * 4;
      const di = (dy * dest.width + dx) * 4;
      const sa = src.data[si + 3] / 255;

      if (sa <= 0) {
        continue;
      }

      const da = dest.data[di + 3] / 255;
      const outA = sa + da * (1 - sa);

      if (outA <= 0) {
        dest.data[di] = 0;
        dest.data[di + 1] = 0;
        dest.data[di + 2] = 0;
        dest.data[di + 3] = 0;
        continue;
      }

      const sr = src.data[si];
      const sg = src.data[si + 1];
      const sb = src.data[si + 2];
      const dr = dest.data[di];
      const dg = dest.data[di + 1];
      const db = dest.data[di + 2];

      dest.data[di] = Math.round((sr * sa + dr * da * (1 - sa)) / outA);
      dest.data[di + 1] = Math.round((sg * sa + dg * da * (1 - sa)) / outA);
      dest.data[di + 2] = Math.round((sb * sa + db * da * (1 - sa)) / outA);
      dest.data[di + 3] = Math.round(outA * 255);
    }
  }
};

const writePng = (filePath: string, image: ImageDataLike) => {
  const png = new PNG({width: image.width, height: image.height});
  png.data = Buffer.from(image.data);
  mkdirSync(path.dirname(filePath), {recursive: true});
  writeFileSync(filePath, PNG.sync.write(png));
};

const FACE_WASH_NAMES = ['赤らめ', '青ざめ', '真っ赤'] as const;

/**
 * 肌色判定（両キャラとも基本は 255,244,224 前後の暖色）。
 * 髪の白い光沢（255,250,236 など）は除外する。
 */
const isSkinPixel = (r: number, g: number, b: number, a: number): boolean => {
  if (a < 200 || r < 240) {
    return false;
  }

  // 髪ハイライト（ほぼ白〜ごく薄い暖色）は肌ではない
  if (g >= 248 && b >= 230) {
    return false;
  }

  if (g < 195 || g > 247 || b < 170 || b > 228) {
    return false;
  }

  // 肌は黄み（G が B よりはっきり高い）
  return g - b >= 12;
};

/**
 * 顔色レイヤーは PSD ではクリッピング前提のため、抽出 PNG だと髪にも乗ってしまう。
 * 基礎の肌ピクセル上だけ残してクリップ相当にする。
 */
const maskFaceWashesToSkin = (characterDir: string) => {
  const basePath = path.join(characterDir, 'parts', 'base', '基礎.png');
  if (!existsSync(basePath)) {
    return;
  }

  const base = PNG.sync.read(readFileSync(basePath));

  for (const name of FACE_WASH_NAMES) {
    const washPath = path.join(characterDir, 'parts', 'face', `${name}.png`);
    if (!existsSync(washPath)) {
      continue;
    }

    const wash = PNG.sync.read(readFileSync(washPath));
    if (wash.width !== base.width || wash.height !== base.height) {
      continue;
    }

    let cleared = 0;
    for (let i = 0; i < wash.data.length; i += 4) {
      if (wash.data[i + 3] === 0) {
        continue;
      }

      if (
        isSkinPixel(
          base.data[i],
          base.data[i + 1],
          base.data[i + 2],
          base.data[i + 3],
        )
      ) {
        continue;
      }

      wash.data[i] = 0;
      wash.data[i + 1] = 0;
      wash.data[i + 2] = 0;
      wash.data[i + 3] = 0;
      cleared += 1;
    }

    writeFileSync(washPath, PNG.sync.write(wash));
    console.log(`  masked face/${name} (cleared ${cleared} non-skin px)`);
  }
};

const resolveCharacterId = (fileName: string): string => {
  const stem = path.basename(fileName, '.psd');
  return CHARACTER_IDS[stem] ?? sanitize(stem).toLowerCase();
};

const resolveGroup = (groupPath: string[]): string => {
  if (groupPath.length === 0) {
    return 'base';
  }

  const top = groupPath[0] ?? 'base';
  return GROUP_ALIASES[top] ?? sanitize(top);
};

type FlatLayer = {
  layer: Layer;
  groupPath: string[];
  visible: boolean;
};

const flattenLayers = (
  layers: Layer[] | undefined,
  groupPath: string[],
  parentVisible: boolean,
): FlatLayer[] => {
  if (!layers) {
    return [];
  }

  const result: FlatLayer[] = [];

  for (const layer of layers) {
    const visible = parentVisible && !layer.hidden;
    const name = layer.name ?? 'layer';

    if (layer.children) {
      result.push(
        ...flattenLayers(layer.children, [...groupPath, name], visible),
      );
      continue;
    }

    if (!layer.imageData) {
      continue;
    }

    result.push({layer, groupPath, visible});
  }

  return result;
};

const extractCharacter = (psdPath: string) => {
  const sourceName = path.basename(psdPath);
  const characterId = resolveCharacterId(sourceName);
  const characterDir = path.join(outputRoot, characterId);
  const partsDir = path.join(characterDir, 'parts');

  console.log(`\nReading ${sourceName} -> ${characterId}`);

  const buffer = readFileSync(psdPath);
  const psd = readPsd(buffer, {
    useImageData: true,
    skipCompositeImageData: true,
    skipThumbnail: true,
  }) as Psd;

  if (!psd.width || !psd.height) {
    throw new Error(`Invalid PSD size: ${sourceName}`);
  }

  if (existsSync(partsDir)) {
    rmSync(partsDir, {recursive: true, force: true});
  }
  mkdirSync(partsDir, {recursive: true});

  const flat = flattenLayers(psd.children, [], true);
  const usedNamesByGroup = new Map<string, Set<string>>();
  const parts: PartRecord[] = [];
  const defaultCanvas = createBlank(psd.width, psd.height);

  for (const {layer, groupPath, visible} of flat) {
    const group = resolveGroup(groupPath);
    const originalName = layer.name ?? 'layer';
    const baseName = sanitize(originalName);
    const used = usedNamesByGroup.get(group) ?? new Set<string>();
    usedNamesByGroup.set(group, used);
    const fileStem = uniqueName(baseName, used);
    const relativeFile = path.posix.join('parts', group, `${fileStem}.png`);
    const absoluteFile = path.join(characterDir, ...relativeFile.split('/'));

    const left = layer.left ?? 0;
    const top = layer.top ?? 0;
    const imageData = layer.imageData as ImageDataLike;

    const full = createBlank(psd.width, psd.height);
    blendSourceOver(full, imageData, left, top);
    writePng(absoluteFile, full);

    if (visible) {
      blendSourceOver(defaultCanvas, imageData, left, top);
    }

    parts.push({
      id: `${group}/${fileStem}`,
      group,
      name: originalName,
      file: relativeFile,
      defaultVisible: visible,
      left,
      top,
      width: imageData.width,
      height: imageData.height,
    });
  }

  const defaultRelative = 'default.png';
  writePng(path.join(characterDir, defaultRelative), defaultCanvas);

  const manifest: CharacterManifest = {
    characterId,
    source: sourceName,
    width: psd.width,
    height: psd.height,
    parts,
    defaultComposite: defaultRelative,
  };

  writeFileSync(
    path.join(characterDir, 'manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8',
  );

  maskFaceWashesToSkin(characterDir);

  console.log(
    `  layers: ${parts.length}, default visible: ${parts.filter((p) => p.defaultVisible).length}`,
  );
  console.log(`  wrote ${path.relative(projectRoot, characterDir)}`);
};

const main = () => {
  if (!existsSync(sourceDir)) {
    throw new Error(`Source directory not found: ${sourceDir}`);
  }

  const psdFiles = readdirSync(sourceDir)
    .filter((name) => name.toLowerCase().endsWith('.psd'))
    .map((name) => path.join(sourceDir, name))
    .sort((a, b) => a.localeCompare(b, 'ja'));

  if (psdFiles.length === 0) {
    throw new Error(`No .psd files found in ${sourceDir}`);
  }

  for (const psdFile of psdFiles) {
    extractCharacter(psdFile);
  }

  console.log('\nDone.');
};

main();
