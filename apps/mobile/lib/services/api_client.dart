import 'dart:convert';
import 'package:http/http.dart' as http;
import 'settings_store.dart';

class ApiClient {
  ApiClient(this.settings);
  final SettingsStore settings;

  Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (settings.token != null) 'Authorization': 'Bearer ${settings.token}',
      };

  Uri _u(String path) => Uri.parse('${settings.apiBase}$path');

  Future<Map<String, dynamic>> sendOtp(String phone) async {
    final r = await http.post(
      _u('/api/v1/auth/otp/send'),
      headers: _headers,
      body: jsonEncode({'phone': phone}),
    );
    return jsonDecode(r.body) as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> verifyOtp(String phone, String code) async {
    final r = await http.post(
      _u('/api/v1/auth/otp/verify'),
      headers: _headers,
      body: jsonEncode({'phone': phone, 'code': code}),
    );
    return jsonDecode(r.body) as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> decompose(String title, {String mode = 'normal'}) async {
    final r = await http.post(
      _u('/api/v1/ai/decompose'),
      headers: _headers,
      body: jsonEncode({'title': title, 'mode': mode}),
    );
    return jsonDecode(r.body) as Map<String, dynamic>;
  }
}
