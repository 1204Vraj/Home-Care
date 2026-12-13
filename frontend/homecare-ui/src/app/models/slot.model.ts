export interface TimeSlot {
  time: string;
  displayTime: string;
}

export interface SlotDate {
  date: string;
  displayDate: string;
  timeSlots: TimeSlot[];
}

export interface SelectedSlot {
  date: string;
  time: string;
  displaySlot: string;
}