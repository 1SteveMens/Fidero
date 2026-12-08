import { View } from 'react-native';
import { router } from 'expo-router';
import { space } from '@tenmina/tokens';
import { Button, Screen, T } from '@tenmina/ui';

/** A link that leads nowhere: a calm way back to the jobs, never a blank error. */
export default function NotFound() {
  return (
    <Screen ground="paper" title="We couldn't find that">
      <View style={{ gap: space[3] }}>
        <T v="callout">This job or page has moved or no longer exists. Your saved work is safe on this phone.</T>
        <Button title="Go to my jobs" variant="primary" onPress={() => router.replace('/')} />
        <Button title="Get help" variant="quiet" onPress={() => router.replace('/help')} />
      </View>
    </Screen>
  );
}
