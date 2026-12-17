export const SITE = {
  name: 'EnWords',
  url: 'https://enwords.com',
} as const

/** Public front door for ABC word videos + posters stored in the Backblaze
 *  B2 bucket enwords-videos, served through Cloudflare (Bandwidth Alliance)
 *  so playback does not burn B2's 1 GB/day free download quota.
 *  NOTE 2026-12-11: B2 public-bucket creation is blocked on this account
 *  (no payment history) and the Cloudflare HostHeader override is not
 *  entitled on the free plan — the storage fronting is undecided (R2
 *  fallback or Worker proxy). This constant is the single switch: the
 *  generated word data stores relative B2 file keys only. */
export const B2_VIDEO_BASE_URL = 'https://videos.enwords.com/file/enwords-videos' as const

/** Official contact email (Cloudflare Email Routing forwards to the
 *  operator's mailbox). Published on the contact and about pages, in
 *  llms.txt and in the EducationalOrganization JSON-LD. */
export const CONTACT_EMAIL = 'hello@enwords.com'

/** Verified public social profiles, used in the footer, the contact page and
 *  the Organization sameAs JSON-LD. */
export const SOCIAL_LINKS = [
  { label: 'YouTube', url: 'https://www.youtube.com/@dytsui-b9i/' },
  { label: 'Instagram', url: 'https://www.instagram.com/suitsui72/' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@bitcoinlion' },
  { label: 'X', url: 'https://x.com/bitetf/' },
  { label: 'Facebook', url: 'https://www.facebook.com/fang.tsui.165' },
  { label: 'Pinterest', url: 'https://www.pinterest.com/abclearningkids/' },
] as const

/** Live third-party directory profiles (verified 2026-12-17), used in the
 *  Organization sameAs JSON-LD and llms.txt Directory profiles so search
 *  engines and AI answers can tie these authority listings to enwords.com as
 *  one entity. Not shown in the footer. Add a profile here only after its
 *  public page is live. */
export const DIRECTORY_PROFILES = [
  'https://www.crunchbase.com/organization/enwords',
  'https://peerlist.io/company/enwords',
  'https://launchpad.scienceofapps.com/p/enwords',
  'https://toolfound.com/tool/enwords',
  'https://greateststartups.com/enwords',
  'https://getcosmiq.app/education-apps/enwords',
  'https://www.indiehackers.com/product/enwords',
] as const
