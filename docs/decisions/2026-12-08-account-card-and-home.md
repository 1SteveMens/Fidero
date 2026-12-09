# Decision: the account card and the Money home in the client app

Date: 8 December 2026
Decided by: the founder

## Context

The founder reviewed the Money home of the Tenmina client app on the design canvas (https://claude.ai/artifact/SznvmZvNV96SMWSXi5V2ZM, boards 15 to 21). They found the earlier home too plain, too busy and too close to what was there. They asked for a bold header, a card that looks like a card with no buttons on it, a page that reads as full, and the person's name with a greeting always at the top. From reference pictures they chose a two-tone card, lime over ink, with a soft ring pattern, and a layout of grey tiles under the card. They removed an analytics panel and a black summary card from the draft. Board 21 is the approved design.

This decision changes rule 1 and rule 2 of `2026-12-03-cobalt-and-lime.md` for the account card only. Every other rule there stands.

## Decision

### The account card

1. **Two-tone.** A lime top (about 53 per cent of the height) and an ink bottom, in the shape and proportions of a bank card (width to height 1.586), radius 24.
2. **Soft rings.** Fine concentric rings from the lower right corner: ink at about 10 per cent on the lime, white at about 7 per cent on the ink.
3. **No shadow.** The card sits flat on the page like everything else (the founder removed the glow on 8 December 2026). It is the only place in the app with a pattern of this kind.
4. **On the lime:** the "tenmina" wordmark in heavy italic, "Held at" and the bank's name, and a shield icon.
5. **On the ink:** the balance in DM Mono, the holder's name and the account reference, and a cobalt seal with a tick.
6. **Never a payment card.** No card number, expiry date, chip, contactless mark or card scheme logo. Tenmina does not issue cards; the card shows money a licensed bank holds.
7. **Nothing to press on it.** Pay in, Statement and Set aside are buttons under the card, never on it. Pay in is the lime button. One exception, from 9 December 2026: the GH₵ | £ currency switch sits on the card, in the lime band where the shield was (`2026-12-09-monthly-statements-and-currency-on-card.md`).

### The Money home, from the top

1. A greeting with the person's name ("Good evening," then the full name), their initials and the notifications bell. Always shown.
2. The account card, then Pay in, Statement and Set aside.
3. Four white tiles in two rows on a light grey page: Family bills, Property, Errands, Events. Each has an icon, a count, its name and an amount, or "Nothing due". The count is quiet grey ("3 deals", "2 open", "1 planned"). One tile at most is gold: the one holding the most urgent thing that needs the person, with its verb ("2 to approve") and the amount that waits. A tile opens its tab.
4. One progress panel for the build or deal furthest along but not finished.

No "Also needs you" list on the home (founder, 8 December 2026). Everything that needs the person is on its tab and behind the bell, whose gold dot shows while anything does.

**The cedi sign.** DM Sans and DM Mono have no cedi sign (₵), so a phone borrowed it from another font at regular weight and it looked thin and odd next to a heavy amount. The apps now draw the sign in the phone's own font at the weight of the text around it, as in the mockup.

The page is full and scrolls. There is no stack of wallets or cards. Amounts on the tiles are sums of the person's own items in the account's currency, and every figure shown on the design canvas is sample data.

## Consequences

- Built on 8 December 2026 in the client app (`apps/client/src/app/(tabs)/index.tsx`) and the shared card (`TenminaAccountCard` in `packages/ui/src/money.tsx`). The Money screen uses the same card.
- New fonts: DM Sans 800 italic for the wordmark and DM Mono 500 for the balance (`packages/tokens`, `packages/ui/src/fonts.ts`).
- `docs/specs/03` section 6.1f is updated to match (v0.22).
- The same day the founder asked for the shadow to go and for the same changes on the other pages. The web portal now has the same card (no shadow) on its Money home, Money page and Family page, and the same home: the greeting with the name, Pay in, Statement and Set aside under the card, the four tiles with one gold at most, the build or deal furthest along, and no "Also needs you" list. A single payment to approve in the gold tile opens the approval straight away. The portal keeps its Commitments and Activity panels under the tiles. Money panels that are not the account (a deal's money on its page) are white panels, not cards. The back office has no account card.
