import {
  Award, Bath, Bed, Bird, Camera, Check, Clock, Coffee, Droplets, Flame, Flower2, Globe, Heart, Home,
  Instagram, Leaf, Lightbulb, Mail, MapPin, Moon, Mountain, Palette, Phone, Plane, Recycle, ShieldCheck,
  ShoppingBag, Sparkles, Star, Sun, TreeDeciduous, Users, Utensils, Waves, Wifi, Wine,
  type LucideIcon,
} from "lucide-react";

/** Íconos que el panel ofrece para elegir. Agregar uno aquí lo habilita en todo el editor. */
export const iconMap: Record<string, LucideIcon> = {
  Award, Bath, Bed, Bird, Camera, Check, Clock, Coffee, Droplets, Flame, Flower2, Globe, Heart, Home,
  Instagram, Leaf, Lightbulb, Mail, MapPin, Moon, Mountain, Palette, Phone, Plane, Recycle, ShieldCheck,
  ShoppingBag, Sparkles, Star, Sun, TreeDeciduous, Users, Utensils, Waves, Wifi, Wine,
};

export const iconNames = Object.keys(iconMap);

export function CmsIcon({ name, ...props }: { name: string; size?: number; className?: string }) {
  const Icon = iconMap[name] ?? Sparkles;
  return <Icon {...props} />;
}
