import { Icon, Logo, component } from '@tanziro/montro/react'; import { AgentIcon, TrashIcon } from '@tanziro/montro/line'; import { ClaudeLogo } from '@tanziro/montro/logos'; import { AgentPiece } from '@tanziro/montro/pieces'; import { Client } from './client';
const Trash = component(TrashIcon); // the migrate command writes this, also in server components
export default function Page() { return <main><Icon id="server" icon={AgentIcon} label="Agent" /><Trash id="made" size={16} /><Logo id="logo" logo={ClaudeLogo} /><Icon id="agent" icon={AgentPiece} size={56} /><Client /></main>; }
