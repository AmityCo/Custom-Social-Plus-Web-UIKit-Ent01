import { Client } from '@amityco/ts-sdk';
import { useQueries } from '@tanstack/react-query';
import { useCustomization } from '~/v4/core/providers/CustomizationProvider';
import { getBadgeTags, getEarnedFounderBadges, UserTag } from '~/v4/social/utils/getBadgeTags';

const STALE_TIME_5_MINUTES = 5 * 60 * 1000;

/** What the server sends in `user.tags`. The SDK types it as `string[]`. */
type UserTagAssignment = { tagId: string; assignedAt: string };

const requests = new Map<string, Promise<UserTag[]>>();

/**
 * A user in a feed only carries the IDs of their tags, and the tag endpoints
 * are for admins. The user endpoint is the one that also sends the name,
 * description and colors, which the SDK leaves out, so this calls it directly.
 * Looking up several tags of one user at once makes one request.
 */
const fetchUserTags = (userId: string) => {
  const request =
    requests.get(userId) ??
    Client.getActiveClient()
      .http.get<{ tags?: UserTag[] }>(`/api/v3/users/${encodeURIComponent(userId)}`)
      .then(({ data }) => data.tags ?? [])
      .finally(() => requests.delete(userId));
  requests.set(userId, request);
  return request;
};

const fetchUserTag = async (userId: string, tagId: string) =>
  (await fetchUserTags(userId)).find((tag) => tag._id === tagId) ?? null;

/**
 * For a tag that the user doesn't have. Only admins can open a tag by its ID,
 * but searching for users who have it also sends the tag itself.
 */
const fetchTag = async (tagId: string) => {
  const { data } = await Client.getActiveClient().http.get<{ tags?: UserTag[] }>(
    `/api/v3/users?tagIds[]=${encodeURIComponent(tagId)}&options[limit]=1`,
  );
  return data.tags?.find((tag) => tag._id === tagId) ?? null;
};

/**
 * The tags to show as the user's badges: their own that have `badge:Name` in the
 * description, and the ones from `user_founder_badges` in the UIKit config for when
 * they joined. Each tag is fetched once, not once per user. A deleted user has
 * no badges.
 */
export const useUserTagBadges = (creator?: Amity.User | null): UserTag[] => {
  const { config } = useCustomization();
  const founderBadges = config?.user_founder_badges ?? [];
  const user = creator?.isDeleted ? null : creator;
  const assignments = (user?.tags ?? []) as unknown as UserTagAssignment[];

  const ownTags = useQueries({
    queries: assignments.map(({ tagId }) => ({
      queryKey: ['userTag', tagId],
      queryFn: () => fetchUserTag(user!.userId, tagId),
      staleTime: STALE_TIME_5_MINUTES,
    })),
  }).map(({ data }) => data);

  const founderTags = useQueries({
    queries: getEarnedFounderBadges(founderBadges, user?.createdAt).map(({ tag_id }) => ({
      queryKey: ['founderBadgeTag', tag_id],
      queryFn: () => fetchTag(tag_id),
      staleTime: STALE_TIME_5_MINUTES,
    })),
  }).map(({ data }) => data);

  return getBadgeTags(
    [...ownTags, ...founderTags],
    founderBadges.map(({ tag_id }) => tag_id),
  );
};
