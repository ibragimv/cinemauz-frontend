'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThumbsUp, ThumbsDown, MessageSquare, Send, Loader2, X, Trash2 } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useNotificationStore } from '@/store/useNotificationStore';
import { fetchComments, postComment, deleteComment, toggleReactionComment } from '@/lib/api';
import { cn } from '@/lib/utils';

interface Comment {
    id: string;
    userId: string;
    userName: string;
    text: string;
    createdAt: string;
    likes: number;
    dislikes: number;
    likedBy: string[];
    dislikedBy: string[];
    photoUrl?: string;
    replyTo?: string;
    replies: Comment[];
}

interface CommentSectionProps {
    movieId: string;
    isCompact?: boolean;
    onCountChange?: (count: number) => void;
}

const formatDate = (dateStr: string) => {
    try {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        if (diff < 60000) return 'Hozir';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m oldin`;
        const months = ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek'];
        return `${date.getDate()} ${months[date.getMonth()]}`;
    } catch (e) { return ''; }
};

const CommentItem = ({ 
    comment, 
    isReply = false, 
    user, 
    handleReaction, 
    handleDelete, 
    setReplyTo, 
    expandedReplies, 
    setExpandedReplies 
}: { 
    comment: Comment, 
    isReply?: boolean,
    user: any,
    handleReaction: (id: string, type: 'like' | 'dislike') => void,
    handleDelete: (id: string) => void,
    setReplyTo: (c: Comment) => void,
    expandedReplies: Record<string, boolean>,
    setExpandedReplies: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
}) => {
    const isLiked = user && comment.likedBy?.includes(user.id);
    const isDisliked = user && comment.dislikedBy?.includes(user.id);
    const hasReplies = comment.replies && comment.replies.length > 0;
    const isExpanded = expandedReplies[comment.id];
    const isOwner = user?.id === comment.userId;

    return (
        <motion.div 
            layout
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "relative group",
                !isReply ? "py-6 border-b border-white/5" : "mt-4 ml-4 md:ml-12"
            )}
        >
            <div className="flex gap-4">
                <div className="shrink-0">
                    <div className={cn(
                        "w-10 h-10 md:w-14 md:h-14 rounded-full overflow-hidden border-2 transition-all duration-300",
                        isOwner ? "border-indigo-500" : "border-white/10"
                    )}>
                        <img 
                            src={comment.photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.userName}`} 
                            alt={comment.userName} 
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>

                <div className="flex-grow space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className={cn(
                                "text-[17px] font-bold tracking-tight",
                                isOwner ? "text-indigo-400" : "text-white/90"
                            )}>
                                {comment.userName}
                            </span>
                            <span className="text-[14px] text-white/30 font-bold">{formatDate(comment.createdAt)}</span>
                        </div>
                        
                        {isOwner && (
                            <button 
                                onClick={() => handleDelete(comment.id)}
                                className="opacity-0 group-hover:opacity-100 p-1.5 text-white/20 hover:text-red-500 transition-all rounded-lg hover:bg-red-500/10"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        )}
                    </div>

                    <p className="text-[17px] leading-[1.6] text-white font-medium">
                        {comment.text}
                    </p>

                    <div className="flex items-center gap-6 pt-1">
                        <div className="flex items-center gap-1">
                            <button 
                                onClick={() => handleReaction(comment.id, 'like')}
                                className={cn(
                                    "flex items-center gap-1.5 px-2 py-1 rounded-md transition-all",
                                    isLiked ? "text-indigo-400 bg-indigo-500/10" : "text-white/40 hover:text-white/60 hover:bg-white/5"
                                )}
                            >
                                <ThumbsUp className={cn("w-5 h-5", isLiked && "fill-current")} />
                                <span className="text-[14px] font-bold">{comment.likes || 0}</span>
                            </button>
                            <button 
                                onClick={() => handleReaction(comment.id, 'dislike')}
                                className={cn(
                                    "flex items-center gap-1.5 px-2 py-1 rounded-md transition-all",
                                    isDisliked ? "text-red-400 bg-red-500/10" : "text-white/40 hover:text-white/60 hover:bg-white/5"
                                )}
                            >
                                <ThumbsDown className={cn("w-5 h-5", isDisliked && "fill-current")} />
                                <span className="text-[14px] font-bold">{comment.dislikes || 0}</span>
                            </button>
                        </div>

                        <button 
                            onClick={() => {
                                setReplyTo(comment);
                                document.querySelector('#comment-input')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }}
                            className="text-[14px] font-bold text-white/40 hover:text-indigo-400 transition-colors flex items-center gap-2"
                        >
                            <MessageSquare className="w-5 h-5" />
                            Javob berish
                        </button>
                    </div>

                    {hasReplies && !isReply && (
                        <div className="pt-2">
                            <button 
                                onClick={() => setExpandedReplies(p => ({ ...p, [comment.id]: !p[comment.id] }))}
                                className="flex items-center gap-3 text-[12.5px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
                            >
                                <div className="w-8 h-[2px] bg-indigo-500/20" />
                                {isExpanded ? "Yashirish" : `${comment.replies.length} ta javob`}
                            </button>
                            
                            <AnimatePresence>
                                {isExpanded && (
                                    <motion.div 
                                        initial={{ opacity: 0, x: -5 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -5 }}
                                        className="ml-4 border-l border-white/5"
                                    >
                                        {comment.replies.map(reply => (
                                            <CommentItem 
                                                key={reply.id} 
                                                comment={reply} 
                                                isReply={true}
                                                user={user}
                                                handleReaction={handleReaction}
                                                handleDelete={handleDelete}
                                                setReplyTo={setReplyTo}
                                                expandedReplies={expandedReplies}
                                                setExpandedReplies={setExpandedReplies}
                                            />
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

const CommentSection = ({ movieId, isCompact = false, onCountChange }: CommentSectionProps) => {
    const { user, openAuthModal } = useAuthStore();
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [replyTo, setReplyTo] = useState<Comment | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});

    const { showConfirm } = useNotificationStore();

    const loadComments = async () => {
        const data = await fetchComments(movieId);
        setComments(data);
        setLoading(false);
    };

    useEffect(() => {
        loadComments();
    }, [movieId]);

    useEffect(() => {
        if (onCountChange) {
            const total = comments.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0);
            onCountChange(total);
        }
    }, [comments, onCountChange]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            openAuthModal();
            return;
        }
        if (!newComment.trim() || submitting) return;
        setSubmitting(true);
        const result = await postComment({
            movieId,
            userId: user.id,
            userName: user.firstName || user.email?.split('@')[0] || 'User',
            photoUrl: user.photoUrl,
            text: newComment.trim(),
            replyTo: replyTo?.id
        });

        if (result) {
            const optimisticComment: Comment = { ...result, replies: [] };
            if (replyTo) {
                setComments(prev => prev.map(c => {
                    const isDirectRoot = c.id === replyTo.id;
                    const isNestedInRoot = c.replies.some(r => r.id === replyTo.id);
                    if (isDirectRoot || isNestedInRoot) {
                        return { ...c, replies: [optimisticComment, ...c.replies] };
                    }
                    return c;
                }));
                const rootThread = comments.find(c => c.id === replyTo.id || c.replies.some(r => r.id === replyTo.id));
                if (rootThread) setExpandedReplies(prev => ({ ...prev, [rootThread.id]: true }));
            } else {
                setComments(prev => [optimisticComment, ...prev]);
            }
            setNewComment('');
            setReplyTo(null);
            setTimeout(loadComments, 2000);
        }
        setSubmitting(false);
    };

    const handleReaction = async (commentId: string, type: 'like' | 'dislike') => {
        if (!user) {
            openAuthModal();
            return;
        }
        const result = await toggleReactionComment(commentId, user.id, type);
        if (result) loadComments();
    };

    const handleDelete = (commentId: string) => {
        if (!user) return;
        
        showConfirm(
            "Izohni o'chirish",
            "Haqiqatan ham ushbu izohni o'chirmoqchimisiz? Bu amalni ortga qaytarib bo'lmaydi.",
            async () => {
                const success = await deleteComment(commentId, user.id);
                if (success) {
                    setComments(prev => {
                        const filtered = prev.filter(c => c.id !== commentId);
                        return filtered.map(c => ({
                            ...c,
                            replies: c.replies.filter(r => r.id !== commentId)
                        }));
                    });
                }
            }
        );
    };

    return (
        <div className="space-y-12">
            {/* Comment Input */}
            <div id="comment-input">
                {user ? (
                    <form onSubmit={handleSubmit} className="transition-all">
                        {replyTo && (
                            <div className="flex items-center justify-between bg-indigo-500/10 px-4 py-2 rounded-xl text-[14px] font-bold text-indigo-400 mb-6">
                                <span className="flex items-center gap-3">
                                    <MessageSquare className="w-5 h-5" />
                                    @{replyTo.userName} ga javob berilmoqda...
                                </span>
                                <button onClick={() => setReplyTo(null)} className="hover:text-white transition-colors"><X className="w-5 h-5" /></button>
                            </div>
                        )}
                        
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 md:w-14 md:h-14 rounded-full overflow-hidden border-2 border-indigo-500">
                                    <img 
                                        src={user.photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.firstName || user.email}`} 
                                        alt="Profile" 
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <p className="text-[14px] md:text-[17px] font-medium text-white/60">
                                    <span className="text-white font-bold">{user.firstName || user.email?.split('@')[0]}</span>
                                </p>
                            </div>

                            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 md:p-5 focus-within:border-indigo-500/50 transition-all">
                                <textarea
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Fikringizni qoldiring..."
                                    className="w-full bg-transparent border-none outline-none text-white text-[15px] md:text-[17px] placeholder:text-white/20 resize-none min-h-[60px] md:min-h-[80px]"
                                />
                                <div className="flex justify-end pt-3 border-t border-white/5">
                                    <button
                                        type="submit"
                                        disabled={submitting || !newComment.trim()}
                                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-2.5 rounded-xl text-[14px] font-bold transition-all flex items-center gap-3 active:scale-95"
                                    >
                                        {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                                        Yuborish
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                ) : (
                    <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05] border-dashed text-center">
                        <button onClick={openAuthModal} className="text-indigo-400 hover:text-indigo-300 font-bold text-base hover:underline transition-all">
                            Fikr bildirish uchun tizimga kiring
                        </button>
                    </div>
                )}
            </div>

            <div className="space-y-1">
                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-500/10" /></div>
                ) : comments.length > 0 ? (
                    <AnimatePresence mode="popLayout">
                        {comments.map((comment) => (
                            <CommentItem 
                                key={comment.id} 
                                comment={comment} 
                                user={user}
                                handleReaction={handleReaction}
                                handleDelete={handleDelete}
                                setReplyTo={setReplyTo}
                                expandedReplies={expandedReplies}
                                setExpandedReplies={setExpandedReplies}
                            />
                        ))}
                    </AnimatePresence>
                ) : (
                    <div className="py-20 text-center opacity-10">
                        <p className="text-sm font-black uppercase tracking-widest">Hozircha izohlar yo'q</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CommentSection;
