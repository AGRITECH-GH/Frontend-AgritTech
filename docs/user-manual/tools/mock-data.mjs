// Sample data used only to take user-manual screenshots.
// Every person, product and order here is fictional.

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
export const daysAgo = (n, hours = 0) =>
  new Date(NOW - n * DAY - hours * 60 * 60 * 1000).toISOString();

// ── Users ───────────────────────────────────────────────────────────────────
const base = {
  isVerified: true,
  isEmailVerified: true,
  isActive: true,
  profilePhotoUrl: null,
};

export const USERS = {
  FARMER: {
    ...base,
    id: "usr-farmer-kwame01",
    fullName: "Kwame Mensah",
    email: "kwame.mensah@example.com",
    role: "FARMER",
    phoneNumber: "+233 24 555 0101",
    region: "Ashanti",
    kycStatus: "APPROVED",
    agentId: null,
    createdAt: daysAgo(120),
  },
  BUYER: {
    ...base,
    id: "usr-buyer-ama0002",
    fullName: "Ama Owusu",
    email: "ama.owusu@example.com",
    role: "BUYER",
    phoneNumber: "+233 20 555 0202",
    region: "Greater Accra",
    createdAt: daysAgo(60),
  },
  AGENT: {
    ...base,
    id: "usr-agent-kofi003",
    fullName: "Kofi Boateng",
    email: "kofi.boateng@example.com",
    role: "AGENT",
    phoneNumber: "+233 27 555 0303",
    region: "Eastern",
    assignedRegion: "Eastern",
    commissionRate: 5,
    bio: "Field agent supporting smallholder farmers in the Eastern Region.",
    createdAt: daysAgo(200),
  },
  ADMIN: {
    ...base,
    id: "usr-admin-efua004",
    fullName: "Efua Asante",
    email: "efua.asante@example.com",
    role: "ADMIN",
    phoneNumber: "+233 26 555 0404",
    region: "Greater Accra",
    createdAt: daysAgo(400),
  },
};

const OTHER = {
  abena: { id: "usr-farmer-abena05", fullName: "Abena Darko", email: "abena.darko@example.com", region: "Volta", role: "FARMER" },
  yaw: { id: "usr-farmer-yaw0006", fullName: "Yaw Adjei", email: "yaw.adjei@example.com", region: "Northern", role: "FARMER" },
  esi: { id: "usr-buyer-esi0007", fullName: "Esi Quaye", email: "esi.quaye@example.com", region: "Central", role: "BUYER" },
  kojo: { id: "usr-buyer-kojo008", fullName: "Kojo Antwi", email: "kojo.antwi@example.com", region: "Greater Accra", role: "BUYER" },
  akosua: { id: "usr-farmer-akos009", fullName: "Akosua Frimpong", email: "akosua.f@example.com", region: "Eastern", role: "FARMER" },
};

// ── Categories ─────────────────────────────────────────────────────────────
export const CATEGORIES = [
  { id: "cat-veg", name: "Vegetables", description: "Fresh vegetables", isActive: true },
  { id: "cat-grain", name: "Grains & Cereals", description: "Maize, rice, millet and more", isActive: true },
  { id: "cat-tuber", name: "Roots & Tubers", description: "Yam, cassava, cocoyam", isActive: true },
  { id: "cat-fruit", name: "Fruits", description: "Pineapple, mango, plantain", isActive: true },
  { id: "cat-poultry", name: "Poultry & Eggs", description: "Eggs and live birds", isActive: true },
  { id: "cat-livestock", name: "Livestock", description: "Goats, sheep, cattle", isActive: false },
];
const cat = (id) => CATEGORIES.find((c) => c.id === id);

// ── Listings ───────────────────────────────────────────────────────────────
const img = (name) => [{ imageUrl: `http://api.mock/img/${name}.svg`, isPrimary: true, sortOrder: 0 }];

const seller = (u) => ({ id: u.id, fullName: u.fullName, email: u.email, profilePhotoUrl: null });

const listing = (o) => ({
  listingType: "SALE",
  status: "ACTIVE",
  negotiable: false,
  minimumOrderQty: 1,
  ...o,
  categoryId: o.category.id,
  sellerId: o.seller.id,
  ownerId: o.seller.id,
  imageUrl: o.images[0].imageUrl,
});

const K = USERS.FARMER;
export const LISTINGS = [
  listing({ id: "lst-tomato-0001", title: "Fresh Tomatoes", description: "Firm, ripe tomatoes harvested this week from our farm near Ejura. Ideal for stews and sauces. Packed in sturdy crates.", pricePerUnit: 450, quantity: 60, quantityAvailable: 48, unit: "crate", location: "Ashanti", category: cat("cat-veg"), images: img("tomato"), seller: seller(K), negotiable: true, minimumOrderQty: 2, harvestDate: daysAgo(3), createdAt: daysAgo(2) }),
  listing({ id: "lst-maize-00002", title: "White Maize (50kg bag)", description: "Dry, clean white maize. Moisture below 13%. Suitable for milling or animal feed.", pricePerUnit: 520, quantity: 100, quantityAvailable: 74, unit: "bag", location: "Ashanti", category: cat("cat-grain"), images: img("maize"), seller: seller(K), minimumOrderQty: 5, harvestDate: daysAgo(30), createdAt: daysAgo(5) }),
  listing({ id: "lst-yam-0000003", title: "Puna Yam", description: "Large Puna yam tubers, well cured for long storage.", pricePerUnit: 35, quantity: 400, quantityAvailable: 90, unit: "tuber", location: "Ashanti", category: cat("cat-tuber"), images: img("yam"), seller: seller(K), negotiable: true, minimumOrderQty: 20, createdAt: daysAgo(9) }),
  listing({ id: "lst-plantain-04", title: "Plantain (Apem)", description: "Mature green plantain bunches.", pricePerUnit: 60, quantity: 80, quantityAvailable: 12, unit: "bunch", location: "Ashanti", category: cat("cat-fruit"), images: img("plantain"), seller: seller(K), createdAt: daysAgo(14) }),
  listing({ id: "lst-pineap-0005", title: "Sugarloaf Pineapples", description: "Sweet sugarloaf pineapples from the Volta Region.", pricePerUnit: 12, quantity: 500, quantityAvailable: 420, unit: "piece", location: "Volta", category: cat("cat-fruit"), images: img("pineapple"), seller: seller(OTHER.abena), negotiable: true, minimumOrderQty: 50, createdAt: daysAgo(1) }),
  listing({ id: "lst-rice-000006", title: "Local Brown Rice (25kg)", description: "Locally grown and milled brown rice.", pricePerUnit: 380, quantity: 60, quantityAvailable: 55, unit: "bag", location: "Northern", category: cat("cat-grain"), images: img("rice"), seller: seller(OTHER.yaw), minimumOrderQty: 2, createdAt: daysAgo(3) }),
  listing({ id: "lst-eggs-000007", title: "Free-range Eggs", description: "Crates of 30 fresh free-range eggs.", pricePerUnit: 75, quantity: 200, quantityAvailable: 160, unit: "crate", location: "Eastern", category: cat("cat-poultry"), images: img("eggs"), seller: seller(OTHER.akosua), createdAt: daysAgo(4) }),
  listing({ id: "lst-cassava-008", title: "Cassava", description: "Freshly uprooted cassava, good for gari and fufu.", pricePerUnit: 4.5, quantity: 2000, quantityAvailable: 1500, unit: "kg", location: "Central", category: cat("cat-tuber"), images: img("cassava"), seller: seller(OTHER.akosua), negotiable: true, minimumOrderQty: 100, createdAt: daysAgo(6) }),
  listing({ id: "lst-onion-00009", title: "Red Onions", description: "Dry red onions from the north.", pricePerUnit: 650, quantity: 40, quantityAvailable: 33, unit: "bag", location: "Upper East", category: cat("cat-veg"), images: img("onion"), seller: seller(OTHER.yaw), createdAt: daysAgo(7) }),
  listing({ id: "lst-pepper-0010", title: "Green Pepper", description: "Crisp green bell peppers.", pricePerUnit: 18, quantity: 300, quantityAvailable: 260, unit: "kg", location: "Volta", category: cat("cat-veg"), images: img("pepper"), seller: seller(OTHER.abena), createdAt: daysAgo(8) }),
  listing({ id: "lst-mango-00011", title: "Keitt Mangoes", description: "Juicy export-grade mangoes.", pricePerUnit: 8, quantity: 600, quantityAvailable: 540, unit: "piece", location: "Bono East", category: cat("cat-fruit"), images: img("mango"), seller: seller(OTHER.abena), createdAt: daysAgo(10) }),
  listing({ id: "lst-cocoyam-012", title: "Cocoyam", description: "Fresh cocoyam corms.", pricePerUnit: 6, quantity: 500, quantityAvailable: 0, unit: "kg", location: "Ashanti", category: cat("cat-tuber"), images: img("cocoyam"), seller: seller(K), createdAt: daysAgo(20) }),
];
export const listingById = (id) => LISTINGS.find((l) => l.id === id);

// The cart shows `listing.category` as text, so pass the name.
const cartListing = (id) => {
  const l = listingById(id);
  return { ...l, category: l.category.name };
};

// ── Cart ───────────────────────────────────────────────────────────────────
export const CART = {
  items: [
    { listingId: "lst-tomato-0001", quantity: 2, listing: cartListing("lst-tomato-0001") },
    { listingId: "lst-eggs-000007", quantity: 3, listing: cartListing("lst-eggs-000007") },
    { listingId: "lst-rice-000006", quantity: 2, listing: cartListing("lst-rice-000006") },
  ],
};

// ── Orders ─────────────────────────────────────────────────────────────────
const orderItem = (lid, qty) => {
  const l = listingById(lid);
  return { id: `itm-${lid}`, listing: l, quantityOrdered: qty, unitPriceAtOrder: l.pricePerUnit, totalPrice: l.pricePerUnit * qty };
};
const order = (o) => {
  const total = o.items.reduce((s, i) => s + i.totalPrice, 0);
  return { totalPrice: Math.round(total * 1.05 * 100) / 100, ...o };
};

export const ORDERS = [
  order({ id: "ord-7f3a91c2b4e8a101", status: "PENDING", createdAt: daysAgo(0, 3), paymentMethod: "CASH_ON_DELIVERY", deliveryAddress: "14 Ring Road East, Osu, Accra", notes: "Please call before delivery.", buyer: OTHER.kojo, seller: seller(K), items: [orderItem("lst-tomato-0001", 4)] }),
  order({ id: "ord-2c88d04e9a1fb202", status: "CONFIRMED", createdAt: daysAgo(1), paymentMethod: "PAY_ONLINE", paymentStatus: "SUCCESS", deliveryAddress: "7 Liberation Rd, Airport Residential, Accra", buyer: USERS.BUYER, seller: seller(K), items: [orderItem("lst-maize-00002", 6)] }),
  order({ id: "ord-91b0ee7d3c55c303", status: "DISPATCHED", createdAt: daysAgo(3), paymentMethod: "CASH_ON_DELIVERY", deliveryAddress: "Kotokuraba Market, Cape Coast", buyer: OTHER.esi, seller: seller(K), items: [orderItem("lst-yam-0000003", 40), orderItem("lst-plantain-04", 10)] }),
  order({ id: "ord-4d21aa90f6e7d404", status: "DELIVERED", createdAt: daysAgo(6), paymentMethod: "PAY_ONLINE", paymentStatus: "SUCCESS", deliveryAddress: "7 Liberation Rd, Airport Residential, Accra", buyer: USERS.BUYER, seller: seller(K), items: [orderItem("lst-tomato-0001", 2), orderItem("lst-plantain-04", 5)] }),
  order({ id: "ord-b7c6e2f18d90e505", status: "CANCELLED", createdAt: daysAgo(12), paymentMethod: "CASH_ON_DELIVERY", deliveryAddress: "Adum, Kumasi", buyer: OTHER.kojo, seller: seller(K), items: [orderItem("lst-maize-00002", 10)] }),
];

// Buyer sees orders they placed (with a mix of sellers)
export const BUYER_ORDERS = [
  order({ id: "ord-c1d2e3f4a5b6f606", status: "PENDING", createdAt: daysAgo(0, 2), paymentMethod: "CASH_ON_DELIVERY", deliveryAddress: "7 Liberation Rd, Airport Residential, Accra", notes: "Gate code 4411", buyer: USERS.BUYER, seller: OTHER.akosua, items: [orderItem("lst-eggs-000007", 3)] }),
  ORDERS[1],
  order({ id: "ord-8e7d6c5b4a39a707", status: "DISPATCHED", createdAt: daysAgo(2), paymentMethod: "PAY_ONLINE", paymentStatus: "SUCCESS", deliveryAddress: "7 Liberation Rd, Airport Residential, Accra", buyer: USERS.BUYER, seller: OTHER.yaw, items: [orderItem("lst-rice-000006", 2)] }),
  ORDERS[3],
];

// ── Barter ─────────────────────────────────────────────────────────────────
export const BARTERS = [
  { id: "brt-0001-aa11", status: "PENDING", createdAt: daysAgo(0, 5), requester: OTHER.yaw, targetListing: listingById("lst-maize-00002"), offeredListing: listingById("lst-rice-000006"), offeredQuantity: 8, message: "I can swap 8 bags of brown rice for 6 bags of your maize." },
  { id: "brt-0002-bb22", status: "PENDING", createdAt: daysAgo(1), requester: OTHER.akosua, targetListing: listingById("lst-tomato-0001"), offeredDescription: "Fresh cassava, about 400 kg", offeredQuantity: 400, message: "Cassava for tomatoes? I can deliver to Ejura." },
  { id: "brt-0003-cc33", status: "PENDING", createdAt: daysAgo(2), requester: { ...USERS.FARMER }, targetListing: listingById("lst-pineap-0005"), offeredListing: listingById("lst-plantain-04"), offeredQuantity: 15, message: "Plantain for pineapples, 15 bunches." },
  { id: "brt-0004-dd44", status: "ACCEPTED", createdAt: daysAgo(9), requester: OTHER.abena, targetListing: listingById("lst-yam-0000003"), offeredListing: listingById("lst-pepper-0010"), offeredQuantity: 50, message: "Peppers for yam." },
  { id: "brt-0005-ee55", status: "REJECTED", createdAt: daysAgo(15), requester: { ...USERS.FARMER }, targetListing: listingById("lst-onion-00009"), offeredDescription: "Maize, 3 bags", offeredQuantity: 3, message: "" },
];

// ── Messages ───────────────────────────────────────────────────────────────
export const CONVERSATIONS = (me) => [
  { id: "conv-001", otherUser: { id: OTHER.akosua.id, fullName: OTHER.akosua.fullName, profilePhotoUrl: null }, listing: { id: "lst-eggs-000007", title: "Free-range Eggs" }, lastMessage: { content: "Yes, I can deliver on Thursday morning.", sentAt: daysAgo(0, 1), senderId: OTHER.akosua.id }, unreadCount: 2 },
  { id: "conv-002", otherUser: { id: OTHER.yaw.id, fullName: OTHER.yaw.fullName, profilePhotoUrl: null }, listing: { id: "lst-rice-000006", title: "Local Brown Rice (25kg)" }, lastMessage: { content: "Thank you, payment received.", sentAt: daysAgo(1), senderId: me.id }, unreadCount: 0 },
  { id: "conv-003", otherUser: { id: K.id, fullName: K.fullName, profilePhotoUrl: null }, listing: { id: "lst-tomato-0001", title: "Fresh Tomatoes" }, lastMessage: { content: "Are the tomatoes still available?", sentAt: daysAgo(3), senderId: me.id }, unreadCount: 0 },
];
export const MESSAGES = (me) => [
  { id: "m1", content: "Hello, I'd like 3 crates of eggs. Can you deliver to Airport Residential?", sentAt: daysAgo(0, 4), senderId: me.id },
  { id: "m2", content: "Good afternoon! Yes, I deliver to Accra twice a week.", sentAt: daysAgo(0, 3), senderId: OTHER.akosua.id },
  { id: "m3", content: "Great. When is the next delivery?", sentAt: daysAgo(0, 2), senderId: me.id },
  { id: "m4", content: "Yes, I can deliver on Thursday morning.", sentAt: daysAgo(0, 1), senderId: OTHER.akosua.id },
];

// ── Notifications ──────────────────────────────────────────────────────────
export const NOTIFICATIONS = [
  { id: "n1", type: "ORDER", title: "New order received", message: "Kojo Antwi ordered 4 crates of Fresh Tomatoes.", isRead: false, createdAt: daysAgo(0, 3) },
  { id: "n2", type: "BARTER", title: "New barter proposal", message: "Yaw Adjei offered brown rice for your maize.", isRead: false, createdAt: daysAgo(0, 5) },
  { id: "n3", type: "NEGOTIATION", title: "New price offer", message: "A buyer offered GH₵420 per crate for Fresh Tomatoes.", isRead: false, createdAt: daysAgo(1) },
  { id: "n4", type: "REVIEW", title: "You received a review", message: "Ama Owusu rated you 5 stars.", isRead: true, createdAt: daysAgo(4) },
];

// ── Reviews & disputes ─────────────────────────────────────────────────────
export const REVIEWS = [
  { id: "rv1", rating: 5, comment: "Tomatoes arrived fresh and well packed. Will buy again.", createdAt: daysAgo(4), reviewer: { fullName: USERS.BUYER.fullName }, reviewedUser: { fullName: K.fullName } },
  { id: "rv2", rating: 4, comment: "Good quality rice, delivery was a day late.", createdAt: daysAgo(20), reviewer: { fullName: USERS.BUYER.fullName }, reviewedUser: { fullName: OTHER.yaw.fullName } },
];
export const DISPUTES = [
  { id: "dsp-1a2b3c4d5e6f7a01", orderId: "ord-4d21aa90f6e7d404", order: { id: "ord-4d21aa90f6e7d404" }, reason: "Some plantain bunches were overripe", details: "2 of the 5 bunches were soft and could not be sold.", status: "UNDER_REVIEW", createdAt: daysAgo(4), raisedBy: { fullName: USERS.BUYER.fullName, email: USERS.BUYER.email } },
  { id: "dsp-9f8e7d6c5b4a3b02", orderId: "ord-91b0ee7d3c55c303", order: { id: "ord-91b0ee7d3c55c303" }, reason: "Short delivery", details: "Received 36 yam tubers instead of 40.", status: "OPEN", createdAt: daysAgo(1), raisedBy: { fullName: OTHER.esi.fullName, email: OTHER.esi.email } },
  { id: "dsp-5e5e5e5e5e5e5c03", orderId: "ord-2c88d04e9a1fb202", order: { id: "ord-2c88d04e9a1fb202" }, reason: "Wrong bag weight", details: "Bags weighed 45kg, not 50kg.", status: "RESOLVED", createdAt: daysAgo(18), raisedBy: { fullName: OTHER.kojo.fullName, email: OTHER.kojo.email } },
];

// ── Agent ──────────────────────────────────────────────────────────────────
export const MY_FARMERS = [
  { id: OTHER.akosua.id, fullName: OTHER.akosua.fullName, region: "Eastern", status: "verified", createdAt: daysAgo(90), lastActivity: "2 hours ago", totalCommission: "₵1,240.00" },
  { id: "usr-farmer-nana10", fullName: "Nana Ofori", region: "Eastern", status: "verified", createdAt: daysAgo(60), lastActivity: "Yesterday", totalCommission: "₵860.50" },
  { id: "usr-farmer-adwoa1", fullName: "Adwoa Sarpong", region: "Eastern", status: "processing", createdAt: daysAgo(12), lastActivity: "3 days ago", totalCommission: "₵120.00" },
  { id: "usr-farmer-kwesi1", fullName: "Kwesi Appiah", region: "Eastern", status: "pending", createdAt: daysAgo(2), lastActivity: "Recently active", totalCommission: "₵0.00" },
];
export const AGENT_REQUESTS = [
  { id: "req-001", status: "PENDING", createdAt: daysAgo(0, 6), farmer: { fullName: "Yaa Asantewaa", email: "yaa.a@example.com", region: "Eastern" } },
  { id: "req-002", status: "PENDING", createdAt: daysAgo(1), farmer: { fullName: "Kwabena Owusu", email: "kwabena.o@example.com", region: "Eastern" } },
  { id: "req-003", status: "ACCEPTED", createdAt: daysAgo(12), farmer: { fullName: "Adwoa Sarpong", email: "adwoa.s@example.com", region: "Eastern" } },
];
export const AGENTS = [
  { id: "agt-001", user: { fullName: "Kofi Boateng", email: USERS.AGENT.email }, assignedRegion: "Eastern", ratingAvg: 4.8, totalOrdersHandled: 132, commissionRate: 5 },
  { id: "agt-002", user: { fullName: "Afua Kyei", email: "afua.kyei@example.com" }, assignedRegion: "Ashanti", ratingAvg: 4.6, totalOrdersHandled: 87, commissionRate: 4.5 },
  { id: "agt-003", user: { fullName: "Ebo Mensah", email: "ebo.mensah@example.com" }, assignedRegion: "Ashanti", ratingAvg: 4.2, totalOrdersHandled: 41, commissionRate: 3 },
];

// ── Admin ──────────────────────────────────────────────────────────────────
export const ADMIN_USERS = [
  USERS.ADMIN, USERS.FARMER, USERS.BUYER, USERS.AGENT,
  { ...OTHER.abena, isActive: true, isVerified: true, createdAt: daysAgo(80) },
  { ...OTHER.yaw, isActive: true, isVerified: true, createdAt: daysAgo(75) },
  { ...OTHER.esi, isActive: true, isVerified: false, createdAt: daysAgo(10) },
  { ...OTHER.kojo, isActive: false, isVerified: true, createdAt: daysAgo(40) },
  { ...OTHER.akosua, isActive: true, isVerified: true, createdAt: daysAgo(95) },
];
export const KYC_PENDING = [
  { id: "usr-farmer-kwesi1", fullName: "Kwesi Appiah", email: "kwesi.appiah@example.com", phoneNumber: "+233 24 555 1111", region: "Eastern", kycStatus: "PENDING", kycSubmittedAt: daysAgo(1), nationalIdImageUrl: "http://api.mock/img/doc-id.svg", farmRegistrationImageUrl: "http://api.mock/img/doc-farm.svg", businessCertificateImageUrl: "http://api.mock/img/doc-cert.svg" },
  { id: "usr-farmer-yaaa12", fullName: "Yaa Asantewaa", email: "yaa.a@example.com", phoneNumber: "+233 24 555 2222", region: "Eastern", kycStatus: "PENDING", kycSubmittedAt: daysAgo(2), nationalIdImageUrl: "http://api.mock/img/doc-id.svg", farmRegistrationImageUrl: "http://api.mock/img/doc-farm.svg", businessCertificateImageUrl: "http://api.mock/img/doc-cert.svg" },
  { id: "usr-farmer-mawu13", fullName: "Mawuli Agbeko", email: "mawuli.a@example.com", phoneNumber: "+233 24 555 3333", region: "Volta", kycStatus: "PENDING", kycSubmittedAt: daysAgo(3), nationalIdImageUrl: "http://api.mock/img/doc-id.svg", farmRegistrationImageUrl: "http://api.mock/img/doc-farm.svg", businessCertificateImageUrl: "http://api.mock/img/doc-cert.svg" },
];
export const KYC_REVIEWED = [
  { ...USERS.FARMER, kycStatus: "APPROVED", kycSubmittedAt: daysAgo(118), kycApprovedAt: daysAgo(117), kycEmailLastStatus: true, kycEmailLastAction: "approval", kycEmailLastSentAt: daysAgo(117) },
  { id: "usr-farmer-fiifi4", fullName: "Fiifi Baidoo", email: "fiifi.b@example.com", phoneNumber: "+233 24 555 4444", region: "Central", kycStatus: "REJECTED", kycSubmittedAt: daysAgo(20), kycRejectReason: "National ID image is blurry. Please upload a clearer photo.", kycEmailLastStatus: true, kycEmailLastAction: "rejection", kycEmailLastSentAt: daysAgo(19) },
];
export const ADMIN_ORDERS = [...ORDERS, ...BUYER_ORDERS.filter((o) => !ORDERS.includes(o))];
