const fs = require('fs');
const path = require('path');

// 源路径
const sourceThree = path.join(__dirname, 'node_modules', 'three', 'build', 'three.module.js');
const sourceAddons = path.join(__dirname, 'node_modules', 'three', 'examples', 'jsm');

// 目标路径
const destDir = path.join(__dirname, 'public', 'js');
const destAddons = path.join(destDir, 'addons');

// 创建文件夹
if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
if (!fs.existsSync(destAddons)) fs.mkdirSync(destAddons, { recursive: true });

// 复制
console.log('Copying Three.js core...');
fs.copyFileSync(sourceThree, path.join(destDir, 'three.module.js'));

console.log('Copying Addons...');
function copyFolderSync(from, to) {
    fs.mkdirSync(to, { recursive: true });
    fs.readdirSync(from).forEach(element => {
        if (fs.lstatSync(path.join(from, element)).isFile()) {
            fs.copyFileSync(path.join(from, element), path.join(to, element));
        } else {
            copyFolderSync(path.join(from, element), path.join(to, element));
        }
    });
}
copyFolderSync(sourceAddons, destAddons);
console.log('✅ Success! Three.js is now local.');