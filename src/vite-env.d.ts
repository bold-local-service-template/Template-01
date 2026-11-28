/// <reference types="vite/client" />

declare module 'virtual:gallery-manifest' {
  export type GalleryCategory =
    | 'Boilers'
    | 'Heat Pumps'
    | 'Leak Detection'
    | 'Pipework'
    | 'Bathrooms'
    | 'Cylinders'
    | 'Heating'
    | 'Commercial';

  export interface GalleryManifestItem {
    id: string;
    filename: string;
    src: string;
    webpSrc?: string;
    thumbSrc?: string;
    thumbWebpSrc?: string;
    fullSrc?: string;
    fullWebpSrc?: string;
    category: GalleryCategory;
    alt: string;
    featured?: boolean;
    width?: number;
    height?: number;
    isBeforeAfter?: boolean;
    beforeSrc?: string;
    beforeWebpSrc?: string;
    afterSrc?: string;
    afterWebpSrc?: string;
  }

  const items: GalleryManifestItem[];
  export default items;
}
