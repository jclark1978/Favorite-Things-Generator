import { useMemo, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Loader2, Plus, Trash2, Users, Home, User, Sparkles } from "lucide-react";
import { useCreateGame } from "@/hooks/use-games";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const MIN_PLAYERS = 6;

const memberSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
});

const formSchema = z
  .object({
    families: z
      .array(
        z.object({
          name: z.string().trim().min(1, "Family name is required"),
          members: z.array(memberSchema).min(1, "Add at least one member"),
        })
      )
      .default([]),
    individuals: z.array(memberSchema).default([]),
  })
  .superRefine((data, ctx) => {
    const filledNames = [
      ...data.individuals.map((i) => i.name.trim()),
      ...data.families.flatMap((fam) => fam.members.map((m) => m.name.trim())),
    ].filter(Boolean);

    if (filledNames.length < MIN_PLAYERS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Add at least ${MIN_PLAYERS} participants`,
        path: ["individuals"],
      });
    }

    const duplicates = filledNames.filter((name, idx) => filledNames.indexOf(name) !== idx);
    if (duplicates.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Participant names must be unique",
        path: ["individuals"],
      });
    }
  });

type FormValues = z.infer<typeof formSchema>;
const STORAGE_KEY = "favorite-things:participants";

export function CreateGameForm() {
  const [, setLocation] = useLocation();
  const createGame = useCreateGame();

  const loadStored = (): FormValues | undefined => {
    if (typeof window === "undefined") return undefined;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return undefined;
      const parsed = JSON.parse(raw) as FormValues;
      return parsed;
    } catch (err) {
      console.warn("Failed to read stored participants", err);
      return undefined;
    }
  };

  const {
    control,
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      families: loadStored()?.families ?? [],
      individuals: loadStored()?.individuals ?? Array(MIN_PLAYERS).fill({ name: "" }),
    },
  });

  const {
    fields: familyFields,
    append: appendFamily,
    remove: removeFamily,
  } = useFieldArray({
    control,
    name: "families",
  });

  const {
    fields: individualFields,
    append: appendIndividual,
    remove: removeIndividual,
  } = useFieldArray({
    control,
    name: "individuals",
  });

  const watchedFamilies = watch("families");
  const watchedIndividuals = watch("individuals");

  // Persist form state for refresh/back navigation
  useEffect(() => {
    const payload: FormValues = {
      families: watchedFamilies,
      individuals: watchedIndividuals,
    };
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }
  }, [watchedFamilies, watchedIndividuals]);

  const totalParticipants = useMemo(() => {
    const familyCount = watchedFamilies.reduce(
      (acc, fam) => acc + fam.members.filter((m) => m.name.trim()).length,
      0
    );
    const individualCount = watchedIndividuals.filter((i) => i.name.trim()).length;
    return familyCount + individualCount;
  }, [watchedFamilies, watchedIndividuals]);

  const onSubmit = (data: FormValues) => {
    const familiesPayload = data.families.map((fam) => ({
      name: fam.name,
      members: fam.members.map((m) => m.name),
    }));
    const individualsPayload = data.individuals.map((i) => i.name);

    createGame.mutate(
      {
        families: familiesPayload,
        individuals: individualsPayload,
      },
      {
        onSuccess: (resp) => {
          localStorage.removeItem(STORAGE_KEY);
          setLocation(`/game/${resp.code}`);
        },
      }
    );
  };

  const addFamily = () => {
    appendFamily({ name: "", members: [{ name: "" }] });
  };

  const addFamilyMember = (familyIndex: number) => {
    const current = getValues("families");
    current[familyIndex].members.push({ name: "" });
    setValue("families", current);
  };

  const removeFamilyMember = (familyIndex: number, memberIndex: number) => {
    const current = getValues("families");
    current[familyIndex].members.splice(memberIndex, 1);
    setValue("families", current);
  };

  return (
    <Card className="w-full max-w-3xl mx-auto border-none shadow-xl bg-white/80 backdrop-blur-sm overflow-hidden">
      <div className="h-2 w-full bg-gradient-to-r from-primary to-secondary" />
      
      <CardHeader className="text-center pb-2">
        <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
          <Users className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="text-3xl">Build your group</CardTitle>
        <CardDescription className="text-lg mt-2">
          Add families and individuals. We need at least {MIN_PLAYERS} participants total.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-8">
        <form className="space-y-8" onSubmit={handleSubmit(onSubmit)}>
        <div className="flex items-center justify-between p-4 border rounded-xl bg-muted/40">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-primary" />
            <div>
              <p className="font-semibold text-foreground">Progress</p>
              <p className="text-sm text-muted-foreground">
                {totalParticipants} participant{totalParticipants === 1 ? "" : "s"} filled
              </p>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            Unique names required • Min {MIN_PLAYERS}
          </div>
        </div>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Home className="w-5 h-5 text-primary" />
              <h3 className="font-display font-semibold text-xl">Families</h3>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addFamily}>
              <Plus className="w-4 h-4 mr-2" />
              Add family
            </Button>
          </div>

          {familyFields.length === 0 ? (
            <p className="text-sm text-muted-foreground">No families yet. Add one to group members together.</p>
          ) : null}

          <div className="grid grid-cols-1 gap-4">
            {familyFields.map((family, familyIndex) => (
              <motion.div
                key={family.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="border rounded-xl p-4 bg-white"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`families.${familyIndex}.name`} className="text-sm">Family name</Label>
                    <Input
                      id={`families.${familyIndex}.name`}
                      placeholder="Clark Family"
                      {...register(`families.${familyIndex}.name`)}
                      className={cn(errors.families?.[familyIndex]?.name && "border-destructive")}
                    />
                    {errors.families?.[familyIndex]?.name ? (
                      <p className="text-xs text-destructive">{errors.families[familyIndex]?.name?.message}</p>
                    ) : null}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFamily(familyIndex)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-muted-foreground">Members</p>
                    <Button type="button" variant="secondary" size="sm" onClick={() => addFamilyMember(familyIndex)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add member
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {watchedFamilies[familyIndex]?.members?.map((member, memberIndex) => (
                      <div key={memberIndex} className="flex items-center gap-2">
                        <Input
                          placeholder={`Member ${memberIndex + 1}`}
                          {...register(`families.${familyIndex}.members.${memberIndex}.name`)}
                          className={cn(
                            "flex-1",
                            errors.families?.[familyIndex]?.members?.[memberIndex]?.name && "border-destructive"
                          )}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFamilyMember(familyIndex, memberIndex)}
                          disabled={watchedFamilies[familyIndex]?.members?.length === 1}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  {typeof errors.families?.[familyIndex]?.members?.message === "string" ? (
                    <p className="text-xs text-destructive">{errors.families?.[familyIndex]?.members?.message as string}</p>
                  ) : null}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              <h3 className="font-display font-semibold text-xl">Individuals</h3>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => appendIndividual({ name: "" })}>
              <Plus className="w-4 h-4 mr-2" />
              Add individual
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {individualFields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <Input
                  placeholder={`Person ${index + 1}`}
                  {...register(`individuals.${index}.name`)}
                  className={cn(errors.individuals?.[index]?.name && "border-destructive")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeIndividual(index)}
                  disabled={individualFields.length === 1 && familyFields.length === 0}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
          {errors.individuals?.message ? (
            <p className="text-xs text-destructive">{errors.individuals?.message as string}</p>
          ) : null}
        </section>

        <Button 
          type="submit" 
          className="w-full text-lg h-14 rounded-xl group"
          disabled={createGame.isPending}
        >
          {createGame.isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Generating assignments...
            </>
          ) : (
            <>
              Generate Assignments
            </>
          )}
        </Button>
        </form>
      </CardContent>
    </Card>
  );
}
