import { PlannerApp } from "@/components/planner/PlannerApp";

export const metadata = {
  title: "Planner — Deccum",
  description:
    "Interactive retirement withdrawal sequencing across 401(k), Roth, brokerage, and pension accounts.",
};

export default function PlannerPage() {
  return <PlannerApp />;
}
