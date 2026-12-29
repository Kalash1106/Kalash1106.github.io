import { LAST_UPDATED, SITE_URL, profile } from '../data/profile';
import { publications, publicationsMeta } from '../data/publications';
import { resources, resourcesIntro } from '../data/resources';
import { timeline, timelineKindLabels } from '../data/timeline';
import { stripTerms } from './glossary';

function plain(text: string): string {
  return stripTerms(text);
}

/** Recursively strips [[Term]] markers from every string in a value. */
function stripDeep<T>(value: T): T {
  if (typeof value === 'string') return stripTerms(value) as unknown as T;
  if (Array.isArray(value)) return value.map((v) => stripDeep(v)) as unknown as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, stripDeep(v)]),
    ) as T;
  }
  return value;
}

export function toAbsoluteUrl(url: string): string {
  return url.startsWith('/') ? `${SITE_URL}${url}` : url;
}

function renderFrontmatter(meta: {
  title: string;
  url: string;
  canonicalMd: string;
  description: string;
}): string {
  return [
    '---',
    `title: ${JSON.stringify(meta.title)}`,
    `author: ${JSON.stringify(profile.name)}`,
    `role: ${JSON.stringify(profile.title)}`,
    `location: ${JSON.stringify(profile.location)}`,
    `url: ${JSON.stringify(meta.url)}`,
    `markdown_source: ${JSON.stringify(meta.canonicalMd)}`,
    `updated: ${JSON.stringify(LAST_UPDATED)}`,
    `description: ${JSON.stringify(meta.description)}`,
    '---',
  ].join('\n');
}

function renderProfileHeaderBody(): string {
  const themeLines = profile.themes
    .map(
      (t) =>
        `- **${t.title}** (${t.category}) — ${t.technical}\n  - Tools: ${t.tools.join(', ')}`,
    )
    .join('\n');

  const proudLines = profile.proud
    .map((p) => {
      const links = [
        `[${p.cta}](${toAbsoluteUrl(p.href)})`,
        ...(p.extraLinks ?? []).map((l) => `[${l.label}](${toAbsoluteUrl(l.url)})`),
      ].join(' · ');
      return `- **${p.value}** ${p.label} — ${plain(p.why)} (${links})`;
    })
    .join('\n');

  const timelineLines = timeline
    .map((e) => {
      const loc = e.location && !e.place.includes(e.location) ? ` (${e.location})` : '';
      if (e.roles && e.roles.length > 0) {
        const flag = e.ongoing ? ' [current]' : '';
        const roleLines = e.roles
          .map((r) => `  - ${r.title} (${r.dateLabel})${r.ongoing ? ' [current]' : ''}`)
          .join('\n');
        return `- **${e.dateLabel}** · ${timelineKindLabels[e.kind]}${flag} — ${e.place}${loc}\n${roleLines}`;
      }
      const detail = e.detail ? ` — ${e.detail}` : '';
      return `- **${e.dateLabel}** · ${timelineKindLabels[e.kind]} — ${e.place}${loc} · ${e.title}${detail}`;
    })
    .join('\n');

  return `# ${profile.name}

**${profile.title}** at ${profile.employer} (${profile.location}) | ${profile.focus}

${profile.summary}

## Selected Results
${proudLines}

## Journey (Newest First)
${timelineLines}

## What I Work On & Tools
${themeLines}`;
}

function renderCredentialsAndContactBody(): string {
  const certLines = profile.certifications
    .map((c) => `- [${c.name}](${c.url}) (${c.issuer})`)
    .join('\n');

  const linkLines = profile.links.map((l) => `- ${l.label}: ${toAbsoluteUrl(l.url)}`).join('\n');

  return `## Education
- **${profile.education.institution}** (${profile.education.period})
  - ${profile.education.degree} — CGPA: ${profile.education.cgpa}
  - ${profile.education.minor}: ${profile.education.minorCgpa}

## Certifications
${certLines}

## Site & Machine Endpoints
- Home: ${SITE_URL}/
- Publications: ${SITE_URL}/publications/
- Resources: ${SITE_URL}/resources/
- Compact LLM Directory: ${SITE_URL}/llms.txt
- Complete Single-File Portfolio: ${SITE_URL}/llms-full.txt
- Structured JSON: ${SITE_URL}/agent.json
- Browser Agent Viewer: ${SITE_URL}/agent/

## Verified Links & Contact
${linkLines}`;
}

function renderPublicationsBody(headingLevel: '#' | '##' = '#'): string {
  const sub = headingLevel === '#' ? '##' : '###';
  const items = publications
    .map((p, idx) => {
      const venueList = p.venues.map((v) => `${v.name} (${v.type})`).join('; ');
      const linkList = p.links.map((l) => `[${l.label}](${l.url})`).join(' · ');
      const authorList = p.authors
        .map((a) => (a === profile.name ? `**${a}**` : a))
        .join(', ');
      const idLine = p.arxivId
        ? `\n- arXiv: ${p.arxivId}`
        : p.doi
          ? `\n- DOI: ${p.doi}`
          : '';
      return `${sub} ${idx + 1}. ${p.title}
- Authors: ${authorList}
- Year: ${p.year}
- Venues: ${venueList}${idLine}
- Links: ${linkList}
- Summary: ${p.summary}`;
    })
    .join('\n\n');

  return `${headingLevel} ${publicationsMeta.title}

${publications.length} peer-reviewed papers.

${items}`;
}

function renderResourcesBody(headingLevel: '#' | '##' = '#'): string {
  const sub = headingLevel === '#' ? '##' : '###';
  const items = resources
    .map(
      (item) => `${sub} ${item.stage} — ${item.title}
- Format: ${item.format}
- Link: ${item.url}
- Note: ${item.oneLiner}`,
    )
    .join('\n\n');

  return `${headingLevel} ${resourcesIntro.title}

${resourcesIntro.audience}

${items}`;
}

export function renderHomeMd(): string {
  const fm = renderFrontmatter({
    title: `${profile.name} — ${profile.title}`,
    url: `${SITE_URL}/`,
    canonicalMd: `${SITE_URL}/index.md`,
    description: profile.shortBio,
  });

  return `${fm}

${renderProfileHeaderBody()}

## ${publicationsMeta.title} (${publications.length} Papers)
${publications
  .map(
    (p, i) =>
      `${i + 1}. **${p.title}** (${p.authors.map((a) => (a === profile.name ? `**${a}**` : a)).join(', ')}) — ${p.venues.map((v) => v.name).join('; ')} (${p.links.map((l) => `[${l.label}](${l.url})`).join(' · ')})`,
  )
  .join('\n')}

Full paper summaries: ${SITE_URL}/publications.md

## More Sections
- **${resourcesIntro.title} (${resources.length} steps)**: ${SITE_URL}/resources.md

${renderCredentialsAndContactBody()}
`;
}

export function renderPublicationsMd(): string {
  const fm = renderFrontmatter({
    title: `${publicationsMeta.title} — ${profile.name}`,
    url: `${SITE_URL}/publications/`,
    canonicalMd: `${SITE_URL}/publications.md`,
    description: publicationsMeta.description,
  });

  return `${fm}

${renderPublicationsBody('#')}
`;
}

export function renderResourcesMd(): string {
  const fm = renderFrontmatter({
    title: `Resources — ${profile.name}`,
    url: `${SITE_URL}/resources/`,
    canonicalMd: `${SITE_URL}/resources.md`,
    description: resourcesIntro.description,
  });

  return `${fm}

${renderResourcesBody('#')}
`;
}

export function renderLlmsTxt(): string {
  const chiBench = profile.proud[1];
  const contactLines = profile.links
    .map((l) => `- ${l.label}: ${toAbsoluteUrl(l.url)}`)
    .join('\n');

  return `# ${profile.name}

> ${profile.title} at ${profile.employer} (${profile.location}). ${profile.focus}. Author of ${publications.length} peer-reviewed papers; World #1 on HealthBench Hard (50.15, Feb 2026) and ${chiBench.value} on χ-Bench. ${profile.education.institution} (${profile.education.cgpa}; CS & AI Minor ${profile.education.minorCgpa}).

## Raw Machine Endpoints (Recommended for Agents)
- [Complete Single-File Portfolio](${SITE_URL}/llms-full.txt): All sections in one clean Markdown document.
- [Structured Profile JSON](${SITE_URL}/agent.json): Clean typed JSON for profile, highlights, tools, timeline, publications, resources, and contact links.

## Per-Page Markdown Endpoints
- [Overview](${SITE_URL}/index.md): Summary, selected results, journey timeline, tools by focus area, education, certifications, and contact links.
- [Publications](${SITE_URL}/publications.md): All ${publications.length} peer-reviewed papers with authors, venues, DOIs/arXiv IDs, and links.
- [Resources](${SITE_URL}/resources.md): Chronological ${resources.length}-step AI learning roadmap.

## Human & Interactive Pages
- [Home](${SITE_URL}/)
- [Publications](${SITE_URL}/publications/)
- [Resources](${SITE_URL}/resources/)
- [Browser Agent Viewer](${SITE_URL}/agent/): Human-interactive preview of /llms-full.txt.

## Verified Contact
${contactLines}
`;
}

export function renderLlmsFullTxt(): string {
  const fm = renderFrontmatter({
    title: `${profile.name} — Complete Portfolio`,
    url: `${SITE_URL}/`,
    canonicalMd: `${SITE_URL}/llms-full.txt`,
    description: profile.shortBio,
  });

  return `${fm}

${renderProfileHeaderBody()}

${renderPublicationsBody('##')}

${renderResourcesBody('##')}

${renderCredentialsAndContactBody()}
`;
}

export function renderAgentJson() {
  const payload = {
    schemaVersion: '2.0',
    updated: LAST_UPDATED,
    siteUrl: SITE_URL,
    endpoints: {
      llmsTxt: `${SITE_URL}/llms.txt`,
      llmsFullTxt: `${SITE_URL}/llms-full.txt`,
      agentJson: `${SITE_URL}/agent.json`,
      agentViewer: `${SITE_URL}/agent/`,
      sitemap: `${SITE_URL}/sitemap.xml`,
      robots: `${SITE_URL}/robots.txt`,
      html: {
        home: `${SITE_URL}/`,
        publications: `${SITE_URL}/publications/`,
        resources: `${SITE_URL}/resources/`,
      },
      markdown: {
        overview: `${SITE_URL}/index.md`,
        publications: `${SITE_URL}/publications.md`,
        resources: `${SITE_URL}/resources.md`,
      },
    },
    counts: {
      papers: publications.length,
      resources: resources.length,
    },
    profile: {
      name: profile.name,
      handle: profile.handle,
      title: profile.title,
      employer: profile.employer,
      location: profile.location,
      focus: profile.focus,
      bio: profile.summary,
      email: profile.email,
      knowsAbout: profile.knowsAbout,
      highlights: profile.proud.map((p) => ({
        value: p.value,
        label: p.label,
        detail: p.why,
        url: toAbsoluteUrl(p.href),
        ...(p.extraLinks
          ? {
              links: p.extraLinks.map((l) => ({
                label: l.label,
                url: toAbsoluteUrl(l.url),
              })),
            }
          : {}),
      })),
      focusAreas: profile.themes.map((t) => ({
        id: t.id,
        title: t.title,
        category: t.category,
        summary: t.technical,
        tools: t.tools,
      })),
      education: profile.education,
      certifications: profile.certifications,
      links: profile.links.map((l) => ({
        label: l.label,
        kind: l.kind,
        url: toAbsoluteUrl(l.url),
      })),
    },
    timeline: timeline.map((e) => ({
      id: e.id,
      kind: e.kind,
      place: e.place,
      ...(e.location ? { location: e.location } : {}),
      start: e.start,
      ...(e.end ? { end: e.end } : {}),
      dateLabel: e.dateLabel,
      ongoing: Boolean(e.ongoing),
      title: e.title,
      ...(e.detail ? { detail: e.detail } : {}),
      ...(e.roles
        ? {
            roles: e.roles.map((r) => ({
              id: r.id,
              title: r.title,
              start: r.start,
              ...(r.end ? { end: r.end } : {}),
              dateLabel: r.dateLabel,
              ongoing: Boolean(r.ongoing),
            })),
          }
        : {}),
    })),
    publications: publications.map((p) => ({
      id: p.id,
      title: p.title,
      authors: p.authors,
      year: p.year,
      venues: p.venues,
      ...(p.arxivId ? { arxivId: p.arxivId } : {}),
      ...(p.doi ? { doi: p.doi } : {}),
      summary: p.summary,
      links: p.links.map((l) => ({
        label: l.label,
        url: toAbsoluteUrl(l.url),
      })),
    })),
    resources: resources.map((r) => ({
      step: r.step,
      stageLabel: r.stageLabel,
      id: r.id,
      title: r.title,
      format: r.format,
      url: toAbsoluteUrl(r.url),
      oneLiner: r.oneLiner,
    })),
  };

  return stripDeep(payload);
}
