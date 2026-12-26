// Toast notices ("Order placed", "Review not posted") and the offline banner, stacked
// above the tab bar. Code anywhere posts a notice to the session store; this shows it.
import { router } from 'expo-router';
import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useNoticeActions, useNotices } from '@/store/hooks';
import type { Notice } from '@/store/session-store';
import { duration, easeOut, hold } from '@/theme/motion';
import { elevation, radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { OfflineBanner } from './offline-banner';

// #region Toast
const TONE_ICON: Record<Notice['tone'], IconName> = {
  success: 'check',
  info: 'info',
  danger: 'warning',
};

const NoticeToast = ({ notice }: { notice: Notice }) => {
  const theme = useTheme();
  const { dismissed } = useNoticeActions();

  const { action } = notice;
  const spoken = [notice.title, notice.body].filter(Boolean).join('. ');

  // A toast appears without focus moving to it, so screen readers are told explicitly.
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(spoken);
  }, [spoken]);

  // One with a button stays longer: the user needs time to reach it.
  useEffect(() => {
    const timer = setTimeout(
      () => dismissed(notice.id),
      action ? hold.noticeWithAction : hold.notice,
    );
    return () => clearTimeout(timer);
  }, [action, dismissed, notice.id]);

  const accent = theme[notice.tone];

  return (
    <Animated.View
      entering={FadeInDown.duration(duration.base).easing(easeOut)}
      exiting={FadeOutDown.duration(duration.fast)}
      layout={LinearTransition.duration(duration.base)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        padding: space.md,
        paddingLeft: space.lg,
        borderRadius: radius.lg,
        backgroundColor: theme.ink,
        shadowColor: theme.shadow,
        ...elevation.toast,
      }}
    >
      <View
        style={{
          width: size.badge.notice,
          height: size.badge.notice,
          borderRadius: radius.pill,
          backgroundColor: accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={TONE_ICON[notice.tone]} size={size.icon.sm} color={theme.onAccent} />
      </View>
      <Pressable
        style={{ flex: 1 }}
        onPress={() => dismissed(notice.id)}
        accessibilityRole="button"
        accessibilityLabel={spoken}
        accessibilityHint="Dismisses the notice"
      >
        <Text variant="bodyStrong" style={{ color: theme.background }}>
          {notice.title}
        </Text>
        {notice.body ? (
          <Text variant="caption" style={{ color: theme.inkFaint }}>
            {notice.body}
          </Text>
        ) : null}
      </Pressable>
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={() => {
            dismissed(notice.id);
            router.push(action.href);
          }}
          style={{
            paddingHorizontal: space.md,
            height: size.control.action,
            borderRadius: radius.pill,
            backgroundColor: theme.background,
            justifyContent: 'center',
          }}
        >
          <Text variant="caption" style={{ fontWeight: '700' }}>
            {action.label}
          </Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
};
// #endregion

// #region Host
// Sits above the tab bar on every screen: up to three notices, then the offline banner.
const NoticeHost = () => {
  const insets = useSafeAreaInsets();
  const notices = useNotices();
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: space.lg,
        right: space.lg,
        bottom: insets.bottom + size.layout.tabBarClearance,
        gap: space.sm,
      }}
    >
      {notices.map((notice) => (
        <NoticeToast key={notice.id} notice={notice} />
      ))}
      <OfflineBanner />
    </View>
  );
};
// #endregion

export { NoticeHost };
