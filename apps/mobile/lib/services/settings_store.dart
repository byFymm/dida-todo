import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

class SettingsStore extends ChangeNotifier {
  String apiBase = 'http://10.0.2.2:3000';
  String? token;
  String? phone;

  Future<void> load() async {
    final p = await SharedPreferences.getInstance();
    apiBase = p.getString('apiBase') ?? apiBase;
    token = p.getString('token');
    phone = p.getString('phone');
    notifyListeners();
  }

  Future<void> setApiBase(String v) async {
    apiBase = v;
    final p = await SharedPreferences.getInstance();
    await p.setString('apiBase', v);
    notifyListeners();
  }

  Future<void> setSession({required String token, required String phone}) async {
    this.token = token;
    this.phone = phone;
    final p = await SharedPreferences.getInstance();
    await p.setString('token', token);
    await p.setString('phone', phone);
    notifyListeners();
  }

  Future<void> logout() async {
    token = null;
    phone = null;
    final p = await SharedPreferences.getInstance();
    await p.remove('token');
    await p.remove('phone');
    notifyListeners();
  }
}
