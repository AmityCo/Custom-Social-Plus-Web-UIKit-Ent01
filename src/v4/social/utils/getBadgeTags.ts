import type { FounderBadge } from '~/v4/core/providers/CustomizationProvider/CustomizationProvider';

export type UserTag = {
  _id: string;
  name: string;
  description?: string;
  backgroundColor: string;
  textColor: string;
  isDeleted: boolean;
  createdAt: string;
};

const BADGE_MARKER = /\bbadge\s*:([^,;\n]+)/i;

/**
 * Which badge a tag stands for: `badge:Founder` in its description gives
 * `founder`.
 */
export const getBadgeKey = (tag: UserTag) =>
  BADGE_MARKER.exec(tag.description ?? '')?.[1]
    .trim()
    .toLowerCase();

/**
 * The tags to show as badges, oldest first: the ones with `badge:Name` in their
 * description, and the ones in `badgeTagIds`. All others are internal and must
 * not be shown. When a tag was replaced by a new one for the same badge and the
 * user still has both, only the newest is kept.
 */
export const getBadgeTags = (
  tags: (UserTag | null | undefined)[],
  badgeTagIds: string[] = [],
): UserTag[] => {
  const badges = new Map<string, UserTag>();

  tags.forEach((tag) => {
    if (!tag || tag.isDeleted) return;
    const key = getBadgeKey(tag) || (badgeTagIds.includes(tag._id) && tag._id);
    if (!key) return;
    const current = badges.get(key);
    if (!current || tag.createdAt > current.createdAt) badges.set(key, tag);
  });

  return [...badges.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
};

/** The badges that a user gets for when they joined. */
export const getEarnedFounderBadges = (founderBadges: FounderBadge[], joinedAt?: string) => {
  const joined = Date.parse(joinedAt ?? '');
  return founderBadges.filter(
    ({ joined_from, joined_before }) =>
      joined >= Date.parse(joined_from) && joined < Date.parse(joined_before),
  );
};
