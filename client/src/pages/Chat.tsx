import React, { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useUser } from '@/hooks/use-users';
import { useFriends } from '@/hooks/use-friends';
import { Sidebar } from '@/components/Sidebar';
import { ChatArea } from '@/components/ChatArea';
import { User } from '@shared/schema';

export default function Chat() {
  const { userId, isReady } = useAuth();
  const { data: currentUser, isLoading: userLoading } = useUser(userId);
  const { data: friends = [], isLoading: friendsLoading } = useFriends(userId);
  
  const [activeFriend, setActiveFriend] = useState<User | null>(null);
  const [showMobileChat, setShowMobileChat] = useState(false);

  const handleSelectFriend = (friend: User) => {
    setActiveFriend(friend);
    setShowMobileChat(true);
  };

  const handleBackToSidebar = () => {
    setShowMobileChat(false);
  };

  if (!isReady || userLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#f0f2f5] h-full w-full">
        <div className="w-16 h-16 border-4 border-[#00a884] border-t-transparent rounded-full animate-spin"></div>
        <h2 className="mt-4 text-xl font-bold text-gray-600">جاري التحميل...</h2>
        <p className="mt-8 text-sm font-bold text-[#008069] opacity-70">صنع بواسطة بيبرس النشار</p>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full bg-white shadow-2xl relative overflow-hidden">
      {/* Background colored bar like real whatsapp desktop */}
      <div className="absolute top-0 left-0 w-full h-32 bg-[#00a884] -z-10 hidden xl:block" />
      
      <div className={`flex-shrink-0 w-full md:w-[380px] lg:w-[420px] ${showMobileChat ? 'hidden md:flex' : 'flex'}`}>
        <Sidebar 
          currentUser={currentUser || null} 
          friends={friends} 
          activeFriendId={activeFriend?.id || null}
          onSelectFriend={handleSelectFriend}
        />
      </div>
      
      <div className={`flex-1 flex-col h-full ${showMobileChat ? 'flex' : 'hidden md:flex'}`}>
        <ChatArea 
          currentUser={currentUser || null}
          activeFriend={activeFriend}
          onBack={handleBackToSidebar}
        />
      </div>
    </div>
  );
}
