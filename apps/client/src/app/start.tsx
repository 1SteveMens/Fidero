import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { brand, font, radius, space } from '@tenmina/tokens';
import { Screen, T, haptic, usePalette, type IconName } from '@tenmina/ui';
import { secureSet } from '@tenmina/mobile';
import { FIRST_RUN_KEY } from '../lib';

/**
 * First run: two front doors (UX proposal 8, 8 December 2026; decision 2026-11-12 two front doors). On first open,
 * with nothing running yet, the client sees one question, "What do you need done at home?", and the two things
 * Tenmina launches with: a school or hospital bill paid straight to them, and a check on a plot or house. "Just
 * looking around" goes to the home. Two big doors, not five empty tabs.
 */
export default function Start() {
  const done = (to: string) => {
    haptic('tap');
    void secureSet(FIRST_RUN_KEY, '1').catch(() => undefined);
    router.replace(to as never);
  };
  return (
    <Screen ground="paper" title="What do you need done at home?" eyebrow="Tenmina">
      <View style={{ gap: space[3] }}>
        <Door
          icon="school-outline"
          lime
          title="Pay a school or hospital bill"
          detail="Paid straight to them. You see the receipt."
          onPress={() => {
            void secureSet(FIRST_RUN_KEY, '1').catch(() => undefined);
            router.replace('/bill/new');
          }}
        />
        <Door icon="location-outline" title="Check a plot or house" detail="Before you pay anyone. A visit, photos and the records." onPress={() => done('/order')} />
      </View>
      <Pressable onPress={() => done('/')} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: space[4] }}>
        <T v="callout" color={brand.cobaltText} style={{ fontFamily: font.bold }}>Just looking around</T>
      </Pressable>
    </Screen>
  );
}

function Door({ icon, title, detail, lime, onPress }: { icon: IconName; title: string; detail: string; lime?: boolean; onPress: () => void }) {
  const p = usePalette();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${detail}`}
      style={({ pressed }) => ({ borderRadius: radius.lg, padding: space[4], gap: space[3], minHeight: 150, backgroundColor: lime ? brand.lime : p.surface, opacity: pressed ? 0.85 : 1 })}
    >
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: lime ? brand.ink : brand.paper, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={22} color={lime ? brand.lime : brand.ink} />
      </View>
      <View style={{ gap: 4 }}>
        <T v="title" color={brand.ink} style={{ fontSize: 22, lineHeight: 27, letterSpacing: -0.5 }}>{title}</T>
        <T v="callout" color={brand.ink} style={{ opacity: 0.75 }}>{detail}</T>
      </View>
      <Ionicons name="arrow-forward" size={20} color={brand.ink} style={{ position: 'absolute', right: space[4], top: space[4] }} />
    </Pressable>
  );
}
