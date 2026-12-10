export const SITE = {
  name: 'EnWords',
  url: 'https://enwords.com',
} as const

/** Verified public social profiles, used in the footer, the contact page and
 *  the Organization sameAs JSON-LD. No contact email is published: there is
 *  no verified mailbox for the site, and no address may be invented. */
export const SOCIAL_LINKS = [
  { label: 'Instagram', url: 'https://www.instagram.com/suitsui72' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@bitcoinlion' },
  { label: 'YouTube', url: 'https://www.youtube.com/@dytsui-b9i' },
  { label: 'Pinterest', url: 'https://www.pinterest.com/abclearningkids/' },
  { label: 'X', url: 'https://x.com/bitetf' },
  { label: 'Facebook', url: 'https://facebook.com/fang.tsui.165' },
] as const
