// Mock data & utilities for the ChainLance demo

// Demo wallet address — used in WalletProvider for MetaMask-less demo
export const DEMO_ADDRESS = '0x742d35Cc6634C0532925a3b844Bc9e7595f44e0a';

export const STATUS_MAP = {
    0: { text: 'Açık', badge: 'badge-open', icon: '📋' },
    1: { text: 'Devam Ediyor', badge: 'badge-progress', icon: '🔨' },
    2: { text: 'Teslim Edildi', badge: 'badge-delivered', icon: '📦' },
    3: { text: 'AI Skorlandı', badge: 'badge-scored', icon: '🤖' },
    4: { text: 'Onaylandı', badge: 'badge-approved', icon: '✅' },
    5: { text: 'Anlaşmazlık', badge: 'badge-disputed', icon: '⚠️' },
    6: { text: 'Tamamlandı', badge: 'badge-completed', icon: '🏆' },
    7: { text: 'İptal', badge: 'badge-cancelled', icon: '❌' },
    8: { text: 'Revizyon', badge: 'badge-revision', icon: '🔄' },
};

export const CATEGORIES = [
    { value: 'web', label: 'Web Geliştirme', icon: '🌐' },
    { value: 'design', label: 'UI/UX Tasarım', icon: '🎨' },
    { value: 'mobile', label: 'Mobil Uygulama', icon: '📱' },
    { value: 'backend', label: 'Backend API', icon: '⚙️' },
    { value: 'ai', label: 'AI / ML', icon: '🤖' },
    { value: 'blockchain', label: 'Blockchain / Web3', icon: '⛓️' },
    { value: 'content', label: 'İçerik Yazarlığı', icon: '✍️' },
];

export const INITIAL_JOBS = [
    {
        id: 1,
        title: 'E-Ticaret Sitesi Geliştirme',
        client: '0x742d35Cc6634C0532925a3b844Bc9e7595f44e0a',  // Demo user = client
        clientName: 'Siz (Demo)',
        freelancer: '0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199',
        freelancerName: 'Ali Yılmaz',
        amount: '2.5',
        category: 'web',
        status: 3,
        aiScore: 87,
        revisionsLeft: 5,
        totalRevisions: 0,
        createdAt: Date.now() - 15 * 86400000,
        deliveredAt: Date.now() - 2 * 86400000,
        aiScoredAt: Date.now() - 86400000,
        deadline: Date.now() + 15 * 86400000,
        brief: `Modern ve responsive bir e-ticaret sitesi istiyorum:\n1. Ürün listeleme ve arama fonksiyonu\n2. Sepet ve ödeme sistemi (Stripe entegrasyonu)\n3. Kullanıcı kayıt/giriş sistemi\n4. Admin paneli (ürün ekleme, sipariş yönetimi)\n5. Mobil uyumlu tasarım\n6. SEO optimizasyonu\n7. Performans: Lighthouse skoru min 90\n8. Türkçe dil desteği`,
        delivery: 'https://ecommerce-demo.vercel.app',
        aiReport: {
            score: 87,
            summary: "Brief'teki 8 maddeden 7'si karşılanmış. Stripe entegrasyonu tam, responsive mükemmel, Lighthouse 92. Admin panelinde sipariş yönetimi eksik.",
            requirements: [
                { item: 'Ürün listeleme ve arama', met: true, note: 'Elasticsearch ile hızlı arama' },
                { item: 'Sepet ve ödeme (Stripe)', met: true, note: 'Stripe Checkout eksiksiz' },
                { item: 'Kullanıcı kayıt/giriş', met: true, note: 'JWT + OAuth2 desteği' },
                { item: 'Admin paneli', met: false, note: 'Ürün ekleme var, sipariş yönetimi eksik' },
                { item: 'Mobil uyum', met: true, note: '320px-1920px arası responsive' },
                { item: 'SEO optimizasyonu', met: true, note: 'SSR, meta tags, sitemap' },
                { item: 'Lighthouse 90+', met: true, note: 'Performance: 92, Accessibility: 98' },
                { item: 'Türkçe dil desteği', met: true, note: 'i18n ile TR/EN' },
            ],
            strengths: ['Stripe entegrasyonu profesyonel', 'Lighthouse 92', 'Responsive tüm cihazlarda'],
            weaknesses: ['Admin sipariş yönetimi eksik'],
            recommendation: 'APPROVED',
            confidence: 92,
        },
    },
    {
        id: 2,
        title: 'Mobil Uygulama UI/UX Tasarımı',
        client: '0xdD2FD4581271e230360230F9337D5c0430Bf44C0',
        clientName: 'StartupX',
        freelancer: '0x742d35Cc6634C0532925a3b844Bc9e7595f44e0a',  // Demo user = freelancer
        freelancerName: 'Siz (Demo)',
        amount: '1.8',
        category: 'design',
        status: 6,
        aiScore: 94,
        revisionsLeft: 4,
        totalRevisions: 1,
        createdAt: Date.now() - 25 * 86400000,
        deliveredAt: Date.now() - 8 * 86400000,
        aiScoredAt: Date.now() - 7 * 86400000,
        deadline: Date.now() + 5 * 86400000,
        brief: `Fitness takip uygulaması UI/UX:\n1. Onboarding akışı (3-4 ekran)\n2. Dashboard (kalori, adım, egzersiz)\n3. Egzersiz listesi ve detay\n4. Profil ve ayarlar\n5. Figma dosyası (component library)`,
        delivery: 'https://figma.com/file/example-fitness',
        aiReport: {
            score: 94,
            summary: "Mükemmel tasarım. Tüm ekranlar eksiksiz, component library profesyonel. Dark mode bonus.",
            requirements: [
                { item: 'Onboarding', met: true, note: '4 ekranlık animasyonlu flow' },
                { item: 'Dashboard', met: true, note: 'Grafik + widget tabanlı' },
                { item: 'Egzersiz ekranları', met: true, note: 'Liste + detay + video' },
                { item: 'Profil / ayarlar', met: true, note: 'Premium görünüm' },
                { item: 'Figma components', met: true, note: 'Auto-layout, variants' },
            ],
            strengths: ['Dark mode bonus', 'component library detaylı', 'Micro-interactions'],
            weaknesses: [],
            recommendation: 'APPROVED',
            confidence: 97,
        },
    },
    {
        id: 3,
        title: 'Blockchain DeFi Dashboard',
        client: '0x742d35Cc6634C0532925a3b844Bc9e7595f44e0a',  // Demo user = client
        clientName: 'Siz (Demo)',
        freelancer: null,
        freelancerName: null,
        amount: '4.0',
        category: 'blockchain',
        status: 0,
        aiScore: 0,
        revisionsLeft: 5,
        totalRevisions: 0,
        createdAt: Date.now() - 2 * 86400000,
        deliveredAt: null,
        aiScoredAt: null,
        deadline: Date.now() + 28 * 86400000,
        brief: `DeFi portfolio dashboard:\n1. Wallet bağlantısı (MetaMask, WalletConnect)\n2. Token bakiyeleri ve fiyat takibi\n3. Transaction geçmişi\n4. Yield farming pozisyonları\n5. Gas fee estimator\n6. Multi-chain (Ethereum, Polygon, Arbitrum)`,
        delivery: null,
        aiReport: null,
    },
    {
        id: 4,
        title: 'AI Chatbot Entegrasyonu',
        client: '0xdD2FD4581271e230360230F9337D5c0430Bf44C0',
        clientName: 'StartupX',
        freelancer: '0x742d35Cc6634C0532925a3b844Bc9e7595f44e0a',  // Demo user = freelancer
        freelancerName: 'Siz (Demo)',
        amount: '3.2',
        category: 'ai',
        status: 5,
        aiScore: 82,
        revisionsLeft: 3,
        totalRevisions: 2,
        createdAt: Date.now() - 20 * 86400000,
        deliveredAt: Date.now() - 5 * 86400000,
        aiScoredAt: Date.now() - 4 * 86400000,
        deadline: Date.now() + 10 * 86400000,
        brief: `Müşteri destek chatbot:\n1. Web widget\n2. Türkçe NLU\n3. FAQ otomatik cevap\n4. İnsan operatöre yönlendirme\n5. Analitik dashboard\n6. API docs`,
        delivery: 'https://github.com/example/chatbot',
        aiReport: {
            score: 82,
            summary: "6 maddeden 5'i karşılanmış. Chatbot çalışıyor ama Türkçe NLU %68.",
            requirements: [
                { item: 'Web widget', met: true, note: 'Script tag entegrasyon' },
                { item: 'Türkçe NLU', met: false, note: 'Doğruluk %68' },
                { item: 'FAQ cevap', met: true, note: 'Vektör arama %90' },
                { item: 'Operatör yönlendirme', met: true, note: 'Socket.io transfer' },
                { item: 'Analitik', met: true, note: 'Temel metrikler' },
                { item: 'API docs', met: true, note: 'Swagger UI' },
            ],
            strengths: ['Entegrasyon kolay', 'FAQ %90 doğru', 'Swagger docs'],
            weaknesses: ['Türkçe NLU düşük (%68)', 'Analitik temel seviye'],
            recommendation: 'APPROVED',
            confidence: 78,
        },
    },
    {
        id: 5,
        title: 'Video Landing Page',
        client: '0x742d35Cc6634C0532925a3b844Bc9e7595f44e0a',  // Demo user = client
        clientName: 'Siz (Demo)',
        freelancer: '0xcd3B766CCDd6AE721141F452C550Ca635964ce71',
        freelancerName: 'Mehmet Demir',
        amount: '0.8',
        category: 'web',
        status: 8,
        aiScore: 76,
        revisionsLeft: 3,
        totalRevisions: 2,
        createdAt: Date.now() - 10 * 86400000,
        deliveredAt: Date.now() - 3 * 86400000,
        aiScoredAt: Date.now() - 2 * 86400000,
        deadline: Date.now() + 20 * 86400000,
        brief: `Ürün tanıtım landing page:\n1. Hero (video background)\n2. Feature grid (3 sütun)\n3. Müşteri yorumları carousel\n4. Fiyat tablosu\n5. CTA + iletişim formu\n6. Scroll animasyonları`,
        delivery: 'https://landing-demo.netlify.app',
        aiReport: {
            score: 76,
            summary: "Temel yapı hazır. Video background çalışıyor ama mobil performans düşük. Fiyat tablosu eksik.",
            requirements: [
                { item: 'Hero video', met: true, note: 'Çalışıyor, mobil sorunlu' },
                { item: 'Feature grid', met: true, note: 'Responsive grid tamam' },
                { item: 'Müşteri yorumları', met: true, note: 'Swiper.js carousel' },
                { item: 'Fiyat tablosu', met: false, note: 'Eksik — placeholder' },
                { item: 'CTA + form', met: true, note: 'Validasyon dahil' },
                { item: 'Scroll animasyon', met: false, note: 'Kısmen eksik' },
            ],
            strengths: ['Genel tasarım estetik'],
            weaknesses: ['Fiyat tablosu eksik', 'Animasyonlar eksik', 'Mobil video performansı'],
            recommendation: 'UNCERTAIN',
            confidence: 72,
        },
    },
    {
        id: 6,
        title: 'REST API Backend',
        client: '0xdD2FD4581271e230360230F9337D5c0430Bf44C0',
        clientName: 'StartupX',
        freelancer: '0x742d35Cc6634C0532925a3b844Bc9e7595f44e0a',  // Demo user = freelancer
        freelancerName: 'Siz (Demo)',
        amount: '1.5',
        category: 'backend',
        status: 1,
        aiScore: 0,
        revisionsLeft: 5,
        totalRevisions: 0,
        createdAt: Date.now() - 5 * 86400000,
        deliveredAt: null,
        aiScoredAt: null,
        deadline: Date.now() + 25 * 86400000,
        brief: `Node.js REST API:\n1. CRUD (users, products, orders)\n2. JWT authentication\n3. Rate limiting + validation\n4. PostgreSQL + Prisma\n5. Docker compose\n6. Unit test (%80 coverage)`,
        delivery: null,
        aiReport: null,
    },
];

export function getCategoryInfo(cat) {
    return CATEGORIES.find(c => c.value === cat) || { value: cat, label: cat, icon: '📁' };
}

export function formatDate(ts) {
    if (!ts) return '—';
    return new Date(ts).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function timeAgo(ts) {
    if (!ts) return '—';
    const diff = Date.now() - ts;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff / 3600000);
    if (days > 0) return `${days} gün önce`;
    if (hours > 0) return `${hours} saat önce`;
    return 'Az önce';
}

export function daysLeft(deadline) {
    if (!deadline) return 0;
    return Math.max(0, Math.ceil((deadline - Date.now()) / 86400000));
}

export function getStats(jobs) {
    const scored = jobs.filter(j => j.aiScore > 0);
    return {
        total: jobs.length,
        active: jobs.filter(j => [0, 1, 2, 3, 8].includes(j.status)).length,
        completed: jobs.filter(j => j.status === 6).length,
        disputed: jobs.filter(j => j.status === 5).length,
        escrow: jobs.filter(j => ![6, 7].includes(j.status)).reduce((s, j) => s + parseFloat(j.amount), 0).toFixed(1),
        avgScore: scored.length > 0 ? Math.round(scored.reduce((s, j) => s + j.aiScore, 0) / scored.length) : 0,
    };
}
