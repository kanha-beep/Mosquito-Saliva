import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import WebView from 'react-native-webview';

// The deployed Next.js app loaded inside the APK WebView.
const APP_URL = 'https://mosquito-hunt-beryl.vercel.app';

function isTrustedPage(value) {
  try {
    return new URL(value).origin === new URL(APP_URL).origin;
  } catch {
    return false;
  }
}

export default function App() {
  const webViewRef = useRef(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleBackPress = useCallback(() => {
    if (canGoBack && webViewRef.current) {
      webViewRef.current.goBack();
      return true;
    }
    return false;
  }, [canGoBack]);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    return () => subscription.remove();
  }, [handleBackPress]);

  const openExternalPage = (url) => {
    if (!isTrustedPage(url) && url.startsWith('https://')) Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={styles.safeArea}>
        <StatusBar style="dark" />
        <View style={styles.container}>
          <WebView
            ref={webViewRef}
            source={{ uri: APP_URL }}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            mixedContentMode="never"
            cacheEnabled
            allowsBackForwardNavigationGestures
            setSupportMultipleWindows
            javaScriptCanOpenWindowsAutomatically
            onShouldStartLoadWithRequest={(request) => {
              if (isTrustedPage(request.url)) return true;
              if (request.isTopFrame !== false) openExternalPage(request.url);
              return false;
            }}
            onOpenWindow={({ nativeEvent }) => openExternalPage(nativeEvent.targetUrl)}
            onLoadStart={() => { setIsLoading(true); setHasError(false); }}
            onLoadEnd={() => setIsLoading(false)}
            onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
            onError={() => { setIsLoading(false); setHasError(true); }}
            style={styles.webView}
          />

          {isLoading && !hasError && (
            <View pointerEvents="none" style={styles.overlay}>
              <ActivityIndicator size="large" color="#20243a" />
              <Text style={styles.message}>Opening Mosquito Hunt…</Text>
            </View>
          )}

          {hasError && (
            <View style={styles.overlay}>
              <Text style={styles.errorTitle}>Unable to open Mosquito Hunt</Text>
              <Text style={styles.message}>Check your internet connection and try again.</Text>
              <Pressable onPress={() => webViewRef.current?.reload()} style={styles.retryButton}>
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          )}
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8f1f5' },
  container: { flex: 1, backgroundColor: '#f8f1f5' },
  webView: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
    backgroundColor: '#f8f1f5',
  },
  message: { color: '#374151', fontSize: 15, textAlign: 'center' },
  errorTitle: { color: '#20243a', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  retryButton: { marginTop: 8, borderRadius: 999, backgroundColor: '#20243a', paddingHorizontal: 20, paddingVertical: 12 },
  retryText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
