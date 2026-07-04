import {parseTsv} from '../lib/parse-tsv';
import type {ScriptLine} from '../lib/types';

const SAMPLE_TSV = `アリス\tQuelle taille, s'il vous plaît ?
アリス\tサイズはどうしますか？
SE\tテッテレー
アリス\tQuelle taille, s'il vous plaît ?
パチュリー\tUn petit.
パチュリー\tスモールで
SE\tピロリーン
アリス\tQuelle taille, s'il vous plaît ?
パチュリー\tUn moyen.
パチュリー\tミドルで
SE\tピロリーン
アリス\tQuelle taille, s'il vous plaît ?
パチュリー\tUn grand.
パチュリー\tラージで
SE\tピロリーン`;

export const sampleLines: ScriptLine[] = parseTsv(SAMPLE_TSV);
