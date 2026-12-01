"use client";
import { useState } from "react";
import { Bell, ChevronDown, Download, FileText, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose, SheetContent } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FieldHint, Input, Label, Textarea } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip } from "@/components/ui/tooltip";
import { toast } from "@/components/ui/toaster";
import { useCommandPalette } from "@/components/layout/command-palette";

export function InteractiveShowcase() {
  const [tva, setTva] = useState("20");
  const palette = useCommandPalette();
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="space-y-5 p-6">
        <div className="flex flex-wrap gap-2">
          <Button>
            <Plus /> Primaire
          </Button>
          <Button variant="glass">Verre</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="outline">Contour</Button>
          <Button variant="ghost">Discret</Button>
          <Button variant="danger">
            <Trash2 /> Danger
          </Button>
          <Button variant="link">Lien</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm">Petit</Button>
          <Button size="md">Moyen</Button>
          <Button size="lg">Grand</Button>
          <Button size="xl">Chantier 56 px</Button>
          <Tooltip content="Télécharger le PDF">
            <Button variant="glass" size="icon" aria-label="Télécharger">
              <Download />
            </Button>
          </Tooltip>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="glass" onClick={() => toast.success("Devis envoyé", { description: "D-2026-0311 envoyé à Claire Lemoine." })}>
            Toast succès
          </Button>
          <Button variant="glass" onClick={() => toast.error("Paiement bloqué", { description: "Attestation URSSAF expirée." })}>
            Toast erreur
          </Button>
          <Button variant="glass" onClick={() => toast.info("Synchronisation", { description: "3 rapports hors ligne synchronisés." })}>
            Toast info
          </Button>
          <Button variant="glass" onClick={palette.open}>
            Ouvrir ⌘K
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Modale</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Émettre la facture ?</DialogTitle>
                <DialogDescription>Une facture émise n&apos;est plus modifiable : toute correction passe par un avoir.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">Annuler</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button onClick={() => toast.success("Facture F-2026-0201 émise")}>Émettre</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Drawer</Button>
            </DialogTrigger>
            <SheetContent>
              <div className="border-b border-ink/[0.07] p-5">
                <DialogTitle>Réserve #R-014</DialogTitle>
                <DialogDescription>Fissure enduit façade nord — lot Maçonnerie</DialogDescription>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto p-5 text-sm text-ink-2">
                <p>Responsable : Olivieri Étanchéité</p>
                <p>Échéance : 12 déc. 2026</p>
              </div>
            </SheetContent>
          </Dialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                Menu <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>
                <FileText /> Dupliquer le devis
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Bell /> Programmer une relance
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-danger-dark [&_svg]:text-danger-dark">
                <Trash2 /> Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </Card>

      <Card className="space-y-4 p-6">
        <Tabs defaultValue="form">
          <TabsList>
            <TabsTrigger value="form">Formulaire</TabsTrigger>
            <TabsTrigger value="options">Options</TabsTrigger>
          </TabsList>
          <TabsContent value="form" className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="ds-ouvrage">Ouvrage</Label>
                <Input id="ds-ouvrage" placeholder="Mur parpaing 20 cm" />
              </div>
              <div>
                <Label htmlFor="ds-tva">TVA</Label>
                <Select value={tva} onValueChange={setTva}>
                  <SelectTrigger id="ds-tva">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="20">20 % — taux normal</SelectItem>
                    <SelectItem value="10">10 % — rénovation</SelectItem>
                    <SelectItem value="5.5">5,5 % — rénovation énergétique</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="ds-qte">Quantité (m²)</Label>
              <Input id="ds-qte" inputMode="decimal" defaultValue="-4" aria-invalid />
              <FieldHint error>La quantité doit être positive.</FieldHint>
            </div>
            <div>
              <Label htmlFor="ds-notes">Conditions</Label>
              <Textarea id="ds-notes" placeholder="Acompte de 30 % à la commande…" />
            </div>
          </TabsContent>
          <TabsContent value="options" className="space-y-4">
            <label className="flex items-center justify-between gap-3 text-sm">
              Retenue de garantie 5 %
              <Switch defaultChecked />
            </label>
            <label className="flex items-center justify-between gap-3 text-sm">
              Autoliquidation de TVA
              <Switch />
            </label>
            <label className="flex items-center gap-3 text-sm">
              <Checkbox defaultChecked /> Joindre l&apos;attestation de TVA réduite
            </label>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
