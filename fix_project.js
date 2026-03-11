const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('==========================================');
console.log('🛠️  开始自动修复项目依赖...');
console.log('==========================================');

// 1. 强制安装/更新 Three.js
try {
    console.log('📦 步骤 1/3: 正在下载/更新 Three.js (请稍候)...');
    execSync('npm install three', { stdio: 'inherit' });
    console.log('✅ Three.js 安装完成。');
} catch (e) {
    console.error('❌ 安装失败，请检查网络或是否安装了 Node.js');
    process.exit(1);
}

// 2. 准备路径
const sourceThree = path.join(__dirname, 'node_modules', 'three', 'build', 'three.module.js');
const sourceAddons = path.join(__dirname, 'node_modules', 'three', 'examples', 'jsm');
const destDir = path.join(__dirname, 'public', 'js');
const destAddons = path.join(destDir, 'addons');

// 3. 复制文件
try {
    console.log('📂 步骤 2/3: 正在搬运核心文件...');
    
    // 清理旧文件夹（如果存在）
    if (fs.existsSync(destDir)) {
        fs.rmSync(destDir, { recursive: true, force: true });
    }
    
    // 创建新文件夹
    fs.mkdirSync(destDir, { recursive: true });
    fs.mkdirSync(destAddons, { recursive: true });

    // 复制核心文件
    if (fs.existsSync(sourceThree)) {
        fs.copyFileSync(sourceThree, path.join(destDir, 'three.module.js'));
        console.log('   -> three.module.js 复制成功');
    } else {
        throw new Error('在 node_modules 里找不到 three.module.js');
    }

    // 复制插件文件夹
    console.log('📂 步骤 3/3: 正在搬运插件 (Addons)...');
    function copyFolderSync(from, to) {
        fs.mkdirSync(to, { recursive: true });
        fs.readdirSync(from).forEach(element => {
            const stat = fs.lstatSync(path.join(from, element));
            if (stat.isFile()) {
                fs.copyFileSync(path.join(from, element), path.join(to, element));
            } else if (stat.isDirectory()) {
                copyFolderSync(path.join(from, element), path.join(to, element));
            }
        });
    }
    copyFolderSync(sourceAddons, destAddons);
    console.log('   -> Addons 复制成功');

} catch (err) {
    console.error('❌ 文件复制失败:', err.message);
    process.exit(1);
}

console.log('==========================================');
console.log('🎉 修复完成！文件已就位。');
console.log('现在请运行: node server.js');
console.log('==========================================');