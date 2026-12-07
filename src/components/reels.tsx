import { Compass, Database, UserRound, Zap } from "lucide-react";
import type { ReelSpec } from "./slot-machine";

const ic = "size-7 md:size-8 stroke-[1.6]";
export const BRIEF_REELS: ReelSpec[] = [
  { kind: "dataset", label: "Dataset", icon: <Database className={ic} /> },
  { kind: "user", label: "User", icon: <UserRound className={ic} /> },
  { kind: "mission", label: "Mission", icon: <Compass className={ic} /> },
];
export const CURVEBALL_REEL: ReelSpec[] = [{ kind: "curveball", label: "Curveball", icon: <Zap className={ic} /> }];
