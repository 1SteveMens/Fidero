import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { brand } from '@tenmina/tokens';

/**
 * The Haily mark (decision docs/decisions/2026-12-09-name-haily.md): a lowercase h with a dot over its right leg,
 * so it reads "hi". Haily: white h and lime dot on cobalt. Haily Field: ink h and cobalt dot on lime.
 */
export function Mark({ size = 32, app = 'client' }: { size?: number; app?: 'client' | 'field' }) {
  const [ground, h, dot] = app === 'field' ? [brand.lime, brand.ink, brand.cobalt] : [brand.cobalt, brand.paper, brand.lime];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Rect width={100} height={100} rx={23} fill={ground} />
      <Path d="M34 24V76M34 60C34 47 41 42 50 42S66 47 66 60V76" stroke={h} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={66} cy={23} r={8.5} fill={dot} />
    </Svg>
  );
}
