import React, { createContext, useContext } from 'react';
import { DEFAULT_SITE_CONFIG, type SiteConfig } from '../siteConfig';

const SiteConfigContext = createContext<SiteConfig>(DEFAULT_SITE_CONFIG);

export const SiteConfigProvider: React.FC<{
  config: SiteConfig;
  children: React.ReactNode;
}> = ({ config, children }) => (
  <SiteConfigContext.Provider value={config}>{children}</SiteConfigContext.Provider>
);

export function useSiteConfig(): SiteConfig {
  return useContext(SiteConfigContext);
}
