import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import { Skull, Calendar, Trophy, User, ArrowLeft } from 'lucide-react';

interface LeaderboardUser {
  id: string;
  username: string;
  nickname: string;
  avatar: string;
  total_days: number;
}

const Leaderboard: React.FC = () => {
  const { data, isLoading } = useQuery<{ leaderboard: LeaderboardUser[] }>({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      const res = await api.get('/user/leaderboard');
      return res.data;
    },
  });

  const getMedal = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return null;
  };

  return (
    <div className="min-h-screen bg-black pb-20">
      {/* Header */}
      <div className="bg-gradient-to-b from-gray-900 to-black p-6 flex items-center gap-4">
        <Link to="/" className="text-gray-400">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-bold text-white">存活排行榜</h1>
      </div>

      {/* Content */}
      <div className="p-4">
        {isLoading ? (
          <div className="text-center text-gray-500 py-8">
            <Skull className="w-8 h-8 mx-auto animate-pulse" />
          </div>
        ) : !data?.leaderboard?.length ? (
          <div className="text-center text-gray-500 py-8">
            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>暂无数据</p>
          </div>
        ) : (
          <div className="bg-gray-900 rounded-xl overflow-hidden">
            {data.leaderboard.map((user, i) => (
              <div
                key={user.id}
                className={`flex items-center justify-between p-4 ${
                  i !== data.leaderboard.length - 1 ? 'border-b border-gray-800' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 flex items-center justify-center rounded-full ${
                    i < 3 ? 'bg-yellow-900/30' : 'bg-gray-800'
                  }`}>
                    {getMedal(i + 1) || (
                      <span className="text-gray-500 text-sm">{i + 1}</span>
                    )}
                  </div>
                  <div className="text-2xl">{user.avatar || '💀'}</div>
                  <div className="text-white">{user.nickname || user.username}</div>
                </div>
                <div className="text-right">
                  <div className="text-white font-bold">{user.total_days}</div>
                  <div className="text-gray-500 text-xs">天</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800">
        <div className="flex justify-around py-3">
          <Link to="/" className="flex flex-col items-center text-gray-500">
            <Skull className="w-6 h-6" />
            <span className="text-xs mt-1">签到</span>
          </Link>
          <Link to="/history" className="flex flex-col items-center text-gray-500">
            <Calendar className="w-6 h-6" />
            <span className="text-xs mt-1">记录</span>
          </Link>
          <Link to="/leaderboard" className="flex flex-col items-center text-white">
            <Trophy className="w-6 h-6" />
            <span className="text-xs mt-1">排行</span>
          </Link>
          <Link to="/profile" className="flex flex-col items-center text-gray-500">
            <User className="w-6 h-6" />
            <span className="text-xs mt-1">我的</span>
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default Leaderboard;
