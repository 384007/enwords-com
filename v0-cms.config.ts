import { z } from 'zod'
import { defaultSchema, defineCollection, defineConfig, fields } from 'v0-cms/config'

const LETTER_VALUES = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const

export default defineConfig({
  collections: {
    videos: defineCollection({
      label: 'ABC 视频',
      schema: defaultSchema.extend({
        letter: z.enum(LETTER_VALUES),
        word: z.string().min(1),
        meaning: z.string().min(1).meta({ title: '中文释义（简体）' }),
        storyTitle: z.string().min(1),
        description: z.string().optional().meta({ title: '中文简介（简体）' }),
        summaryEn: z.string().optional().meta({ title: 'English summary' }),
        featured: z.boolean().default(false),
        videoUrl: fields.url().optional(),
        thumbnail: fields.url().optional().meta({ title: 'Video thumbnail URL' }),
      }),
    }),
  },
})
