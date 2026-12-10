import { Bird, Bot, Cat, Dog, Fish, Rabbit, Rocket, Turtle, type LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";
import { CatAvatar, findCat } from "./CatAvatar";

type Character = { id: CharacterId; icon: LucideIcon; tone: string };

export type CharacterId = "cat" | "dog" | "bird" | "fish" | "rabbit" | "turtle" | "bot" | "rocket";

/** Персонажи профиля. Подписи — в словаре `characters`. В `profile.avatar` хранится `character:<id>`; остальные значения — инициал имени. */
export const CHARACTERS: Character[] = [
  { id: "cat", icon: Cat, tone: "bg-violet-soft text-violet" },
  { id: "dog", icon: Dog, tone: "bg-warning-soft text-warning" },
  { id: "bird", icon: Bird, tone: "bg-sky-soft text-sky" },
  { id: "fish", icon: Fish, tone: "bg-primary-soft text-primary" },
  { id: "rabbit", icon: Rabbit, tone: "bg-violet-soft text-violet" },
  { id: "turtle", icon: Turtle, tone: "bg-success-soft text-success" },
  { id: "bot", icon: Bot, tone: "bg-primary-soft text-primary" },
  { id: "rocket", icon: Rocket, tone: "bg-sky-soft text-sky" },
];

export const characterAvatar = (id: string) => `character:${id}`;

/** id персонажа из `profile.avatar` (`character:<id>`) или null. */
export const avatarId = (avatar: string | null | undefined) => (avatar?.startsWith("character:") ? avatar.slice("character:".length) : null);

export const findCharacter = (avatar: string | null | undefined) => {
  const id = avatarId(avatar);
  return id ? CHARACTERS.find((c) => c.id === id) : undefined;
};

const SIZES = {
  sm: { box: "size-9 text-sm", icon: "size-4.5" },
  md: { box: "size-12 text-lg", icon: "size-6" },
  lg: { box: "size-20 text-3xl", icon: "size-10" },
  xl: { box: "size-24 text-4xl", icon: "size-12" },
};

type Props = { name: string; avatar?: string | null; photo?: string | null; size?: keyof typeof SIZES; className?: string };

/** Круглый аватар: своё фото, кот CodeQuest, значок или первая буква имени. Подпись — у родителя. */
export function Avatar({ name, avatar, photo, size = "md", className }: Props) {
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- своё фото из браузера (data URL), оптимизатор не нужен
      <img src={photo} alt="" aria-hidden className={cn("shrink-0 rounded-full object-cover", SIZES[size].box, className)} />
    );
  }
  const cat = findCat(avatarId(avatar) ?? "");
  if (cat) {
    return (
      <span aria-hidden className={cn("block shrink-0 overflow-hidden rounded-full", SIZES[size].box, className)}>
        <CatAvatar cat={cat} className="size-full" />
      </span>
    );
  }
  const character = findCharacter(avatar);
  const Icon = character?.icon;
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-semibold",
        SIZES[size].box,
        character?.tone ?? "bg-violet-soft text-violet",
        className,
      )}
    >
      {Icon ? <Icon className={SIZES[size].icon} /> : name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
