const FRENCH_PATTERN = /[àâäéèêëïîôùûüçœæÀÂÄÉÈÊËÏÎÔÙÛÜÇŒÆ]/;

export const detectLanguage = (text: string): 'fr' | 'ja' => {
  if (FRENCH_PATTERN.test(text)) {
    return 'fr';
  }

  if (/[a-zA-Z]/.test(text) && !/[\u3040-\u30ff\u4e00-\u9faf]/.test(text)) {
    return 'fr';
  }

  return 'ja';
};
