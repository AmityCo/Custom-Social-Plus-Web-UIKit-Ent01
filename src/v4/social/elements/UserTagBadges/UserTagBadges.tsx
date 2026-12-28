import React from 'react';
import { Typography } from '~/v4/core/components';
import { useAmityElement } from '~/v4/core/hooks/uikit';
import { useUserTagBadges } from '~/v4/social/hooks/useUserTagBadges';
import styles from './UserTagBadges.module.css';

interface UserTagBadgesProps {
  user?: Amity.User | null;
  pageId?: string;
  componentId?: string;
  /** Shown after the badges, only when the user has any. */
  children?: React.ReactNode;
}

export const UserTagBadges = ({
  user,
  pageId = '*',
  componentId = '*',
  children,
}: UserTagBadgesProps) => {
  const elementId = 'user_tag_badge';
  const { accessibilityId, isExcluded } = useAmityElement({ pageId, componentId, elementId });
  const tags = useUserTagBadges(user);

  if (isExcluded || tags.length === 0) return null;

  return (
    <div className={styles.userTagBadges}>
      {tags.map((tag) => (
        <Typography.CaptionSmall
          key={tag._id}
          data-testid={accessibilityId}
          className={styles.userTagBadges__badge}
          style={{ backgroundColor: tag.backgroundColor, color: tag.textColor }}
        >
          {tag.name}
        </Typography.CaptionSmall>
      ))}
      {children}
    </div>
  );
};
