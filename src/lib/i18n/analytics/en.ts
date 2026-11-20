/** Analytics page copy (Phase 6). */
export const analyticsEn = {
  'analytics.eyebrow': 'Analytics',
  'analytics.title': 'Your workspace in numbers',
  'analytics.subtitle':
    'A local read on what you published, saved and reviewed — computed from this browser only.',
  'analytics.demoNote':
    'Seeded catalog skills and demo reviews are labelled. No analytics service or backend is connected.',
  'analytics.localNote': 'All charts are computed locally. Nothing is uploaded.',

  'analytics.metric.xp': 'Experience',
  'analytics.metric.reputation': 'Reputation',
  'analytics.metric.published': 'Published skills',
  'analytics.metric.saved': 'Saved skills',
  'analytics.metric.vault': 'Vault',
  'analytics.metric.average': 'Average review rating',
  'analytics.metric.reviewCount': '{count} reviews',
  'analytics.metric.noReviews': 'No reviews yet',

  'analytics.charts.activity.title': 'Review activity',
  'analytics.charts.activity.subtitle': 'Local reviews you wrote over the last 12 weeks.',
  'analytics.charts.activity.empty':
    'No local reviews yet — write one from any skill to start this chart.',
  'analytics.charts.activity.total': '{count} local reviews in 12 weeks',
  'analytics.charts.activity.bar': '{count} reviews in the week of {date}',
  'analytics.charts.activity.aria': 'Weekly local review counts for the last 12 weeks',

  'analytics.charts.categories.title': 'Saved category mix',
  'analytics.charts.categories.subtitle':
    'How your saved library is distributed across the 12 categories.',
  'analytics.charts.categories.empty': 'Save a skill to see your category mix.',
  'analytics.charts.categories.count': '{count} skills',
  'analytics.charts.categories.aria': 'Saved skills by category',

  'analytics.charts.ratings.title': 'Rating distribution',
  'analytics.charts.ratings.subtitle': 'Every workspace review, including seeded demo reviews.',
  'analytics.charts.ratings.demoNote': 'Includes demo reviews from the sample catalog.',
  'analytics.charts.ratings.bar': '{count} reviews rated {rating} stars',
  'analytics.charts.ratings.aria': 'Review counts by star rating',

  'analytics.recent.title': 'Recent activity',
  'analytics.recent.subtitle': 'Newest first, built from real timestamps in this workspace.',
  'analytics.recent.reviews': 'Recent reviews',
  'analytics.recent.reviewsEmpty': 'No reviews yet. Open any skill to write the first one.',
  'analytics.recent.published': 'Recently published',
  'analytics.recent.publishedEmpty': 'Publish a skill from the Builder to see it here.',
  'analytics.recent.version': 'v{version}',
  'analytics.recent.updated': 'Updated {date}',
  'analytics.recent.open': 'Open my skills',
} as const

export type AnalyticsKey = keyof typeof analyticsEn
