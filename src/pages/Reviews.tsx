import { useState, useMemo } from 'react';
import {
  Star, Flag, MessageCircle,
  Calendar, Search,
  CheckCircle2
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Rating } from '../components/ui/Rating';
import { Modal } from '../components/ui/Modal';
import { Dropdown } from '../components/ui/Dropdown';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useGetProviderProfileQuery, useGetProviderReviewStatsQuery, useGetProviderReviewsQuery, useReplyReviewMutation } from '../services/providerApi';
import { mapReviews } from '../utils/apiMappers';

const frequencyOptions = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'custom', label: 'Custom Range' },
];

export function Reviews() {
  const [filter, setFilter] = useState('monthly');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [showCalendar, setShowCalendar] = useState(false);
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyError, setReplyError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRating, setSelectedRating] = useState<number | null>(null);

  const { data: profileData } = useGetProviderProfileQuery();
  const providerId = profileData?.providerId || localStorage.getItem('providerId') || '';
  const { data: reviewStatsData } = useGetProviderReviewStatsQuery();
  const [replyReview, { isLoading: isReplying }] = useReplyReviewMutation();
  const { data: reviewsData } = useGetProviderReviewsQuery(
    {
      providerId: providerId || undefined,
      rating: selectedRating ?? undefined,
      customerName: searchQuery || undefined,
      page: 1,
      limit: 50,
    }
  );

  const reviews = useMemo(() => {
    return mapReviews(reviewsData);
  }, [reviewsData]);

  // Dynamic values based on filter
  const stats = useMemo(() => {
    if (reviewStatsData) {
      const statsPayload = (reviewStatsData as any).data ?? reviewStatsData;
      const ratingDist =
        statsPayload.distribution ||
        statsPayload.ratingDist ||
        statsPayload.ratingDistribution;

      const distArray = Array.isArray(ratingDist)
        ? ratingDist.map((d: any) => ({
            stars: Number(d.stars ?? d.rating ?? d.star ?? 0),
            count: Number(d.count ?? d.value ?? 0),
          }))
        : [5, 4, 3, 2, 1].map((stars) => ({
            stars,
            count: Number((ratingDist || {})[stars] || 0),
          }));

      return {
        average: Number(statsPayload.averageRating ?? statsPayload.average ?? statsPayload.avgRating ?? statsPayload.rating ?? 0),
        totalCount: Number(statsPayload.totalReviews ?? statsPayload.totalCount ?? statsPayload.total ?? statsPayload.count ?? 0),
        positiveRate: Number(statsPayload.positiveRate ?? statsPayload.positive ?? 0),
        responseRate: Number(statsPayload.responseRate ?? statsPayload.response ?? 0),
        ratingDist: distArray,
      };
    }

    return {
      average: 0,
      totalCount: 0,
      positiveRate: 0,
      responseRate: 0,
      ratingDist: [],
    };
  }, [filter, reviewStatsData]);

  const maxRatingCount = Math.max(...stats.ratingDist.map((d) => d.count), 1);

  const trendData = useMemo(() => {
    if (!reviewStatsData) return [];
    const statsPayload = (reviewStatsData as any).data ?? reviewStatsData;
    const trend = statsPayload.trend || statsPayload.sentimentsTrend || statsPayload.trendData;
    if (Array.isArray(trend)) {
      return trend.map((item: any) => ({
        name: item.name ?? item.label ?? item.date ?? '',
        positive: Number(item.positive ?? item.positiveCount ?? 0),
        negative: Number(item.negative ?? item.negativeCount ?? 0),
      }));
    }
    return [];
  }, [reviewStatsData]);

  const handleFilterChange = (val: string) => {
    setFilter(val);
    if (val === 'custom') setShowCalendar(true);
    else setShowCalendar(false);
  };

  const handleOpenReply = (review: any) => {
    setSelectedReview(review);
    setReplyMessage('');
    setReplyError('');
    setReplyModalOpen(true);
  };

  const handleCloseReply = () => {
    setReplyModalOpen(false);
    setSelectedReview(null);
    setReplyMessage('');
    setReplyError('');
  };

  const handleSubmitReply = async () => {
    const message = replyMessage.trim();
    if (!selectedReview?.id) {
      setReplyError('No review selected.');
      return;
    }
    if (!message) {
      setReplyError('Reply message is required.');
      return;
    }

    try {
      await replyReview({
        reviewId: selectedReview.id,
        body: { comment: message },
      }).unwrap();
      handleCloseReply();
    } catch (error) {
      setReplyError('Failed to submit reply. Please try again.');
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Page Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Customer Reviews</h1>
          <p className="text-gray-500 font-medium">Monitor your restaurant's reputation and engage with diners</p>
        </div>

        <div className="flex items-center gap-3 relative">
          <Dropdown
            options={frequencyOptions}
            value={filter}
            onChange={handleFilterChange}
            className="w-48"
          />

          {showCalendar && (
            <div className="absolute top-full right-0 mt-2 z-50 animate-in fade-in slide-in-from-top-2 duration-300">
              <Card className="p-4 border-none shadow-2xl bg-white/95 backdrop-blur-xl ring-1 ring-black/5 w-80">
                <div className="flex items-center gap-2 mb-4 text-primary font-black uppercase tracking-widest text-xs">
                  <Calendar className="h-4 w-4" />
                  Select Date Range
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">From</label>
                    <input
                      type="date"
                      className="w-full bg-gray-50 border-none rounded-xl text-sm p-2 focus:ring-2 focus:ring-primary/20"
                      value={dateRange.start}
                      onChange={e => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">To</label>
                    <input
                      type="date"
                      className="w-full bg-gray-50 border-none rounded-xl text-sm p-2 focus:ring-2 focus:ring-primary/20"
                      value={dateRange.end}
                      onChange={e => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    />
                  </div>
                </div>
                <Button
                  className="w-full mt-4 rounded-xl font-black tracking-tight h-10"
                  size="sm"
                  onClick={() => setShowCalendar(false)}
                >
                  Apply Range
                </Button>
              </Card>
            </div>
          )}
        </div>
      </div>


      {/* Main Stats Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="p-8 border-none shadow-xl shadow-gray-200/50 h-full">
          <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-8">Rating Distribution</h3>
          <div className="space-y-6">
            {stats.ratingDist.length === 0 && (
              <div className="text-sm text-gray-400">No rating data available.</div>
            )}
            {stats.ratingDist.map(stat => (
              <div key={stat.stars} className="flex items-center gap-4 group">
                <span className="w-4 text-xs font-black text-gray-400">{stat.stars}</span>
                <Star className={`h-4 w-4 ${stat.stars >= 4 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`} />
                <div className="flex-1 h-3 bg-gray-50 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${stat.stars === 5 ? 'bg-primary' : stat.stars === 4 ? 'bg-orange-400' : 'bg-gray-300'
                      }`}
                    style={{ width: `${(stat.count / maxRatingCount) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-black text-gray-900 w-10 text-right">
                  {stat.count}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-8 lg:col-span-2 border-none shadow-xl shadow-gray-200/50">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">Sentiments Trend</h3>
              <p className="text-gray-400 text-xs font-medium mt-1">Review volume comparison</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-xs font-black text-gray-500 uppercase">Positive</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-200" />
                <span className="text-xs font-black text-gray-500 uppercase">Negative</span>
              </div>
            </div>
          </div>

          <div className="h-[280px] -ml-6">
            {trendData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-gray-400">
                No sentiment data available.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} barGap={8}>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 800 }}
                    dy={10}
                  />
                  <YAxis hide />
                  <Tooltip
                    cursor={{ fill: '#F9FAFB' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  />
                  <Bar
                    dataKey="positive"
                    fill="#FF7E00"
                    radius={[8, 8, 8, 8]}
                    barSize={12}
                  />
                  <Bar
                    dataKey="negative"
                    fill="#E5E7EB"
                    radius={[8, 8, 8, 8]}
                    barSize={12}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Control Bar: Search */}
      <div className="relative mt-12">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400" />
        <input
          type="text"
          placeholder="Search reviews by customer name or dish..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-gray-100 rounded-[30px] py-6 pl-16 pr-8 text-sm font-bold shadow-sm focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all"
        />
      </div>

      {/* Rating Filter Buttons */}
      <div className="flex flex-wrap items-center gap-4 mt-8 animate-in fade-in slide-in-from-left-4 duration-700">
        <button
          onClick={() => setSelectedRating(null)}
          className={`px-6 py-3.5 rounded-[20px] text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300 ${selectedRating === null
            ? 'bg-primary text-white shadow-xl shadow-primary/30 scale-105'
            : 'bg-white text-gray-400 border border-gray-100 hover:border-primary/20 hover:text-primary shadow-sm'
            }`}
        >
          All Reviews
        </button>
        {[5, 4, 3, 2, 1].map((stars) => {
          const count = stats.ratingDist.find(d => d.stars === stars)?.count || 0;
          return (
            <button
              key={stars}
              onClick={() => setSelectedRating(stars)}
              className={`flex items-center gap-3 px-6 py-3.5 rounded-[22px] text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300 group ${selectedRating === stars
                ? 'bg-primary text-white shadow-xl shadow-primary/30 scale-105'
                : 'bg-white text-gray-400 border border-gray-100 hover:border-primary/20 hover:text-primary shadow-sm'
                }`}
            >
              <div className="flex items-center gap-1">
                {stars} <Star className={`h-3 w-3 ${selectedRating === stars ? 'fill-white' : 'fill-gray-300 group-hover:fill-primary/50'}`} />
              </div>
              <span className={`px-2 py-0.5 rounded-lg text-[9px] ${selectedRating === stars ? 'bg-white/20 text-white' : 'bg-gray-50 text-gray-400'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Reviews List */}
      <div className="space-y-6 mt-10">
        {reviews.filter(r => {
          const matchesSearch = r.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.productName.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesRating = selectedRating === null || r.rating === selectedRating;
          return matchesSearch && matchesRating;
        }).length === 0 && (
          <div className="text-sm text-gray-400">No reviews found.</div>
        )}
        {reviews.filter(r => {
          const matchesSearch = r.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.productName.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesRating = selectedRating === null || r.rating === selectedRating;
          return matchesSearch && matchesRating;
        }).map(review => (
          <Card key={review.id} className="p-8 border-none shadow-xl shadow-gray-200/30 hover:shadow-gray-300/50 transition-all duration-300 group">
            <div className="flex flex-col sm:flex-row gap-6">
              {review.customerAvatar ? (
                <img src={review.customerAvatar} alt="" className="h-16 w-16 rounded-2xl object-cover ring-4 ring-gray-50 shadow-sm" />
              ) : (
                <div className="h-16 w-16 rounded-2xl bg-gray-100 ring-4 ring-gray-50" />
              )}
              <div className="flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-xl font-bold text-gray-900 group-hover:text-primary transition-colors">
                      {review.customerName}
                    </h4>
                    <div className="flex items-center gap-3 mt-1.5">
                      <Rating value={review.rating} size="sm" />
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        {review.date}
                      </span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="text-gray-300 hover:text-red-500 rounded-xl hover:bg-red-50">
                    <Flag className="h-5 w-5" />
                  </Button>
                </div>

                <div className="space-y-6">
                  <p className="text-gray-600 font-medium leading-relaxed italic">
                    "{review.comment}"
                  </p>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-3 p-2 pr-4 bg-gray-50 rounded-2xl ring-1 ring-gray-100 group-hover:ring-orange-100 transition-all">
                      {review.productImage ? (
                        <img src={review.productImage} alt="" className="h-10 w-10 rounded-xl object-cover shadow-sm" />
                      ) : (
                        <div className="h-10 w-10 rounded-xl bg-gray-100" />
                      )}
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest line-height-1">Purchased</span>
                        <span className="text-sm font-black text-gray-900">{review.productName}</span>
                      </div>
                    </div>
                  </div>

                  {review.reply ? (
                    <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-2 opacity-5">
                        <MessageCircle className="h-12 w-12 text-primary" />
                      </div>
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-2 flex items-center gap-2">
                        <CheckCircle2 className="h-3 w-3" />
                        Official Response
                      </p>
                      <p className="text-sm text-gray-700 font-medium leading-relaxed">{review.reply}</p>
                    </div>
                  ) : (
                    <div className="pt-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="rounded-xl border border-gray-100 hover:bg-primary/10 hover:border-primary/20 text-primary font-bold px-5"
                        onClick={() => handleOpenReply(review)}
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Post a Public Reply
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Reply Modal */}
      <Modal isOpen={replyModalOpen} onClose={handleCloseReply} title="Personalize Your Response">
        <div className="space-y-6 py-4">
          <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 italic relative">
            <div className="absolute top-2 left-2 opacity-10">
              <Star className="h-8 w-8 text-primary" />
            </div>
            <p className="text-sm text-gray-600 font-medium leading-relaxed">
              "{selectedReview?.comment}"
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
              Your Professional Response
            </label>
            <textarea
              className="w-full rounded-3xl border border-gray-200 p-5 text-sm font-medium focus:ring-4 focus:ring-primary/10 focus:border-primary h-40 resize-none transition-all"
              placeholder="e.g. Dear customer, we are thrilled you enjoyed the..."
              value={replyMessage}
              onChange={(e) => {
                if (replyError) setReplyError('');
                setReplyMessage(e.target.value);
              }}
            />
            {replyError && (
              <p className="text-xs font-medium text-red-500">{replyError}</p>
            )}
          </div>

          <div className="flex gap-4 pt-4">
            <Button variant="outline" className="flex-1 h-12 rounded-2xl font-bold" onClick={handleCloseReply}>
              Discard
            </Button>
            <Button
              className="flex-1 h-12 rounded-2xl font-black shadow-lg shadow-primary/30"
              onClick={handleSubmitReply}
              disabled={isReplying}
            >
              {isReplying ? 'Submitting...' : 'Submit Reply'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
