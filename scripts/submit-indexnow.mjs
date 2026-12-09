// Submits every URL in the sitemap to IndexNow (Bing and other participating engines).
// Run manually after a deploy: node scripts/submit-indexnow.mjs
// Google does not support IndexNow; it discovers changes through the sitemap.

const HOST = 'enwords.com'
const SITE_URL = `https://${HOST}`
const KEY = '5e4a4470547d908b5b559083fc929013'
const KEY_LOCATION = `${SITE_URL}/${KEY}.txt`

const sitemap = await fetch(`${SITE_URL}/sitemap.xml`).then((response) => {
  if (!response.ok) throw new Error(`Sitemap request failed: ${response.status}`)
  return response.text()
})

const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
})

console.log(`Submitted ${urlList.length} URLs to IndexNow: HTTP ${response.status}`)
