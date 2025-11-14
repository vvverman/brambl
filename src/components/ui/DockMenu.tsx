'use client';

import Link from 'next/link';
import { Dock, DockItem, DockIcon, DockLabel } from '@/components/ui/shadcn-io/dock';
import { Home, Search, Bookmark, Users, UserCheck, User, Bell, MessageCircle, PlusCircle } from 'lucide-react';
import React from 'react';

const data = [
  { title: 'Опубликовать', icon: <PlusCircle className="h-full w-full" />, action: 'publish' },
  { title: 'Home', icon: <Home className="h-full w-full" />, href: '/' },
  { title: 'Search', icon: <Search className="h-full w-full" />, href: '/search' },
  { title: 'Messages', icon: <MessageCircle className="h-full w-full" />, action: 'messages' },
  { title: 'Communities', icon: <Users className="h-full w-full" />, href: '/communities' },
  { title: 'Friends', icon: <UserCheck className="h-full w-full" />, href: '/friends' },
  { title: 'Notifications', icon: <Bell className="h-full w-full" />, action: 'notifications' },
  { title: 'Bookmarks', icon: <Bookmark className="h-full w-full" />, href: '/bookmarks' },
  { title: 'Profile', icon: <User className="h-full w-full" />, href: '/profile' },
];

export default function DockMenu() {
  const handleActionClick = (action: string) => {
    switch (action) {
      case 'publish':
        alert('Open publish dialog');
        break;
      case 'messages':
        alert('Open messages');
        break;
      case 'notifications':
        alert('Open notifications');
        break;
      default:
        break;
    }
  };

  return (
    <div className="hidden sm:block fixed bottom-0 left-1/2 max-w-4xl w-full -translate-x-1/2 px-4 pb-4 z-50">
      <Dock magnification={80} distance={150} panelHeight={64} className="bg-gray-50 dark:bg-neutral-900 rounded-3xl shadow-lg px-4">
        {data.map((item, idx) => (
          <DockItem key={idx} className="aspect-square rounded-full bg-gray-200 dark:bg-neutral-800 flex items-center justify-center">
            {item.href ? (
              <Link href={item.href} aria-label={item.title} tabIndex={-1}>
                <DockIcon>{item.icon}</DockIcon>
                <DockLabel>{item.title}</DockLabel>
              </Link>
            ) : item.action ? (
              <button
                aria-label={item.title}
                onClick={() => handleActionClick(item.action)}
                className="w-full h-full flex items-center justify-center rounded-full"
                type="button"
              >
                <DockIcon>{item.icon}</DockIcon>
                <DockLabel>{item.title}</DockLabel>
              </button>
            ) : null}
          </DockItem>
        ))}
      </Dock>
    </div>
  );
}
