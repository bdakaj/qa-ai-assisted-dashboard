# Workflow: password reset (demo)

1. Shopper requests a reset → an email with a link arrives. [SHOP-T23]
2. The link works **once** and for **30 minutes**. [decisions D3; SHOP-T24, SHOP-T25]
3. Requesting a new link **invalidates the older one**. [decisions D3; SHOP-T26; escaped bug SHOP-090]
4. After the reset, other sessions are signed out. [SHOP-T28]

Older text in `product/overview.md` says 60 minutes; D3 replaced it in release 2026.11.2.
