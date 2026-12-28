import { Client } from '@amityco/ts-sdk';
import { useQueries } from '@tanstack/react-query';
import { useCustomization } from '~/v4/core/providers/CustomizationProvider';

const STALE_TIME_5_MINUTES = 5 * 60 * 1000;

/** What the server sends in `user.tags`. The SDK types it as `string[]`. */
type UserTagAssignment = { tagId: string; assignedAt: string };

export type UserTag = {
  _id: string;
  /** The ID shown in the console. The same as `_id` unless it was set through the API. */
  tagId: string;
  name: string;
  backgroundColor: string;
  textColor: string;
  isDeleted: boolean;
};

/**
 * A user in a feed only carries the IDs of their tags, and the tag endpoints
 * are for admins. The user endpoint is the one that also sends the name and
 * colors, which the SDK leaves out, so this calls it directly.
 */
const fetchUserTag = async (userId: string, tagId: string): Promise<UserTag | null> => {
  const { data } = await Client.getActiveClient().http.get<{ tags?: UserTag[] }>(
    `/api/v3/users/${encodeURIComponent(userId)}`,
  );
  return data.tags?.find((tag) => tag._id === tagId) ?? null;
};

/**
 * The user's tags that `user_tag_badges` in the UIKit config allows as badges,
 * in the order of the config. Each tag is fetched once, not once per user.
 */
export const useUserTagBadges = (user?: Amity.User | null): UserTag[] => {
  const { config } = useCustomization();
  const badgeIds = config?.user_tag_badges ?? [];
  const assignments = (user?.tags ?? []) as unknown as UserTagAssignment[];

  const tags = useQueries({
    queries: (user && badgeIds.length > 0 ? assignments : []).map(({ tagId }) => ({
      queryKey: ['userTag', tagId],
      queryFn: () => fetchUserTag(user!.userId, tagId),
      staleTime: STALE_TIME_5_MINUTES,
    })),
  }).map(({ data }) => data);

  return badgeIds.flatMap(
    (id) => tags.find((tag) => tag && !tag.isDeleted && (tag.tagId === id || tag._id === id)) ?? [],
  );
};
