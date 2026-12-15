import {
  Briefcase, Building2, HeartHandshake, Search, FileEdit, CalendarCheck,
  ShieldCheck, MapPin, Users, PenLine, FileSearch, Receipt, Store, type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Briefcase,
  Building2,
  HeartHandshake,
  Search,
  FileEdit,
  CalendarCheck,
  ShieldCheck,
  MapPin,
  Users,
  PenLine,
  FileSearch,
  Receipt,
  Store,
};

export default function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Briefcase;
  return <Icon className={className} />;
}
