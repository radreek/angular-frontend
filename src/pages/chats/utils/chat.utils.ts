import {
  isToday,
  isYesterday,
  differenceInDays,
  isThisMonth,
  isThisYear,
  format,
  parseISO,
  startOfMonth,
  startOfToday,
  startOfYear,
  compareDesc,
} from 'date-fns';

export interface ChatItem {
  chat_id: string;
  title: string;
  updated_on: string;
}

export interface GroupedChat {
  category: string;
  chats: ChatItem[];
}

export function groupChatsByDynamicDate(chats: ChatItem[]): GroupedChat[] {
  const groups: Record<string, ChatItem[]> = {};

  chats.forEach((chat) => {
    const date = parseISO(chat.updated_on);
    let key: string;

    if (isToday(date)) key = 'Today';
    else if (isYesterday(date)) key = 'Yesterday';
    else if (differenceInDays(startOfToday(), date) <= 7)
      key = 'Previous 7 Days';
    else if (isThisMonth(date)) key = 'This Month';
    else if (isThisYear(date)) key = format(date, 'MMMM');
    else key = format(date, 'yyyy');

    groups[key] = groups[key] || [];
    groups[key].push(chat);
  });

  const sortedGroupKeys = Object.keys(groups).sort((a, b) => {
    const aDate = parseDateFromGroupKey(a);
    const bDate = parseDateFromGroupKey(b);
    return compareDesc(aDate, bDate);
  });

  return sortedGroupKeys.map((key) => ({ category: key, chats: groups[key] }));
}

function parseDateFromGroupKey(key: string): Date {
  const today = startOfToday();
  if (key === 'Today') return today;
  if (key === 'Yesterday') return new Date(today.setDate(today.getDate() - 1));
  if (key === 'Previous 7 Days')
    return new Date(today.setDate(today.getDate() - 7));
  if (key === 'This Month') return startOfMonth(today);

  const monthIndex = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ].indexOf(key);

  if (monthIndex >= 0) return new Date(today.getFullYear(), monthIndex);

  const year = parseInt(key);
  if (!isNaN(year)) return startOfYear(new Date(year, 0, 1));

  return new Date(0);
}
