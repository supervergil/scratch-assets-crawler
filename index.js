const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');
const { HttpsProxyAgent } = require('https-proxy-agent');
const { HttpProxyAgent } = require('http-proxy-agent');

// 代理配置
const proxyConfig = {
  https: 'http://127.0.0.1:7890',
  http: 'http://127.0.0.1:7890',
  socks: 'socks5://127.0.0.1:7890'
};

// 创建代理agent
const httpsAgent = new HttpsProxyAgent(proxyConfig.https);
const httpAgent = new HttpProxyAgent(proxyConfig.http);

// 配置参数
const LIBRARY_DIR = path.join(__dirname, 'lib', 'libraries');
const ASSETS_DIR = path.join(__dirname, 'static', 'assets');
const JSON_FILES = [
    'backdrops.json',
    'costumes.json', 
    'sounds.json',
    'sprites.json'
];

const BASE_URL = 'https://assets.scratch.mit.edu/internalapi/asset';

// 确保目录存在
function ensureDirectoryExists(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        console.log(`创建目录: ${dirPath}`);
    }
}

// 从JSON文件中提取所有md5ext字段
function extractMd5extFromFile(filePath) {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        const jsonData = JSON.parse(data);
        
        if (!Array.isArray(jsonData)) {
            console.warn(`文件 ${filePath} 不是一个数组`);
            return [];
        }
        
        const md5extList = [];
        
        jsonData.forEach(item => {
            // 处理直接包含md5ext字段的对象
            if (item.md5ext) {
                md5extList.push(item.md5ext);
            }
            
            // 处理包含costumes数组的对象
            if (item.costumes && Array.isArray(item.costumes)) {
                item.costumes.forEach(costume => {
                    if (costume.md5ext) {
                        md5extList.push(costume.md5ext);
                    }
                });
            }
            
            // 处理包含sounds数组的对象
            if (item.sounds && Array.isArray(item.sounds)) {
                item.sounds.forEach(sound => {
                    if (sound.md5ext) {
                        md5extList.push(sound.md5ext);
                    }
                });
            }
        });
        
        return [...new Set(md5extList)]; // 去重
        
    } catch (error) {
        console.error(`读取文件 ${filePath} 时出错:`, error.message);
        return [];
    }
}

// 下载单个资源
async function downloadAsset(md5ext) {
    const url = `${BASE_URL}/${md5ext}/get/`;
    const filePath = path.join(ASSETS_DIR, md5ext);
    
    // 检查文件是否已存在
    if (fs.existsSync(filePath)) {
        console.log(`文件已存在，跳过下载: ${md5ext}`);
        return true;
    }
    
    try {
        console.log(`开始下载: ${md5ext}`);
        
        const agent = url.startsWith('https') ? httpsAgent : httpAgent;
        const response = await fetch(url, { 
            agent,
            timeout: 30000 // 30秒超时
        });
        
        if (!response.ok) {
            throw new Error(`HTTP错误: ${response.status} ${response.statusText}`);
        }
        
        const buffer = await response.buffer();
        
        // 确保目录存在
        ensureDirectoryExists(path.dirname(filePath));
        
        // 写入文件
        fs.writeFileSync(filePath, buffer);
        
        console.log(`下载成功: ${md5ext} (${buffer.length} bytes)`);
        return true;
        
    } catch (error) {
        console.error(`下载失败 ${md5ext}:`, error.message);
        return false;
    }
}

// 主函数
async function main() {
    console.log('开始处理Scratch资源下载...');
    
    // 确保资源目录存在
    ensureDirectoryExists(ASSETS_DIR);
    
    const allMd5ext = [];
    
    // 处理所有JSON文件
    for (const jsonFile of JSON_FILES) {
        const filePath = path.join(LIBRARY_DIR, jsonFile);
        
        if (!fs.existsSync(filePath)) {
            console.warn(`文件不存在: ${filePath}`);
            continue;
        }
        
        console.log(`处理文件: ${jsonFile}`);
        const md5extList = extractMd5extFromFile(filePath);
        
        console.log(`从 ${jsonFile} 中找到 ${md5extList.length} 个资源`);
        allMd5ext.push(...md5extList);
    }
    
    // 去重
    const uniqueMd5ext = [...new Set(allMd5ext)];
    console.log(`总共找到 ${uniqueMd5ext.length} 个唯一资源`);
    
    // 下载所有资源
    let successCount = 0;
    let failCount = 0;
    
    for (let i = 0; i < uniqueMd5ext.length; i++) {
        const md5ext = uniqueMd5ext[i];
        console.log(`[${i + 1}/${uniqueMd5ext.length}] 处理资源: ${md5ext}`);
        
        const success = await downloadAsset(md5ext);
        
        if (success) {
            successCount++;
        } else {
            failCount++;
        }
        
        // 添加延迟，避免请求过于频繁
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log('\n下载完成!');
    console.log(`成功: ${successCount}, 失败: ${failCount}`);
    console.log(`资源保存在: ${ASSETS_DIR}`);
}

// 错误处理
process.on('unhandledRejection', (error) => {
    console.error('未处理的Promise拒绝:', error);
    process.exit(1);
});

process.on('uncaughtException', (error) => {
    console.error('未捕获的异常:', error);
    process.exit(1);
});

// 运行主函数
main().catch(error => {
    console.error('程序执行出错:', error);
    process.exit(1);
});