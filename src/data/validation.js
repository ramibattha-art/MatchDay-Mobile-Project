export function todayLocalISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

export function validateSession(input) {
  const title = input.title.trim();
  if (title.length < 2) return 'Write a session or opponent name with at least 2 characters.';
  if (title.length > 48) return 'Keep the session name under 49 characters.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.session_date)) return 'Use the date format YYYY-MM-DD.';
  const parsedDate = new Date(input.session_date + 'T12:00:00');
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.getFullYear() !== Number(input.session_date.slice(0, 4)) ||
    parsedDate.getMonth() + 1 !== Number(input.session_date.slice(5, 7)) ||
    parsedDate.getDate() !== Number(input.session_date.slice(8, 10))
  ) return 'Enter a real calendar date.';
  if (!['Training', 'Match'].includes(input.session_type)) return 'Choose Training or Match.';
  if (!Number.isInteger(Number(input.rating)) || Number(input.rating) < 1 || Number(input.rating) > 5) {
    return 'Choose a rating from 1 to 5.';
  }
  if (input.notes.trim().length > 180) return 'Notes can be up to 180 characters.';
  return '';
}

export function validateTip(input) {
  if (input.title.trim().length < 3) return 'A tip title needs at least 3 characters.';
  if (input.title.trim().length > 50) return 'Keep the title under 51 characters.';
  if (input.description.trim().length < 8) return 'Add at least 8 characters of useful advice.';
  if (input.description.trim().length > 240) return 'Advice can be up to 240 characters.';
  if (!['Finishing', 'First touch', 'Fitness', 'Tactics'].includes(input.category)) {
    return 'Choose a playbook category.';
  }
  if (!['Starter', 'Intermediate', 'Advanced'].includes(input.difficulty)) {
    return 'Choose a difficulty level.';
  }
  return '';
}