import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { brand, font, minTouch, paper } from '@tenmina/tokens';
import { T, haptic, type IconName } from './ui';

/**
 * The tab bar (".tabbar" in the prototype): white, docked above the home indicator with a 1 px line on top. Each tab
 * is an icon over its name; the current one is cobalt text, the others muted. A count shows as a gold badge.
 */
export function TabBar({ state, descriptors, navigateToTab, insets, icons, badges }: BottomTabBarProps & {
  /** Icon per route name. Outline variants are used for tabs that are not selected. */
  icons: Record<string, IconName>;
  /** Optional count per route name, shown as a gold badge (for example, items waiting to upload). */
  badges?: Record<string, number | undefined>;
}) {
  return (
    <View
      accessibilityRole="tablist"
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', paddingTop: 8, paddingHorizontal: 8, paddingBottom: Math.max(insets.bottom, 10), backgroundColor: paper.ground, borderTopWidth: 1, borderTopColor: paper.line }}
    >
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const label = descriptors[route.key]?.options.title ?? route.name;
        const icon = icons[route.name] ?? 'ellipse';
        const badge = badges?.[route.name];
        const color = focused ? brand.cobaltText : paper.textMuted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={badge ? `${label}, ${badge}` : label}
            onPress={() => {
              if (!focused) {
                haptic('tap');
                navigateToTab(route.key);
              }
            }}
            style={({ pressed }) => ({ flex: 1, minHeight: minTouch + 6, alignItems: 'center', justifyContent: 'center', gap: 3, opacity: pressed ? 0.7 : 1 })}
          >
            <View>
              <Ionicons name={focused ? icon : (`${icon}-outline` as IconName)} size={22} color={color} />
              {badge ? (
                <View style={{ position: 'absolute', top: -6, right: -11, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: brand.gold, borderWidth: 2, borderColor: paper.ground, alignItems: 'center', justifyContent: 'center' }}>
                  <T v="footnote" color={brand.ink} style={{ fontSize: 10, lineHeight: 12, fontFamily: font.heavy }}>{String(badge)}</T>
                </View>
              ) : null}
            </View>
            <T v="footnote" color={color} style={{ fontSize: 11.5, lineHeight: 14, fontFamily: focused ? font.heavy : font.semibold }}>
              {label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}
