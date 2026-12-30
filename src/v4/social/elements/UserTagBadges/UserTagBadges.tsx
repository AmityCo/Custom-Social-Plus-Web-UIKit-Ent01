import React from 'react';
import clsx from 'clsx';
import { Typography } from '~/v4/core/components';
import { useAmityElement } from '~/v4/core/hooks/uikit';
import { useUserTagBadges } from '~/v4/social/hooks/useUserTagBadges';
import styles from './UserTagBadges.module.css';

interface UserTagBadgesProps {
  user?: Amity.User | null;
  pageId?: string;
  componentId?: string;
  /** How many badges to show before "+N". */
  max?: number;
  /** Shows every badge, on more lines if needed. */
  showAll?: boolean;
  /** Shown after the badges, only when the user has any. */
  children?: React.ReactNode;
}

export const UserTagBadges = ({
  user,
  pageId = '*',
  componentId = '*',
  max = 2,
  showAll = false,
  children,
}: UserTagBadgesProps) => {
  const elementId = 'user_tag_badge';
  const { accessibilityId, isExcluded } = useAmityElement({ pageId, componentId, elementId });
  const badges = useUserTagBadges(isExcluded ? null : user);

  if (badges.length === 0) return null;

  const shownBadges = showAll ? badges : badges.slice(0, max);
  const hiddenCount = badges.length - shownBadges.length;

  return (
    <div className={clsx(styles.userTagBadges, showAll && styles['userTagBadges--wrap'])}>
      {shownBadges.map((badge) => (
        <Typography.CaptionSmall
          key={badge._id}
          data-testid={accessibilityId}
          className={styles.userTagBadges__badge}
          style={{ backgroundColor: badge.backgroundColor, color: badge.textColor }}
        >
          {badge.name}
        </Typography.CaptionSmall>
      ))}
      {hiddenCount > 0 && (
        <Typography.CaptionSmall
          data-testid={`${accessibilityId}_more`}
          className={clsx(styles.userTagBadges__badge, styles['userTagBadges__badge--more'])}
        >
          +{hiddenCount}
        </Typography.CaptionSmall>
      )}
      {children}
    </div>
  );
};
