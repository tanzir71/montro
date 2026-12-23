'use client';
import { useState } from 'react'; import { Icon } from '@tanziro/montro/react'; import { HeartIcon } from '@tanziro/montro/line'; import { HeartIcon as Full } from '@tanziro/montro/solid';
export function Client() { const [on, set] = useState(false); return <button onClick={() => set(!on)}><Icon id="client" icon={on ? Full : HeartIcon} /></button>; }
