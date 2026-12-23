import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router';

import { AppLayout } from './AppLayout';

export interface AppPage {
  /** Route path; "/" is the home page. */
  path: string;
  /** Nav label. Without one the page is routed but not in the nav. */
  label?: string;
  element: ReactNode;
}

export interface ShopifyAppProps {
  pages: AppPage[];
  /** Nav label of the "/" page. */
  homeLabel?: string;
}

/** The app's routes inside AppLayout, with the nav built from the same list. Needs a router and a QueryClient above it. */
export function ShopifyApp({ pages, homeLabel }: ShopifyAppProps) {
  const links = pages.flatMap((p) => (p.path !== '/' && p.label != null ? [{ to: p.path, label: p.label }] : []));
  return (
    <Routes>
      <Route path="/" element={<AppLayout homeLabel={homeLabel} links={links} />}>
        {pages.map((p) => (p.path === '/' ? <Route key="/" index element={p.element} /> : <Route key={p.path} path={p.path} element={p.element} />))}
        <Route path="*" element={<div>No page found</div>} />
      </Route>
    </Routes>
  );
}

/** Whole frontend entry: mounts ShopifyApp with its router and QueryClient into #root. */
export function renderShopifyApp(props: ShopifyAppProps) {
  const root = document.getElementById('root');
  if (root == null) throw new Error('renderShopifyApp: no #root element');
  createRoot(root).render(
    <StrictMode>
      <BrowserRouter>
        <QueryClientProvider client={new QueryClient()}>
          <ShopifyApp {...props} />
        </QueryClientProvider>
      </BrowserRouter>
    </StrictMode>
  );
}
