import { Icon, Logo, component } from 'montro/react'; import { AgentIcon, TrashIcon } from 'montro/line'; import { ClaudeLogo } from 'montro/logos'; import { Client } from './client';
const Trash = component(TrashIcon); // the migrate command writes this, also in server components
export default function Page() { return <main><Icon id="server" icon={AgentIcon} label="Agent" /><Trash id="made" size={16} /><Logo id="logo" logo={ClaudeLogo} /><Client /></main>; }
