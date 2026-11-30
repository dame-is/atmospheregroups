// The pages whose pictures the options page shows (page.tsx beside this):
// one of each kind, and the lexicon with the longest name, to see how each
// design copes with it.

import { PAGES } from "@/content/pages";

export const SAMPLES = [
  { id: "home", label: "The landing page", path: "/" },
  { id: "spec", label: "The spec", path: PAGES.spec.href },
  { id: "spec-lexicons", label: "The spec's lexicons", path: PAGES.specLexicons.href },
  {
    id: "lexicon",
    label: "A lexicon in the spec",
    path: `${PAGES.specLexicons.href}org-atgrp-membership/`,
  },
  {
    id: "lexicon-long",
    label: "The lexicon with the longest name",
    path: `${PAGES.specLexicons.href}org-atgrp-mod-querySubjectHistory/`,
  },
  { id: "published", label: "Published lexicons", path: PAGES.published.href },
  {
    id: "lexicon-host",
    label: "A lexicon on the reference host",
    path: `${PAGES.published.href}fyi-opensocial-listGroups/`,
  },
  { id: "projects", label: "Projects", path: PAGES.projects.href },
] as const;
