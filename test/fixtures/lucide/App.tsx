import { useState } from "react";
import {
  Bot, // the assistant
  Search as SearchIcon,
  Trash2,
  Github,
  SquarePen,
  type LucideIcon,
  Croissant,
  Building2,
  UnfoldHorizontalNope,
} from "lucide-react";
import type { LucideProps } from "lucide-react";
import "./app.css";

const nav: { icon: LucideIcon; label: string }[] = [{ icon: Bot as unknown as LucideIcon, label: "Agent" }];

export default function App() {
  const [on, set] = useState(false);
  const props: LucideProps = { size: 18 };
  return (
    <main>
      {nav.map((n) => <n.icon key={n.label} size={20} />)}
      <SearchIcon className="muted" absoluteStrokeWidth strokeWidth={1.5} size={48} />
      <Trash2 onClick={() => set(!on)} color={on ? "red" : "currentColor"} />
      <Github /> <SquarePen {...(props as object)} /> <Croissant /> <Building2 />
    </main>
  );
}
