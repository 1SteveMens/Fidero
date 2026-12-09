import { useEffect } from 'react';
import { Redirect, Stack, SplashScreen, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { paper } from '@tenmina/tokens';
import { useBlocFonts } from '@tenmina/ui';
import { GuideProvider, SessionProvider, StartingScreen, UpdateRequiredScreen, useSession } from '@tenmina/mobile';

void SplashScreen.preventAutoHideAsync();

/** Approvals open as sheets on a white ground; everything else draws its own header. */
const sheet = {
  presentation: 'formSheet' as const,
  sheetAllowedDetents: [0.96],
  sheetGrabberVisible: true,
  sheetCornerRadius: 28,
  contentStyle: { backgroundColor: paper.ground },
};

/** Screens that work signed out. Every other link waits for sign-in; it never approves anything by itself. */
const PUBLIC = ['welcome', 'sign-in', 'sign-up', 'forgot-password', 'help'];

function Root() {
  const { status, update } = useSession();
  const segments = useSegments();
  useEffect(() => {
    // The starting screen is visible from the first render, so the splash can go at once.
    void SplashScreen.hideAsync();
  }, [status]);
  if (status === 'loading') return <StartingScreen />;
  // SCR-APP-05: an app below the minimum version shows only this (FR-APP-006).
  if (update) return <UpdateRequiredScreen info={update} />;
  const first = segments[0] as string | undefined;
  return (
    <>
      {status === 'signedOut' && first && !PUBLIC.includes(first) && first !== '(tabs)' ? <Redirect href="/welcome" /> : null}
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
        <Stack.Screen name="face-id" options={{ animation: 'fade' }} />
        <Stack.Screen name="release/[id]" options={sheet} />
        <Stack.Screen name="invoice/[id]" options={sheet} />
        <Stack.Screen name="set-aside/[id]" options={sheet} />
        <Stack.Screen name="payee-change/[id]" options={sheet} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const ready = useBlocFonts();
  if (!ready) return null;
  return (
    <SessionProvider app="client">
      <GuideProvider>
        <Root />
      </GuideProvider>
    </SessionProvider>
  );
}
