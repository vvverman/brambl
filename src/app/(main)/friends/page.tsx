'use client';

import { useState } from 'react';

type User = {
  id: string;
  name: string;
  avatar: string;
  status: 'mutual' | 'new' | 'request';
};

const dummyUsers: User[] = [
  { id: '1', name: 'Иван Иванов', avatar: 'https://via.placeholder.com/48x48?text=User', status: 'mutual' },
  { id: '2', name: 'Мария Петрова', avatar: 'https://via.placeholder.com/48x48?text=User', status: 'new' },
  { id: '3', name: 'Алексей Сидоров', avatar: 'https://via.placeholder.com/48x48?text=User', status: 'request' },
  { id: '4', name: 'Елена Кузнецова', avatar: 'https://via.placeholder.com/48x48?text=User', status: 'mutual' },
];

function FriendsPage() {
  const [activeTab, setActiveTab] = useState('mutual');

  const tabs = [
    { key: 'mutual', label: 'Взаимные' },
    { key: 'new', label: 'Новые' },
    { key: 'request', label: 'Запросы' },
  ];

  const renderUsers = (status: User['status']) => (
    <ul className="space-y-0">
      {dummyUsers
        .filter((user) => user.status === status)
        .map((user, index) => (
          <li key={user.id} className="flex items-center p-3 border-b last:border-b-0 border-gray-200 dark:border-gray-700">
            <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full mr-4" />
            <div className="flex-1">
              <h4 className="font-semibold">{user.name}</h4>
              <p className="text-sm text-gray-500">
                {status === 'mutual' && 'Взаимная подписка'}
                {status === 'new' && 'Новый подписчик'}
                {status === 'request' && 'Запрос отправлен'}
              </p>
            </div>
            <button className="px-4 py-2 bg-accent text-white hover:opacity-90 font-semibold rounded">
              {status === 'request' ? 'Отменить' : status === 'new' ? 'Подтвердить' : 'Сообщение'}
            </button>
          </li>
        ))}
    </ul>
  );

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Друзья</h1>
      <div className="flex border-b">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-6 py-4 -mb-px font-medium ${
              activeTab === tab.key
                ? 'border-b-2 border-accent text-accent'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {activeTab === 'mutual' && renderUsers('mutual')}
        {activeTab === 'new' && renderUsers('new')}
        {activeTab === 'request' && renderUsers('request')}
      </div>
    </div>
  );
}

export default FriendsPage;
