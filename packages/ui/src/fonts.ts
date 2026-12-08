import { useFonts } from 'expo-font';
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
  DMSans_800ExtraBold,
  DMSans_800ExtraBold_Italic,
} from '@expo-google-fonts/dm-sans';
import { DMMono_500Medium } from '@expo-google-fonts/dm-mono';

/**
 * Loads DM Sans (design version 4), its heavy italic for the card's wordmark and DM Mono for the card's balance.
 * Returns true once they are ready or have failed (system fonts then stand in).
 */
export function useTenminaFonts(): boolean {
  const [loaded, failed] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold, DMSans_800ExtraBold, DMSans_800ExtraBold_Italic, DMMono_500Medium });
  return loaded || !!failed;
}

/** @deprecated The Bloc name. Loads DM Sans now; use `useTenminaFonts`. */
export const useBlocFonts = useTenminaFonts;
