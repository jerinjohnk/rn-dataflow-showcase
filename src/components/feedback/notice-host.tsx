import { router } from 'expo-router';
import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useNoticeActions, useNotices } from '@/store/hooks';
import type { Notice } from '@/store/session-store';
import { duration, easeOut } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { OfflineBanner } from './offline-banner';

const AUTO_DISMISS_MS = 5000;
const ACTION_DISMISS_MS = 10_000;
const TAB_BAR_CLEARANCE = 64;

const NoticeToast = ({ notice }: { notice: Notice }) => {
  const theme = useTheme();
  const { dismissed } = useNoticeActions();

  const { action } = notice;

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(
      [notice.title, notice.body].filter(Boolean).join('. '),
    );
  }, [notice.title, notice.body]);

  useEffect(() => {
    const timer = setTimeout(
      () => dismissed(notice.id),
      action ? ACTION_DISMISS_MS : AUTO_DISMISS_MS,
    );
    return () => clearTimeout(timer);
  }, [action, dismissed, notice.id]);

  const accent = { success: theme.success, info: theme.info, danger: theme.danger }[notice.tone];
  const icon = notice.tone === 'success' ? 'check' : notice.tone === 'danger' ? 'warning' : 'info';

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
        shadowColor: '#000',
        shadowOpacity: 0.18,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
      }}
    >
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 14,
          backgroundColor: accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={14} color={theme.onAccent} />
      </View>
      <Pressable
        style={{ flex: 1 }}
        onPress={() => dismissed(notice.id)}
        accessibilityRole="button"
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
          onPress={() => {
            dismissed(notice.id);
            router.push(action.href);
          }}
          style={{
            paddingHorizontal: space.md,
            height: 32,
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
        bottom: insets.bottom + TAB_BAR_CLEARANCE,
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

export { NoticeHost };
