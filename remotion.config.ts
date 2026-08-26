import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
// Studio 起動のたびに新しいタブを開かない。既存の localhost:3000 を使う。
Config.setShouldOpenBrowser(false);
