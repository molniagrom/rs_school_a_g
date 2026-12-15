import { test as base, expect } from '@playwright/test';
import type { Request as BrowserRequest, Route } from '@playwright/test';

const names = [
  'Rick Sanchez',
  'Morty Smith',
  'Summer Smith',
  'Beth Smith',
  'Jerry Smith',
  'Rick Prime',
];
export const characters = names.map((name, index) => ({
  id: index + 1,
  name,
  status: 'Alive',
  species: 'Human',
  image: `https://rickandmortyapi.com/api/character/avatar/${index + 1}.jpeg`,
}));

function fulfillApi(route: Route) {
  const url = new URL(route.request().url());
  if (/^\/api\/character\/avatar\/\d+\.jpeg$/u.test(url.pathname)) {
    return route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#6c7a89"/></svg>',
    });
  }
  const detail = /^\/api\/character\/(\d+)$/u.exec(url.pathname);
  if (detail) {
    const character = characters.find((item) => item.id === Number(detail[1]));
    return route.fulfill({
      status: character ? 200 : 404,
      json: character ?? { error: 'Character not found' },
    });
  }
  const search = (url.searchParams.get('name') ?? '').toLowerCase();
  const matches = characters.filter((character) => character.name.toLowerCase().includes(search));
  const page = Number(url.searchParams.get('page') ?? 1);
  const results = matches.slice((page - 1) * 2, page * 2);
  return route.fulfill({
    status: results.length > 0 ? 200 : 404,
    json:
      results.length > 0
        ? { info: { pages: Math.ceil(matches.length / 2) }, results }
        : { error: 'No characters found' },
  });
}

function requestIssue(request: BrowserRequest, localOrigin: string): string | null {
  const url = new URL(request.url());
  if (url.origin === localOrigin) return null;
  if (
    url.origin !== 'https://rickandmortyapi.com' ||
    !/^\/api\/character(?:\/\d+|\/avatar\/\d+\.jpeg)?$/u.test(url.pathname)
  ) {
    return `Unexpected external request: ${request.method()} ${url.href}`;
  }
  if (request.method() !== 'GET') return `Unexpected API method: ${request.method()} ${url.href}`;
  const params = url.searchParams;
  if (url.pathname !== '/api/character')
    return params.size > 0 ? `Unexpected query: ${url.href}` : null;
  if (
    [...params.keys()].some((key) => !['page', 'name'].includes(key)) ||
    params.getAll('page').length > 1 ||
    params.getAll('name').length > 1
  )
    return `Unexpected query: ${url.href}`;
  const page = params.get('page');
  if (page !== null && (!/^[1-9]\d*$/u.test(page) || !Number.isSafeInteger(Number(page)))) {
    return `Invalid API page: ${url.href}`;
  }
  return null;
}

export const test = base.extend<{ mockApi: void; documentRequests: string[] }>({
  mockApi: [
    async ({ context, baseURL }, provide) => {
      if (!baseURL) throw new Error('Playwright baseURL is required.');
      const localOrigin = new URL(baseURL).origin;
      const unexpected: string[] = [];
      const pageErrors: string[] = [];
      context.on('page', (page) => page.on('pageerror', (error) => pageErrors.push(error.message)));
      context.on('request', (request) => {
        const issue = requestIssue(request, localOrigin);
        if (issue) unexpected.push(issue);
      });
      await context.route('**/*', (route) => {
        if (requestIssue(route.request(), localOrigin)) return route.abort();
        const url = new URL(route.request().url());
        if (url.origin === localOrigin) return route.continue();
        return fulfillApi(route);
      });
      await provide();
      expect(unexpected, 'Unexpected external requests').toEqual([]);
      expect(pageErrors, 'Uncaught browser errors').toEqual([]);
    },
    { auto: true },
  ],
  documentRequests: async ({ page }, provide) => {
    const documents: string[] = [];
    page.on('request', (request) => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame())
        documents.push(request.url());
    });
    await provide(documents);
  },
});

export { expect };
