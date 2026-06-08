import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const baseUrl = rawBaseUrl.replace(/\/api\/v1\/?$/, '');

const resolveAuthToken = () => {
  const raw =
    localStorage.getItem('accessToken') ||
    localStorage.getItem('token') ||
    sessionStorage.getItem('accessToken') ||
    sessionStorage.getItem('token');
  if (!raw) return null;
  return raw.startsWith('Bearer ') ? raw : `Bearer ${raw}`;
};

const extractData = (response: any) => {
  if (response && typeof response === 'object' && 'data' in response) {
    return (response as any).data;
  }
  return response;
};

const isFormDataPayload = (value: unknown): value is FormData =>
  typeof FormData !== 'undefined' && value instanceof FormData;

export const providerApi = createApi({
  reducerPath: 'providerApi',
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers) => {
      const token = resolveAuthToken();
      if (token) {
        headers.set('Authorization', token);
      }
      return headers;
    },
  }),
  tagTypes: ['Dashboard', 'Orders', 'Order', 'Categories', 'Foods', 'Reviews', 'Payments', 'Profile', 'Analytics'],
  endpoints: (builder) => ({
    login: builder.mutation<any, { email: string; password: string }>({
      query: (body) => ({
        url: '/api/v1/auth/login',
        method: 'POST',
        body,
      }),
    }),
    registerEmail: builder.mutation<any, { email: string }>({
      query: (body) => ({
        url: '/api/v1/auth/provider/register-email',
        method: 'POST',
        body,
      }),
    }),
    verifyEmailOtp: builder.mutation<any, { email: string; otp: string }>({
      query: (body) => ({
        url: '/api/v1/auth/provider/verify-email-otp',
        method: 'POST',
        body,
      }),
    }),
    setProviderPassword: builder.mutation<any, { password: string; confirmPassword: string; token?: string | null }>({
      query: ({ token, ...body }) => ({
        url: '/api/v1/auth/provider/set-password',
        method: 'POST',
        body,
        headers: token
          ? {
              Authorization: token.startsWith('Bearer ') ? token : `Bearer ${token}`,
            }
          : undefined,
      }),
    }),
    submitRestaurantInfo: builder.mutation<any, FormData>({
      query: (body) => ({
        url: '/api/v1/provider/onboarding/restaurant-info',
        method: 'POST',
        body,
      }),
    }),
    submitProviderDocuments: builder.mutation<any, FormData>({
      query: (body) => ({
        url: '/api/v1/provider/onboarding/documents',
        method: 'POST',
        body,
      }),
    }),
    getChatConversations: builder.query<any, { limit?: number; cursor?: string } | void>({
      query: (params) => ({
        url: '/api/v1/chat/conversations',
        params: {
          limit: params?.limit ?? 20,
          cursor: params?.cursor,
        },
      }),
      transformResponse: extractData,
    }),
    getChatConversation: builder.query<any, string>({
      query: (conversationId) => `/api/v1/chat/conversations/${conversationId}`,
      transformResponse: extractData,
    }),
    sendChatMessage: builder.mutation<any, FormData>({
      query: (body) => ({
        url: '/api/v1/chat/message/provider-to-admin',
        method: 'POST',
        body,
      }),
    }),
    getDashboardAll: builder.query<any, void>({
      query: () => '/api/v1/dashboard',
      transformResponse: extractData,
      providesTags: ['Dashboard'],
    }),
    getDashboardOverview: builder.query<any, void>({
      query: () => '/api/v1/dashboard/overview',
      transformResponse: extractData,
      providesTags: ['Dashboard'],
    }),
    getDashboardRevenueAnalytics: builder.query<any, void>({
      query: () => '/api/v1/dashboard/revenue-analytics',
      transformResponse: extractData,
      providesTags: ['Dashboard'],
    }),
    getDashboardPopularDishes: builder.query<any, void>({
      query: () => '/api/v1/dashboard/popular-dishes',
      transformResponse: extractData,
      providesTags: ['Dashboard'],
    }),
    getDashboardRecentOrders: builder.query<any, void>({
      query: () => '/api/v1/dashboard/recent-orders',
      transformResponse: extractData,
      providesTags: ['Dashboard'],
    }),

    getProviderAnalyticsInsights: builder.query<any, void>({
      query: () => '/api/v1/provider/analytics/insights',
      transformResponse: extractData,
      providesTags: ['Analytics'],
    }),
    getProviderAnalyticsOverview: builder.query<any, void>({
      query: () => '/api/v1/provider/analytics/overview',
      transformResponse: extractData,
      providesTags: ['Analytics'],
    }),
    getProviderAnalyticsRevenue: builder.query<any, void>({
      query: () => '/api/v1/provider/analytics/revenue',
      transformResponse: extractData,
      providesTags: ['Analytics'],
    }),
    getProviderAnalyticsOrders: builder.query<any, void>({
      query: () => '/api/v1/provider/analytics/orders',
      transformResponse: extractData,
      providesTags: ['Analytics'],
    }),
    getProviderAnalyticsUsersDistribution: builder.query<any, void>({
      query: () => '/api/v1/provider/analytics/users/distribution',
      transformResponse: extractData,
      providesTags: ['Analytics'],
    }),
    getProviderAnalyticsCategoryMix: builder.query<any, void>({
      query: () => '/api/v1/provider/analytics/category-mix',
      transformResponse: extractData,
      providesTags: ['Analytics'],
    }),
    getProviderAnalyticsHourlyActivity: builder.query<any, void>({
      query: () => '/api/v1/provider/analytics/hourly-activity',
      transformResponse: extractData,
      providesTags: ['Analytics'],
    }),

    getProviderOrders: builder.query<any, { page?: number; limit?: number; status?: string; orderId?: string; customerName?: string } | void>({
      query: (params) => {
        const page = params?.page ?? 1;
        const limit = params?.limit ?? 10;
        const status = params?.status;
        const isReadyOnly = status === 'ready';
        return {
          url: isReadyOnly ? '/api/v1/provider/orders/ready' : '/api/v1/provider/orders',
          params: {
            page,
            limit,
            ...(status && status !== 'all' && !isReadyOnly ? { status } : {}),
            orderId: params?.orderId,
            customerName: params?.customerName,
          },
        };
      },
      transformResponse: extractData,
      providesTags: ['Orders'],
    }),
    getOrderById: builder.query<any, string>({
      query: (orderId) => `/api/v1/orders/${orderId}`,
      transformResponse: extractData,
      providesTags: (_result, _error, orderId) => [{ type: 'Order', id: orderId }],
    }),
    updateOrderStatus: builder.mutation<any, { orderId: string; status: 'preparing' | 'ready' | 'picked_up' | 'completed' | 'cancelled' }>(
      {
        query: ({ orderId, status }) => {
          const statusMap: Record<string, string> = {
            preparing: 'accept',
            ready: 'ready',
            picked_up: 'pickup',
            completed: 'complete',
            cancelled: 'cancel',
          };
          const action = statusMap[status] || 'accept';
          return {
            url: `/api/v1/orders/${orderId}/${action}`,
            method: 'PATCH',
          };
        },
        invalidatesTags: (_result, _error, arg) => [
          'Orders',
          { type: 'Order', id: arg.orderId },
        ],
      }
    ),
    sendOrderNotification: builder.mutation<any, { orderId: string; type: 'pickup' | 'completed' }>(
      {
        query: ({ orderId, type }) => ({
          url: `/api/v1/orders/${orderId}/${type === 'pickup' ? 'notify-pickup' : 'notify-complete'}`,
          method: 'PATCH',
        }),
        invalidatesTags: (_result, _error, arg) => [
          'Orders',
          { type: 'Order', id: arg.orderId },
        ],
      }
    ),

    getProviderPaymentsOverview: builder.query<any, void>({
      query: () => '/api/v1/provider/payments/overview',
      transformResponse: extractData,
      providesTags: ['Payments'],
    }),
    getProviderPaymentsHistory: builder.query<any, { page?: number; limit?: number } | void>({
      query: (params) => ({
        url: '/api/v1/provider/payments/history',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 10,
        },
      }),
      transformResponse: extractData,
      providesTags: ['Payments'],
    }),
    searchProviderPayments: builder.query<any, { query: string }>({
      query: ({ query }) => ({
        url: '/api/v1/provider/payments/search',
        params: { query },
      }),
      transformResponse: extractData,
      providesTags: ['Payments'],
    }),

    getCategories: builder.query<any, void>({
      query: () => '/api/v1/categories',
      transformResponse: extractData,
      providesTags: ['Categories'],
    }),
    createCategory: builder.mutation<any, any>({
      query: (body) => {
        if (isFormDataPayload(body)) {
          return {
            url: '/api/v1/categories',
            method: 'POST',
            body,
          };
        }

        const payload = body || {};
        const { categoryName, name, isActive, categoryStatus, ...rest } = payload;
        const resolvedName = categoryName ?? name;
        const resolvedStatus = categoryStatus ?? (typeof isActive === 'boolean' ? isActive : undefined);
        return {
          url: '/api/v1/categories',
          method: 'POST',
          body: {
            ...rest,
            ...(resolvedName !== undefined ? { categoryName: resolvedName } : {}),
            ...(resolvedStatus !== undefined ? { categoryStatus: resolvedStatus } : {}),
          },
        };
      },
      invalidatesTags: ['Categories'],
    }),
    updateCategory: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => {
        if (isFormDataPayload(body)) {
          return {
            url: `/api/v1/categories/${id}`,
            method: 'PATCH',
            body,
          };
        }

        const payload = body || {};
        const { categoryName, name, isActive, categoryStatus, ...rest } = payload;
        const resolvedName = categoryName ?? name;
        const resolvedStatus = categoryStatus ?? (typeof isActive === 'boolean' ? isActive : undefined);
        return {
          url: `/api/v1/categories/${id}`,
          method: 'PATCH',
          body: {
            ...rest,
            ...(resolvedName !== undefined ? { categoryName: resolvedName } : {}),
            ...(resolvedStatus !== undefined ? { categoryStatus: resolvedStatus } : {}),
          },
        };
      },
      invalidatesTags: ['Categories'],
    }),
    deleteCategory: builder.mutation<any, string>({
      query: (id) => ({
        url: `/api/v1/categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Categories'],
    }),

    getFoods: builder.query<any, { page?: number; limit?: number; status?: string; categoryId?: string; categoryName?: string } | void>({
      query: (params) => ({
        url: '/api/v1/foods',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 10,
          status: params?.status,
          categoryId: params?.categoryId,
          categoryName: params?.categoryName,
        },
      }),
      transformResponse: extractData,
      providesTags: ['Foods'],
    }),
    createFood: builder.mutation<any, any>({
      query: (body) => ({
        url: '/api/v1/foods',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Foods'],
    }),
    updateFood: builder.mutation<any, { id: string; body: any }>({
      query: ({ id, body }) => ({
        url: `/api/v1/foods/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Foods'],
    }),
    deleteFood: builder.mutation<any, string>({
      query: (id) => ({
        url: `/api/v1/foods/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Foods'],
    }),

    getProviderReviews: builder.query<any, { providerId?: string; rating?: number; customerName?: string; page?: number; limit?: number }>({
      query: ({ providerId, rating, customerName, page = 1, limit = 10 }) => ({
        url: '/api/v1/reviews/provider',
        params: {
          ...(providerId ? { providerId } : {}),
          rating,
          customerName,
          page,
          limit,
        },
      }),
      transformResponse: extractData,
      providesTags: ['Reviews'],
    }),
    getProviderReviewStats: builder.query<any, void>({
      query: () => '/api/v1/reviews/stats',
      transformResponse: extractData,
      providesTags: ['Reviews'],
    }),
    replyReview: builder.mutation<any, { reviewId: string; body: any }>({
      query: ({ reviewId, body }) => ({
        url: `/api/v1/reviews/${reviewId}/reply`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Reviews'],
    }),
    updateReview: builder.mutation<any, { reviewId: string; body: any }>({
      query: ({ reviewId, body }) => ({
        url: `/api/v1/reviews/${reviewId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Reviews'],
    }),
    deleteReview: builder.mutation<any, { reviewId: string }>({
      query: ({ reviewId }) => ({
        url: `/api/v1/reviews/${reviewId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Reviews'],
    }),

    getProviderProfile: builder.query<any, void>({
      query: () => '/api/v1/provider/profile/me',
      transformResponse: extractData,
      providesTags: ['Profile'],
    }),
    updateProviderProfile: builder.mutation<any, any>({
      query: (body) => ({
        url: '/api/v1/provider/profile/me',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Profile'],
    }),
    replaceProviderProfile: builder.mutation<any, any>({
      query: (body) => ({
        url: '/api/v1/provider/profile/me',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Profile'],
    }),
    deleteProviderProfile: builder.mutation<any, void>({
      query: () => ({
        url: '/api/v1/provider/profile/me',
        method: 'DELETE',
      }),
      invalidatesTags: ['Profile'],
    }),

    changePassword: builder.mutation<
      any,
      { currentPassword: string; newPassword: string; confirmNewPassword: string }
    >({
      query: (body) => ({
        url: '/api/v1/auth/change-password',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterEmailMutation,
  useVerifyEmailOtpMutation,
  useSetProviderPasswordMutation,
  useSubmitRestaurantInfoMutation,
  useSubmitProviderDocumentsMutation,
  useGetChatConversationsQuery,
  useGetChatConversationQuery,
  useSendChatMessageMutation,
  useGetDashboardAllQuery,
  useGetDashboardOverviewQuery,
  useGetDashboardRevenueAnalyticsQuery,
  useGetDashboardPopularDishesQuery,
  useGetDashboardRecentOrdersQuery,
  useGetProviderAnalyticsInsightsQuery,
  useGetProviderAnalyticsOverviewQuery,
  useGetProviderAnalyticsRevenueQuery,
  useGetProviderAnalyticsOrdersQuery,
  useGetProviderAnalyticsUsersDistributionQuery,
  useGetProviderAnalyticsCategoryMixQuery,
  useGetProviderAnalyticsHourlyActivityQuery,
  useGetProviderOrdersQuery,
  useGetOrderByIdQuery,
  useUpdateOrderStatusMutation,
  useSendOrderNotificationMutation,
  useGetProviderPaymentsOverviewQuery,
  useGetProviderPaymentsHistoryQuery,
  useSearchProviderPaymentsQuery,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetFoodsQuery,
  useCreateFoodMutation,
  useUpdateFoodMutation,
  useDeleteFoodMutation,
  useGetProviderReviewsQuery,
  useGetProviderReviewStatsQuery,
  useReplyReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useGetProviderProfileQuery,
  useUpdateProviderProfileMutation,
  useReplaceProviderProfileMutation,
  useDeleteProviderProfileMutation,
  useChangePasswordMutation,
} = providerApi;
