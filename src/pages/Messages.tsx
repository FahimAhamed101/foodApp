import { useEffect, useMemo, useState } from 'react';
import { Search, Send, Paperclip, Smile, MoreVertical, Phone, Video } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { useGetChatConversationQuery, useGetChatConversationsQuery, useSendChatMessageMutation } from '../services/providerApi';

const FALLBACK_ADMIN_CHAT_ID = '__admin_support__';

export function Messages() {
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sendError, setSendError] = useState('');
  const currentUserId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
  const { data, isLoading, isError, error, refetch: refetchConversations } = useGetChatConversationsQuery({ limit: 20 });
  const {
    data: conversationDetail,
    isLoading: isLoadingConversation,
    isError: isConversationError,
    error: conversationError,
    refetch: refetchConversation,
  } = useGetChatConversationQuery(activeChat ?? '', { skip: !activeChat || activeChat === FALLBACK_ADMIN_CHAT_ID });
  const [sendChatMessage, { isLoading: isSending }] = useSendChatMessageMutation();

  const resolveErrorMessage = (err: unknown, fallback: string) => {
    if (!err) return fallback;
    if (typeof err === 'string') return err;
    const dataValue = (err as { data?: unknown; error?: unknown })?.data;
    if (dataValue) {
      if (typeof dataValue === 'string') return dataValue;
      if (typeof (dataValue as { message?: unknown })?.message === 'string') return (dataValue as { message: string }).message;
    }
    const errorValue = (err as { error?: unknown })?.error;
    if (typeof errorValue === 'string') return errorValue;
    return fallback;
  };

  const apiAssetBase = String(import.meta.env.VITE_API_BASE_URL || '').replace(/\/api\/v1\/?$/, '');
  const normalizeImageUrl = (value?: string | null) => {
    const raw = (value || '').trim();
    if (!raw) return null;
    if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) {
      return raw;
    }
    const normalizedPath = raw.startsWith('/') ? raw : `/${raw}`;
    if (!apiAssetBase) return normalizedPath;
    return `${apiAssetBase.replace(/\/$/, '')}${normalizedPath}`;
  };

  const getConversationPartner = (chat: any) => {
    if (!chat) return null;

    const counterpart = chat?.counterpart;
    if (counterpart?.id && (!currentUserId || counterpart.id !== currentUserId)) {
      return counterpart;
    }

    const participants = [chat?.admin, chat?.customer, chat?.provider].filter(Boolean);
    const partner = participants.find((participant: any) =>
      participant?.id && (!currentUserId || participant.id !== currentUserId)
    );

    return partner || participants[0] || null;
  };

  const conversations = useMemo(() => data?.conversations ?? [], [data]);
  const adminSupportConversation = useMemo(
    () => ({
      id: FALLBACK_ADMIN_CHAT_ID,
      status: 'ACTIVE',
      unreadCount: 0,
      lastMessage: null,
      lastMessageAt: null,
      createdAt: null,
      updatedAt: null,
      messages: [],
      counterpart: null,
      admin: {
        id: '',
        role: 'ADMIN',
        email: 'support@admin.local',
        profile: {
          fullName: 'Admin Support',
          profilePicture: null,
        },
      },
    }),
    []
  );
  const displayConversations = useMemo(
    () => (conversations.length > 0 ? conversations : [adminSupportConversation]),
    [conversations, adminSupportConversation]
  );
  const filteredConversations = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return displayConversations;
    return displayConversations.filter((chat: any) => {
      const partner = getConversationPartner(chat);
      const name = partner?.profile?.fullName || partner?.email || '';
      const message = chat?.lastMessage?.content || '';
      return `${name} ${message}`.toLowerCase().includes(term);
    });
  }, [displayConversations, searchTerm]);

  useEffect(() => {
    if (!activeChat && displayConversations.length > 0) {
      setActiveChat(displayConversations[0].id);
    }
  }, [activeChat, displayConversations]);

  const currentChat =
    conversationDetail?.id === activeChat
      ? conversationDetail
      : displayConversations.find((c: any) => c.id === activeChat);

  const formatTimestamp = (value?: string) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString();
  };

  const displayMessages = useMemo(() => {
    if (!currentChat) return [];
    if (Array.isArray(currentChat.messages) && currentChat.messages.length > 0) {
      return currentChat.messages.map((msg: any) => ({
        id: msg.id,
        text: msg.content ?? msg.text ?? '',
        attachmentUrl: msg.attachmentUrl ?? msg.attachment ?? null,
        timestamp: formatTimestamp(msg.createdAt),
        isOwner:
          typeof msg.isOwner === 'boolean'
            ? msg.isOwner
            : currentUserId
              ? msg.senderId === currentUserId
              : msg.role === 'PROVIDER' ||
                msg.senderRole === 'PROVIDER' ||
                msg.senderType === 'PROVIDER',
      }));
    }
    if (currentChat.lastMessage?.content) {
      return [
        {
          id: `${currentChat.id}-last`,
          text: currentChat.lastMessage.content,
          timestamp: formatTimestamp(currentChat.lastMessage.createdAt || currentChat.lastMessageAt),
          isOwner: false,
        },
      ];
    }
    return [];
  }, [currentChat, currentUserId]);

  const showEmptyMessages =
    !isLoadingConversation &&
    !isConversationError &&
    displayMessages.length === 0;

  const getDisplayName = (chat: any) => {
    const partner = getConversationPartner(chat);
    return partner?.profile?.fullName || partner?.email || 'Admin';
  };

  const getAvatarFallback = (chat: any) => {
    const name = getDisplayName(chat);
    return name ? name.split(' ')[0] : 'C';
  };

  const resolveReceiverId = (chat: any) => {
    const partner = getConversationPartner(chat);
    return partner?.id || '';
  };

  const getPartnerAvatarSrc = (chat: any) =>
    normalizeImageUrl(getConversationPartner(chat)?.profile?.profilePicture || null);

  const handleSendMessage = async () => {
    if (!currentChat) return;
    const trimmed = messageText.trim();
    if (!trimmed && !attachment) {
      setSendError('Message cannot be empty.');
      return;
    }
    const isFallbackAdminChat = currentChat.id === FALLBACK_ADMIN_CHAT_ID;
    const receiverId = resolveReceiverId(currentChat);
    if (!receiverId && !isFallbackAdminChat) {
      setSendError('Unable to determine message recipient.');
      return;
    }
    setSendError('');
    try {
      const formData = new FormData();
      if (receiverId) {
        formData.append('receiverId', receiverId);
      }
      formData.append('text', trimmed);
      if (attachment) {
        formData.append('image', attachment);
      }
      await sendChatMessage(formData).unwrap();
      setMessageText('');
      setAttachment(null);
      if (!isFallbackAdminChat) {
        refetchConversation();
      }
      refetchConversations();
      if (isFallbackAdminChat) {
        setActiveChat(null);
      }
    } catch (err) {
      setSendError(resolveErrorMessage(err, 'Unable to send message.'));
    }
  };

  return <Card className="h-[calc(100vh-8rem)] flex overflow-hidden">
      {/* Sidebar List */}
      <div className="w-full md:w-80 border-r border-gray-100 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading && (
            <div className="p-4 text-sm text-gray-400">Loading conversations...</div>
          )}
          {isError && (
            <div className="p-4 text-sm text-red-500">
              {resolveErrorMessage(error, 'Unable to load conversations.')}
            </div>
          )}
          {!isLoading && !isError && filteredConversations.length === 0 && (
            <div className="p-4 text-sm text-gray-400">No conversations found.</div>
          )}
          {!isLoading && !isError && filteredConversations.map((chat: any) => {
            const displayName = getDisplayName(chat);
            const lastMessage = chat?.lastMessage?.content || 'No messages yet';
            const lastTime = formatTimestamp(chat?.lastMessageAt || chat?.lastMessage?.createdAt || chat?.updatedAt);
            return (
              <button
                key={chat.id}
                onClick={() => setActiveChat(chat.id)}
                className={`w-full p-4 flex items-start gap-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 ${activeChat === chat.id ? 'bg-orange-50/50' : ''}`}
              >
                <Avatar
                  src={getPartnerAvatarSrc(chat) || undefined}
                  fallback={getAvatarFallback(chat)}
                  status="offline"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className="font-semibold text-gray-900 truncate">
                      {displayName}
                    </h4>
                    <span className="text-xs text-gray-500">
                      {lastTime}
                    </span>
                  </div>
                  <p className={`text-sm truncate ${chat.unreadCount > 0 ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>
                    {lastMessage}
                  </p>
                </div>
                {chat.unreadCount > 0 && (
                  <span className="ml-2 bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {chat.unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="hidden md:flex flex-1 flex-col bg-gray-50/30">
        {currentChat ? <>
            {/* Chat Header */}
            <div className="h-16 px-6 border-b border-gray-100 bg-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar
                  src={getPartnerAvatarSrc(currentChat) || undefined}
                  fallback={getAvatarFallback(currentChat)}
                  status="offline"
                />
                <div>
                  <h3 className="font-bold text-gray-900">
                    {getDisplayName(currentChat)}
                  </h3>
                  <p className="text-xs text-green-600">
                    Offline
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
              {isLoadingConversation && (
                <div className="text-sm text-gray-400 text-center">Loading messages...</div>
              )}
              {isConversationError && (
                <div className="text-sm text-red-500 text-center">
                  {resolveErrorMessage(conversationError, 'Unable to load messages.')}
                </div>
              )}
              {showEmptyMessages && (
                <div className="text-sm text-gray-400 text-center">No messages yet.</div>
              )}
              {displayMessages.map((msg: any) => <div key={msg.id} className={`flex ${msg.isOwner ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] ${msg.isOwner ? 'order-1' : 'order-2'}`}>
                    <div className={`
                        p-4 rounded-2xl text-sm shadow-sm
                        ${msg.isOwner ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-gray-900 rounded-tl-none border border-gray-100'}
                      `}>
                      {msg.text && (
                        <p>{msg.text}</p>
                      )}
                      {msg.attachmentUrl && (
                        <img
                          src={normalizeImageUrl(msg.attachmentUrl) || undefined}
                          alt="Attachment"
                          className="mt-2 max-h-60 w-full rounded-xl object-cover"
                        />
                      )}
                    </div>
                    <p className={`text-xs text-gray-400 mt-1 ${msg.isOwner ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp}
                    </p>
                  </div>
                </div>)}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100">
              {sendError && (
                <div className="mb-2 text-xs font-bold text-red-500 uppercase tracking-widest">
                  {sendError}
                </div>
              )}
              {attachment && (
                <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
                  <span className="truncate">{attachment.name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="text-primary font-semibold"
                  >
                    Remove
                  </button>
                </div>
              )}
              <div className="flex items-end gap-2 bg-gray-50 p-2 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                <label className="text-gray-400 hover:text-primary h-10 w-10 rounded-lg inline-flex items-center justify-center cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                  />
                  <Paperclip className="h-5 w-5" />
                </label>
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 bg-transparent border-none focus:ring-0 resize-none max-h-32 py-2.5 text-sm"
                  rows={1}
                />
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-primary h-10 w-10 rounded-lg">
                  <Smile className="h-5 w-5" />
                </Button>
                <Button
                  type="button"
                  onClick={handleSendMessage}
                  className="h-10 w-10 rounded-lg shadow-sm"
                  size="icon"
                  disabled={(!messageText.trim() && !attachment) || isSending || !currentChat}
                >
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
