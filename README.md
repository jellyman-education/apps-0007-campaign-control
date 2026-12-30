# Campaign Control | Jellyman Education

A browser-only campaign analytics app developed with ChatGPT for the JME AI App Development course. Open index.html locally or via GitHub Pages.

- Load the bundled synthetic sample or import a CSV.
- Filter by channel and inclusive date range; all metrics and exports use the same filtered subset.
- ROAS = total revenue / total spend; CPA = total spend / conversions; CTR = clicks / impressions; conversion rate = conversions / clicks. Zero denominators show N/A.
- Expected schema: date,channel,campaign,spend,impressions,clicks,conversions,revenue. AUD; YYYY-MM-DD; nonnegative amounts and counts; conversions <= clicks <= impressions.
- No API calls, login, credentials or runtime AI. Reload restores the sample. Never upload private workplace data to a public repo.
