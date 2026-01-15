import React, { useState } from 'react';
import { Star, Flag, MessageCircle, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Rating } from '../components/ui/Rating';
import { Modal } from '../components/ui/Modal';
import { mockReviews } from '../utils/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
const ratingStats = [{
  stars: 5,
  count: 120
}, {
  stars: 4,
  count: 80
}, {
  stars: 3,
  count: 40
}, {
  stars: 2,
  count: 10
}, {
  stars: 1,
  count: 5
}];
const reviewTrends = [{
  month: 'Jan',
  positive: 45,
  negative: 5
}, {
  month: 'Feb',
  positive: 52,
  negative: 3
}, {
  month: 'Mar',
  positive: 48,
  negative: 8
}, {
  month: 'Apr',
  positive: 61,
  negative: 2
}, {
  month: 'May',
  positive: 55,
  negative: 4
}, {
  month: 'Jun',
  positive: 67,
  negative: 3
}];
export function Reviews() {
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<any>(null);
  return <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <h3 className="font-bold text-gray-900 mb-4">Overall Rating</h3>
          <div className="flex items-end gap-4 mb-6">
            <span className="text-5xl font-bold text-gray-900">4.7</span>
            <div className="mb-1">
              <Rating value={4.7} />
              <p className="text-sm text-gray-500 mt-1">Based on 350 reviews</p>
            </div>
          </div>
          <div className="space-y-2">
            {ratingStats.map(stat => <div key={stat.stars} className="flex items-center gap-3 text-sm">
                <span className="w-3 font-medium">{stat.stars}</span>
                <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-yellow-400 rounded-full" style={{
                width: `${stat.count / 255 * 100}%`
              }} />
                </div>
                <span className="w-8 text-right text-gray-500">
                  {stat.count}
                </span>
              </div>)}
          </div>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-900">Review Statistics</h3>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span>Positive</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span>Negative</span>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reviewTrends}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} />
                <Tooltip cursor={{
                fill: 'transparent'
              }} />
                <Bar dataKey="positive" fill="#10B981" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="negative" fill="#EF4444" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {mockReviews.map(review => <Card key={review.id} className="p-6">
            <div className="flex gap-4">
              <img src={review.customerAvatar} alt="" className="h-12 w-12 rounded-full" />
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-gray-900">
                      {review.customerName}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Rating value={review.rating} size="sm" />
                      <span className="text-sm text-gray-500">
                        • {review.date}
                      </span>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-gray-400 hover:text-red-500">
                    <Flag className="h-4 w-4" />
                  </Button>
                </div>

                <div className="mt-3 flex gap-4">
                  <div className="flex-1">
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {review.comment}
                    </p>

                    {/* Reviewed Item */}
                    <div className="mt-3 flex items-center gap-3 p-3 bg-gray-50 rounded-lg w-fit">
                      <img src={review.productImage} alt="" className="h-8 w-8 rounded object-cover" />
                      <span className="text-sm font-medium text-gray-900">
                        {review.productName}
                      </span>
                    </div>

                    {/* Reply Section */}
                    {review.reply ? <div className="mt-4 pl-4 border-l-2 border-primary">
                        <p className="text-xs font-bold text-primary mb-1">
                          Response from Owner
                        </p>
                        <p className="text-sm text-gray-600">{review.reply}</p>
                      </div> : <div className="mt-4 flex gap-3">
                        <Button size="sm" variant="outline" onClick={() => {
                    setSelectedReview(review);
                    setReplyModalOpen(true);
                  }}>
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Reply
                        </Button>
                      </div>}
                  </div>
                </div>
              </div>
            </div>
          </Card>)}
      </div>

      {/* Reply Modal */}
      <Modal isOpen={replyModalOpen} onClose={() => setReplyModalOpen(false)} title="Reply to Review" footer={<>
            <Button variant="ghost" onClick={() => setReplyModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setReplyModalOpen(false)}>Post Reply</Button>
          </>}>
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 italic">
              "{selectedReview?.comment}"
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Your Reply
            </label>
            <textarea className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary h-32 resize-none" placeholder="Write your response..." />
          </div>
        </div>
      </Modal>
    </div>;
}