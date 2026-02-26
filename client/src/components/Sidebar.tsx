import React, { useState } from 'react';
import { User } from '@shared/schema';
import { Search, UserPlus, Settings, Copy, Check, MessageSquare } from 'lucide-react';
import { Modal } from './Modal';
import { useUpdateUser } from '@/hooks/use-users';
import { useAddFriend } from '@/hooks/use-friends';

interface SidebarProps {
  currentUser: User | null;
  friends: User[];
  activeFriendId: string | null;
  onSelectFriend: (friend: User) => void;
}

export function Sidebar({ currentUser, friends, activeFriendId, onSelectFriend }: SidebarProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAddFriendOpen, setIsAddFriendOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [friendIdInput, setFriendIdInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const updateUser = useUpdateUser();
  const addFriend = useAddFriend();

  const filteredFriends = friends.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCopyId = () => {
    if (currentUser?.id) {
      navigator.clipboard.writeText(currentUser.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSaveProfile = async () => {
    if (!currentUser || !editName.trim()) return;
    await updateUser.mutateAsync({ id: currentUser.id, name: editName });
    setIsProfileOpen(false);
  };

  const handleAddFriend = async () => {
    if (!currentUser || !friendIdInput.trim()) return;
    setError('');
    try {
      await addFriend.mutateAsync({ userId: currentUser.id, friendId: friendIdInput.trim() });
      setIsAddFriendOpen(false);
      setFriendIdInput('');
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع');
    }
  };

  return (
    <div className="w-full md:w-[380px] lg:w-[420px] flex flex-col bg-white border-l border-gray-200 h-full flex-shrink-0">
      {/* Header */}
      <div className="h-16 bg-[#f0f2f5] flex items-center justify-between px-4 py-2 border-b border-gray-200">
        <button 
          onClick={() => {
            setEditName(currentUser?.name || '');
            setIsProfileOpen(true);
          }}
          className="flex items-center gap-3 hover:bg-gray-200 p-2 rounded-xl transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#008069] to-[#00a884] flex items-center justify-center text-white font-bold text-lg shadow-sm">
            {currentUser?.name?.charAt(0).toUpperCase() || 'م'}
          </div>
          <span className="font-semibold text-gray-800 hidden sm:block">
            {currentUser?.name || 'تحميل...'}
          </span>
        </button>
        <div className="flex items-center gap-2 text-gray-600">
          <button 
            onClick={() => setIsAddFriendOpen(true)}
            className="p-2 rounded-full hover:bg-gray-200 transition-colors"
            title="إضافة صديق"
          >
            <UserPlus className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setIsProfileOpen(true)}
            className="p-2 rounded-full hover:bg-gray-200 transition-colors"
            title="الإعدادات"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-gray-200 bg-white">
        <div className="relative flex items-center">
          <div className="absolute right-3 text-gray-500">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            placeholder="بحث أو بدء دردشة جديدة"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#f0f2f5] text-gray-700 rounded-lg pr-10 pl-4 py-2 focus:outline-none focus:ring-1 focus:ring-[#00a884] transition-all"
          />
        </div>
      </div>

      {/* Friends List */}
      <div className="flex-1 overflow-y-auto scrollbar-custom bg-white">
        {filteredFriends.length > 0 ? (
          filteredFriends.map((friend) => (
            <div 
              key={friend.id}
              onClick={() => onSelectFriend(friend)}
              className={`flex items-center gap-4 p-3 cursor-pointer transition-colors border-b border-gray-100 ${activeFriendId === friend.id ? 'bg-[#f0f2f5]' : 'hover:bg-gray-50'}`}
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-sm">
                {friend.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{friend.name}</h3>
                <p className="text-sm text-gray-500 truncate">انقر لبدء الدردشة</p>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3 p-8 text-center">
            <MessageSquare className="w-12 h-12 opacity-50" />
            <p className="text-lg">لا يوجد أصدقاء بعد.</p>
            <button 
              onClick={() => setIsAddFriendOpen(true)}
              className="mt-2 px-6 py-2 bg-[#00a884] text-white rounded-full hover:bg-[#008069] transition-colors shadow-md hover:shadow-lg font-medium"
            >
              إضافة صديق جديد
            </button>
          </div>
        )}
      </div>

      {/* Footer Branding */}
      <div className="p-3 text-center text-xs text-gray-400 border-t border-gray-200 bg-[#f0f2f5]">
        صنع بواسطة بيبرس النشار
      </div>

      {/* Profile Modal */}
      <Modal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} title="الملف الشخصي">
        <div className="space-y-6">
          <div className="flex justify-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#008069] to-[#00a884] flex items-center justify-center text-white font-bold text-4xl shadow-xl">
              {currentUser?.name?.charAt(0).toUpperCase() || 'م'}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-[#008069] mb-2">اسمك (العرض)</label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full border-b-2 border-gray-300 focus:border-[#00a884] px-2 py-2 outline-none transition-colors text-lg"
              placeholder="أدخل اسمك"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#008069] mb-2">معرف الحساب الخاص بك (شارك هذا مع أصدقائك)</label>
            <div className="flex items-center gap-2 bg-gray-100 p-3 rounded-xl border border-gray-200">
              <span className="flex-1 text-gray-600 font-mono text-sm truncate dir-ltr text-left">
                {currentUser?.id}
              </span>
              <button 
                onClick={handleCopyId}
                className="p-2 bg-white rounded-lg shadow-sm hover:bg-gray-50 text-[#008069] transition-all"
                title="نسخ المعرف"
              >
                {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button 
            onClick={handleSaveProfile}
            disabled={updateUser.isPending}
            className="w-full py-3 bg-[#00a884] hover:bg-[#008069] text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
          >
            {updateUser.isPending ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
        </div>
      </Modal>

      {/* Add Friend Modal */}
      <Modal isOpen={isAddFriendOpen} onClose={() => setIsAddFriendOpen(false)} title="إضافة صديق جديد">
        <div className="space-y-6">
          <p className="text-gray-600">أدخل معرف صديقك (ID) لبدء الدردشة معه.</p>
          
          <div>
            <label className="block text-sm font-semibold text-[#008069] mb-2">معرف الصديق</label>
            <input
              type="text"
              value={friendIdInput}
              onChange={(e) => setFriendIdInput(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl focus:border-[#00a884] focus:ring-4 focus:ring-[#00a884]/20 px-4 py-3 outline-none transition-all dir-ltr text-left font-mono"
              placeholder="مثال: 123e4567-e89b-12d3..."
              dir="ltr"
            />
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          </div>

          <button 
            onClick={handleAddFriend}
            disabled={addFriend.isPending || !friendIdInput.trim()}
            className="w-full py-3 bg-[#00a884] hover:bg-[#008069] text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
          >
            {addFriend.isPending ? 'جاري الإضافة...' : 'إضافة وبدء الدردشة'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
