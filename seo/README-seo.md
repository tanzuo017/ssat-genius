# SEO and GEO for SSAT Genius

How the site is set up to show up in Google and Bing (SEO) and to be quoted by AI answer engines such as ChatGPT, Perplexity, Claude and Google's AI Overviews (GEO), and what to do when you move to your own domain.

## What is already in place

**Every blog post**
- Opens with *Key points*, then answers the question in its first paragraph in under 60 words. Snippets and AI answers quote this.
- Uses headings phrased the way people search, such as "What is a good SSAT score?", "How many times can you take the SSAT?".
- Has tables and numbered steps, which answer engines lift readily.
- Ends with an FAQ. It is marked up as `FAQPage` structured data.
- Carries `BlogPosting` and `BreadcrumbList` structured data, a canonical URL, Open Graph tags and published and updated dates.
- Has an SSAT Genius call to action before its third heading and at the end.
- Has a short "Other good practice sources" list (ssat.org, Khan Academy, CommonLit and others, by topic). Linking to reliable sources is a trust signal, and it is good for readers.
- Ends with a sources note (Official Guide, Peterson's, Test Innovators' guide, ssat.org) and an unofficial-practice disclaimer.

**Site files**
- `sitemap.xml`. Each post's `lastmod` is the date it was last really updated.
- `robots.txt`. It allows all crawlers and names the main search and AI crawlers explicitly.
- `llms.txt`. A short map of the site for AI tools.
- `llms-full.txt`. Every post as plain text in one file.
- `blog/feed.xml`. An RSS feed.
- The homepage's real content is written into `index.html`, so crawlers that don't run JavaScript still see it.

## Post length

Google does not rank by word count. Pages that rank for SSAT questions tend to be complete answers of about **1,200–1,600 words**, so that is our target:

- **About 1,500 words** for a question post, such as "What is a good SSAT score?".
- **About 2,000–2,500 words** only for a broad pillar guide covering a whole topic.

Never pad to hit a number. A focused 1,100-word answer beats a padded 1,600-word one. Count words with:

```
node -e "const {POSTS}=require('./seo/posts.js');const w=h=>h.replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length;POSTS.forEach(p=>console.log(w(p.body),p.slug))"
```

## Moving to your own domain: checklist

1. Buy the domain, then add it in GitHub under repo **Settings → Pages → Custom domain**. GitHub creates a `CNAME` file. Tick **Enforce HTTPS** once it is offered.
2. Rebuild with the new address so every canonical URL, sitemap entry and piece of structured data uses it:
   `SITE_URL=https://yourdomain.com/ node seo/build.js`
   Then change the default in `seo/build.js` (the `SITE` line) so later builds keep it.
3. Commit and push.
4. **Google Search Console** (search.google.com/search-console): add the domain as a Domain property and verify it with the DNS record it gives you. Submit `https://yourdomain.com/sitemap.xml`. Use **URL Inspection → Request indexing** for the homepage and the most important posts.
5. **Bing Webmaster Tools** (bing.com/webmasters): import the site from Search Console. Bing's index also feeds ChatGPT search and Copilot.
6. Keep the old GitHub Pages address working, or redirect it, so existing links don't break.

## Writing new posts from Search Console data

About two to four weeks after verifying, Search Console shows the real searches that brought people to the site.

1. Open **Performance → Search results** and select **Queries**. Sort by **Impressions**.
2. Look for questions with many impressions but a low click-through rate, or an average position of 8–30. These are searches you nearly rank for.
3. For each query:
   - If an existing post answers it, add a heading in that exact wording, with a direct two-sentence answer under it, and an FAQ pair.
   - If no post covers it, write a new post in `seo/posts-questions-2.js`, or a new file added in `seo/posts.js`.
4. Set `updated` on any post you change, then rebuild.

The current question posts were picked from public data on what people commonly ask about the SSAT, because Search Console has no data until the site is verified. Replace guesses with real queries as they come in.

## Habits that keep rankings

- Keep facts current. Fees, dates and retake rules change every August, so check them on ssat.org and update the `updated` date.
- Link new posts from at least two older ones (the `related` field) and from the blog home if they are important.
- Get mentioned in places families already ask, such as Reddit, Quora, school parent groups and forums for international applicants. Answer questions honestly and link a post only where it helps. AI answer engines draw heavily on these discussions.
- Never copy questions or passages from the official guide, Peterson's or other books onto the site. Paraphrase facts and write your own examples.
