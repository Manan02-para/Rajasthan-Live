import React from 'react';

interface Newspaper {
  filename: string;
  date: string;
  url: string;
  displayName: string;
}

interface DatePickerProps {
  newspapers: Newspaper[];
  selectedDate: string;
  t: any;
  onSelectDate: (date: string) => void;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  newspapers,
  selectedDate,
  t,
  onSelectDate,
}) => {
  const formatCardDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    
    let monthName = '';
    if (t.monthsShort) {
      const monthIndex = Number(month) - 1;
      monthName = t.monthsShort[monthIndex] || month;
    } else {
      const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
      monthName = dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    }
    
    return {
      day,
      monthName,
      year,
    };
  };

  return (
    <div className="timeline-section">
      <h3 className="timeline-label">{t.selectDate || 'Select Edition Date'}</h3>
      <div className="timeline-scroll">
        {newspapers.map((item) => {
          const { day, monthName, year } = formatCardDate(item.date);
          const isActive = item.date === selectedDate;

          return (
            <div
              key={item.date}
              className={`timeline-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelectDate(item.date)}
            >
              <span className="timeline-card-day">{day}</span>
              <span className="timeline-card-month">{monthName}</span>
              <span className="timeline-card-year">{year}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
