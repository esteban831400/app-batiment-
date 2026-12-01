import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center p-4">
      <Card className="w-full max-w-lg">
        <EmptyState
          illustration="search"
          title="Page introuvable"
          description="Cette page n'existe pas ou a été déplacée."
          action={
            <Button asChild>
              <Link href="/dashboard">Retour au tableau de bord</Link>
            </Button>
          }
        />
      </Card>
    </main>
  );
}
