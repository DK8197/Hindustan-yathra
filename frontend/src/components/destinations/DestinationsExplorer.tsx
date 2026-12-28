'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Link } from '@/i18n/routing';
import {
  Search,
  MapPin,
  Star,
  Plane,
  Mountain,
  Heart,
  Users,
  Building2,
  Landmark,
  ChevronLeft,
  ChevronRight,
  Columns2,
  LayoutGrid,
  List,
  Square,
  X,
} from 'lucide-react';
import { normalizeImageUrl } from '@/lib/image-cdn';
import {
  buildTourImageAlt,
  getTourLinkLocale,
  getTourSummary,
  getTourTitle,
} from '@/lib/tour-seo';
import type { Tour } from '@/types/tour';

type Props = {
  tours: Tour[];
  locale: 'en' | 'kn';
  initialQuery?: string;
  loadFailed?: boolean;
  customSection?: ReactNode;
};

type TourType = 'all' | 'domestic' | 'international' | 'custom';
type Region = 'all' | 'north' | 'south' | 'east' | 'west';
type ViewMode = 'grid' | 'list' | 'focus';

function getExploreCardSpanClass(
  index: number,
  total: number,
  mode: ViewMode,
): string {
  if (total <= 0) return '';

  if (mode === 'list') {
    return total % 2 === 1 && index === total - 1 ? 'lg:col-span-2' : '';
  }

  if (mode === 'focus') {
    return total % 2 === 1 && index === total - 1 ? 'md:col-span-2' : '';
  }

  const mobileSpan = total % 2 === 1 && index === total - 1 ? 'col-span-2' : 'col-span-1';
  const rem = total % 4;
  let desktopSpan = 'xl:col-span-1';
  if (rem === 1 && index === total - 1) {
    desktopSpan = 'xl:col-span-4';
  } else if (rem === 2 && index >= total - 2) {
    desktopSpan = 'xl:col-span-2';
  } else if (rem === 3 && index === total - 1) {
    desktopSpan = 'xl:col-span-2';
  }

  return `${mobileSpan} ${desktopSpan}`;
}

const categoryIcons: Record<string, typeof Heart> = {
  honeymoon: Heart,
  adventure: Mountain,
  family: Users,
  business: Building2,
  pilgrimage: Landmark,
  spiritual: Landmark,
};

/**
 * Normalize text so searches ignore case, accents, punctuation and spacing.
 * Example: "Char Dham", "char-dham" and "Chardham" normalize consistently.
 *
 * Combining marks (\p{M}) are kept so Kannada vowel signs survive; only Latin
 * accent marks (U+0300–U+036F) are stripped.
 */
function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function compactSearchText(value: string): string {
  return normalizeSearchText(value).replace(/\s/g, '');
}

/** Levenshtein distance, with a small length guard for efficient fuzzy matching. */
function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  if (Math.abs(a.length - b.length) > 1) return 2;

  let previous: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);

  for (let i = 1; i <= a.length; i++) {
    const current: number[] = [i];

    for (let j = 1; j <= b.length; j++) {
      const left = current[j - 1] ?? 0;
      const up = previous[j] ?? 0;
      const diagonal = previous[j - 1] ?? 0;

      current[j] = Math.min(
        left + 1,
        up + 1,
        diagonal + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1),
      );
    }

    previous = current;
  }

  return previous[b.length] ?? 0;
}

function fuzzyWordMatch(queryWord: string, fieldWords: string[]): boolean {
  if (queryWord.length < 5) return false;

  return fieldWords.some((fieldWord) => {
    if (fieldWord.includes(queryWord)) return true;
    return editDistance(queryWord, fieldWord) <= 1;
  });
}

interface IndexedTourData {
  compactTitle: string;
  compactSummary: string;
  compactDestinations: string;
  compactCategory: string;
  compactRegion: string;
  allWords: string[];
  titleWords: string[];
  destinationWords: string[];
  otherWords: string[];
}

function getPrecomputedSearchScore(
  normalizedQuery: string,
  compactQuery: string,
  queryWords: string[],
  data: IndexedTourData,
): number {
  if (!normalizedQuery) return 1;

  // Exact title and title-prefix matches should rank highest.
  if (data.compactTitle === compactQuery) return 100;
  if (data.compactTitle.startsWith(compactQuery)) return 90;
  if (data.compactTitle.includes(compactQuery)) return 80;

  // Prefer destination, category and region matches over summary-only matches.
  if (data.compactDestinations.includes(compactQuery)) return 75;
  if (data.compactCategory.includes(compactQuery)) return 65;
  if (data.compactRegion.includes(compactQuery)) return 60;
  if (data.compactSummary.includes(compactQuery)) return 45;

  // Every query word must be found somewhere across the searchable fields.
  const allQueryWordsMatch = queryWords.every((word) =>
    data.allWords.some(
      (fieldWord) =>
        fieldWord.includes(word) ||
        (word.length >= 5 && editDistance(word, fieldWord) <= 1),
    ),
  );

  if (allQueryWordsMatch) return 35;

  // Fuzzy fallback for a small typo in a title or destination.
  if (queryWords.every((word) => fuzzyWordMatch(word, data.titleWords))) return 30;
  if (queryWords.every((word) => fuzzyWordMatch(word, data.destinationWords))) return 28;

  if (queryWords.every((word) => fuzzyWordMatch(word, data.otherWords))) {
    return 20;
  }

  return 0;
}

const REGION_PLACES: Record<Exclude<Region, 'all'>, readonly string[]> = {
  north: [
    'jammu', 'kashmir', 'ladakh', 'himachal', 'uttarakhand', 'punjab',
    'haryana', 'delhi', 'chandigarh', 'uttar pradesh', 'manali', 'shimla',
    'dharamshala', 'dalhousie', 'spiti', 'leh', 'srinagar', 'gulmarg',
    'pahalgam', 'katra', 'vaishno devi', 'amritsar', 'haridwar', 'rishikesh',
    'kedarnath', 'badrinath', 'gangotri', 'yamunotri', 'char dham', 'chardham',
    'mussoorie', 'nainital', 'auli', 'agra', 'mathura', 'vrindavan', 'varanasi',
    'ayodhya', 'prayagraj', 'lucknow',
  ],
  south: [
    'andhra', 'telangana', 'kerala', 'tamil nadu', 'puducherry',
    'pondicherry', 'lakshadweep', 'andaman', 'hampi', 
    'dharwad', 'murudeshwar', 'udupi', 'gokarna', 'coorg', 'kodagu',
    'chikmagalur', 'mangaluru', 'mangalore', 'sringeri', 'dharmasthala',
    'tirupati', 'tirumala', 'srisailam', 'vijayawada', 'visakhapatnam', 'vizag',
    'araku', 'hyderabad', 'warangal', 'chennai', 'madurai', 'rameswaram',
    'rameshwaram', 'kanyakumari', 'ooty', 'coonoor', 'kodaikanal',
    'mahabalipuram', 'thanjavur', 'kanchipuram', 'kochi', 'cochin', 'munnar',
    'alleppey', 'alappuzha', 'thekkady', 'wayanad', 'kovalam',
    'thiruvananthapuram', 'trivandrum', 'varkala', 'guruvayur', 'port blair',
    'havelock island',
  ],
  east: [
    'bihar', 'jharkhand', 'odisha', 'orissa', 'west bengal', 'sikkim', 'assam',
    'arunachal pradesh', 'meghalaya', 'manipur', 'mizoram', 'nagaland', 'tripura',
    'kolkata', 'darjeeling', 'kalimpong', 'sundarbans', 'gangasagar',
    'shantiniketan', 'digha', 'patna', 'bodh gaya', 'gaya', 'nalanda', 'ranchi',
    'jamshedpur', 'deoghar', 'parasnath', 'bhubaneswar', 'puri', 'konark',
    'chilika', 'cuttack', 'sambalpur', 'gangtok', 'pelling', 'lachung', 'yumthang',
    'guwahati', 'kaziranga', 'shillong', 'cherrapunji', 'sohra', 'tawang', 'ziro',
    'imphal', 'kohima', 'agartala', 'aizawl',
  ],
  west: [
    'rajasthan', 'gujarat', 'maharashtra', 'goa', 'madhya pradesh', 'chhattisgarh',
    'daman', 'diu', 'dadra and nagar haveli', 'jaipur', 'udaipur', 'jodhpur',
    'jaisalmer', 'bikaner', 'pushkar', 'ajmer', 'mount abu', 'ranthambore',
    'ahmedabad', 'dwarka', 'somnath', 'gir', 'rann of kutch', 'statue of unity',
    'vadodara', 'surat', 'mumbai', 'pune', 'nashik', 'shirdi', 'aurangabad',
    'chhatrapati sambhajinagar', 'ajanta', 'ellora', 'mahabaleshwar', 'lonavala',
    'ratnagiri', 'ganpatipule', 'panaji', 'north goa', 'south goa', 'calangute',
    'bhopal', 'indore', 'ujjain', 'omkareshwar', 'khajuraho', 'gwalior', 'orchha',
    'kanha', 'bandhavgarh', 'raipur', 'jagdalpur', 'chitrakote',
  ],
};

// Normalized once, not per tour per filter run.
const NORMALIZED_REGION_PLACES = Object.fromEntries(
  (Object.keys(REGION_PLACES) as Exclude<Region, 'all'>[]).map((key) => [
    key,
    REGION_PLACES[key].map(normalizeSearchText).filter(Boolean),
  ]),
) as Record<Exclude<Region, 'all'>, string[]>;

/** Whole-word/phrase match, so "gir" doesn't match "girish". */
function containsPhrase(haystack: string, phrase: string): boolean {
  return ` ${haystack} `.includes(` ${phrase} `);
}

function matchesRegion(
  tourRegion: string,
  destinations: string[],
  region: Exclude<Region, 'all'>,
): boolean {
  const regionText = normalizeSearchText(tourRegion);

  if (regionText === region || regionText === `${region} india`) return true;

  const searchablePlaces = normalizeSearchText([tourRegion, ...destinations].join(' '));

  return NORMALIZED_REGION_PLACES[region].some((place) =>
    containsPhrase(searchablePlaces, place),
  );
}

export default function DestinationsExplorer({
  tours,
  locale,
  initialQuery = '',
  loadFailed = false,
  customSection,
}: Props) {
  const t = useTranslations('destinations');
  const tTour = useTranslations('tour');
  const tCategory = useTranslations('categories');

  const activeTours = useMemo(
    () => tours.filter((tour) => tour.active !== false),
    [tours],
  );

  // The hero form sends ?q=...; initialQuery is a fallback.
  const searchParams = useSearchParams();
  const urlQuery = (searchParams.get('q') ?? initialQuery).trim().slice(0, 100);

  const [search, setSearch] = useState(urlQuery);
  const [debouncedSearch, setDebouncedSearch] = useState(urlQuery);
  const [tourType, setTourType] = useState<TourType>('all');
  const [region, setRegion] = useState<Region>('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const categoryRailRef = useRef<HTMLDivElement>(null);

  // Apply immediately (no debounce) when the URL query changes, e.g. a new
  // search submitted from the hero while already on /destinations.
  useEffect(() => {
    setSearch(urlQuery);
    setDebouncedSearch(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [search]);

  const scrollCategories = (direction: -1 | 1) => {
    const rail = categoryRailRef.current;
    if (!rail) return;

    rail.scrollBy({
      left: direction * Math.max(220, rail.clientWidth * 0.75),
      behavior: 'smooth',
    });
  };

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(activeTours.map((tour) => tour.category).filter(Boolean)))],
    [activeTours],
  );

  const getCategoryLabel = (category: string) => {
    if (category === 'international') return null;
    if (category === 'all') return t('filter_all');
    return tCategory.has(category) ? tCategory(category) : category;
  };

  const indexedTours = useMemo(() => {
    return activeTours.map((tour, index) => {
      const title = getTourTitle(tour, locale);
      const summary = getTourSummary(tour, locale);
      const destinations = tour.destinations || [];
      const category = tour.category || '';
      const region = tour.region || '';

      const fields = {
        title: normalizeSearchText(title),
        summary: normalizeSearchText(summary),
        destinations: normalizeSearchText(destinations.join(' ')),
        category: normalizeSearchText(category),
        region: normalizeSearchText(region),
      };

      const titleWords = fields.title.split(' ').filter(Boolean);
      const destinationWords = fields.destinations.split(' ').filter(Boolean);
      const otherWords = [
        ...fields.category.split(' '),
        ...fields.region.split(' '),
        ...fields.summary.split(' '),
      ].filter(Boolean);

      const allWords = Object.values(fields)
        .join(' ')
        .split(' ')
        .filter(Boolean);

      const indexedData: IndexedTourData = {
        compactTitle: compactSearchText(title),
        compactSummary: compactSearchText(summary),
        compactDestinations: compactSearchText(destinations.join(' ')),
        compactCategory: compactSearchText(category),
        compactRegion: compactSearchText(region),
        allWords,
        titleWords,
        destinationWords,
        otherWords: [...titleWords, ...destinationWords, ...otherWords],
      };

      return {
        tour,
        index,
        indexedData,
      };
    });
  }, [activeTours, locale]);

  const filteredTours = useMemo(() => {
    const rawQuery = debouncedSearch.trim();
    const normalizedQuery = normalizeSearchText(rawQuery);
    const compactQuery = normalizedQuery.replace(/\s/g, '');
    const queryWords = normalizedQuery.split(' ').filter(Boolean);

    let filtered = indexedTours
      .map(({ tour, index, indexedData }) => ({
        tour,
        index,
        score: rawQuery
          ? getPrecomputedSearchScore(
              normalizedQuery,
              compactQuery,
              queryWords,
              indexedData,
            )
          : 0,
      }))
      .filter(({ score }) => !rawQuery || score > 0);

    if (tourType === 'domestic') {
      filtered = filtered.filter(({ tour }) => tour.isDomestic);
    } else if (tourType === 'international') {
      filtered = filtered.filter(({ tour }) => !tour.isDomestic);
    }

    if (tourType === 'domestic' && region !== 'all') {
      filtered = filtered.filter(({ tour }) =>
        matchesRegion(tour.region || '', tour.destinations || [], region),
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(({ tour }) => tour.category === selectedCategory);
    }

    filtered.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;

      const featuredDifference =
        Number(Boolean(b.tour.featured)) - Number(Boolean(a.tour.featured));

      if (featuredDifference !== 0) return featuredDifference;
      return a.index - b.index;
    });

    return filtered.map(({ tour }) => tour);
  }, [indexedTours, debouncedSearch, tourType, region, selectedCategory]);

  // Featured cards are links, so skip inactive ("Coming Soon") tours.
  const featuredTours = filteredTours.filter((tour) => tour.featured && tour.active);
  const displayedTours = filteredTours;
  const hasActiveFilters =
    Boolean(search.trim()) ||
    tourType !== 'all' ||
    region !== 'all' ||
    selectedCategory !== 'all';

  const clearFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setTourType('all');
    setRegion('all');
    setSelectedCategory('all');
  };

  // Fixed locale avoids server/client hydration mismatches.
  const renderPrice = (priceFrom: number | null | undefined) =>
    typeof priceFrom === 'number' && priceFrom > 0
      ? `₹${priceFrom.toLocaleString('en-IN')}`
      : tTour('contact_for_price');

  return (
    <div className="space-y-12 md:space-y-14">
      {/* Search and filters */}
      <section className="relative z-20 mt-0">
        <div className="overflow-hidden rounded-3xl border border-white/80 bg-white/[0.96] shadow-[0_24px_72px_-36px_rgba(12,27,40,0.42)] ring-1 ring-slate-900/[0.04] backdrop-blur-xl">
          <div className="space-y-3 p-4 sm:space-y-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-saffron-50 ring-1 ring-saffron-100">
                <Search aria-hidden="true" className="h-5 w-5 text-saffron-700" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold tracking-tight text-himalaya-900 sm:text-lg">
                  {t('search_title')}
                </h3>
                <p className="mt-0.5 hidden text-sm text-slate-500 sm:block">{t('search_subtitle')}</p>
              </div>
            </div>

            {tourType !== 'custom' && (
              <div className="relative">
                <label htmlFor="destination-search" className="sr-only">
                  {t('search_label')}
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="destination-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t('search_placeholder')}
                  autoComplete="off"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-12 pr-12 text-base text-slate-900 outline-none transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-slate-400 focus:border-saffron-500 focus:bg-white focus:ring-4 focus:ring-saffron-100 [&::-webkit-search-cancel-button]:hidden"
                />
                {search && (
                  <button
                    type="button"
                    aria-label={t('clear_filters')}
                    onClick={() => {
                      setSearch('');
                      setDebouncedSearch('');
                    }}
                    className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-slate-500 transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-600 [@media(hover:hover)]:hover:bg-slate-100 [@media(hover:hover)]:hover:text-slate-800"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            <div
              role="group"
              aria-label={t('filter_type_label')}
              className="-mx-1 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="inline-flex min-w-full gap-1 rounded-full border border-slate-200/80 bg-slate-100/75 p-1 sm:min-w-0">
                {(
                  [
                    { value: 'all', label: t('filter_all') },
                    { value: 'domestic', label: t('filter_domestic') },
                    { value: 'international', label: t('filter_international') },
                    { value: 'custom', label: t('filter_custom') },
                  ] as { value: TourType; label: string }[]
                ).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={tourType === item.value}
                    onClick={() => {
                      setTourType(item.value);
                      setRegion('all');
                    }}
                    className={`min-h-10 flex-1 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-[transform,background-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-600 motion-reduce:transition-none motion-reduce:active:scale-100 sm:flex-none ${
                      tourType === item.value
                        ? 'bg-himalaya-900 text-white shadow-[0_6px_16px_-6px_rgba(12,27,40,0.55)]'
                        : 'text-slate-700 [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:text-himalaya-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                tourType === 'domestic'
                  ? 'grid-rows-[1fr] opacity-100'
                  : 'grid-rows-[0fr] opacity-0'
              }`}
              aria-hidden={tourType !== 'domestic'}
            >
              <div className="overflow-hidden">
                <div
                  role="group"
                  aria-label={t('filter_region_label')}
                  className="flex flex-wrap gap-2 pt-1"
                >
                  {[
                    { value: 'all', label: t('regions.all') },
                    { value: 'north', label: t('regions.north') },
                    { value: 'south', label: t('regions.south') },
                    { value: 'east', label: t('regions.east') },
                    { value: 'west', label: t('regions.west') },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      tabIndex={tourType === 'domestic' ? 0 : -1}
                      aria-pressed={region === item.value}
                      onClick={() => setRegion(item.value as Region)}
                      className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 motion-reduce:transition-none motion-reduce:active:scale-100 ${
                        region === item.value
                          ? 'border-himalaya-900 bg-himalaya-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 [@media(hover:hover)]:hover:border-himalaya-200 [@media(hover:hover)]:hover:bg-himalaya-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {tourType === 'custom' ? (
        customSection
      ) : (
      <>
      {/* Categories */}
      <section>
        <div className="mb-5">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-himalaya-900 md:text-3xl">
            {t('categories_title')}
          </h2>
          <p className="mt-2 text-slate-500">{t('categories_subtitle')}</p>
        </div>

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label="Scroll categories left"
            onClick={() => scrollCategories(-1)}
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-[transform,border-color,color,box-shadow] duration-150 active:scale-[0.97] hover:border-himalaya-300 hover:text-himalaya-900 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-600 md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div
            ref={categoryRailRef}
            role="group"
            className="flex min-w-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4"
            aria-label="Popular tour categories"
          >
            {categories.map((category) => {
              const Icon = categoryIcons[category.toLowerCase()] || Plane;

              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selectedCategory === category}
                  onClick={(event) => {
                    setSelectedCategory(category);
                    event.currentTarget.scrollIntoView({
                      behavior: 'smooth',
                      block: 'nearest',
                      inline: 'center',
                    });
                  }}
                  className={`flex min-h-11 shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full border px-4 py-3 transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-700 focus-visible:ring-offset-2 sm:gap-3 sm:px-5 ${
                    selectedCategory === category
                      ? 'border-himalaya-900 bg-himalaya-900 text-white shadow-[0_8px_20px_-12px_rgba(12,27,40,0.7)]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-himalaya-200 hover:text-himalaya-900 hover:shadow-sm'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{getCategoryLabel(category)}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Scroll categories right"
            onClick={() => scrollCategories(1)}
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-[transform,border-color,color,box-shadow] duration-150 active:scale-[0.97] hover:border-himalaya-300 hover:text-himalaya-900 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-600 md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* Featured tours */}
      {featuredTours.length > 0 && (() => {
        const visibleFeatured = featuredTours.slice(0, 3);
        const featuredDesktopCols =
          visibleFeatured.length === 1
            ? 'lg:grid-cols-1'
            : visibleFeatured.length === 2
              ? 'lg:grid-cols-2'
              : 'lg:grid-cols-3';

        return (
        <section>
          <div className="mb-8 flex items-center gap-3">
            <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
            <h2 className="font-display text-2xl font-semibold tracking-tight text-himalaya-900 md:text-3xl">
              {t('featured_title')}
            </h2>
          </div>

          <div className={`grid grid-cols-2 gap-3 sm:gap-5 lg:gap-6 ${featuredDesktopCols}`}>
            {visibleFeatured.map((tour, index) => {
              const image = normalizeImageUrl(tour.heroImage || '');
              const CategoryIcon =
                categoryIcons[(tour.category || '').toLowerCase()] || Plane;
              const title = getTourTitle(tour, locale);
              const summary = getTourSummary(tour, locale);
              const linkLocale = getTourLinkLocale(tour, locale);
              const isOddTrailing =
                visibleFeatured.length % 2 === 1 &&
                index === visibleFeatured.length - 1;

              return (
                <article
                  key={tour.id}
                  className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] sm:p-2.5 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#8C3B2B]/35 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_14px_30px_-14px_rgba(30,41,59,0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                    isOddTrailing ? 'col-span-2 lg:col-span-1' : ''
                  }`}
                >
                  <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 isolate after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:ring-1 after:ring-inset after:ring-slate-900/10 sm:h-44 lg:h-48">
                    {image && (
                      <Image
                        src={image}
                        alt={buildTourImageAlt(tour, locale)}
                        fill
                        loading="lazy"
                        sizes="(max-width: 1023px) 50vw, 33vw"
                        className="h-full w-full object-cover object-center transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-slate-950/35 to-transparent"
                    />
                    <div className="absolute inset-x-2 top-2 flex items-start justify-between gap-1.5 sm:inset-x-3 sm:top-3">
                      <span className="shrink-0 rounded-full bg-[#C89B3C] px-2.5 py-0.5 text-[10px] font-bold text-slate-950 shadow-sm sm:px-3 sm:py-1 sm:text-xs">
                        {t('featured_badge')}
                      </span>

                      {tour.category && (
                        <span className="ml-auto flex min-w-0 items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold capitalize text-[#1E293B] shadow-sm backdrop-blur-sm sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-xs">
                          <CategoryIcon className="h-3 w-3 shrink-0 text-[#8C3B2B] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                          <span className="truncate">{getCategoryLabel(tour.category)}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col px-1 pt-2.5 pb-1 sm:px-1.5 sm:pt-3.5 sm:pb-1.5">
                    <div className="flex items-center gap-2 text-[11px] font-medium tabular-nums text-slate-500 sm:text-xs">
                      <span>{tour.durationDays}D · {tour.durationNights}N</span>
                      <span aria-hidden="true">•</span>
                      <span className="truncate text-[#8C3B2B]">
                        {tour.isDomestic ? t('filter_domestic') : t('filter_international')}
                      </span>
                    </div>

                    <h3 className="mt-1 line-clamp-2 font-display text-sm font-semibold leading-snug text-[#1E293B] transition-colors duration-150 group-hover:text-[#8C3B2B] sm:mt-1.5 sm:text-lg lg:text-xl">
                      <Link
                        href={{ pathname: '/tour/[slug]', params: { slug: tour.slug } }}
                        locale={linkLocale}
                        hrefLang={linkLocale}
                        className="rounded after:absolute after:inset-0 after:z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                      >
                        {title}
                      </Link>
                    </h3>

                    {summary && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                        {summary}
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 sm:pt-3">
                      <span className="text-xs font-bold tabular-nums text-[#1E293B] sm:text-sm">
                        {renderPrice(tour.priceFrom)}
                      </span>
                      <span aria-hidden="true" className="text-[11px] font-semibold text-[#8C3B2B] sm:text-xs">
                        {t('view_journey')} →
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        );
      })()}

      {/* All tours */}
      <section>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-himalaya-900 md:text-3xl">
              {t('explore_title')}
            </h2>
            <p className="mt-2 text-slate-500" aria-live="polite">
              {t('results_count', {
                shown: displayedTours.length,
                total: filteredTours.length,
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600 lg:flex">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {t('curated_experiences')}
            </div>

            <div
              role="group"
              aria-label={t('view_mode_label')}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200/90 bg-white p-1 shadow-sm"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-700 sm:text-sm ${
                  viewMode === 'grid'
                    ? 'bg-himalaya-900 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-himalaya-900'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                <span>{t('view_grid')}</span>
              </button>

              <button
                type="button"
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-700 sm:text-sm ${
                  viewMode === 'list'
                    ? 'bg-himalaya-900 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-himalaya-900'
                }`}
              >
                <List className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                <span>{t('view_list')}</span>
              </button>

              <button
                type="button"
                aria-pressed={viewMode === 'focus'}
                onClick={() => setViewMode('focus')}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-himalaya-700 sm:text-sm ${
                  viewMode === 'focus'
                    ? 'bg-himalaya-900 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-himalaya-900'
                }`}
              >
                <Square className="h-3.5 w-3.5 md:hidden" aria-hidden="true" />
                <Columns2 className="hidden h-4 w-4 md:block" aria-hidden="true" />
                <span className="md:hidden">{t('view_single')}</span>
                <span className="hidden md:inline">{t('view_comfortable')}</span>
              </button>
            </div>
          </div>
        </div>

        {displayedTours.length === 0 ? (
          <div className="rounded-[28px] border border-slate-200/80 bg-white px-5 py-20 text-center shadow-[0_18px_48px_-40px_rgba(12,27,40,0.45)] sm:px-8">
            <h3 className="text-2xl font-bold text-slate-900">
              {loadFailed ? t('load_error_title') : t('empty_title')}
            </h3>
            <p className="mt-3 text-slate-500">
              {loadFailed ? t('load_error_description') : t('empty_description')}
            </p>

            {loadFailed && (
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 rounded-full bg-himalaya-900 px-5 py-3 font-medium text-white transition hover:bg-himalaya-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-500"
              >
                {t('retry')}
              </button>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-full bg-himalaya-900 px-5 py-3 font-medium text-white transition hover:bg-himalaya-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron-500"
              >
                {t('clear_filters')}
              </button>
            )}
          </div>
        ) : (
          <div
            className={
              viewMode === 'list'
                ? 'grid min-w-0 grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-2'
                : viewMode === 'focus'
                  ? 'grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 md:gap-6'
                  : 'grid min-w-0 grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4'
            }
          >
            {displayedTours.map((tour, index) => {
              const image = normalizeImageUrl(tour.heroImage || '');
              const CategoryIcon =
                categoryIcons[(tour.category || '').toLowerCase()] || Plane;
              const title = getTourTitle(tour, locale);
              const summary = getTourSummary(tour, locale);
              const linkLocale = getTourLinkLocale(tour, locale);
              const spanClass = getExploreCardSpanClass(
                index,
                displayedTours.length,
                viewMode,
              );

              if (viewMode === 'list') {
                return (
                  <article
                    key={tour.id}
                    className={`group relative flex min-w-0 items-center gap-3.5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#8C3B2B]/35 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:gap-4 sm:p-3.5 ${spanClass}`}
                  >
                    <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100 isolate after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:ring-1 after:ring-inset after:ring-slate-900/10 sm:h-32 sm:w-44">
                      {image && (
                        <Image
                          src={image}
                          alt={buildTourImageAlt(tour, locale)}
                          fill
                          loading={index < 4 ? undefined : 'lazy'}
                          sizes="(max-width: 639px) 112px, 176px"
                          className="h-full w-full object-cover object-center transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                        />
                      )}
                      {tour.featured && (
                        <span className="absolute left-1.5 top-1.5 rounded-full bg-[#C89B3C] px-2 py-0.5 text-[9px] font-bold text-slate-950 shadow-sm sm:left-2 sm:top-2 sm:text-[10px]">
                          ★ {t('featured_badge')}
                        </span>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {tour.category && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF3F7] px-2 py-0.5 text-[10px] font-semibold capitalize text-[#8C3B2B] sm:text-[11px]">
                            <CategoryIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{getCategoryLabel(tour.category)}</span>
                          </span>
                        )}
                        <span className="text-[11px] font-medium tabular-nums text-slate-500">
                          {tour.durationDays}D · {tour.durationNights}N
                        </span>
                      </div>

                      <h3 className="mt-1 line-clamp-2 font-display text-sm font-semibold leading-snug text-[#1E293B] transition-colors duration-150 group-hover:text-[#8C3B2B] sm:text-lg">
                        <Link
                          href={{ pathname: '/tour/[slug]', params: { slug: tour.slug } }}
                          locale={linkLocale}
                          hrefLang={linkLocale}
                          className="rounded after:absolute after:inset-0 after:z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                        >
                          {title}
                        </Link>
                      </h3>

                      {summary && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {summary}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
                        <span className="text-xs font-bold tabular-nums text-[#1E293B] sm:text-sm">
                          {renderPrice(tour.priceFrom)}
                        </span>
                        <span aria-hidden="true" className="text-[11px] font-semibold text-[#8C3B2B] sm:text-xs">
                          {t('view_journey')} →
                        </span>
                      </div>
                    </div>
                  </article>
                );
              }

              const isCompactMobileGrid = viewMode === 'grid';

              return (
                <article
                  key={tour.id}
                  className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] sm:p-2.5 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#8C3B2B]/35 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_14px_30px_-14px_rgba(30,41,59,0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${spanClass}`}
                >
                  <div
                    className={`relative w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 isolate after:pointer-events-none after:absolute after:inset-0 after:rounded-xl after:ring-1 after:ring-inset after:ring-slate-900/10 ${
                      isCompactMobileGrid
                        ? 'h-32 sm:h-44 xl:h-44'
                        : 'h-48 sm:h-56'
                    }`}
                  >
                    {image && (
                      <Image
                        src={image}
                        alt={buildTourImageAlt(tour, locale)}
                        fill
                        loading={index < 4 ? undefined : 'lazy'}
                        sizes={
                          isCompactMobileGrid
                            ? '(max-width: 1279px) 50vw, 25vw'
                            : '(max-width: 767px) 100vw, 50vw'
                        }
                        className="h-full w-full object-cover object-center transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-slate-950/35 to-transparent"
                    />

                    <div className="absolute inset-x-2 top-2 flex items-start justify-between gap-1.5 sm:inset-x-3 sm:top-3">
                      {tour.featured && (
                        <span className="shrink-0 rounded-full bg-[#C89B3C] px-2 py-0.5 text-[10px] font-bold text-slate-950 shadow-sm sm:px-2.5 sm:py-1 sm:text-[11px]">
                          ★ {t('featured_badge')}
                        </span>
                      )}

                      {tour.category && (
                        <span className="ml-auto flex min-w-0 items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold capitalize text-[#1E293B] shadow-sm backdrop-blur-sm sm:px-2.5 sm:py-1 sm:text-[11px]">
                          <CategoryIcon className="h-3 w-3 shrink-0 text-[#8C3B2B]" aria-hidden="true" />
                          <span className="truncate">{getCategoryLabel(tour.category)}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col px-1 pt-2.5 pb-1 sm:px-1.5 sm:pt-3.5 sm:pb-1.5">
                    <div className="flex items-center gap-2 text-[11px] font-medium tabular-nums text-slate-500 sm:text-xs">
                      <span>{tour.durationDays}D · {tour.durationNights}N</span>
                    </div>

                    <h3
                      className={`mt-1 line-clamp-2 font-display font-semibold leading-snug text-[#1E293B] transition-colors duration-150 group-hover:text-[#8C3B2B] ${
                        isCompactMobileGrid ? 'text-sm sm:text-base lg:text-lg' : 'text-lg sm:text-xl'
                      }`}
                    >
                      <Link
                        href={{ pathname: '/tour/[slug]', params: { slug: tour.slug } }}
                        locale={linkLocale}
                        hrefLang={linkLocale}
                        className="rounded after:absolute after:inset-0 after:z-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C3B2B]"
                      >
                        {title}
                      </Link>
                    </h3>

                    {summary && (
                      <p
                        className={`mt-1.5 line-clamp-2 leading-relaxed text-slate-600 ${
                          isCompactMobileGrid ? 'text-xs sm:text-sm' : 'text-xs sm:text-sm'
                        }`}
                      >
                        {summary}
                      </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 sm:pt-3">
                      <span className="text-xs font-bold tabular-nums text-[#1E293B] sm:text-sm">
                        {renderPrice(tour.priceFrom)}
                      </span>
                      <span aria-hidden="true" className="text-[11px] font-semibold text-[#8C3B2B] sm:text-xs">
                        {t('view_journey')} →
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      </>
      )}
    </div>
  );
}
