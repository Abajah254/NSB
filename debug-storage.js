// Run this in your browser console to debug localStorage

console.log('=== localStorage Debug ===');

// Check if localStorage is available
try {
    localStorage.setItem('test', 'test');
    const test = localStorage.getItem('test');
    console.log('✅ localStorage works:', test);
    localStorage.removeItem('test');
} catch (e) {
    console.error('❌ localStorage not available:', e);
}

// Check your app data
const appData = localStorage.getItem('nairobiSmartBinsData');
if (appData) {
    console.log('✅ Found app data:', JSON.parse(appData));
    console.log('Data size:', appData.length, 'characters');
} else {
    console.log('❌ No app data found');
}

// Check all localStorage keys
console.log('All localStorage keys:');
for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = localStorage.getItem(key);
    console.log(`- ${key}: ${value?.length} chars`);
}

// Check browser info
console.log('Browser:', navigator.userAgent);
console.log('Private mode:', 'webkitTemporaryStorage' in navigator ? 'Unknown' : 'Not detectable');
