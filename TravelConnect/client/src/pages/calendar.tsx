import { useState } from "react";
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Plus } from "lucide-react";
import { useTravelStore } from "../store/travel-store";

export default function CalendarPage() {
  const { currentItinerary } = useTravelStore();
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(1);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const currentMonthName = monthNames[selectedMonth.getMonth()];
  const currentYear = selectedMonth.getFullYear();

  const handlePreviousMonth = () => {
    setSelectedMonth(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setSelectedMonth(new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1));
  };

  const generateCalendarDays = () => {
    const year = selectedMonth.getFullYear();
    const month = selectedMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay() + 1); // Start from Monday

    const days = [];
    for (let i = 0; i < 42; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      days.push(currentDate);
    }
    return days;
  };

  const calendarDays = generateCalendarDays();
  const today = new Date();
  const itineraryDays = currentItinerary?.days || 3;

  // Get stops for selected day
  const selectedDayStops = currentItinerary?.stops.filter(stop => stop.day === selectedDay) || [];
  selectedDayStops.sort((a, b) => a.order - b.order);

  const getTotalDuration = (stops: any[]) => {
    return stops.reduce((total, stop) => total + (stop.durationMins || 120), 0);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const handleMoveStop = (stopIndex: number, direction: 'up' | 'down') => {
    // Implement stop reordering logic
    console.log(`Moving stop ${stopIndex} ${direction}`);
  };

  const handleAddActivity = () => {
    // Implement add activity logic
    console.log('Adding new activity');
  };

  return (
    <div className="pb-20">
      {/* Calendar Header */}
      <div className="bg-white border-b border-gray-100 px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Your Itinerary</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePreviousMonth}
              className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 hover:text-blue-500 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-gray-900 min-w-32 text-center">
              {currentMonthName} {currentYear}
            </span>
            <button
              onClick={handleNextMonth}
              className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 hover:text-blue-500 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mini Calendar */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs mb-4">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day) => (
            <div key={day} className="py-2 font-medium text-gray-500">
              {day}
            </div>
          ))}
          
          {calendarDays.map((date, index) => {
            const isCurrentMonth = date.getMonth() === selectedMonth.getMonth();
            const isToday = date.toDateString() === today.toDateString();
            const hasItinerary = isCurrentMonth && date.getDate() <= itineraryDays;
            
            return (
              <div
                key={index}
                className={`py-2 ${
                  !isCurrentMonth
                    ? 'text-gray-400'
                    : hasItinerary
                    ? 'w-8 h-8 gradient-blue-pink text-white rounded-full flex items-center justify-center font-medium'
                    : isToday
                    ? 'w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center font-medium'
                    : 'text-gray-900'
                }`}
              >
                {date.getDate()}
              </div>
            );
          })}
        </div>
      </div>

      {/* Day Details */}
      <div className="px-4 py-4">
        {/* Day Selector */}
        <div className="flex items-center space-x-2 mb-6 overflow-x-auto">
          {Array.from({ length: itineraryDays }, (_, i) => i + 1).map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                selectedDay === day
                  ? 'gradient-blue-pink text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors'
              }`}
            >
              Day {day}
            </button>
          ))}
        </div>

        {/* Selected Day Title */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Day {selectedDay} - {currentItinerary?.city || 'Your Trip'}
            </h3>
            <p className="text-sm text-gray-600">
              {selectedDayStops.length} places • {formatDuration(getTotalDuration(selectedDayStops))} planned
            </p>
          </div>
          <button className="text-gradient-blue-pink font-medium text-sm">Edit Day</button>
        </div>

        {/* Itinerary Items */}
        <div className="space-y-3">
          {selectedDayStops.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-calendar-plus text-gray-400 text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No activities planned</h3>
              <p className="text-gray-600 text-sm mb-4">Add your first activity for Day {selectedDay}</p>
              <button
                onClick={handleAddActivity}
                className="gradient-blue-pink text-white px-6 py-2 rounded-lg font-medium"
              >
                Add Activity
              </button>
            </div>
          ) : (
            selectedDayStops.map((stop, index) => (
              <div
                key={stop.id}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
              >
                <div className="flex items-start space-x-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                      index === 0 ? 'gradient-blue-pink' : 'bg-gray-300'
                    }`}>
                      {stop.order}
                    </div>
                    {index < selectedDayStops.length - 1 && (
                      <div className="w-px h-12 bg-gray-200 mt-2"></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className={`text-sm font-medium ${
                            index === 0 ? 'text-gradient-blue-pink' : 'text-gray-600'
                          }`}>
                            {stop.time}
                          </span>
                          <span className="text-xs text-gray-500">•</span>
                          <span className="text-xs text-gray-500">
                            {formatDuration(stop.durationMins)}
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">{stop.place.title}</h4>
                        <p className="text-sm text-gray-600 mb-2">{stop.place.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>
                            <i className="fas fa-walking mr-1"></i>
                            15 min walk
                          </span>
                          <span>
                            <i className="fas fa-euro-sign mr-1"></i>
                            {stop.place.price}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col space-y-1 ml-4">
                        <button
                          onClick={() => handleMoveStop(index, 'up')}
                          disabled={index === 0}
                          className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:text-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <ChevronUp className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleMoveStop(index, 'down')}
                          disabled={index === selectedDayStops.length - 1}
                          className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:text-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <ChevronDown className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Activity Button */}
        {selectedDayStops.length > 0 && (
          <button
            onClick={handleAddActivity}
            className="w-full mt-6 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 font-medium hover:border-blue-500 hover:text-blue-500 transition-colors"
          >
            <Plus className="w-4 h-4 inline mr-2" />
            Add Activity
          </button>
        )}
      </div>
    </div>
  );
}
