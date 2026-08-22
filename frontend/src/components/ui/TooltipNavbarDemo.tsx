import {
  MessageCircle,
  Inbox,
  Circle,
  Crosshair,
  Download,
  Menu,
} from 'lucide-react';
import { TooltipNavbar, type TooltipNavbarItem } from './TooltipNavbar';

const items: TooltipNavbarItem[] = [
  {
    icon: <MessageCircle className="h-full w-full" />,
    label: 'Comment',
    labelHasKeyword: ['C'],
    hasBadge: false,
    action: () => console.log('Comment clicked'),
  },
  {
    icon: <Inbox className="h-full w-full" />,
    label: 'Inbox',
    labelHasKeyword: ['I'],
    hasBadge: true,
    action: () => console.log('Inbox clicked'),
  },
  {
    icon: <Circle className="h-full w-full" />,
    label: 'Record',
    labelHasKeyword: ['R'],
    hasBadge: false,
    action: () => console.log('Record clicked'),
  },
  {
    icon: <Crosshair className="h-full w-full" />,
    label: 'Focus Mode',
    labelHasKeyword: ['F'],
    hasBadge: false,
    action: () => console.log('Focus Mode clicked'),
  },
  {
    icon: <Download className="h-full w-full" />,
    label: 'Share',
    labelHasKeyword: ['S'],
    hasBadge: false,
    action: () => console.log('Share clicked'),
  },
  {
    icon: <Menu className="h-full w-full" />,
    label: 'Menu',
    labelHasKeyword: ['M'],
    hasBadge: false,
    action: () => console.log('Menu clicked'),
  },
];

export default function TooltipNavbarDemo() {
  return (
    <div className="relative flex w-full flex-col items-center justify-center p-4">
      <div className="z-10 flex w-full flex-col items-center gap-4">
        <TooltipNavbar items={items} />
      </div>
    </div>
  );
}
