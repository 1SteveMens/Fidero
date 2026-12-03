import { useFonts } from 'expo-font';
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
  DMSans_800ExtraBold,
} from '@expo-google-fonts/dm-sans';

/** Loads DM Sans (design version 4). Returns true once it is ready or has failed (system fonts then stand in). */
export function useTenminaFonts(): boolean {
  const [loaded, failed] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_600SemiBold, DMSans_700Bold, DMSans_800ExtraBold });
  return loaded || !!failed;
}

/** @deprecated The Bloc name. Loads DM Sans now; use `useTenminaFonts`. */
export const useBlocFonts = useTenminaFonts;
