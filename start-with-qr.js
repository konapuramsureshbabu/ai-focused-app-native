const { getConfig } = require('@expo/config');
const qrcode = require('qrcode-terminal');
const { spawn } = require('child_process');
const os = require('os');

// Get local IP address
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

async function startWithQR() {
    const projectRoot = __dirname;
    const localIP = getLocalIP();
    const port = 8081;

    console.log('\n🚀 Starting Expo Development Server with QR Code...\n');
    console.log(`📱 Local IP: ${localIP}`);
    console.log(`🔌 Port: ${port}\n`);

    // Start Metro bundler
    const metro = spawn('npx', ['react-native', 'start', '--reset-cache'], {
        cwd: projectRoot,
        stdio: 'inherit',
        shell: true
    });

    // Wait a bit for Metro to start
    setTimeout(() => {
        const expUrl = `exp://${localIP}:${port}`;

        console.log('\n📱 Scan this QR code with Expo Go app:\n');
        qrcode.generate(expUrl, { small: true });
        console.log(`\n🔗 Or manually enter in Expo Go: ${expUrl}\n`);
        console.log('📲 Download Expo Go:');
        console.log('   iOS: https://apps.apple.com/app/expo-go/id982107779');
        console.log('   Android: https://play.google.com/store/apps/details?id=host.exp.exponent\n');
    }, 3000);

    metro.on('close', (code) => {
        console.log(`\n✋ Metro bundler stopped with code ${code}`);
        process.exit(code);
    });
}

startWithQR().catch(console.error);
