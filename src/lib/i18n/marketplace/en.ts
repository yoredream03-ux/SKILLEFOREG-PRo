/** Marketplace (Phase 3) copy: search, filters, collections and vault. */
export const marketplaceEn = {
  'marketplace.eyebrow': 'Marketplace',
  'marketplace.title': 'Discover your next skill',
  'marketplace.subtitle':
    '24 demo skills across 12 categories. Search, filter and keep what fits your workflow.',
  'marketplace.demoNote':
    'Demo catalog — skills, creators, ratings and usage are sample data stored in this browser.',
  'marketplace.local': 'Local catalog',

  'marketplace.search.label': 'Search skills',
  'marketplace.search.placeholder': 'Name, tagline or tag…',
  'marketplace.search.clear': 'Clear search',

  'marketplace.filters.label': 'Filter skills',
  'marketplace.filters.category': 'Category',
  'marketplace.filters.allCategories': 'All categories',
  'marketplace.filters.rating': 'Minimum rating',
  'marketplace.filters.ratingAny': 'Any rating',
  'marketplace.filters.rating45': '4.5 and up',
  'marketplace.filters.rating40': '4.0 and up',
  'marketplace.filters.rating35': '3.5 and up',
  'marketplace.filters.sort': 'Sort by',
  'marketplace.sort.popular': 'Most used',
  'marketplace.sort.newest': 'Newest',
  'marketplace.sort.rating': 'Top rated',
  'marketplace.filters.reset': 'Reset filters',
  'marketplace.filters.active': '{count} active',

  'marketplace.tabs.label': 'Collections',
  'marketplace.tabs.all': 'All skills',
  'marketplace.tabs.featured': 'Featured',
  'marketplace.tabs.trending': 'Trending',
  'marketplace.tabs.vault': 'My Vault',

  'marketplace.results.count': '{count} skills',
  'marketplace.results.loading': 'Updating results…',
  'marketplace.empty.title': 'No skills match these filters',
  'marketplace.empty.body':
    'Try a different search, category or rating. Nothing leaves this browser.',
  'marketplace.vault.title': 'Your vault is empty',
  'marketplace.vault.body':
    'Star any skill to keep it here. Vault items stay in this browser.',
  'marketplace.vault.action': 'Browse all skills',

  'marketplace.card.favoriteAdd': 'Add {name} to your vault',
  'marketplace.card.favoriteRemove': 'Remove {name} from your vault',
  'marketplace.card.favoriteOn': 'In your vault',
  'marketplace.card.favoriteOff': 'Add to vault',

  'marketplace.toast.favoriteAdded': 'Added “{name}” to your vault.',
  'marketplace.toast.favoriteRemoved': 'Removed “{name}” from your vault.',
  'marketplace.toast.exported': 'Downloaded “{name}” as Markdown.',
  'marketplace.toast.exportFailed': 'Download is not available in this browser.',

  'marketplace.detail.preview': 'SKILL.md preview',
  'marketplace.detail.download': 'Download SKILL.md',
} as const

export type MarketplaceKey = keyof typeof marketplaceEn
