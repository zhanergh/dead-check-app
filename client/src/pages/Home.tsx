import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../utils/api';
import { Skull, Calendar, TrendingUp, Trophy, User } from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface CheckinStatus {
  todayChecked: boolean;
  stats: {
    totalDays: number;
    streak: number;
    maxStreak: number;
    survivalRate: string;
  };
  calendar: string[];
}

const Home: React.FC = () => {
  const [checking, setChecking] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery<CheckinStatus>({
    queryKey: ['checkin-status'],
    queryFn: async () => {
      const res = await api.get('/checkin/status');
      return res.data;
    },
  });

  const checkinMutation = useMutation({
    mutationFn: () => api.post('/checkin'),
    onSuccess: () => {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      refetch();
    },
  });

  const handleCheckin = async () => {
    if (checking || data?.todayChecked) return;
    setChecking(true);
    try {
      await checkinMutation.mutateAsync();
    } finally {
      setChecking(false);
    }
  };

  // 生成日历网格
  const generateCalendar = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];
    
    // 填充前面的空白
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }
    
    // 填充日期
    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({
        day: d,
        date: dateStr,
        checked: data?.calendar?.includes(dateStr),
        isToday: d === today.getDate(),
      });
    }
    
    return days;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Skull className="w-12 h-12 text-white animate-pulse" />
      </div>
    );
  }

  const calendar = generateCalendar();
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className="min-h-screen bg-black pb-20">
      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 flex items-center justify-center z-50 animate-fade-in bg-black/80">
          <div className="text-center">
            <div className="text-8xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-white">签到成功!</h2>
            <p className="text-gray-400 mt-2">恭喜你，今天还活着</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-b from-gray-900 to-black p-6 text-center">
        <h1 className="text-2xl font-bold text-white mb-1">死了吗</h1>
        <p className="text-gray-500 text-sm">{format(new Date(), 'yyyy年M月d日 EEEE', { locale: zhCN })}</p>
      </div>

      {/* Checkin Button */}
      <div className="p-6 text-center">
        <button
          onClick={handleCheckin}
          disabled={data?.todayChecked || checking}
          className={`
            w-40 h-40 rounded-full flex flex-col items-center justify-center transition-all duration-300
            ${data?.todayChecked 
              ? 'bg-green-900/30 border-2 border-green-800' 
              : 'bg-white hover:scale-105 active:scale-95'}
          `}
        >
          <Skull className={`w-16 h-16 ${data?.todayChecked ? 'text-green-500' : 'text-black'}`} />
          <span className={`mt-2 font-bold ${data?.todayChecked ? 'text-green-500' : 'text-black'}`}>
            {data?.todayChecked ? '已签到' : '签到'}
          </span>
        </button>
        
        {!data?.todayChecked && (
          <p className="text-gray-500 text-sm mt-4">点击证明你还活着</p>
        )}
      </div>

      {/* Stats */}
      <div className="px-4 grid grid-cols-2 gap-3">
        <div className="bg-gray-900 rounded-xl p-4">
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
            <Calendar className="w-4 h-4" />
            <span>总签到</span>
          </div>
          <div className="text-2xl font-bold text-white">{data?.stats?.totalDays || 0}</div>
          <div className="text-gray-500 text-xs">天</div>
        </div>

        <div className="bg-gray-900 rounded-xl p-4">
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
            <TrendingUp className="w-4 h-4" />
            <span>连续签到</span>
          </div>
          <div className="text-2xl font-bold text-white">{data?.stats?.streak || 0}</div>
          <div className="text-gray-500 text-xs">天</div>
        </div>

        <div className="bg-gray-900 rounded-xl p-4">
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
            <Trophy className="w-4 h-4" />
            <span>最长连续</span>
          </div>
          <div className="text-2xl font-bold text-white">{data?.stats?.maxStreak || 0}</div>
          <div className="text-gray-500 text-xs">天</div>
        </div>

        <div className="bg-gray-900 rounded-xl p-4">
          <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
            <User className="w-4 h-4" />
            <span>存活率</span>
          </div>
          <div className="text-2xl font-bold text-white">{data?.stats?.survivalRate || 0}%</div>
          <div className="text-gray-500 text-xs">生命值</div>
        </div>
      </div>

      {/* Calendar */}
      <div className="px-4 mt-6">
        <h3 className="text-white font-medium mb-3">
          {format(new Date(), 'yyyy年M月')}
        </h3>
        <div className="bg-gray-900 rounded-xl p-4">
          {/* Week Days */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map(d => (
              <div key={d} className="text-center text-gray-500 text-xs py-1">{d}</div>
            ))}
          </div>
          {/* Days */}
          <div className="grid grid-cols-7 gap-1">
            {calendar.map((day, i) => (
              <div
                key={i}
                className={`
                  aspect-square flex items-center justify-center text-sm rounded-md
                  ${!day ? '' : day.checked 
                    ? 'bg-green-900/50 text-green-400' 
                    : 'text-gray-600'}
                  ${day?.isToday ? 'ring-1 ring-white' : ''}
                `}
              >
                {day?.day}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800">
        <div className="flex justify-around py-3">
          <Link to="/" className="flex flex-col items-center text-white">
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
          <Link to="/profile" className="flex flex-col items-center text-gray-500">
            <User className="w-6 h-6" />
            <span className="text-xs mt-1">我的</span>
          </Link>
        </div>
      </nav>
    </div>
  );
};

export default Home;
