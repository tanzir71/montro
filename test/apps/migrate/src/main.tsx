import { createRoot } from 'react-dom/client';
import { LucidePage } from './Lucide';
import { PhosphorPage } from './Phosphor';
import { RemixPage } from './Remix';
import { TablerPage } from './Tabler';
import { HugePage } from './Huge';

createRoot(document.getElementById('app')!).render(<><LucidePage /><PhosphorPage /><RemixPage /><TablerPage /><HugePage /></>);
