import { ALL_STANDARDS } from "@/data/standards";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

export default function HomePage() {
  return <WorkspaceShell standards={ALL_STANDARDS} />;
}
