import type { Metadata } from 'next'
import { FeaturedWordsSection } from '@/components/home/featured-words-section'
import { HeroSection } from '@/components/home/hero-section'
import { HomeFaqSection } from '@/components/home/faq-section'
import { LettersSection } from '@/components/home/letters-section'
import { ParentGuideSection } from '@/components/home/parent-guide-section'
import { PreschoolSection } from '@/components/home/preschool-section'
import { StoriesSection } from '@/components/home/stories-section'
import { JsonLd } from '@/components/json-ld'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { absoluteUrl, imageObjectNode, pageGraph } from '@/lib/seo/schema'

type HomePageProps = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: '',
    title: { absolute: meta.home.title },
    description: meta.home.description,
  })
}

export default async function HomePage({ params }: HomePageProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)

  return (
    <>
      <JsonLd
        data={pageGraph({
          locale,
          path: '',
          name: dict.meta.home.title,
          description: dict.meta.home.description,
          crumbs: [{ name: dict.nav.home, path: localePath(locale) }],
          faq: [...dict.home.faq.items],
          learningResourceType: 'LearningResource',
          extraNodes: [
            imageObjectNode({
              locale,
              path: '',
              contentUrl: absoluteUrl('/images/hero.webp'),
              name: dict.meta.home.title,
              caption: dict.home.hero.imageAlt,
              width: 1024,
              height: 1024,
            }),
          ],
        })}
      />
      <HeroSection locale={locale} dict={dict} />
      <LettersSection locale={locale} dict={dict} />
      <FeaturedWordsSection locale={locale} dict={dict} />
      <StoriesSection locale={locale} dict={dict} />
      <ParentGuideSection locale={locale} dict={dict} />
      <PreschoolSection locale={locale} dict={dict} />
      <HomeFaqSection dict={dict} />
    </>
  )
}
