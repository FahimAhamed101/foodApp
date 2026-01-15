import React, { useState } from 'react';
import { Search, Send, Paperclip, Smile, MoreVertical, Phone, Video } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { mockConversations } from '../utils/mockData';
export function Messages() {
  const [activeChat, setActiveChat] = useState(mockConversations[0].id);
  const [messageText, setMessageText] = useState('');
  const currentChat = mockConversations.find(c => c.id === activeChat);
  return <Card className="h-[calc(100vh-8rem)] flex overflow-hidden">
      {/* Sidebar List */}
      <div className="w-full md:w-80 border-r border-gray-100 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input type="text" placeholder="Search messages..." className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {mockConversations.map(chat => <button key={chat.id} onClick={() => setActiveChat(chat.id)} className={`w-full p-4 flex items-start gap-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 ${activeChat === chat.id ? 'bg-orange-50/50' : ''}`}>
              <Avatar src={chat.customerAvatar} fallback={chat.customerName} status={chat.isOnline ? 'online' : 'offline'} />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h4 className="font-semibold text-gray-900 truncate">
                    {chat.customerName}
                  </h4>
                  <span className="text-xs text-gray-500">
                    {chat.timestamp}
                  </span>
                </div>
                <p className={`text-sm truncate ${chat.unreadCount > 0 ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>
                  {chat.lastMessage}
                </p>
              </div>
              {chat.unreadCount > 0 && <span className="ml-2 bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {chat.unreadCount}
                </span>}
            </button>)}
        </div>
      </div>

      {/* Chat Area */}
      <div className="hidden md:flex flex-1 flex-col bg-gray-50/30">
        {currentChat ? <>
            {/* Chat Header */}
            <div className="h-16 px-6 border-b border-gray-100 bg-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar src={currentChat.customerAvatar} fallback={currentChat.customerName} status={currentChat.isOnline ? 'online' : 'offline'} />
                <div>
                  <h3 className="font-bold text-gray-900">
                    {currentChat.customerName}
                  </h3>
                  <p className="text-xs text-green-600">
                    {currentChat.isOnline ? 'Online' : 'Offline'}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" className="text-gray-400">
                  <Phone className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-gray-400">
                  <Video className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" className="text-gray-400">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {currentChat.messages.map(msg => <div key={msg.id} className={`flex ${msg.isOwner ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] ${msg.isOwner ? 'order-1' : 'order-2'}`}>
                    <div className={`
                        p-4 rounded-2xl text-sm shadow-sm
                        ${msg.isOwner ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-gray-900 rounded-tl-none border border-gray-100'}
                      `}>
                      {msg.text}
                    </div>
                    <p className={`text-xs text-gray-400 mt-1 ${msg.isOwner ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp}
                    </p>
                  </div>
                </div>)}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100">
              <div className="flex items-end gap-2 bg-gray-50 p-2 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-primary h-10 w-10 rounded-lg">
                  <Paperclip className="h-5 w-5" />
                </Button>
                <textarea value={messageText} onChange={e => setMessageText(e.target.value)} placeholder="Type a message..." className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-32 py-2.5 text-sm" rows={1} />
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-primary h-10 w-10 rounded-lg">
                  <Smile className="h-5 w-5" />
                </Button>
                <Button className="h-10 w-10 rounded-lg shadow-sm" size="icon" disabled={!messageText.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </> : <div className="flex-1 flex items-center justify-center text-gray-400">
            Select a conversation to start messaging
          </div>}
      </div>
    </Card>;
}