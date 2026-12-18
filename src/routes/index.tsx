import { createFileRoute } from "@tanstack/react-router";
import { RiotApp } from "@/components/riot-app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <RiotApp />;
}
