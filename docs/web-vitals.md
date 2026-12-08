# Core Web Vitals in plain language

Core Web Vitals describe three parts of a page experience: how quickly the main content appears, how quickly the page responds when someone interacts, and whether the page unexpectedly jumps around. They are real-user experience metrics, not a score for how clever the code looks.

## Thresholds at a glance

| Metric | Good | Needs improvement | Poor |
|---|---:|---:|---:|
| Largest Contentful Paint (LCP) | 2.5 s or less | Over 2.5 s up to 4 s | Over 4 s |
| Interaction to Next Paint (INP) | 200 ms or less | Over 200 ms up to 500 ms | Over 500 ms |
| Cumulative Layout Shift (CLS) | 0.1 or less | Over 0.1 up to 0.25 | Over 0.25 |

These are the current recommended thresholds. Evaluate field data at the 75th percentile (p75), and segment mobile and desktop so that a fast desktop experience does not hide a slow phone experience. A page passes the Core Web Vitals assessment when the p75 values for all three metrics are in the good range.

## LCP: when the main content becomes visible

**Largest Contentful Paint (LCP)** measures when the largest image, video poster, or text block in the viewport is rendered. In everyday terms, it is roughly when a visitor can finally see the main thing they came for.

A high LCP can feel like staring at an empty page or a blank hero area while the important image loads.

**Practical fix:** Optimise the main above-the-fold image. Serve it at an appropriate size and modern format, compress it, and preload it only when it is the actual LCP image. Also make sure the server responds quickly; do not lazy-load the LCP image.

**Fictional example:** A product page's p75 LCP is 4.4 s, so visitors wait several seconds to see the product photo. After resizing and compressing that image and prioritising its request, the illustrative p75 falls to 2.2 s.

## INP: how quickly the page responds

**Interaction to Next Paint (INP)** measures responsiveness across clicks, taps, and keyboard interactions during a visit. It looks at how long it takes after an interaction for the next visual update to appear.

A high INP feels like pressing **Add to cart** and wondering whether the button registered, or typing into a search box while the page freezes.

**Practical fix:** Find long JavaScript tasks that block the main thread. Break up heavy work, defer non-essential scripts, and keep event handlers small so the browser can render feedback promptly.

**Fictional example:** A dashboard's p75 INP is 620 ms because a filter click triggers a large synchronous calculation. Moving the expensive work out of the interaction's critical path and yielding between chunks brings the illustrative p75 to 160 ms.

## CLS: whether the page stays put

**Cumulative Layout Shift (CLS)** measures unexpected movement of visible content. A high score feels like trying to tap a button and having it move just as you reach for it.

**Practical fix:** Reserve space before content arrives. Set width and height (or an aspect ratio) for images and video, and reserve dimensions for ads, embeds, and asynchronously inserted UI.

**Fictional example:** A news page's p75 CLS is 0.31 because an advert appears above the article after the reader starts scrolling. Giving the advert a reserved slot keeps the article in place and brings the illustrative p75 CLS to 0.06.

## How to use the numbers

1. Check field data in [PageSpeed Insights](https://pagespeed.web.dev/) or the [Core Web Vitals report in Search Console](https://support.google.com/webmasters/answer/9205520).
2. Look at the 75th percentile separately for mobile and desktop.
3. Fix the user-visible cause, then measure again. A lab run is useful for diagnosis, but it does not replace real-user field data.
4. Track the same page or URL group over time; compare like with like.

A page may not have enough real-user data for a URL-level report. In that case, PageSpeed Insights may show origin-level data or no field data.

## Official references

- [web.dev: Web Vitals](https://web.dev/articles/vitals) — metric definitions and recommended measurement approach.
- [web.dev: How the Core Web Vitals thresholds were defined](https://web.dev/articles/defining-core-web-vitals-thresholds) — threshold methodology and p75 classification.
- [Google PageSpeed Insights: About the report](https://developers.google.com/speed/docs/insights/v5/about) — status ranges and the 75th-percentile report.
- [Google Search Console: Core Web Vitals report](https://support.google.com/webmasters/answer/9205520) — good, needs-improvement, and poor ranges.
