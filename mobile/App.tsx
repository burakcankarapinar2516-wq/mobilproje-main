import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView, 
  StatusBar,
  ActivityIndicator,
  FlatList,
  Animated,
  Dimensions,
  Alert
} from 'react-native';
import { 
  Home, 
  List, 
  PlusCircle, 
  BrainCircuit, 
  Menu, 
  ArrowLeft, 
  LogOut,
  TrendingUp,
  TrendingDown,
  Briefcase,
  DollarSign,
  User,
  Settings,
  Bell,
  Trash2,
  CheckCircle2,
  Circle,
  HelpCircle,
  MessageSquare,
  FileText
} from 'lucide-react-native';
import axios from 'axios';
import { Audio } from 'expo-av';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useStore } from './store';
import { Transaction, Client, Project, Task } from './types';

const { width } = Dimensions.get('window');

// API Base URL - update this to your machine's local IP (e.g. http://192.168.1.35:3000)
const DEFAULT_API_URL = 'http://192.168.1.35:3000';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [apiUrl, setApiUrl] = useState(DEFAULT_API_URL);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Auth Form State
  const [isLogin, setIsLogin] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authTitle, setAuthTitle] = useState('');

  // Store actions
  const { 
    transactions, 
    clients, 
    projects, 
    tasks, 
    addTransaction, 
    addTask, 
    toggleTask, 
    deleteTask, 
    currency, 
    setCurrency,
    addToast
  } = useStore();

  // Form State for Add Transaction
  const [txType, setTxType] = useState<'income' | 'expense'>('income');
  const [txTitle, setTxTitle] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txPlatform, setTxPlatform] = useState('Upwork');
  const [txCategory, setTxCategory] = useState('Yazılım');

  // AI Advisor Chat State
  const [chatPrompt, setChatPrompt] = useState('');
  const [chatLogs, setChatLogs] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: 'Merhaba! Ben yapay zeka finans danışmanınız. Gelirlerinizi artırmak veya vergi tasarrufu yapmak hakkında sorularınızı sorabilirsiniz.' }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // Gamification Coin Rain Animation
  const [coins, setCoins] = useState<Array<{ id: number; left: number; anim: Animated.Value }>>([]);
  const triggerCoinRain = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: 'https://www.myinstants.com/media/sounds/smw_coin.mp3' }
      );
      await sound.playAsync();
    } catch (error) {
      console.log('Ses çalma hatası:', error);
    }

    const newCoins = Array.from({ length: 15 }).map((_, i) => ({
      id: Date.now() + i,
      left: Math.random() * (width - 40),
      anim: new Animated.Value(-50)
    }));
    
    setCoins(newCoins);
    
    newCoins.forEach((coin) => {
      Animated.timing(coin.anim, {
        toValue: Dimensions.get('window').height + 50,
        duration: 1000 + Math.random() * 1500,
        useNativeDriver: true
      }).start();
    });

    // Clear after animation finishes
    setTimeout(() => {
      setCoins([]);
    }, 2800);
  };

  const handleAuth = async () => {
    if (!authEmail || !authPassword || (!isLogin && !authName)) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun.');
      return;
    }
    setLoading(true);
    try {
      if (isLogin) {
        const res = await axios.post(`${apiUrl}/api/auth/login`, {
          email: authEmail,
          password: authPassword
        });
        setToken(res.data.token);
        setUser(res.data.user);
      } else {
        const res = await axios.post(`${apiUrl}/api/auth/register`, {
          name: authName,
          email: authEmail,
          password: authPassword,
          title: authTitle
        });
        setToken(res.data.token);
        setUser(res.data.user);
      }
    } catch (err: any) {
      Alert.alert('Giriş Hatası', err.response?.data?.error || 'Sunucu bağlantısı kurulamadı. IP adresinin doğruluğunu kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTx = () => {
    if (!txTitle || !txAmount) {
      Alert.alert('Hata', 'Açıklama ve miktar zorunludur.');
      return;
    }
    addTransaction({
      type: txType,
      title: txTitle,
      amount: parseFloat(txAmount),
      platform: txType === 'income' ? txPlatform as any : undefined,
      category: txType === 'expense' ? txCategory as any : undefined,
      status: 'Tamamlandı'
    });
    
    // Trigger Gamification for Income!
    if (txType === 'income') {
      triggerCoinRain();
    }

    setTxTitle('');
    setTxAmount('');
    setActiveTab('dashboard');
  };

  const handleAskAI = async () => {
    if (!chatPrompt.trim()) return;
    const userMsg = chatPrompt;
    setChatLogs(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatPrompt('');
    setChatLoading(true);
    
    try {
      const res = await axios.post(`${apiUrl}/api/advisor`, { prompt: userMsg });
      setChatLogs(prev => [...prev, { sender: 'ai', text: res.data.text }]);
    } catch (err: any) {
      setChatLogs(prev => [...prev, { sender: 'ai', text: 'Sunucuya bağlanılamadı. Yapay zeka hizmeti şu an devre dışı.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleGenerateInvoice = async (tx: Transaction) => {
    try {
      const html = `
        <html>
          <head>
            <style>
              body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
              .header { font-size: 24px; font-weight: bold; margin-bottom: 20px; color: #1e293b; }
              .details { margin-bottom: 40px; }
              .details div { margin-bottom: 8px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #cbd5e1; padding: 12px; text-align: left; }
              th { background-color: #f1f5f9; }
              .total { font-weight: bold; font-size: 18px; margin-top: 20px; text-align: right; }
            </style>
          </head>
          <body>
            <div class="header">GIGPATH FATURA / MAKBUZ</div>
            <div class="details">
              <div><strong>Tarih:</strong> ${new Date(tx.date).toLocaleDateString('tr-TR')}</div>
              <div><strong>Platform/Müşteri:</strong> ${tx.platform || 'Doğrudan Müşteri'}</div>
              <div><strong>Durum:</strong> Ödendi</div>
            </div>
            <table>
              <tr>
                <th>Açıklama / Hizmet</th>
                <th>Tutar</th>
              </tr>
              <tr>
                <td>${tx.title}</td>
                <td>${tx.amount} ${currency}</td>
              </tr>
            </table>
            <div class="total">Genel Toplam: ${tx.amount} ${currency}</div>
            <p style="margin-top: 50px; font-size: 12px; color: #64748b; text-align: center;">Bu makbuz GigPath mobil uygulaması tarafından otomatik olarak oluşturulmuştur.</p>
          </body>
        </html>
      `;
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf', dialogTitle: 'Faturayı E-posta ile Gönder' });
      } else {
        Alert.alert('Hata', 'Paylaşım bu cihazda desteklenmiyor.');
      }
    } catch (error) {
      Alert.alert('Hata', 'PDF oluşturulurken bir sorun oluştu.');
    }
  };

  // Math Helpers
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpense;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      
      {/* Coin Rain Animation Overlay */}
      {coins.map((coin) => (
        <Animated.Text
          key={coin.id}
          style={[
            styles.coin,
            {
              left: coin.left,
              transform: [{ translateY: coin.anim }]
            }
          ]}
        >
          🪙
        </Animated.Text>
      ))}

      {/* Auth Screen */}
      {!user ? (
        <ScrollView contentContainerStyle={styles.authContainer}>
          <Text style={styles.brandTitle}>GigPath 🚀</Text>
          <Text style={styles.brandSubtitle}>Freelancer Finansal Asistanı</Text>

          <View style={styles.authCard}>
            <Text style={styles.authHeader}>{isLogin ? 'Giriş Yap' : 'Kayıt Ol'}</Text>
            
            {/* API Config input so user can configure local machine IP */}
            <Text style={styles.inputLabel}>Sunucu URL'si (Backend IP)</Text>
            <TextInput
              style={styles.input}
              placeholder="http://192.168.1.35:3000"
              placeholderTextColor="#64748b"
              value={apiUrl}
              onChangeText={setApiUrl}
            />

            {!isLogin && (
              <>
                <Text style={styles.inputLabel}>İsim Soyisim</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ahmet Yılmaz"
                  placeholderTextColor="#64748b"
                  value={authName}
                  onChangeText={setAuthName}
                />
                <Text style={styles.inputLabel}>Unvan</Text>
                <TextInput
                  style={styles.input}
                  placeholder="UI/UX Designer"
                  placeholderTextColor="#64748b"
                  value={authTitle}
                  onChangeText={setAuthTitle}
                />
              </>
            )}

            <Text style={styles.inputLabel}>E-posta</Text>
            <TextInput
              style={styles.input}
              placeholder="ornek@mail.com"
              placeholderTextColor="#64748b"
              keyboardType="email-address"
              autoCapitalize="none"
              value={authEmail}
              onChangeText={setAuthEmail}
            />

            <Text style={styles.inputLabel}>Şifre</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••"
              placeholderTextColor="#64748b"
              secureTextEntry
              value={authPassword}
              onChangeText={setAuthPassword}
            />

            {loading ? (
              <ActivityIndicator color="#3b82f6" style={{ marginVertical: 12 }} />
            ) : (
              <TouchableOpacity style={styles.authButton} onPress={handleAuth}>
                <Text style={styles.authButtonText}>{isLogin ? 'Giriş Yap' : 'Hesap Oluştur'}</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.switchAuth} onPress={() => setIsLogin(!isLogin)}>
              <Text style={styles.switchAuthText}>
                {isLogin ? 'Hesabınız yok mu? Kayıt olun' : 'Zaten üye misiniz? Giriş yapın'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        /* Main Application Screens */
        <View style={styles.appContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.welcomeText}>Merhaba,</Text>
              <Text style={styles.userNameText}>{user.name}</Text>
            </View>
            <TouchableOpacity style={styles.logoutButton} onPress={() => { setUser(null); setToken(null); }}>
              <LogOut size={20} color="#f43f5e" />
            </TouchableOpacity>
          </View>

          {/* Screen Content */}
          <View style={styles.mainContent}>
            {activeTab === 'dashboard' && (
              <ScrollView style={styles.screenScroll}>
                {/* Summary Cards */}
                <View style={styles.metricsContainer}>
                  <View style={styles.metricCard}>
                    <TrendingUp size={22} color="#10b981" />
                    <Text style={styles.metricVal}>+{totalIncome} {currency}</Text>
                    <Text style={styles.metricLabel}>Aylık Gelir</Text>
                  </View>
                  <View style={styles.metricCard}>
                    <TrendingDown size={22} color="#f43f5e" />
                    <Text style={styles.metricVal}>-{totalExpense} {currency}</Text>
                    <Text style={styles.metricLabel}>Aylık Gider</Text>
                  </View>
                </View>

                {/* Net Profit Card */}
                <View style={[styles.netProfitCard, { backgroundColor: netProfit >= 0 ? '#065f46' : '#991b1b' }]}>
                  <DollarSign size={28} color="#fff" />
                  <View>
                    <Text style={styles.netProfitVal}>{netProfit} {currency}</Text>
                    <Text style={styles.netProfitLabel}>Net Finansal Durum</Text>
                  </View>
                </View>

                {/* Initial Project Listings */}
                <Text style={styles.sectionHeader}>Aktif Projelerim</Text>
                {projects.map((proj) => (
                  <View key={proj.id} style={styles.listCard}>
                    <View>
                      <Text style={styles.listTitle}>{proj.name}</Text>
                      <Text style={styles.listSub}>Bütçe: {proj.budget} {currency}</Text>
                    </View>
                    <View style={styles.statusBadge}>
                      <Text style={styles.statusText}>{proj.status}</Text>
                    </View>
                  </View>
                ))}

                {/* Initial Clients */}
                <Text style={styles.sectionHeader}>Müşteri Portföyü</Text>
                {clients.map((client) => (
                  <View key={client.id} style={styles.listCard}>
                    <View>
                      <Text style={styles.listTitle}>{client.name}</Text>
                      <Text style={styles.listSub}>Saatlik Ücret: {client.hourlyRate} {currency}/saat</Text>
                    </View>
                    <Briefcase size={20} color="#64748b" />
                  </View>
                ))}
              </ScrollView>
            )}

            {activeTab === 'ledger' && (
              <FlatList
                data={transactions}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.flatListContent}
                ListHeaderComponent={<Text style={styles.screenHeader}>İşlem Geçmişi</Text>}
                renderItem={({ item }) => (
                  <View style={styles.txRow}>
                    <View style={styles.txRowLeft}>
                      <Text style={[styles.txIndicator, { color: item.type === 'income' ? '#10b981' : '#f43f5e' }]}>
                        {item.type === 'income' ? '▲' : '▼'}
                      </Text>
                      <View>
                        <Text style={styles.txRowTitle}>{item.title}</Text>
                        <Text style={styles.txRowSub}>{item.platform || item.category || 'Genel'}</Text>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Text style={[styles.txRowAmount, { color: item.type === 'income' ? '#10b981' : '#f43f5e' }]}>
                        {item.type === 'income' ? '+' : '-'}{item.amount} {currency}
                      </Text>
                      {item.type === 'income' && (
                        <TouchableOpacity onPress={() => handleGenerateInvoice(item)} style={{ padding: 6, backgroundColor: '#3b82f620', borderRadius: 8 }}>
                          <FileText size={18} color="#3b82f6" />
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                )}
              />
            )}

            {activeTab === 'add' && (
              <ScrollView style={styles.screenScroll}>
                <Text style={styles.screenHeader}>Finansal Kayıt Ekle</Text>
                
                {/* Type Selection */}
                <View style={styles.toggleRow}>
                  <TouchableOpacity 
                    style={[styles.toggleBtn, txType === 'income' && styles.toggleBtnActive]} 
                    onPress={() => setTxType('income')}
                  >
                    <Text style={styles.toggleText}>Gelir Ekle 🪙</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.toggleBtn, txType === 'expense' && styles.toggleBtnActive]} 
                    onPress={() => setTxType('expense')}
                  >
                    <Text style={styles.toggleText}>Gider Ekle 💸</Text>
                  </TouchableOpacity>
                </View>

                {/* Form fields */}
                <Text style={styles.inputLabel}>İşlem Açıklaması</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Örn: Mobil Uygulama Arayüz Tasarımı"
                  placeholderTextColor="#64748b"
                  value={txTitle}
                  onChangeText={setTxTitle}
                />

                <Text style={styles.inputLabel}>Miktar ({currency})</Text>
                <TextInput
                  style={styles.input}
                  placeholder="500"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={txAmount}
                  onChangeText={setTxAmount}
                />

                {txType === 'income' ? (
                  <>
                    <Text style={styles.inputLabel}>Kaynak Platform</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Upwork / Fiverr / Doğrudan Müşteri"
                      placeholderTextColor="#64748b"
                      value={txPlatform}
                      onChangeText={setTxPlatform}
                    />
                  </>
                ) : (
                  <>
                    <Text style={styles.inputLabel}>Harcama Kategorisi</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Yazılım / Donanım / Ofis"
                      placeholderTextColor="#64748b"
                      value={txCategory}
                      onChangeText={setTxCategory}
                    />
                  </>
                )}

                <TouchableOpacity style={styles.submitBtn} onPress={handleAddTx}>
                  <Text style={styles.submitBtnText}>Kaydet ve Bitir</Text>
                </TouchableOpacity>
              </ScrollView>
            )}

            {activeTab === 'advisor' && (
              <View style={styles.chatContainer}>
                <Text style={styles.screenHeader}>Finansal Danışman 🤖</Text>
                
                <FlatList
                  data={chatLogs}
                  keyExtractor={(_, index) => index.toString()}
                  style={styles.chatLogs}
                  renderItem={({ item }) => (
                    <View style={[
                      styles.chatBubble, 
                      item.sender === 'user' ? styles.chatBubbleUser : styles.chatBubbleAi
                    ]}>
                      <Text style={styles.chatText}>{item.text}</Text>
                    </View>
                  )}
                />

                {chatLoading && <ActivityIndicator color="#3b82f6" style={{ marginVertical: 8 }} />}

                <View style={styles.chatInputRow}>
                  <TextInput
                    style={styles.chatInput}
                    placeholder="Gelirimi nasıl artırabilirim?"
                    placeholderTextColor="#64748b"
                    value={chatPrompt}
                    onChangeText={setChatPrompt}
                  />
                  <TouchableOpacity style={styles.chatSendBtn} onPress={handleAskAI}>
                    <Text style={styles.chatSendBtnText}>Sor</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {activeTab === 'settings' && (
              <ScrollView style={styles.screenScroll}>
                <Text style={styles.screenHeader}>Ayarlar & Bilgiler</Text>
                
                <View style={styles.settingsGroup}>
                  <Text style={styles.inputLabel}>Para Birimi Tercihi</Text>
                  <View style={styles.currencyRow}>
                    {['USD', 'EUR', 'TRY'].map((curr) => (
                      <TouchableOpacity 
                        key={curr}
                        style={[styles.currencyBtn, currency === curr && styles.currencyBtnActive]}
                        onPress={() => setCurrency(curr as any)}
                      >
                        <Text style={styles.currencyBtnText}>{curr}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.infoCard}>
                  <Text style={styles.infoTitle}>GigPath Mobil v1.0.0</Text>
                  <Text style={styles.infoBody}>
                    Bu uygulama mobil programlama dersi proje şartnamesine uygun olarak React Native & Expo altyapısı ile yerel veritabanı bağlantılı olarak geliştirilmiştir.
                  </Text>
                </View>
              </ScrollView>
            )}
          </View>

          {/* Bottom Tab Bar */}
          <View style={styles.tabBar}>
            <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('dashboard')}>
              <Home size={22} color={activeTab === 'dashboard' ? '#3b82f6' : '#64748b'} />
              <Text style={[styles.tabLabel, activeTab === 'dashboard' && styles.tabLabelActive]}>Ana Sayfa</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('ledger')}>
              <List size={22} color={activeTab === 'ledger' ? '#3b82f6' : '#64748b'} />
              <Text style={[styles.tabLabel, activeTab === 'ledger' && styles.tabLabelActive]}>Geçmiş</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('add')}>
              <PlusCircle size={22} color={activeTab === 'add' ? '#3b82f6' : '#64748b'} />
              <Text style={[styles.tabLabel, activeTab === 'add' && styles.tabLabelActive]}>Ekle</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('advisor')}>
              <BrainCircuit size={22} color={activeTab === 'advisor' ? '#3b82f6' : '#64748b'} />
              <Text style={[styles.tabLabel, activeTab === 'advisor' && styles.tabLabelActive]}>Danışman</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('settings')}>
              <Menu size={22} color={activeTab === 'settings' ? '#3b82f6' : '#64748b'} />
              <Text style={[styles.tabLabel, activeTab === 'settings' && styles.tabLabelActive]}>Diğer</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  coin: {
    position: 'absolute',
    fontSize: 28,
    zIndex: 9999,
  },
  authContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    alignItems: 'center',
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  brandSubtitle: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 32,
  },
  authCard: {
    width: '100%',
    backgroundColor: '#1e293b',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#334155',
  },
  authHeader: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    color: '#fff',
    fontSize: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  authButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  authButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  switchAuth: {
    marginTop: 16,
    alignItems: 'center',
  },
  switchAuthText: {
    color: '#94a3b8',
    fontSize: 13,
  },
  appContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#1e293b',
  },
  welcomeText: {
    fontSize: 13,
    color: '#64748b',
  },
  userNameText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  logoutButton: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: '#1e293b',
  },
  mainContent: {
    flex: 1,
  },
  screenScroll: {
    padding: 20,
  },
  screenHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  metricsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  metricVal: {
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  netProfitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  netProfitVal: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  netProfitLabel: {
    fontSize: 12,
    color: '#cbd5e1',
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#94a3b8',
    marginVertical: 12,
  },
  listCard: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  listSub: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: '#1e3a8a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 10,
    color: '#60a5fa',
    fontWeight: 'bold',
  },
  flatListContent: {
    padding: 20,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#1e293b',
  },
  txRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  txIndicator: {
    fontSize: 18,
  },
  txRowTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  txRowSub: {
    fontSize: 12,
    color: '#64748b',
  },
  txRowAmount: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  toggleBtn: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  toggleBtnActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  toggleText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  submitBtn: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 40,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  chatContainer: {
    flex: 1,
    padding: 20,
  },
  chatLogs: {
    flex: 1,
    marginBottom: 12,
  },
  chatBubble: {
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    maxWidth: '85%',
  },
  chatBubbleUser: {
    backgroundColor: '#3b82f6',
    alignSelf: 'flex-end',
  },
  chatBubbleAi: {
    backgroundColor: '#1e293b',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#334155',
  },
  chatText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
  },
  chatInputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    color: '#fff',
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  chatSendBtn: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  chatSendBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  settingsGroup: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  currencyBtn: {
    flex: 1,
    backgroundColor: '#0f172a',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  currencyBtnActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  currencyBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  infoCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 40,
  },
  infoTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 6,
  },
  infoBody: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 18,
  },
  tabBar: {
    flexDirection: 'row',
    height: 74,
    backgroundColor: '#0f172a',
    borderTopWidth: 1,
    borderColor: '#1e293b',
    paddingBottom: 10,
  },
  tabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabLabel: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 4,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#3b82f6',
  },
});
