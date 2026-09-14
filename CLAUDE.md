# VIBIN mobile — working agreement

Expo/React Native app (iOS + Android target, Android-only submission path per
`d450fe8`) against the same backend as the `mingo-1.2` website repo.

## Standing policy

Same as the website repo: commit and push finished, verified changes to GitHub
automatically, without asking each time.

`git push origin master` → https://github.com/kobejanssen26-wq/vibin-mobile.git

**Difference from the website:** there is no "deploy to production" equivalent here.
Shipping a real update means an EAS build and a Google Play submission — a manual,
multi-day process with review, not something to trigger automatically. Auto-push to
GitHub; only build/submit to the store when explicitly asked.
