import type { ReactNode } from 'react'; import { IconDefaults } from '@tanziro/montro/react'; import '@tanziro/montro/rtl.css';
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body><IconDefaults size={20}>{children}</IconDefaults></body></html>; }
