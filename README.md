# Wisp website

The launch site for Wisp, a free launcher for Minecraft: Java Edition. Next.js, exported as plain files.

    pnpm install
    pnpm dev          # http://localhost:4310
    pnpm build        # refreshes the version list, then writes the site to out/
    pnpm serve        # the built site on http://localhost:4311
    pnpm test         # which releases count as public
    pnpm typecheck

- **Versions**: `lib/releases.ts` decides what counts as a public version (a plain `v1.2.3` tag with the public installer names). The build saves the list in `lib/releases.json`; the page then asks GitHub again, so a new release shows without a rebuild. Tester builds never qualify.
- **"Coming in the next version"** tags go away by themselves once a version after 0.2.0 is public.
- **Art**: `pnpm art` cuts the generated paintings from the app repo's `design/art/website/ember` into `public/art`.
- **Under a sub-path**: set `NEXT_PUBLIC_BASE`, for example `/wisp`.
