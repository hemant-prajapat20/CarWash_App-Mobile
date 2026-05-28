const fs = require('fs');
const path = require('path');

const directory = path.join(__dirname, 'app', '(vendor)');

const files = fs.readdirSync(directory).filter(f => f.endsWith('.tsx') && !f.startsWith('_') && f !== 'notifications.tsx');

for (const file of files) {
  const filePath = path.join(directory, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace Red dot hardcoding
  const targetBell = `<Bell size={20} color="#ffffff" />
              <View className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-blue-600" />`;
  const replacementBell = `<Bell size={20} color="#ffffff" />
              {unreadCount > 0 && (
                <View className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-blue-600" />
              )}`;
  
  // also handle cases where they might have `mr-1` or slightly different whitespace
  const regexBell = /<Bell size=\{20\} color="#ffffff" \/>\s*<View className="absolute top-2 right-2\.5 w-2 h-2 bg-red-500 rounded-full border border-blue-600" \/>/g;
  const replacementBellRegex = `<Bell size={20} color="#ffffff" />
              {unreadCount > 0 && (
                <View className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-blue-600" />
              )}`;

  if (regexBell.test(content)) {
    content = content.replace(regexBell, replacementBellRegex);
    console.log(`Replaced bell in ${file}`);
  }

  // Add unreadCount selector
  const targetSelector = `const { user } = useSelector((state: any) => state.auth);`;
  const replacementSelector = `const { user } = useSelector((state: any) => state.auth);
  const { unreadCount } = useSelector((state: any) => state.notifications || { unreadCount: 0 });`;

  if (content.includes(targetSelector) && !content.includes('const { unreadCount }')) {
    content = content.replace(targetSelector, replacementSelector);
    console.log(`Added unreadCount to ${file}`);
  }

  fs.writeFileSync(filePath, content, 'utf8');
}
console.log('Done');
