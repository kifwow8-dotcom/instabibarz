import React, { useState, useEffect, useRef } from 'react';
import { User } from '@shared/schema';
import { useMessages, useSendMessage } from '@/hooks/use-users'; // Assuming hooks are in their respective files. Actually I exported them from use-messages
import { useMessages as useMsgs, useSendMessage as useSendMsg } from '@/hooks/use-messages';
import { Send, Smile, Paperclip, MoreVertical, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

interface ChatAreaProps {
  currentUser: User | null;
  activeFriend: User | null;
  onBack?: () => void;
}

export function ChatArea({ currentUser, activeFriend, onBack }: ChatAreaProps) {
  const [content, setContent] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: messages = [] } = useMsgs(currentUser?.id || null, activeFriend?.id || null);
  const sendMessage = useSendMsg();

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !currentUser || !activeFriend) return;

    const messageText = content.trim();
    setContent(''); // Clear input optimistically

    try {
      await sendMessage.mutateAsync({
        senderId: currentUser.id,
        receiverId: activeFriend.id,
        content: messageText
      });
    } catch (err) {
      // Restore input on failure
      setContent(messageText);
      console.error(err);
    }
  };

  if (!activeFriend) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#f0f2f5] border-b-[6px] border-[#00a884]">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center p-8 max-w-lg"
        >
          {/* landing page hero decorative chat illustration */}
          <img 
            src="https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?w=400&h=300&fit=crop" 
            alt="Chat Graphic" 
            className="w-64 h-64 object-cover rounded-full mx-auto mb-8 shadow-2xl border-4 border-white opacity-80 mix-blend-multiply"
            style={{ filter: 'grayscale(100%) contrast(1.2)' }}
          />
          <h1 className="text-3xl font-bold text-gray-700 mb-4">واتساب ويب - نسخة محسنة</h1>
          <p className="text-gray-500 text-lg mb-8 leading-relaxed">
            أرسل واستقبل الرسائل بدون ربط هاتفك. 
            استخدم المعرف الخاص بك لإضافة الأصدقاء والتواصل فوراً.
          </p>
          <div className="mt-12 text-[#008069] font-bold tracking-widest text-xl opacity-70 bg-white px-6 py-2 rounded-full inline-block shadow-sm">
            صنع بواسطة بيبرس النشار
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-chat-pattern relative">
      {/* Header */}
      <div className="h-16 bg-[#f0f2f5] flex items-center justify-between px-2 sm:px-4 py-2 border-b border-gray-200 z-10 shadow-sm">
        <div className="flex items-center gap-2 sm:gap-3">
          {onBack && (
            <button 
              onClick={onBack}
              className="p-2 hover:bg-gray-200 rounded-full md:hidden transition-colors"
            >
              <ArrowRight className="w-6 h-6 text-gray-600" />
            </button>
          )}
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            {activeFriend.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">{activeFriend.name}</h2>
            <p className="text-xs text-gray-500 font-mono dir-ltr">{activeFriend.id.substring(0, 8)}...</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-gray-500">
          <Search className="w-5 h-5 cursor-pointer hover:text-gray-700 transition-colors" />
          <MoreVertical className="w-5 h-5 cursor-pointer hover:text-gray-700 transition-colors" />
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 scrollbar-custom"
      >
        {messages.map((msg, i) => {
          const isMine = msg.senderId === currentUser?.id;
          // Animate only the newest messages entering
          const isNew = i === messages.length - 1;
          
          return (
            <motion.div 
              key={msg.id}
              initial={isNew ? { opacity: 0, y: 10, scale: 0.95 } : false}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
              className={`flex flex-col ${isMine ? 'items-start' : 'items-end'}`}
            >
              <div 
                className={`max-w-[85%] sm:max-w-[70%] px-4 py-2 rounded-2xl shadow-sm relative ${
                  isMine 
                    ? 'bg-[#d9fdd3] rounded-tr-none text-gray-900' 
                    : 'bg-white rounded-tl-none text-gray-900'
                }`}
              >
                <div className="text-sm md:text-base leading-relaxed break-words">{msg.content}</div>
                <div className={`text-[10px] text-gray-500 mt-1 flex items-center gap-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
                  {msg.createdAt && format(new Date(msg.createdAt), 'HH:mm')}
                  {isMine && <Check className="w-3 h-3 text-blue-500" />}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Input Area */}
      <div className="bg-[#f0f2f5] p-3 sm:px-4 py-3 flex items-center gap-2 sm:gap-4 z-10">
        <button className="p-2 text-gray-500 hover:text-gray-700 transition-colors hidden sm:block">
          <Smile className="w-6 h-6" />
        </button>
        <button className="p-2 text-gray-500 hover:text-gray-700 transition-colors">
          <Paperclip className="w-6 h-6" />
        </button>
        
        <form onSubmit={handleSend} className="flex-1 relative flex items-center">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="اكتب رسالة..."
            className="w-full bg-white rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-[#00a884] shadow-sm text-gray-800 transition-all"
            dir="auto"
          />
        </form>
        
        <button 
          onClick={handleSend}
          disabled={!content.trim()}
          className={`p-3 rounded-full flex items-center justify-center transition-all ${
            content.trim() 
              ? 'bg-[#00a884] text-white shadow-md hover:bg-[#008069] hover:shadow-lg' 
              : 'bg-gray-200 text-gray-400'
          }`}
        >
          <Send className="w-5 h-5 rtl:-scale-x-100" />
        </button>
      </div>
    </div>
  );
}
