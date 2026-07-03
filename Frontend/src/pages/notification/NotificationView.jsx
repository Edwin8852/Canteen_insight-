import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../../services/dashboard.service';
import NotificationPanel from '../../components/dashboard/NotificationPanel';

const NotificationView = () => {
  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: dashboardService.getNotifications
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-secondary">System Notifications</h1>
        <p className="text-textLight">View all historical alerts.</p>
      </div>

      <div className="h-[70vh]">
        <NotificationPanel notifications={notifications} />
      </div>
    </div>
  );
};

export default NotificationView;
