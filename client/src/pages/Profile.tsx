import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import { Skull, Calendar, Trophy, User, ArrowLeft, LogOut } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, logout } = useAuth();
  const { data: stats } = useQuery({
    queryKey: ['checkin-status'],
    queryFn: async () => {
      const res = await api.get('/checkin/status');
      return res.data;
    },
  });

  const handleLogout = () => {
    if (confirm('确定要退出登录吗？')) {
      logout();
    }
  };

  const avatarOptions = ['💀', '👻', '🎃', '🦇', '🕷️', '⚰️', '🕯️', '🌑', '🌚', '🦴'];

  const handleChangeAvatar = async (avatar: string) => {
    try {
      await api.put('/user/me', { avatar });
      window.location.reload();
    } catch (error) {
      console.error('Failed to change avatar:', error);
    }
  };

  return (
    <div className="min-h-screen bg-black pb-20">
      {/* Header */}
      <div className="bg-gradient-to-b from-gray-900 to-black p-6 flex items-center gap-4">
        <Link to="/" className="text-gray-400">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-bold text-white">我的</h1>
      </div>

      {/* Profile Card */}
      <div className="p-4">
        <div className="bg-gray-900 rounded-xl p-6 text-center">
          <div className="text-6xl mb-3">{user?.avatar || '💀'}</div>
          <h2 className="text-xl font-bold text-white">{user?.nickname || user?.username}</h2>
          <p className="text-gray-500 text-sm">@{user?.username}</p>
          
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div>
              <div className="text-2xl font-bold text-white">{stats?.stats?.totalDays || 0}</div>
              <div className="text-gray-500 text-xs">总签到</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{stats?.stats?.streak || 0}</div>
              <div className="text-gray-500 text-xs">连续</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{stats?.stats?.maxStreak || 0}</div>
              <div className="text-gray-500 text-xs">最长</div>
            </div>
          </div>
        </div>

        {/* Avatar Selection */}
        <div className="mt-6">
          <h3 className="text-gray-400 text-sm mb-3">选择头像</h3>
          <div className="bg-gray-900 rounded-xl p-4">
            <div className="grid grid-cols-5 gap-3">
              {avatarOptions.map(avatar => (
                <button
                  key={avatar}
                  onClick={() => handleChangeAvatar(avatar)}
                  className={`text-3xl p-2 rounded-lg transition-all ${
                    user?.avatar === avatar 
                      ? 'bg-white/20 ring-1 ring-white' 
                      : 'hover:bg-gray-800'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 space-y-3">
          <Link
            to="/history"
            className="flex items-center justify-between bg-gray-900 rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span className="text-white">签到记录</span>
            </div>
            <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
          </Link>

          <Link
            to="/leaderboard"
            className="flex items-center justify-between bg-gray-900 rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <Trophy className="w-5 h-5 text-gray-400" />
              <span className="text-white">排行榜</span>
            </div>
            <ArrowLeft className="w-5 h-5 text-gray-600 rotate-180" />
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-red-900/30 text-red-400 rounded-xl p-4"
          >
            <LogOut className="w-5 h-5" />
            <span>退出登录</span>
          </button>
        </div>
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
          <Link to="/leaderboard" className="flex flex-col items-center text-gray-500">
            <Trophy className="w-6 h-6" />
            <span className="text-xs mt-1">排行</span>
          </Link>
          <Link to="/profile" className="flex flex-col items-center text-white">
            <User className="w-6 h-6" />
            <span className="text-xs mt-1">我的</span>
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default Profile;
