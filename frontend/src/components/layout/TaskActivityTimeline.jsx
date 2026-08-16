import React from 'react';
import { History } from 'lucide-react';

const TaskActivityTimeline = ({ activities = [] }) => {
  // Slice to show only the latest 5 logs (if there are more)
  const displayedActivities = activities.slice(0, 50);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 sm:p-8 mt-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-gray-500 dark:text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Task Activity History</h3>
        </div>
        {activities.length > 0 && (
          <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-full font-medium">
            Showing latest {Math.min(activities.length, 50)}
          </span>
        )}
      </div>

      <div className="flow-root">
        {activities.length === 0 ? (
          <div className="text-center py-6 bg-gray-50 dark:bg-gray-800/30 rounded-lg border border-dashed border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400 italic">No recorded activity history yet.</p>
          </div>
        ) : (
          /* Scrollable container for up to 50 items (approx. 5 visible at a time) */
          <div className="max-h-80 overflow-y-auto pr-2 custom-scrollbar">
            <ul className="space-y-6">
              {displayedActivities.map((activity, idx) => (
                <li key={activity.id || idx} className="relative">
                  {idx !== displayedActivities.length - 1 ? (
                    <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-800" aria-hidden="true" />
                  ) : null}
                  <div className="relative flex space-x-3">
                    <div>
                      <span className="h-8 w-8 rounded-full bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center ring-8 ring-white dark:ring-gray-900 text-blue-600 dark:text-blue-400 font-semibold text-xs">
                        {activity.user_name ? activity.user_name.charAt(0).toUpperCase() : 'U'}
                      </span>
                    </div>
                    <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          <span className="font-medium text-gray-900 dark:text-gray-100">{activity.user_name || 'System'}</span>{' '}
                          {activity.details}
                        </p>
                      </div>
                      <div className="whitespace-nowrap text-right text-xs text-gray-400 dark:text-gray-500">
                        {new Date(activity.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskActivityTimeline;