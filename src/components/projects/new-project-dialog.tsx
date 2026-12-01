"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldHint, Input, Label } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/toaster";
import { ACTIVITY } from "@/lib/domain/enums";
import { createProjectSchema, type CreateProjectInput } from "@/lib/domain/project-schema";
import { createProject } from "@/app/(app)/chantiers/actions";

interface Option {
  value: string;
  label: string;
}

export function NewProjectDialog({ clients, managers, cities, defaultOpen }: { clients: Option[]; managers: Option[]; cities: string[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [pending, start] = useTransition();
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: "", clientId: "", activity: "gros_oeuvre", managerId: managers[0]?.value ?? "", address: "", city: "Toulon", startDate: today, plannedEndDate: "", contractAmount: "" as unknown as number },
  });

  useEffect(() => {
    if (!defaultOpen) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("new");
    window.history.replaceState(null, "", url);
  }, [defaultOpen]);

  const onSubmit = handleSubmit((values) =>
    start(async () => {
      const res = await createProject(values);
      if (!res.ok) {
        toast.error("Création impossible", { description: res.error });
        return;
      }
      toast.success("Chantier créé", { description: values.name });
      setOpen(false);
      reset();
      router.push(`/chantiers/${res.id}`);
    }),
  );

  const err = (k: keyof CreateProjectInput) =>
    errors[k] ? (
      <FieldHint error role="alert">
        {errors[k]?.message as string}
      </FieldHint>
    ) : null;

  const selectField = (name: "clientId" | "activity" | "managerId" | "city", label: string, options: Option[]) => (
    <div>
      <Label htmlFor={`np-${name}`}>{label}</Label>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger id={`np-${name}`} aria-invalid={Boolean(errors[name])}>
              <SelectValue placeholder="Choisir…" />
            </SelectTrigger>
            <SelectContent>
              {options.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      {err(name)}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> Nouveau chantier
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nouveau chantier</DialogTitle>
          <DialogDescription>Le chantier est créé en phase « Préparation ». Lots, budget et équipe se complètent depuis la fiche.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2">
            <Label htmlFor="np-name">Nom du chantier</Label>
            <Input id="np-name" placeholder="ex. Résidence Les Pins — 16 logements" aria-invalid={Boolean(errors.name)} {...register("name")} />
            {err("name")}
          </div>
          {selectField("clientId", "Client", clients)}
          {selectField("activity", "Type de travaux", ACTIVITY.values.map((v) => ({ value: v, label: ACTIVITY.label[v] })))}
          {selectField("managerId", "Conducteur de travaux", managers)}
          {selectField("city", "Ville", cities.map((c) => ({ value: c, label: c })))}
          <div className="sm:col-span-2">
            <Label htmlFor="np-address">Adresse</Label>
            <Input id="np-address" placeholder="12 avenue de la République" aria-invalid={Boolean(errors.address)} {...register("address")} />
            {err("address")}
          </div>
          <div>
            <Label htmlFor="np-start">Début</Label>
            <Input id="np-start" type="date" aria-invalid={Boolean(errors.startDate)} {...register("startDate")} />
            {err("startDate")}
          </div>
          <div>
            <Label htmlFor="np-end">Fin prévue</Label>
            <Input id="np-end" type="date" aria-invalid={Boolean(errors.plannedEndDate)} {...register("plannedEndDate")} />
            {err("plannedEndDate")}
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="np-amount">Montant du marché HT (€)</Label>
            <Input id="np-amount" inputMode="decimal" placeholder="250000" aria-invalid={Boolean(errors.contractAmount)} {...register("contractAmount")} />
            {err("contractAmount")}
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : <Plus />} Créer le chantier
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
