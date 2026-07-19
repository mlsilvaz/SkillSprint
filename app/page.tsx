"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { AppNavigation } from "@/components/AppNavigation";
import { Dashboard } from "@/components/Dashboard";
import { Landing } from "@/components/Landing";
import { LearningForm } from "@/components/LearningForm";
import { initialForm } from "@/lib/mock-data";
import type { FormErrors, LearningForm as LearningFormValues, LearningRoute, RouteSource, Screen } from "@/lib/types";

function validateForm(values: LearningFormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.skill.trim()) errors.skill = "Ingresa la habilidad que quieres aprender.";
  if (!values.goal.trim()) errors.goal = "Describe el objetivo que quieres alcanzar.";
  const minutes = Number(values.minutes);
  if (!Number.isInteger(minutes) || minutes < 10 || minutes > 480) errors.minutes = "Ingresa un número entre 10 y 480 minutos.";
  return errors;
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [form, setForm] = useState<LearningFormValues>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [activeDay, setActiveDay] = useState(0);
  const [route, setRoute] = useState<LearningRoute | null>(null);
  const [routeSource, setRouteSource] = useState<RouteSource>("fallback");
  const [isLoading, setIsLoading] = useState(false);
  const [requestError, setRequestError] = useState<string | undefined>();

  const update = (key: keyof LearningFormValues, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };
  const showForm = () => setScreen("form");
  const generateRoute = async () => {
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setIsLoading(true);
    setRequestError(undefined);
    try {
      const response = await fetch("/api/learning-routes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ skill: form.skill, level: form.level, goal: form.goal, minutesPerDay: Number(form.minutes), durationDays: Number(form.duration.split(" ")[0]) }) });
      const payload = await response.json() as { route?: LearningRoute; source?: RouteSource; error?: string };
      if (!response.ok || !payload.route || !payload.source) throw new Error(payload.error || "No fue posible generar la ruta.");
      setRoute(payload.route);
      setRouteSource(payload.source);
      setActiveDay(0);
      setScreen("dashboard");
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "No fue posible generar la ruta. Inténtalo de nuevo.");
    } finally { setIsLoading(false); }
  };
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void generateRoute(); };

  return <main className="min-h-screen overflow-x-hidden bg-[#fbfaf5] text-[#1d2928]"><AppNavigation onHome={() => setScreen("home")} onCreateRoute={showForm} />{screen === "home" && <Landing onStart={showForm} />}{screen === "form" && <LearningForm values={form} errors={errors} onChange={update} onSubmit={submit} onBack={() => setScreen("home")} isLoading={isLoading} requestError={requestError} onRetry={() => void generateRoute()} />}{screen === "dashboard" && route && <Dashboard form={form} route={route} source={routeSource} activeDay={activeDay} onSelectDay={setActiveDay} onEditRoute={showForm} />}</main>;
}
