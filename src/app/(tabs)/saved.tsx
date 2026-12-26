// The saved tab: ids from Zustand (persisted), each row reading its product from the query cache.
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown, FadeOutLeft, LinearTransition } from 'react-native-reanimated';

import { StateView } from '@/components/feedback/state-view';
import { Screen } from '@/components/ui/screen';
import { TabHeader } from '@/components/ui/tab-header';
import { SavedRow } from '@/features/saved/saved-row';
import { useBottomSpacing } from '@/hooks/use-bottom-spacing';
import { useSavedIds } from '@/store/hooks';
import { duration } from '@/theme/motion';
import { space } from '@/theme/tokens';

const SavedScreen = () => {
  const bottomSpacing = useBottomSpacing();
  const ids = useSavedIds();

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: bottomSpacing }}>
        <TabHeader
          eyebrow={ids.length ? `${ids.length} saved` : 'Tap ♥ on any product'}
          title="Saved"
        />
        {ids.length === 0 ? (
          <StateView
            icon="heart"
            title="Nothing saved yet"
            body="Saved ids live in Zustand and survive restarts. Each card loads through useQueries, so cached products show at once."
            actionLabel="Find something"
            onAction={() => router.navigate('/')}
          />
        ) : (
          <View style={{ paddingHorizontal: space.xl, gap: space.sm }}>
            {ids.map((id) => (
              <Animated.View
                key={id}
                entering={FadeInDown.duration(duration.base)}
                exiting={FadeOutLeft.duration(duration.base)}
                layout={LinearTransition.duration(duration.base)}
              >
                <SavedRow id={id} />
              </Animated.View>
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
};

export default SavedScreen;
