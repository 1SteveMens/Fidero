import { View } from 'react-native';
import { router } from 'expo-router';
import { space } from '@tenmina/tokens';
import { Button, Screen, T } from '@tenmina/ui';

/** A link that leads nowhere (an old notification, a mistyped address): a calm way back, never a blank error. */
export default function NotFound() {
  return (
    <Screen ground="paper" title="We couldn't find that">
      <View style={{ gap: space[3] }}>
        <T v="callout">This page has moved or no longer exists. Nothing has changed in your account.</T>
        <Button title="Go to Money" variant="primary" onPress={() => router.replace('/')} />
        <Button title="Get help" variant="quiet" onPress={() => router.replace('/help')} />
      </View>
    </Screen>
  );
}
