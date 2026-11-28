import React, { createContext, useContext } from 'react';
import { DEFAULT_SITE_CONFIG, type SiteConfig } from '../siteConfig';

const SiteConfigContext = createContext<SiteConfig>(DEFAULT_SITE_CONFIG);
const HostedModeContext = createContext<boolean>(false);

export const SiteConfigProvider: React.FC<{
  config: SiteConfig;
  isHosted?: boolean;
  children: React.ReactNode;
}> = ({ config, isHosted = false, children }) => (
  <HostedModeContext.Provider value={isHosted}>
    <SiteConfigContext.Provider value={config}>{children}</SiteConfigContext.Provider>
  </HostedModeContext.Provider>
);

export function useSiteConfig(): SiteConfig {
  return useContext(SiteConfigContext);
}

export function useIsHosted(): boolean {
  return useContext(HostedModeContext);
}
