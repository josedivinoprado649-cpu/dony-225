/**
 * Author: José Divino Prado
 */

// Defines the structure for all dynamic content on the site.
export interface SiteHeader {
    title: string;
}

export interface SiteStatus {
    profileImage: string;
    placeholder: string;
}

export interface SiteStory {
    type: 'create' | 'regular';
    name: string;
    userImage: string;
    storyImage?: string;
    storyType?: 'image' | 'video';
    notificationCount: number;
}

export interface SitePost {
    author: string;
    authorImage: string;
    timestamp: string;
    text?: string;
    postImage: string;
    postType: 'image' | 'video'; // To handle both image and video content
    altText: string;
    hasGame: boolean;
    likes: string;
    comments: string;
}

export interface HistoryItem {
    src: string;
    type: 'image' | 'video';
}

export interface NotificationItem {
    id: number;
    text: string;
    timestamp: string;
    read: boolean;
    action?: {
        type: 'navigate' | 'openChat';
        payload: string;
    };
}

export interface SitePartner {
    src: string;
    alt: string;
}

export interface MenuItem {
    id: number;
    name: string;
    price: number;
    description: string;
    imageUrl: string;
}

export interface Game {
    id: number;
    name: string;
    thumbnailUrl: string;
    gameUrl: string;
}

export interface FeedBannerContent {
    title: string;
    subtitle: string;
    buttonText: string;
    modelImage: string;
    showBanner: boolean;
}

export interface SiteContent {
    logoUrl: string;
    header: SiteHeader;
    status: SiteStatus;
    stories: SiteStory[];
    posts: SitePost[];
    historyGallery: HistoryItem[];
    notifications: NotificationItem[];
    partners: SitePartner[];
    menuItems: MenuItem[];
    games: Game[];
    feedBanner: FeedBannerContent;
}

const SITE_CONTENT_STORAGE_KEY = 'donyburguers-site-content';

// Provides initial default content if nothing is stored locally.
const initialSiteContent: SiteContent = {
    // Logo definitiva atualizada conforme solicitado
    logoUrl: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
    header: {
        title: "Dony Burguer's",
    },
    status: {
        // A imagem de perfil padrão agora também é a logo definitiva
        profileImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
        placeholder: "Seja bem-vindo ao Dony Burguer's",
    },
    feedBanner: {
        title: 'Gire a Roleta',
        subtitle: 'Prêmios exclusivos todos os dias para você!',
        buttonText: 'Jogar Agora',
        modelImage: 'https://images.unsplash.com/photo-1596451190630-186aff535bf2?q=80&w=600&auto=format&fit=crop',
        showBanner: true
    },
    stories: [
        { type: 'create', name: '25 fotos\nrecentes', userImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png', notificationCount: 0 },
        { type: 'regular', name: 'Yasmin Gonçalves', userImage: 'https://randomuser.me/api/portraits/women/45.jpg', storyImage: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=1374', storyType: 'image', notificationCount: 1 },
        { type: 'regular', name: 'Buarque', userImage: 'https://randomuser.me/api/portraits/men/45.jpg', storyImage: 'https://images.unsplash.com/photo-1506919258185-6078bba55d2a?q=80&w=1470', storyType: 'image', notificationCount: 15 },
        { type: 'regular', name: 'Dionísio Silva', userImage: 'https://randomuser.me/api/portraits/men/46.jpg', storyImage: 'https://images.unsplash.com/photo-1504279239854-80345e3532f3?q=80&w=1470', storyType: 'image', notificationCount: 0 },
        { type: 'regular', name: 'Ana Clara', userImage: 'https://randomuser.me/api/portraits/women/47.jpg', storyImage: 'https://images.unsplash.com/photo-1589156229697-742aa784a6c8?q=80&w=1374', storyType: 'image', notificationCount: 0 },
    ],
    posts: [
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '1 h',
            text: 'Sextou com S de "Só um Dony Burguer salva!" 🍔🔥 Peça já o seu!',
            postImage: 'https://images.pexels.com/videos/853877/free-video-853877.jpg?auto=compress&cs=tinysrgb&dpr=1&w=500',
            postType: 'video',
            altText: 'Video of a delicious burger being prepared.',
            hasGame: false,
            likes: '987',
            comments: '112',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '2 h',
            text: 'Melhor hambúrguer da cidade, sem dúvidas! 🤤',
            postImage: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?q=80&w=1287',
            postType: 'image',
            altText: 'A delicious-looking hamburger with fries.',
            hasGame: false,
            likes: '45',
            comments: '8',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '5 h',
            text: 'Noite de jogos e Dony Burguers com a galera!',
            postImage: 'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=1287',
            postType: 'image',
            altText: 'Friends eating burgers and playing video games.',
            hasGame: true,
            likes: '150',
            comments: '23',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '8 h',
            text: '',
            postImage: 'https://images.unsplash.com/photo-1605789534313-a0e63870392a?q=80&w=1287',
            postType: 'image',
            altText: 'A close-up of a person holding a large burger.',
            hasGame: false,
            likes: '302',
            comments: '40',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '1 d',
            text: 'Aquele kikão que você respeita!',
            postImage: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=1337',
            postType: 'image',
            altText: 'A hot dog with various toppings.',
            hasGame: false,
            likes: '88',
            comments: '12',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '1 d',
            text: 'O melhor pastel de Fortaleza!',
            postImage: 'https://images.unsplash.com/photo-1585109649234-396c2574a491?q=80&w=1287',
            postType: 'image',
            altText: 'A crispy pastel on a plate.',
            hasGame: false,
            likes: '121',
            comments: '19',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '2 d',
            text: 'Sempre uma boa pedida.',
            postImage: 'https://images.unsplash.com/photo-1606132931110-01a0a04505f5?q=80&w=1287',
            postType: 'image',
            altText: 'A burger and a drink on a table.',
            hasGame: false,
            likes: '73',
            comments: '5',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '2 d',
            text: 'Fim de semana perfeito começa assim!',
            postImage: 'https://images.unsplash.com/photo-1586816001966-79b7367d793a?q=80&w=1287',
            postType: 'image',
            altText: 'Two burgers on a wooden board.',
            hasGame: false,
            likes: '412',
            comments: '65',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '3 d',
            text: 'Promoção imperdível hoje!',
            postImage: 'https://images.unsplash.com/photo-1596956470007-2bf6095e7e16?q=80&w=1287',
            postType: 'image',
            altText: 'A promotion sign with burgers in the background.',
            hasGame: false,
            likes: '230',
            comments: '28',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '4 d',
            text: 'O ponto de encontro da galera!',
            postImage: 'https://images.unsplash.com/photo-1550317138-10000687a72b?q=80&w=1287',
            postType: 'image',
            altText: 'A group of friends laughing and eating at a restaurant.',
            hasGame: false,
            likes: '500',
            comments: '89',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '4 d',
            text: 'Qualidade que surpreende a cada mordida.',
            postImage: 'https://images.unsplash.com/photo-1598514982901-ae62c4a35564?q=80&w=1287',
            postType: 'image',
            altText: 'Chef preparing a burger.',
            hasGame: false,
            likes: '180',
            comments: '21',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '5 d',
            text: 'Atendimento nota 10!',
            postImage: 'https://images.unsplash.com/photo-1551632436-cbf8dd354fa8?q=80&w=1287',
            postType: 'image',
            altText: 'A smiling waiter serving food.',
            hasGame: false,
            likes: '99',
            comments: '15',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '6 d',
            text: 'Já virou tradição!',
            postImage: 'https://images.unsplash.com/photo-1604467795232-5a7a7295474c?q=80&w=1287',
            postType: 'image',
            altText: 'A calendar with a date circled.',
            hasGame: false,
            likes: '205',
            comments: '33',
        },
        {
            author: "Dony Burguer's",
            authorImage: 'https://i.ibb.co/x1bCDLp/dony-burgers-logo.png',
            timestamp: '6 d',
            text: 'O melhor da região!',
            postImage: 'https://images.unsplash.com/photo-1565299543923-37dd37887442?q=80&w=1381',
            postType: 'image',
            altText: 'A burger with a flag pin.',
            hasGame: false,
            likes: '310',
            comments: '47',
        },
    ],
    historyGallery: [
      { src: 'https://images.unsplash.com/photo-1541599188776-44623552bdd6?q=80&w=1470&auto=format&fit=crop', type: 'image' },
      { src: 'https://images.unsplash.com/photo-1594736127413-885d5b7a4216?q=80&w=1287&auto=format&fit=crop', type: 'image' },
      { src: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?q=80&w=1470&auto=format&fit=crop', type: 'image' },
      { src: 'https://assets.mixkit.co/videos/preview/mixkit-chef-slicing-a-big-burger-4357-large.mp4', type: 'video' },
      { src: 'https://images.unsplash.com/photo-1579628302343-0a7c86a1a1b1?q=80&w=1287&auto=format&fit=crop', type: 'image' },
      { src: 'https://images.unsplash.com/photo-1621235339235-a3a8b5c9b6a1?q=80&w=1287&auto=format&fit=crop', type: 'image' },
    ],
    notifications: [
        { id: 1, text: '🎉 Promoção de X-Salada em dobro! Compre um e leve outro.', timestamp: 'Há 5 minutos', read: false, action: { type: 'openChat', payload: 'Olá! Quero aproveitar a promoção de X-Salada em dobro!' } },
        { id: 2, text: 'Nova missão: Faça 3 pedidos essa semana e ganhe um prêmio surpresa!', timestamp: 'Há 2 horas', read: false, action: { type: 'navigate', payload: 'vipHome' } },
        { id: 3, text: 'Obrigado por ser um cliente VIP! Seu cupom de 10% foi aplicado.', timestamp: 'Ontem', read: true },
    ],
    partners: [
        { src: 'https://via.placeholder.com/300x300/FBBF24/1F2937?text=Parceiro+1', alt: 'Logo do Parceiro 1' },
        { src: 'https://via.placeholder.com/300x300/FBBF24/1F2937?text=Parceiro+2', alt: 'Logo do Parceiro 2' },
        { src: 'https://via.placeholder.com/300x300/FBBF24/1F2937?text=Parceiro+3', alt: 'Logo do Parceiro 3' },
    ],
    menuItems: [
        { id: 1, name: 'Dony Clássico', price: 25.50, description: 'Pão, carne, queijo, alface, tomate e molho especial.', imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?q=80&w=1287' },
        { id: 2, name: 'Dony Bacon', price: 28.00, description: 'O clássico com fatias generosas de bacon crocante.', imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=1287' },
        { id: 3, name: 'Dony Duplo', price: 32.00, description: 'Dois hambúrgueres, queijo em dobro e muito sabor.', imageUrl: 'https://images.unsplash.com/photo-1586816001966-79b7367d793a?q=80&w=1287' },
        { id: 4, name: 'Batata Frita', price: 12.00, description: 'Crocante por fora, macia por dentro. Porção individual.', imageUrl: 'https://images.unsplash.com/photo-1598515213692-5f282438d330?q=80&w=1287' },
        { id: 5, name: 'Milkshake', price: 15.00, description: 'Sabores: chocolate, morango ou baunilha.', imageUrl: 'https://images.unsplash.com/photo-1627998691138-c3f15c542e07?q=80&w=1287' },
    ],
    games: [
        {
            id: 1,
            name: '2048',
            thumbnailUrl: 'https://img.poki.com/cdn-cgi/image/quality=78,width=600,height=600,fit=cover,f=auto/b4a0362242137b19cf4b2195f6a91715.png',
            gameUrl: 'https://play2048.co/'
        },
        {
            id: 2,
            name: 'Pac-Man',
            thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Pacman.svg/1200px-Pacman.svg.png',
            gameUrl: 'https://pacman-e281c.firebaseapp.com/'
        },
        {
            id: 3,
            name: 'Hextris',
            thumbnailUrl: 'https://hextris.io/images/hextris-logo.png',
            gameUrl: 'https://hextris.io/'
        }
    ],
};

// Function to load content from localStorage
const loadContent = (): SiteContent => {
    try {
        const storedContent = localStorage.getItem(SITE_CONTENT_STORAGE_KEY);
        if (storedContent) {
            const parsed = JSON.parse(storedContent);
            // Ensure logoUrl exists for backward compatibility
            if (!parsed.logoUrl) {
                parsed.logoUrl = initialSiteContent.logoUrl;
            }
            // Ensure feedBanner exists for backward compatibility
            if (!parsed.feedBanner) {
                parsed.feedBanner = initialSiteContent.feedBanner;
            }
            // Ensure historyGallery exists for backward compatibility and is in the new format
            if (!parsed.historyGallery) {
                parsed.historyGallery = initialSiteContent.historyGallery;
            } else if (parsed.historyGallery.length > 0 && typeof parsed.historyGallery[0] === 'string') {
                // Convert old string[] format to new {src, type}[] format, assuming all are images
                parsed.historyGallery = parsed.historyGallery.map((imgSrc: string) => ({ src: imgSrc, type: 'image' }));
            }
             // Ensure notifications exist for backward compatibility
            if (!parsed.notifications) {
                parsed.notifications = initialSiteContent.notifications;
            }
             // Ensure partners exist for backward compatibility
            if (!parsed.partners) {
                parsed.partners = initialSiteContent.partners;
            }
            // Ensure menuItems exists for backward compatibility
            if (!parsed.menuItems) {
                parsed.menuItems = initialSiteContent.menuItems;
            }
             // Ensure games exist for backward compatibility
            if (!parsed.games) {
                parsed.games = initialSiteContent.games;
            }
            return parsed;
        }
    } catch (error) {
        console.error("Error reading site content from local storage", error);
    }
    // Return initial content if nothing is stored or if there's an error
    return initialSiteContent;
};

// Function to save content to localStorage
const saveContent = (content: SiteContent) => {
    try {
        localStorage.setItem(SITE_CONTENT_STORAGE_KEY, JSON.stringify(content));
    } catch (error) {
        console.error("Error saving site content to local storage", error);
    }
};

export const siteContentService = {
    loadContent,
    saveContent,
};