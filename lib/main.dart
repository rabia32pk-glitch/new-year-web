import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const NewYearWishApp());
}

class NewYearWishApp extends StatelessWidget {
  const NewYearWishApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'New Year 2027 Wish',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF070A1C),
        useMaterial3: true,
      ),
      home: const WishWebViewPage(),
    );
  }
}

class WishWebViewPage extends StatefulWidget {
  const WishWebViewPage({super.key});

  @override
  State<WishWebViewPage> createState() => _WishWebViewPageState();
}

class _WishWebViewPageState extends State<WishWebViewPage> {
  late final WebViewController _controller;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFF070A1C))
      ..setNavigationDelegate(
        NavigationDelegate(
          onNavigationRequest: (NavigationRequest request) async {
            final uri = Uri.tryParse(request.url);
            if (uri == null) return NavigationDecision.navigate;

            // Keep local bundled HTML/asset navigation inside the WebView
            if (uri.scheme == 'file' || uri.scheme == 'about') {
              return NavigationDecision.navigate;
            }

            // Open WhatsApp, Play Store, and external links outside the app
            if (uri.scheme == 'https' ||
                uri.scheme == 'http' ||
                uri.scheme == 'whatsapp') {
              await launchUrl(uri, mode: LaunchMode.externalApplication);
              return NavigationDecision.prevent;
            }

            return NavigationDecision.navigate;
          },
        ),
      )
      ..loadFlutterAsset('index.html');
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) async {
        if (didPop) return;
        if (await _controller.canGoBack()) {
          await _controller.goBack();
        } else {
          await SystemNavigator.pop();
        }
      },
      child: Scaffold(
        backgroundColor: const Color(0xFF070A1C),
        body: SafeArea(
          child: WebViewWidget(controller: _controller),
        ),
      ),
    );
  }
}
