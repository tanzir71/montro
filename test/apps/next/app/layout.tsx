import type { ReactNode } from 'react'; import { IconDefaults } from 'montro/react'; import 'montro/rtl.css';
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body><IconDefaults size={20}>{children}</IconDefaults></body></html>; }
