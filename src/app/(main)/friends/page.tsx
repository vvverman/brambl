'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import kyInstance from '@/lib/ky';

type User = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  followId?: string; // Для incoming/outgoing
};

type Tab = {
  key: 'mutual' | 'new' | 'request';
  label: string;
  count: number;
};

function renderUsers(users: User[], activeTab: Tab['key'], onAccept: (followId: string) => void, onCancel: (followId: string) => void) {
  return (
    <div className="space-y-4">
      {users.map((user) => (
        <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
          <div className="flex items-center space-x-4">
            <img src={user.avatarUrl || '/default-avatar.png'} alt={user.displayName} className="w-12 h-12 rounded-full" />
            <div>
              <p className="font-medium">{user.displayName}</p>
              <p className="text-gray-500">@{user.username}</p>
            </div>
          </div>
          {activeTab === 'new' && user.followId && (
            <button
              onClick={() => onAccept(user.followId!)}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
            >
              Accept
            </button>
          )}
          {activeTab === 'request' && user.followId && (
            <button
              onClick={() => onCancel(user.followId!)}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Cancel
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default function FriendsPage() {
  const [activeTab, setActiveTab] = useState<Tab['key']>('mutual');
  const queryClient = useQueryClient();

  const { data: mutualData, isLoading: mutualLoading } = useQuery<User[]>({
    queryKey: ['friends', 'mutual'],
    queryFn: () => kyInstance.get('/api/friends/mutual').json<User[]>(),
  });

  const { data: newData, isLoading: newLoading } = useQuery<User[]>({
    queryKey: ['friends', 'new'],
    queryFn: () => kyInstance.get('/api/friends/incoming').json<User[]>(),
  });

  const { data: requestData, isLoading: requestLoading } = useQuery<User[]>({
    queryKey: ['friends', 'request'],
    queryFn: () => kyInstance.get('/api/friends/outgoing').json<User[]>(),
  });

  const acceptMutation = useMutation({
    mutationFn: (followId: string) =>
      kyInstance.post('/api/friends/accept', {
        json: { followId },
      }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends', 'new'] });
      queryClient.invalidateQueries({ queryKey: ['friends', 'mutual'] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (followId: string) =>
      kyInstance.delete('/api/friends/cancel', {
        json: { followId },
      }).json(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends', 'request'] });
    },
  });

  const tabs: Tab[] = [
    { key: 'mutual', label: 'Mutual Friends', count: mutualData?.length || 0 },
    { key: 'new', label: 'New Followers', count: newData?.length || 0 },
    { key: 'request', label: 'Requests Sent', count: requestData?.length || 0 },
  ];

  if (mutualLoading || newLoading || requestLoading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Friends</h1>
      <div className="border-b">
        <div className="flex space-x-1">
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
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6">
        {activeTab === 'mutual' && renderUsers(mutualData || [], activeTab, acceptMutation.mutate, cancelMutation.mutate)}
        {activeTab === 'new' && renderUsers(newData || [], activeTab, acceptMutation.mutate, cancelMutation.mutate)}
        {activeTab === 'request' && renderUsers(requestData || [], activeTab, acceptMutation.mutate, cancelMutation.mutate)}
      </div>
    </div>
  );
}
