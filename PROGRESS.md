# fix/mobile progress

Branch: fix/mobile (never push to main). Serve: python -m http.server 4989 --bind 127.0.0.1 --directory C:\Users\wjack\wing-site-mobile
Screens: mobile-shots/ (page-before.png, page-after.png at 375 wide; desktop/ holds 1440 before/after)

## Done
- Cloned, branch created, before shots of all 41 pages at 375 and 1440.
- Automated audit at 375: no horizontal overflow, no tap targets under 44px, no body text under 14px on any page.
- Round 1 CSS appended to style.css under "phone fixes (fix/mobile)": home hero collision, reading-block veil over 3D piece, h2+p gap, thanks stage, thanks nav link.

- Round 2: nav fits inside the gutters from 320 to 430 wide, small-phone h1 step-down, blog article veil, headers above the 3D stage, thanks veil moved to the header.
- Verified at 320, 360, 375, 390 wide (no overflow, no clipped menu button, no small tap targets) and at 375x667. Menu, FAQ, form validation and tel links checked. After shots saved for all 41 pages, phone and desktop.

## Next
- Jack reviews http://localhost:4989 on a phone-width window. Nothing is live until fix/mobile is merged into main.
- Optional later: bump the style.css?v= cache string in the HTML when merging.

## Resume step
Nothing in flight. To recheck: start the server, open any page at 375 wide, compare with mobile-shots/<page>-before.png and <page>-after.png.
