import { createRoot } from 'react-dom/client';
import { useRef } from 'react';
import { Icon, IconDefaults, Logo, component, localized, type IconData } from '@tanziro/montro/react';
import { AgentIcon, ArrowRightIcon, BoldIcon, BoldIcon_bn, ClockIcon, SaudiRiyalIcon } from '@tanziro/montro/line';
import { HeartIcon as HeartSolid } from '@tanziro/montro/solid';
import { HeartIcon } from '@tanziro/montro/sharp/duotone';
import { ClaudeLogo } from '@tanziro/montro/logos';
import { RagDiagram } from '@tanziro/montro/diagrams';
import { RagDiagram as RagSharp } from '@tanziro/montro/diagrams/sharp/line';
import { AgentPiece, CarPiece } from '@tanziro/montro/pieces';
import { addPieces, type PieceMap } from '@tanziro/montro/map';
import '@tanziro/montro/rtl.css';

const Bold = localized(BoldIcon, { bn: BoldIcon_bn });
const Bot = component(AgentIcon); const Heart = component(HeartIcon, { fill: HeartSolid }); const Claude = component(ClaudeLogo);
const list: { icon: IconData; name: string }[] = [{ icon: ArrowRightIcon, name: 'arrow' }, { icon: ClockIcon, name: 'clock' }, { icon: SaudiRiyalIcon, name: 'riyal' }];

declare const map: PieceMap; export const load = () => addPieces(map, { agent: AgentPiece, busy: [CarPiece, { color: '#46a66c' }] }, { size: 40 });

function App() {
  const ref = useRef<SVGSVGElement>(null);
  return (
    <>
      <Icon id="plain" icon={AgentIcon} ref={ref} />
      <Icon id="named" icon={AgentIcon} label="Agent" size={48} absoluteStroke className="big" onClick={() => ref.current?.focus()} />
      <IconDefaults size={20} strokeWidth={2} lang="bn-BD"><Icon id="defaults" icon={Bold} /><Icon id="own" icon={Bold} lang="en" size={16} /></IconDefaults>
      <div dir="rtl" id="rtl">{list.map((x) => <Icon key={x.name} id={x.name} icon={x.icon} />)}<span dir="ltr"><Icon id="inner" icon={ArrowRightIcon} /></span><Icon id="never" icon={ArrowRightIcon} mirror={false} /></div>
      <Icon id="always" icon={ArrowRightIcon} mirror /><Logo id="logo" logo={ClaudeLogo} tile color="brand" /><Bot id="bot" size={18} absoluteStrokeWidth /><Heart id="fill" weight="fill" /><Heart id="duo" /><Claude id="claude" />
      <Icon id="rag" icon={RagDiagram} accent="#3b4bd8" /><Icon id="rag-sharp" icon={RagSharp} size={120} /><Icon id="car" icon={CarPiece} size={40} color="#46a66c" heading={90} shadow={false} /><IconDefaults size={12} color="red"><Icon id="agent" icon={AgentPiece} /></IconDefaults>
    </>
  );
}
createRoot(document.getElementById('app')!).render(<App />);
