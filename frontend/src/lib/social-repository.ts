const API_URL =
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000';

import { fetchApi, DEFAULT_REVALIDATE_SECONDS } from '@/lib/api';
import { buildSnapshot } from '@/lib/build-snapshot';

export async function getSocialLinks() {
  if (
    buildSnapshot.hasData ||
    buildSnapshot.social.youtube.length > 0 ||
    buildSnapshot.social.instagram.length > 0
  ) {
    return {
      youtube: buildSnapshot.social.youtube ?? [],
      instagram: buildSnapshot.social.instagram ?? [],
    };
  }

  try {
    const response = await fetchApi(`${API_URL}/api/v1/social/links`, {
      revalidate: DEFAULT_REVALIDATE_SECONDS,
      tags: ['social', 'tours'],
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    return {
      youtube: data.youtube ?? [],
      instagram: data.instagram ?? [],
    };
  } catch (error) {
    console.error('getSocialLinks error:', error);

    return {
      youtube: [],
      instagram: [],
    };
  }
}
