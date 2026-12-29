import {
  Building2,
  CloudSun,
  Flower2,
  Globe,
  HeartPulse,
  Home,
  Landmark,
  MapPin,
  MessageSquare,
  Store,
  Sunrise,
  Users,
  Wallet,
} from 'lucide-react';
import type { SearchPrompt, Topic } from '../types/ministry';

interface TopicIconProps {
  name: Topic['iconName'] | SearchPrompt['iconName'];
  className?: string;
}

export function TopicIcon({ name, className = 'h-6 w-6' }: TopicIconProps) {
  const props = { className, 'aria-hidden': true as const, strokeWidth: 1.9 };
  switch (name) {
    case 'Home':
      return <Home {...props} />;
    case 'HeartPulse':
      return <HeartPulse {...props} />;
    case 'Wallet':
      return <Wallet {...props} />;
    case 'Flower2':
      return <Flower2 {...props} />;
    case 'Globe':
      return <Globe {...props} />;
    case 'Users':
      return <Users {...props} />;
    case 'CloudSun':
      return <CloudSun {...props} />;
    case 'Sunrise':
      return <Sunrise {...props} />;
    case 'Building2':
      return <Building2 {...props} />;
    case 'MapPin':
      return <MapPin {...props} />;
    case 'Store':
      return <Store {...props} />;
    case 'Landmark':
      return <Landmark {...props} />;
    case 'MessageSquare':
    default:
      return <MessageSquare {...props} />;
  }
}
