import {parseTsv} from '../lib/parse-tsv';
import type {ScriptLine} from '../lib/types';

const SAMPLE_TSV = `アリス\tQuelle taille, s'il vous plaît ?
アリス\tサイズはどうしますか？
アリス\tQuelle taille, s'il vous plaît ?
パチュリー\tUn petit.
パチュリー\tスモールで
アリス\tQuelle taille, s'il vous plaît ?
パチュリー\tUn moyen.
パチュリー\tミドルで
アリス\tQuelle taille, s'il vous plaît ?
パチュリー\tUn grand.
パチュリー\tラージで`;

export const sampleLines: ScriptLine[] = parseTsv(SAMPLE_TSV);
