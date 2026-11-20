import {
  Award,
  Code2,
  Flame,
  Medal,
  Sparkles,
  Star,
  Users,
  Wand2,
  type LucideIcon,
} from 'lucide-react'
import type { AchievementIcon } from '@/lib/achievements'

/** Icon mapping for achievement metadata (kept out of the pure lib module). */
export const achievementIcons: Record<AchievementIcon, LucideIcon> = {
  award: Award,
  sparkles: Sparkles,
  flame: Flame,
  users: Users,
  star: Star,
  wand: Wand2,
  code: Code2,
  medal: Medal,
}
