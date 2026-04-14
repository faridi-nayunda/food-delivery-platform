"use client";

import { useState } from "react";
import { format, addDays, startOfWeek, isSameDay } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface TimeSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  label?: string;
  status?: "available" | "booked" | "unavailable";
}

interface WeeklyCalendarProps {
  slots: TimeSlot[];
  onSlotClick?: (slot: TimeSlot) => void;
  onDateChange?: (weekStart: Date) => void;
}

const hours = Array.from({ length: 12 }, (_, i) => i + 7); // 7AM - 6PM

export function WeeklyCalendar({
  slots,
  onSlotClick,
  onDateChange,
}: WeeklyCalendarProps) {
  const [weekStart, setWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const navigateWeek = (direction: number) => {
    const newStart = addDays(weekStart, direction * 7);
    setWeekStart(newStart);
    onDateChange?.(newStart);
  };

  const getSlotForCell = (day: Date, hour: number) => {
    return slots.find((slot) => {
      const slotDate = new Date(slot.date);
      const slotHour = parseInt(slot.startTime.split(":")[0], 10);
      return isSameDay(slotDate, day) && slotHour === hour;
    });
  };

  const statusColors = {
    available: "bg-success/10 text-success border-success/20",
    booked: "bg-gold-500/10 text-gold-500 border-gold-500/20",
    unavailable: "bg-brown-500/10 text-brown-500 border-brown-500/20",
  };

  return (
    <div className="rounded-xl bg-white shadow-card-default">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-offWhite px-4 py-3">
        <button
          onClick={() => navigateWeek(-1)}
          className="rounded-lg p-1.5 text-brown-600 hover:bg-cream hover:text-brown-900"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h3 className="font-heading text-sm font-semibold text-brown-900">
          {format(weekStart, "d MMM", {})} -{" "}
          {format(addDays(weekStart, 6), "d MMM yyyy", {})}
        </h3>
        <button
          onClick={() => navigateWeek(1)}
          className="rounded-lg p-1.5 text-brown-600 hover:bg-cream hover:text-brown-900"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Day headers */}
          <div className="grid grid-cols-8 border-b border-offWhite">
            <div className="px-2 py-2 text-xs font-medium text-brown-500" />
            {days.map((day) => (
              <div
                key={day.toISOString()}
                className={`px-2 py-2 text-center text-xs font-medium ${
                  isSameDay(day, new Date())
                    ? "text-gold-500"
                    : "text-brown-700"
                }`}
              >
                <div>{format(day, "EEE", {})}</div>
                <div className="text-lg font-semibold">{format(day, "d")}</div>
              </div>
            ))}
          </div>

          {/* Time rows */}
          {hours.map((hour) => (
            <div
              key={hour}
              className="grid grid-cols-8 border-b border-offWhite/50"
            >
              <div className="px-2 py-2 text-right text-xs text-brown-500">
                {hour}:00
              </div>
              {days.map((day) => {
                const slot = getSlotForCell(day, hour);
                return (
                  <div
                    key={`${day.toISOString()}-${hour}`}
                    onClick={() => slot && onSlotClick?.(slot)}
                    className={`min-h-[40px] border-l border-offWhite/50 px-1 py-1 ${
                      slot ? "cursor-pointer" : ""
                    }`}
                  >
                    {slot && (
                      <div
                        className={`rounded px-1.5 py-0.5 text-xs font-medium ${
                          statusColors[slot.status || "available"]
                        }`}
                      >
                        {slot.label ||
                          `${slot.startTime}-${slot.endTime}`}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
