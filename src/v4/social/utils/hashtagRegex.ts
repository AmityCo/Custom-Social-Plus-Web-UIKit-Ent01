// hashtag with sharp sign
export const hashtagRegex = /(?<![\p{L}\p{N}\p{M}_#])#([\p{L}\p{N}\p{M}_]{1,100})/gu;

/**
 * How well a text answers a "#tag" search, ignoring case: 'exact' when it has
 * that hashtag, 'prefix' when it only has longer ones (#Sydney finds
 * #SydneyEats), null when it has neither.
 */
export const matchHashtag = (text: string, keyword: string): 'exact' | 'prefix' | null => {
  const searchTerm = keyword.trim().replace(/^#/, '').toLowerCase();
  if (!searchTerm) return null;

  const tags = [...text.matchAll(hashtagRegex)].map((match) => match[1].toLowerCase());
  if (tags.includes(searchTerm)) return 'exact';
  return tags.some((tag) => tag.startsWith(searchTerm)) ? 'prefix' : null;
};

// hashtag without sharp sign
export const hashtagTextRegex = /^[\p{L}\p{N}\p{M}_]+$/u;

export const MAX_HASHTAGS = 30; // Maximum number of hashtags allowed in the editor
export const MAX_HASHTAG_LENGTH = 100; // Maximum characters in a hashtag text (excluding #)
