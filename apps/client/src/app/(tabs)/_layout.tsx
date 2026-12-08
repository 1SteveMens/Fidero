import { Redirect, Tabs } from "expo-router";
import { TabBar } from "@tenmina/ui";
import { useSession } from "@tenmina/mobile";
import { QuickApproveProvider } from "../../components/QuickApprove";

const ICONS = {
  index: "wallet",
  property: "home",
  family: "heart",
  projects: "list",
  account: "person",
} as const;

/**
 * Tabs match the portal (docs/specs/03 2.3a, 2.4): Money, Property, Family, Errands (projects and errands), You.
 * The route names stay as they were (index, projects, account), so links into the app keep working.
 */
export default function TabsLayout() {
  const { status } = useSession();
  if (status !== "signedIn") return <Redirect href="/welcome" />;
  return (
    <QuickApproveProvider>
      <Tabs
        tabBar={(props) => <TabBar {...props} icons={ICONS} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="index" options={{ title: "Money" }} />
        <Tabs.Screen name="property" options={{ title: "Property" }} />
        <Tabs.Screen name="family" options={{ title: "Family" }} />
        <Tabs.Screen name="projects" options={{ title: "Errands" }} />
        <Tabs.Screen name="account" options={{ title: "You" }} />
      </Tabs>
    </QuickApproveProvider>
  );
}
