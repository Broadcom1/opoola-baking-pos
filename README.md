# Opoola Baking and Cake Tools POS

A responsive, installable PWA prototype based on the provided sales inventory template.

## Run locally

Open the folder in VS Code and use a static-server extension (for example Live Server), or serve it with any static web server:

```text
http://localhost:8000
```

The app works on desktop and mobile browsers and can be installed where the browser exposes an install/PWA option.

## Included

- Responsive point-of-sale screen
- Product search, category filters and barcode lookup
- Cart quantity controls and payment method selection
- Product/inventory management
- Sales history and daily sales summary
- Local browser storage (prototype only)
- Offline shell service worker
- Original PDF price-list import (bundled PDF.js)
- PostgreSQL-ready schema in `schema.sql`

Use **Import price list** and select `Opoola Price List.pdf`. The app extracts item names,
cost prices and selling prices into the product catalog using the bundled PDF.js files.
CSV imports are also supported
with columns: `serial,name,cost,selling`.

## Database recommendation

Use PostgreSQL for the production system. It is reliable for inventory transactions and can support hosted multi-user deployments. For a fast hosted implementation, Supabase (PostgreSQL with authentication and APIs) or a managed PostgreSQL provider is recommended.

## Important production limitation

This static prototype stores data in browser localStorage. It is suitable for demonstration and single-device trials, but not as a secure shared inventory system. Production deployment needs a server API, PostgreSQL/Supabase integration, authentication, role permissions, transactional stock updates, receipt generation and backup configuration.
