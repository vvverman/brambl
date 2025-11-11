export function generateUsername(name?: string, email?: string): string {
  const base = name 
    ? name.replace(/\s+/g, '').toLowerCase()
    : email?.split('@')[0].replace(/[^a-z0-9]/gi, '').toLowerCase() || 'user';
  
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${base}${randomNum}`;
}
