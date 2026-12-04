import type { IconName } from '@tenmina/web-ui';

/** Portal sections (03, information architecture; prototype p-home): Money first, as in the client app.
 * `phone` marks the five in the phone tab bar, which uses the client app's names (2.4: Errands, You) where `short`
 * is set; the inbox sits in the phone's top bar. */
export const TABS: { href: string; label: string; icon: IconName; phone: boolean; short?: string; also?: string[] }[] = [
  { href: '/', label: 'Money', icon: 'money', phone: true, also: ['/', '/money'] },
  { href: '/property', label: 'Property', icon: 'home', phone: true },
  { href: '/family', label: 'Family', icon: 'heart', phone: true },
  { href: '/projects', label: 'Projects', short: 'Errands', icon: 'grid', phone: true },
  { href: '/inbox', label: 'Inbox', icon: 'inbox', phone: false },
  { href: '/account', label: 'Account', short: 'You', icon: 'user', phone: true },
];
/** Pages for professionals, sellers, institutions, partners and others who use the portal (DA-13). */
export const ROLE_HOME: Record<string, string> = {
  LW: '/work', SV: '/work', RN: '/work', IN: '/work', QS: '/work', CE: '/work',
  SE: '/seller', DV: '/seller', CT: '/contractor', IC: '/institution', PT: '/partner', IS: '/insurer',
  FM: '/family-member', TN: '/tenant', AR: '/authority',
};
