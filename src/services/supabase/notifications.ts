export const supabaseNotifications = {
  channels: ["alerts", "pos", "wms", "finance", "ai"],
  markRead: (notificationId: string) => Promise.resolve({ notificationId, read: true }),
};