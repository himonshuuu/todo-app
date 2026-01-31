import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  NativeScrollEvent,
  NativeSyntheticEvent
} from 'react-native';
import BottomSheet from '@/components/ui/BottomSheet';

export interface TimePickerSheetProps {
  visible: boolean;
  value?: Date | null;
  onClose: () => void;
  onConfirm: (date: Date) => void;
}

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];   

const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year: number, month: number) => {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; 
};

const formatPillDate = (date: Date) => {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}/${m}/${d}`;
};

const formatPillTime = (date: Date) => {
  const h = date.getHours();
  const m = date.getMinutes();
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};
  
const TimeColumn = ({ 
  data, 
  selectedItem, 
  onSelect, 
  suffix = '' 
}: { 
  data: (number | string)[], 
  selectedItem: number | string, 
  onSelect: (item: any) => void,
  suffix?: string
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const ITEM_HEIGHT = 40;

  useEffect(() => {
    const timer = setTimeout(() => {
        const index = data.indexOf(selectedItem);
        if (index >= 0 && scrollViewRef.current) {
            scrollViewRef.current.scrollTo({ y: index * ITEM_HEIGHT, animated: false });
        }
    }, 50);
    return () => clearTimeout(timer);
  }, [selectedItem]); 

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(index, data.length - 1));
    
    if (data[clampedIndex] !== selectedItem) {
      onSelect(data[clampedIndex]);
    }
  };

  return (
    <View className="h-48 w-20 items-center justify-center">
      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        contentContainerStyle={{ paddingVertical: 80 }} 
        className="w-full"
        onMomentumScrollEnd={handleScrollEnd}
        onScrollEndDrag={handleScrollEnd}
      >
        {data.map((item, index) => {
          const isSelected = item === selectedItem;
          return (
            <TouchableOpacity
              key={index}
              onPress={() => onSelect(item)}
              className="h-10 items-center justify-center"
            >
              <Text className={`text-xl font-medium ${isSelected ? 'text-green-500 scale-110' : 'text-zinc-600'}`}>
                {item}{suffix}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const DigitalTimePicker = ({ 
  date, 
  onChange,
  minDate
}: { 
  date: Date, 
  onChange: (d: Date) => void,
  minDate: Date 
}) => {
  const minutes = Array.from({ length: 60 }, (_, i) => i);
  const ampm = ['AM', 'PM'];

  const currentHour = date.getHours();
  const currentMinute = date.getMinutes();
  const isPM = currentHour >= 12;
  const displayHour = currentHour % 12 === 0 ? 12 : currentHour % 12;

  const handleHourChange = (h: number) => {
    const newDate = new Date(date);
    let targetHour = h === 12 ? 0 : h;
    if (isPM) targetHour += 12;
    newDate.setHours(targetHour);
    validateAndSet(newDate);
  };

  const handleMinuteChange = (m: number) => {
    const newDate = new Date(date);
    newDate.setMinutes(m);
    validateAndSet(newDate);
  };

  const handleAmPmChange = (ap: string) => {
    const newDate = new Date(date);
    const isNowPM = ap === 'PM';
    let h = newDate.getHours();
    
    if (isNowPM && h < 12) h += 12;
    else if (!isNowPM && h >= 12) h -= 12;
    
    newDate.setHours(h);
    validateAndSet(newDate);
  };

  const validateAndSet = (d: Date) => {
    if (d.getTime() < minDate.getTime()) {
      onChange(new Date(minDate));
    } else {
      onChange(d);
    }
  };

  return (
    <View className="flex-row justify-center items-center py-4 space-x-4">
      <TimeColumn 
        data={[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]} 
        selectedItem={displayHour} 
        onSelect={handleHourChange} 
      />
      
      <TimeColumn 
        data={minutes.map(m => m < 10 ? `0${m}` : m)} 
        selectedItem={currentMinute < 10 ? `0${currentMinute}` : currentMinute} 
        onSelect={(m) => handleMinuteChange(Number(m))} 
      />

      <TimeColumn 
        data={ampm} 
        selectedItem={isPM ? 'PM' : 'AM'} 
        onSelect={handleAmPmChange} 
      />
      
      <View className="absolute w-full h-10 border-t border-b border-zinc-700 pointer-events-none" style={{ top: '50%', marginTop: 0 }} />
    </View>
  );
};

const CalendarView = ({
  viewDate,
  selectedDate,
  onDateChange,
  minDate,
}: {
  viewDate: Date;
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  minDate: Date;
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date(viewDate));

  useEffect(() => {
    setCurrentMonth(new Date(viewDate));
  }, [viewDate]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const startDay = getFirstDayOfMonth(year, month);

  const slots = [];
  for (let i = 0; i < startDay; i++) slots.push(null);
  for (let i = 1; i <= daysInMonth; i++) slots.push(i);

  const changeMonth = (delta: number) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentMonth(newDate);
  };

  const isSameDay = (d1: Date, d2: Date) => 
    d1.getDate() === d2.getDate() && 
    d1.getMonth() === d2.getMonth() && 
    d1.getFullYear() === d2.getFullYear();

  return (
    <View className="w-full">
      <View className="flex-row justify-between items-center mb-4 px-2">
         <TouchableOpacity onPress={() => changeMonth(-1)} className="p-2">
            <IconChevronLeft size={20} color="#a1a1aa" />
         </TouchableOpacity>
         
         <Text className="text-zinc-100 font-medium text-lg">
            {currentMonth.getFullYear()}/{String(month + 1).padStart(2,'0')}
         </Text>

         <TouchableOpacity onPress={() => changeMonth(1)} className="p-2">
            <IconChevronRight size={20} color="#a1a1aa" />
         </TouchableOpacity>
      </View>

      <View className="flex-row justify-between mb-2 px-1">
        {DAYS.map((d, i) => (
          <Text key={i} className="w-[14%] text-center text-xs text-zinc-500 font-medium">
            {d}
          </Text>
        ))}
      </View>

      <View className="flex-row flex-wrap px-1">
        {slots.map((day, index) => {
          if (!day) return <View key={index} className="w-[14%] aspect-square" />;

          const slotDate = new Date(year, month, day);
          const isSelected = isSameDay(slotDate, selectedDate);
          
          const isBefore = slotDate.setHours(23,59,59) < minDate.getTime();

          return (
            <View key={index} className="w-[14%] aspect-square items-center justify-center">
              <TouchableOpacity
                onPress={() => {
                    const newDate = new Date(selectedDate);
                    newDate.setFullYear(year);
                    newDate.setMonth(month);
                    newDate.setDate(day);
                    onDateChange(newDate);
                }}
                disabled={isBefore}
                className={`w-9 h-9 items-center justify-center rounded-xl ${isSelected ? 'bg-green-500' : ''}`}
              >
                <Text className={`${isSelected ? 'text-white font-bold' : isBefore ? 'text-zinc-700' : 'text-zinc-300'}`}>
                  {day}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    </View>
  );
};


export default function TimePickerSheet({
  visible,
  value,
  onClose,
  onConfirm,
}: TimePickerSheetProps) {
  const [activeTab, setActiveTab] = useState<'date' | 'time'>('date');
  const now = new Date();
  
  const [tempDate, setTempDate] = useState<Date>(value || now);
  
  useEffect(() => {
    if (visible) {
      setTempDate(value || new Date());
      setActiveTab('date');
    }
  }, [visible, value]);

  const handleConfirm = () => {
    onConfirm(tempDate);
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Set reminder time"
    >
      <View className="flex-row justify-between items-center mb-6 mt-2">
          <Text className="text-zinc-400 font-medium">Time</Text>
          
          <View className="flex-row gap-2">
              <TouchableOpacity 
                  onPress={() => setActiveTab('date')}
                  className={`px-4 py-1.5 rounded-lg ${activeTab === 'date' ? 'bg-green-500' : 'bg-zinc-800'}`}
              >
                  <Text className={`font-medium ${activeTab === 'date' ? 'text-white' : 'text-zinc-400'}`}>
                      {formatPillDate(tempDate)}
                  </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                  onPress={() => setActiveTab('time')}
                  className={`px-4 py-1.5 rounded-lg ${activeTab === 'time' ? 'bg-green-500' : 'bg-zinc-800'}`}
              >
                  <Text className={`font-medium ${activeTab === 'time' ? 'text-white' : 'text-zinc-400'}`}>
                      {formatPillTime(tempDate)}
                  </Text>
              </TouchableOpacity>
          </View>
      </View>

      <View className="h-px bg-zinc-800 w-full mb-4" />

      <View className="pb-4 h-80">
        {activeTab === 'date' ? (
            <CalendarView 
                viewDate={tempDate}
                selectedDate={tempDate}
                minDate={now}
                onDateChange={setTempDate}
            />
        ) : (
            <DigitalTimePicker 
                date={tempDate}
                minDate={now}
                onChange={setTempDate}
            />
        )}
      </View>

      <View className="flex-row pt-0 gap-3">
         <TouchableOpacity 
            onPress={handleConfirm}
            className="flex-1 py-4 bg-green-500 rounded-2xl items-center justify-center"
         >
            <Text className="text-white font-semibold text-base">OK</Text>
         </TouchableOpacity>
      </View>
    </BottomSheet>
  );
}