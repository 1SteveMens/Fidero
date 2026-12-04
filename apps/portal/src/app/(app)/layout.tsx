'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Icon, Skeleton, useGet, useSession } from '@tenmina/web-ui';
import { TABS } from '@/lib/nav';

const initials = (name?: string) => (name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

/** The client portal's frame (03, 6.1f; prototype p-home). Laptop: the white side bar with the sections, the inbox
 * count and the person at the foot. Phone: a white top bar and a tab bar at the foot. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { me, loading } = useSession();
  const router = useRouter();
  const path = usePathname();
  const unread = useGet<{ unread?: number; count?: number }>(me ? '/v1/me/notifications/unread-count' : null);
  useEffect(() => {
    if (!loading && !me) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [loading, me, router, path]);
  const active = (t: (typeof TABS)[number]) => (t.also ?? [t.href]).some((h) => (h === '/' ? path === '/' : path === h || path.startsWith(h + '/')));
  const count = unread.data ? unread.data.unread ?? unread.data.count ?? 0 : 0;
  return (
    <div className="pt-desk">
      <aside className="pt-side">
        <div style={{ padding: '0 12px' }}><Link href="/" className="pt-wordmark" aria-label="Tenmina, Money">tenmina</Link></div>
        <nav aria-label="Main">
          {TABS.map((t) => {
            const on = active(t);
            const n = t.href === '/inbox' ? count : 0;
            return (
              <Link key={t.href} href={t.href} className="navlink" aria-current={on ? 'page' : undefined}>
                <Icon name={t.icon} size={19} />{t.label}
                {n ? <span className={`chip ${on ? 'chip-cobalt' : ''}`} aria-label={`${n} unread`}>{n}</span> : null}
              </Link>
            );
          })}
        </nav>
        {me ? (
          <Link href="/account" className="pt-me">
            <span className="pt-avatar" aria-hidden>{initials(me.full_name)}</span>
            <span style={{ minWidth: 0 }}><span style={{ display: 'block', fontWeight: 700 }}>{me.full_name}</span><span className="muted" style={{ fontSize: 12.5 }}>Account</span></span>
          </Link>
        ) : null}
      </aside>
      <div style={{ minWidth: 0 }}>
        <header className="pt-top">
          <div className="pt-top-inner" style={{ justifyContent: 'space-between' }}>
            <Link href="/" className="pt-wordmark" aria-label="Tenmina, Money">tenmina</Link>
            <Link href="/inbox" className="circle-btn" aria-label={count ? `Inbox, ${count} unread` : 'Inbox'}>
              <Icon name="bell" size={20} />
              {count ? <span aria-hidden style={{ position: 'absolute', top: 9, right: 10, width: 9, height: 9, borderRadius: 5, background: 'var(--gold)', boxShadow: '0 0 0 2px var(--color-surface)' }} /> : null}
            </Link>
          </div>
        </header>
        <main className="pt-main">{loading || !me ? <Skeleton lines={6} /> : children}</main>
      </div>
      <nav className="pt-bottom" aria-label="Sections">
        {TABS.filter((t) => t.phone).map((t) => (
          <Link key={t.href} href={t.href} aria-current={active(t) ? 'page' : undefined}><Icon name={t.icon} size={22} stroke={active(t) ? 2.2 : 1.9} />{t.short ?? t.label}</Link>
        ))}
      </nav>
    </div>
  );
}
