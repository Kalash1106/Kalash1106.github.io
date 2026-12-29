import { SITE_URL, profile } from '../data/profile';
import { publications, publicationsMeta } from '../data/publications';
import { resources, resourcesIntro } from '../data/resources';
import { toAbsoluteUrl } from './markdown';

function buildPersonNode(imageUrl?: string) {
  return {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: profile.name,
    alternateName: profile.handle,
    jobTitle: profile.title,
    description: profile.summary,
    url: `${SITE_URL}/`,
    ...(imageUrl ? { image: imageUrl } : {}),
    email: `mailto:${profile.email}`,
    homeLocation: {
      '@type': 'Country',
      name: profile.location,
    },
    sameAs: profile.links
      .filter((l) => l.kind !== 'email')
      .map((l) => toAbsoluteUrl(l.url)),
    worksFor: {
      '@type': 'Organization',
      name: profile.employer,
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: profile.education.institution,
    },
    award: [
      'World #1 on HealthBench Hard (50.15, Feb 2026) — Fathom-Vaidya',
      '#3 on χ-Bench (Actava Leaderboard)',
    ],
    hasCredential: profile.certifications.map((cert) => ({
      '@type': 'EducationalOccupationalCredential',
      name: cert.name,
      url: cert.url,
      recognizedBy: {
        '@type': 'Organization',
        name: cert.issuer,
      },
    })),
    knowsAbout: profile.knowsAbout,
  };
}

export function buildHomeJsonLd(imageUrl?: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: `${profile.name} — ${profile.title}`,
        description: profile.shortBio,
        author: { '@id': `${SITE_URL}/#person` },
      },
      buildPersonNode(imageUrl),
    ],
  };
}

export function buildPublicationsJsonLd(imageUrl?: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildPersonNode(imageUrl),
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/publications/#page`,
        url: `${SITE_URL}/publications/`,
        name: `${publicationsMeta.title} — ${profile.name}`,
        description: publicationsMeta.description,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: publications.length,
          itemListElement: publications.map((pub, idx) => {
            const identifiers = [
              ...(pub.doi ? [`https://doi.org/${pub.doi}`] : []),
              ...(pub.arxivId ? [`arXiv:${pub.arxivId}`] : []),
            ];
            return {
              '@type': 'ListItem',
              position: idx + 1,
              item: {
                '@type': 'ScholarlyArticle',
                '@id': `${SITE_URL}/publications/#${pub.id}`,
                headline: pub.title,
                name: pub.title,
                datePublished: String(pub.year),
                description: pub.summary,
                url: pub.links[0]?.url ?? `${SITE_URL}/publications/#${pub.id}`,
                sameAs: pub.links.map((l) => l.url),
                ...(identifiers.length === 1
                  ? { identifier: identifiers[0] }
                  : identifiers.length > 1
                    ? { identifier: identifiers }
                    : {}),
                author: pub.authors.map((name) =>
                  name === profile.name
                    ? { '@id': `${SITE_URL}/#person` }
                    : { '@type': 'Person', name },
                ),
                isPartOf: pub.venues.map((v) => ({
                  '@type': 'PublicationEvent',
                  name: v.name,
                })),
              },
            };
          }),
        },
      },
    ],
  };
}

export function buildResourcesJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/resources/#page`,
        url: `${SITE_URL}/resources/`,
        name: `${resourcesIntro.title} — ${profile.name}`,
        description: resourcesIntro.description,
        author: { '@id': `${SITE_URL}/#person` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: resources.length,
          itemListElement: resources.map((r) => ({
            '@type': 'ListItem',
            position: r.step,
            name: r.title,
            description: r.oneLiner,
            url: r.url,
          })),
        },
      },
    ],
  };
}

