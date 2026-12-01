import {
  Crown,
  Music,
  Calculator,
  Cpu,
  Code,
  Languages,
  Activity,
  Sparkles,
} from 'lucide-react';

export const SKILL_ICON_MAP = {
  Crown,
  Music,
  Calculator,
  Cpu,
  Code,
  Languages,
  Activity,
  Sparkles,
};

export function getSkillIcon(iconName) {
  return SKILL_ICON_MAP[iconName] || Sparkles;
}
