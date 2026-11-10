# fix/mobile progress

Branch: fix/mobile (never push to main). Serve: python -m http.server 4989 --bind 127.0.0.1 --directory C:\Users\wjack\wing-site-mobile
Screens: mobile-shots/ (page-before.png, page-after.png at 375 wide; desktop/ holds 1440 before/after)

## Done
- Cloned, branch created, before shots of all 41 pages at 375 and 1440.
- Automated audit at 375: no horizontal overflow, no tap targets under 44px, no body text under 14px on any page.
- Round 1 CSS appended to style.css under "phone fixes (fix/mobile)": home hero collision, reading-block veil over 3D piece, h2+p gap, thanks stage, thanks nav link.

## Next
- Verify round 1 at 375x667, 360, 390 and desktop 1440; tune.
- After shots for every page, commit, push fix/mobile.

## Resume step
Run the server, open http://127.0.0.1:4989/index.html at 375 wide, compare with mobile-shots/index-before.png, continue from "Next".
