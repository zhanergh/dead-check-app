import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../utils/api';
import { Skull, Calendar, Trophy, User, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';

interface CheckinRecord {
  checkin_date: string;
  created_at: string;
}

const History: React.FC = () => {
  const { data, isLoading } = useQuery<{ records: CheckinRecord[] }>({
    queryKey: ['checkin-history'],
    queryFn: async () => {
      const res = await api.get('/checkin/history');
      return res.data;
    },
  });

  // 按月份分组
  const groupedRecords = React.useMemo(() => {
    if (!data?.records) return {};
    
    const grouped: { [key: string]: CheckinRecord[] } = {};
    data.records.forEach(record => {
      const month = record.checkin_date.substring(0, 7);
      if (!grouped[month]) grouped[month] = [];
      grouped[month].push(record);
    });
    
    return grouped;
  }, [data?.records]);

  const months = Object.keys(groupedRecords).sort((a, b) => b.localeCompare(a));

  return (
    <div className="min-h-screen bg-black pb-20">
      {/* Header */}
      <div className="bg-gradient-to-b from-gray-900 to-black p-6 flex items-center gap-4">
        <Link to="/" className="text-gray-400">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-bold text-white">签到记录</h1>
      </div>

      {/* Content */}
      <div className="p-4">
        {isLoading ? (
          <div className="text-center text-gray-500 py-8">
            <Skull className="w-8 h-8 mx-auto animate-pulse" />
          </div>
        ) : months.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>还没有签到记录</p>
          </div>
        ) : (
          <div className="space-y-6">
            {months.map(month => (
              <div key={month}>
                <h3 className="text-gray-400 text-sm mb-3">
                  {format(new Date(month + '-01'), 'yyyy年M月')}
                </h3>
                <div className="bg-gray-900 rounded-xl overflow-hidden">
                  {groupedRecords[month].map((record, i) => (
                    <div
                      key={record.checkin_date}
                      className={`flex items-center justify-between p-4 ${
                        i !== groupedRecords[month].length - 1 ? 'border-b border-gray-800' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-900/30 rounded-full flex items-center justify-center">
                          <Skull className="w-5 h-5 text-green-500" />
                        </div>
                        <div>
                          <div className="text-white">
                            {format(new Date(record.checkin_date), 'M月d日')}
                          </div>
                          <div className="text-gray-500 text-xs">
                            {format(new Date(record.created_at), 'HH:mm:ss')}
                          </div>
                        </div>
                      </div>
                      <span className="text-green-500 text-sm">已签到</span>
                    </div>
                  ))}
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
          <Link to="/history" className="flex flex-col items-center text-white">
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

export default History;
