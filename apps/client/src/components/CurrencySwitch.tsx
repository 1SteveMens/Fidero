import { Pressable, View } from 'react-native';
import { brand, font } from '@tenmina/tokens';
import { T, haptic } from '@tenmina/ui';
import { useGuide } from '@tenmina/mobile';
import { CURRENCY_SIGN } from '@tenmina/shared';

/**
 * GH₵ | £ on the account card, in the lime band where the shield sits (UX proposal 7; moved onto the card by the
 * founder on 9 December 2026). One switch; every amount on the home follows. It is the one thing on the card pressed
 * besides the card itself (an exception to decision 2026-12-08, rule 7).
 * Shown only when a guide rate for the client's own currency is published. The account still holds the home
 * currency: the other one is a guide ("≈"), never a conversion.
 */
export function CurrencySwitch() {
  const g = useGuide();
  if (!g.home || !g.away) return null;
  const opts = [
    { key: 'home' as const, code: g.home },
    { key: 'away' as const, code: g.away },
  ];
  // Each tab is 44 points tall for the finger; the pills drawn inside stay small, and the negative margin keeps the
  // switch the same size in the lime band.
  return (
    <View accessibilityRole="tablist" accessibilityLabel="Show amounts in" style={{ flexDirection: 'row', alignItems: 'center', marginVertical: -6, marginHorizontal: -4 }}>
      <View style={{ position: 'absolute', left: 4, right: 4, top: 6, bottom: 6, borderRadius: 999, backgroundColor: 'rgba(19,20,31,0.1)' }} />
      {opts.map((o, i) => {
        const on = g.show === o.key;
        return (
          <Pressable
            key={o.key}
            onPress={() => {
              haptic('tap');
              g.setShow(o.key);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={o.key === 'home' ? `Show amounts in ${o.code}` : `Show amounts in ${o.code}, at the guide rate`}
            style={{ minWidth: 44, height: 44, justifyContent: 'center', paddingLeft: i === 0 ? 7 : 0, paddingRight: i === opts.length - 1 ? 7 : 0 }}
          >
            <View style={{ minWidth: 40, alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: on ? brand.ink : 'transparent' }}>
              <T v="footnote" color={on ? brand.lime : brand.ink} style={{ fontFamily: font.heavy, fontSize: 13, lineHeight: 16 }}>{CURRENCY_SIGN[o.code] ?? o.code}</T>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
