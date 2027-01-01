const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('@expo/config-plugins');

module.exports = function withExpoFileSystemCompileSdk(config) {
  return withDangerousMod(config, ['android', async (modConfig) => {
    const gradlePath = path.join(
      modConfig.modRequest.projectRoot,
      'node_modules',
      'expo-file-system',
      'android',
      'build.gradle',
    );

    if (fs.existsSync(gradlePath)) {
      const source = fs.readFileSync(gradlePath, 'utf8');
      const patched = source.includes('compileSdk rootProject.ext.compileSdkVersion')
        ? source
        : source.replace('android {', 'android {\n  compileSdk rootProject.ext.compileSdkVersion');
      fs.writeFileSync(gradlePath, patched);
    }

    return modConfig;
  }]);
};
