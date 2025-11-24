"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateDatingProfile } from "./actions";

interface DatingSetupFormProps {
  profileId: string;
  initialUsername: string;
  initialDisplayName: string;
  initialAbout?: string | null;
  initialCity?: string | null;
  initialAge?: number | null;
  initialPreferredAgeMin?: number | null;
  initialPreferredAgeMax?: number | null;
  initialGender?: string | null;
  initialLookingFor?: string | null;
  initialGoals?: string | null;
  initialLifestyle?: string | null;
  initialSearchRadiusKm?: number | null;
}

export function DatingSetupForm(props: DatingSetupFormProps) {
  const router = useRouter();

  const [username, setUsername] = useState(props.initialUsername);
  const [displayName, setDisplayName] = useState(props.initialDisplayName);
  const [about, setAbout] = useState(props.initialAbout ?? "");
  const [city, setCity] = useState(props.initialCity ?? "");
  const [age, setAge] = useState(
    props.initialAge !== null && props.initialAge !== undefined
      ? String(props.initialAge)
      : "",
  );
  const [preferredAgeMin, setPreferredAgeMin] = useState(
    props.initialPreferredAgeMin !== null &&
      props.initialPreferredAgeMin !== undefined
      ? String(props.initialPreferredAgeMin)
      : "",
  );
  const [preferredAgeMax, setPreferredAgeMax] = useState(
    props.initialPreferredAgeMax !== null &&
      props.initialPreferredAgeMax !== undefined
      ? String(props.initialPreferredAgeMax)
      : "",
  );
  const [gender, setGender] = useState(props.initialGender ?? "");
  const [lookingFor, setLookingFor] = useState(props.initialLookingFor ?? "");
  const [goals, setGoals] = useState(props.initialGoals ?? "");
  const [lifestyle, setLifestyle] = useState(props.initialLifestyle ?? "");
  const [searchRadiusKm, setSearchRadiusKm] = useState(
    props.initialSearchRadiusKm !== null &&
      props.initialSearchRadiusKm !== undefined
      ? String(props.initialSearchRadiusKm)
      : "",
  );

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^[a-zA-Z0-9_]*$/.test(value)) {
      setUsername(value);
    }
  };

  const toNumberOrNull = (value: string): number | null => {
    if (!value.trim()) return null;
    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    const result = await updateDatingProfile({
      profileId: props.profileId,
      username: username.trim(),
      displayName: displayName.trim(),
      about: about.trim() || undefined,
      city: city.trim() || undefined,
      age: toNumberOrNull(age),
      preferredAgeMin: toNumberOrNull(preferredAgeMin),
      preferredAgeMax: toNumberOrNull(preferredAgeMax),
      gender: gender.trim() || undefined,
      lookingFor: lookingFor.trim() || undefined,
      goals: goals.trim() || undefined,
      lifestyle: lifestyle.trim() || undefined,
      searchRadiusKm: toNumberOrNull(searchRadiusKm),
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    if (result.redirectTo) {
      router.push(result.redirectTo);
      router.refresh();
    } else {
      router.push("/");
      router.refresh();
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Базовая идентичность для этого профайла */}
      <div className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5">
        <div className="space-y-2">
          <Label htmlFor="username">Username для этого профайла</Label>
          <Input
            id="username"
            value={username}
            onChange={handleUsernameChange}
            required
            minLength={3}
            placeholder="Only Latin letters, numbers, and underscores"
          />
          <p className="text-xs text-muted-foreground">
            Это тот же @username, который используется в Brambl. Можно оставить
            как у персонального профайла или немного изменить.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="displayName">Имя в профайле для знакомств</Label>
          <Input
            id="displayName"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
          <p className="text-xs text-muted-foreground">
            Как тебя будут видеть в разделе знакомств. Можно отличаться от
            имени в обычном профайле.
          </p>
        </div>
      </div>

      {/* Основной блок анкеты */}
      <div className="space-y-4 rounded-2xl border bg-card p-4 sm:p-5">
        <div className="space-y-2">
          <Label htmlFor="about">О себе</Label>
          <textarea
            id="about"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            rows={4}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="Расскажи кратко о себе, что для тебя важно и чем ты живёшь."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="city">Город</Label>
            <Input
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Например, Москва"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="searchRadiusKm">Радиус поиска (км)</Label>
            <Input
              id="searchRadiusKm"
              type="number"
              min={0}
              value={searchRadiusKm}
              onChange={(e) => setSearchRadiusKm(e.target.value)}
              placeholder="Например, 20"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="age">Твой возраст</Label>
            <Input
              id="age"
              type="number"
              min={18}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Например, 27"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="preferredAgeMin">Ищешь от</Label>
            <Input
              id="preferredAgeMin"
              type="number"
              min={18}
              value={preferredAgeMin}
              onChange={(e) => setPreferredAgeMin(e.target.value)}
              placeholder="Мин. возраст"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="preferredAgeMax">Ищешь до</Label>
            <Input
              id="preferredAgeMax"
              type="number"
              min={18}
              value={preferredAgeMax}
              onChange={(e) => setPreferredAgeMax(e.target.value)}
              placeholder="Макс. возраст"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="gender">Кто ты</Label>
            <Input
              id="gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              placeholder="Например, мужчина / женщина / небинарный и т.п."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lookingFor">Кого ищешь</Label>
            <Input
              id="lookingFor"
              value={lookingFor}
              onChange={(e) => setLookingFor(e.target.value)}
              placeholder="Кого ты хочешь встретить"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="goals">Цели</Label>
          <textarea
            id="goals"
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            rows={3}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="Например: серьёзные отношения, дружба, совместные поездки и т.п."
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lifestyle">Образ жизни / формат</Label>
          <textarea
            id="lifestyle"
            value={lifestyle}
            onChange={(e) => setLifestyle(e.target.value)}
            rows={3}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            placeholder="Коротко про ритм жизни, привычки, формат отношений, важные для тебя вещи."
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Сохраняем..." : "Сохранить и перейти в профиль"}
      </Button>
    </form>
  );
}
