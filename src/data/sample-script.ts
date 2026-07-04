import sampleJson from '../../data/sample.json';
import {parseScript} from '../lib/parse-script';
import type {VideoScript} from '../lib/types';

export const sampleScript: VideoScript = parseScript(sampleJson);
