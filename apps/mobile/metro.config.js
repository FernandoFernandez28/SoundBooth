const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Prevent Metro / resolver helpers from crawling CocoaPods header trees
config.resolver.blockList = [/ios\/Pods\/.*/, /ios\/build\/.*/];

module.exports = config;
