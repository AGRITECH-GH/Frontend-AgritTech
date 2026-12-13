# Backend changes needed

Changes the backend (`backend_agritech-gh`) needs, found while refactoring the
frontend pages. Each was checked against the backend code at commit `31f4eb6`.
Paths are relative to the backend repository.

Where the frontend works around a problem today, the **Frontend today** line
says how, so the workaround can be removed once the backend is fixed.

## Security and privacy

### 1. Anyone can list other sellers' paused and expired listings

- **Where:** `getAllListings` in `src/controllers/listingController.js`
- **Problem:** the public `GET /api/listings` limits results to `ACTIVE`, then
  replaces that with any `?status=` the caller sends. `?status=PAUSED` returns
  every seller's drafts and paused listings, and `?status=EXPIRED` the expired ones.
- **Change:** accept `status` only together with `mine=true` or the caller's own
  `ownerId`. For everyone else, always filter to `ACTIVE`.

### 2. A listing's page exposes the seller's email and unpublished listings

- **Where:** `getListingById` in `src/controllers/listingController.js`, route
  `GET /api/listings/:id` (no authentication)
- **Problem:**
  - The response includes `seller.email`, so anyone can collect sellers' emails.
  - The listing is returned whatever its status, so a draft or paused listing
    can be opened by anyone who has its link.
- **Change:**
  - Drop `email` from the seller fields.
  - Return 404 for a listing that isn't `ACTIVE`, unless the caller is its
    seller or an admin. This route then needs optional authentication.
- **Frontend today:** the details page hides the email. When a visitor who isn't
  the seller opens an unpublished listing, it shows "This listing isn't
  available right now."

### 3. Any role can create a barter proposal

- **Where:** `POST /api/barter` in `src/routes/barterRoutes.js`
- **Problem:** the route only checks that the caller is signed in, so buyers,
  agents and admins can create barter proposals.
- **Change:** add `authorize("FARMER")` to the create route.
- **Frontend today:** only farmers (and guests, who are sent to log in) see
  "Propose barter".

## Correctness

### 4. Adding an item already in the cart replaces its quantity

- **Where:** `addToCart` in `src/controllers/cartController.js`
- **Problem:** the upsert's `update` sets `quantity` to the new amount. Adding
  5 kg and then 3 kg of the same listing leaves 3 kg in the cart, not 8 kg.
- **Change:** either add to the existing quantity with
  `{ increment: parseFloat(quantity) }` and check the total against the stock,
  or add a separate "set quantity" endpoint and keep add as add.

### 5. Sold-out listings stay active

- **Where:** `createOrder` in `src/controllers/orderController.js`
- **Problem:** placing an order lowers `quantityAvailable`, but a listing that
  reaches 0 stays `ACTIVE`. It keeps appearing in the marketplace.
- **Change:** set the listing to `SOLD` when its stock reaches 0, in the same
  transaction that lowers it. Also decide whether a seller restocking it should
  make it `ACTIVE` again.
- **Frontend today:** marketplace cards show "Sold out" when the stock is 0.

### 6. The wrong KYC file type returns "Internal server error"

- **Where:** `createFileFilter` in `src/middleware/upload.js`, and the global
  error handler in `src/app.js`
- **Problem:** the file filter rejects a wrong file type with a plain `Error`.
  The global handler only recognises `LIMIT_FILE_SIZE`, so this becomes
  `500 Internal server error`.
- **Change:** in the error handler, answer the file filter's error with 400 and
  its message ("Only JPG, PNG, WEBP, and PDF files are allowed"). Do the same for
  multer's other errors.
- **Frontend today:** sign-up checks the type and size (10 MB) before uploading.

### 7. KYC decision responses leave out most of the farmer's record

- **Where:** `approveKYC`, `rejectKYC` and the resend-email handler in
  `src/controllers/adminController.js`
- **Problem:** the response selects only the KYC fields. The farmer's phone,
  region, submission date and document URLs are missing.
- **Change:** return the same fields as the KYC list endpoint.
- **Frontend today:** the admin KYC page merges the reply into the record it
  already has.

### 8. Hidden categories and subcategories can't be managed

- **Where:** `getCategories` in `src/controllers/adminController.js`. Both
  `GET /api/categories` and `GET /api/admin/categories` use it.
- **Problem:** it returns only active, top-level categories, with active
  subcategories nested inside them.
  - An admin who hides a category (`isActive: false`) loses it from the admin
    list, so it can't be shown again.
  - Subcategories arrive nested with only their id, name, description and
    icon, without `isActive` or `parentId`. The admin page now lists and edits
    them from that, but can't tell whether one is hidden.
- **Change:** give the admin route its own handler. It should return every
  category, hidden ones and subcategories included, each with `parentId`,
  `isActive` and a count of its listings. Keep the public route as it is.

### 9. Editing a category ignores the parent and can't clear fields

- **Where:** `updateCategory` in `src/controllers/adminController.js`
- **Problem:**
  - `parentId` is never read, so a category can't be moved under another one.
  - `description` and `iconUrl` are only saved when they are non-empty, so
    clearing either field does nothing, even though the request reports success.
- **Change:** read `parentId`, and check it exists and isn't the category itself
  or one of its subcategories. Save `null` when `description` or `iconUrl` is
  sent as `null` or `""`.

### 10. A duplicate category name returns "Internal server error"

- **Where:** `createCategory` and `updateCategory` in
  `src/controllers/adminController.js`
- **Problem:** category names are unique in the database. A duplicate name
  throws Prisma's `P2002`, and an unknown `parentId` a foreign-key error. Both
  become `500 Internal server error`.
- **Change:** answer `P2002` with 409 "A category with this name already exists",
  and an unknown parent with 400.

### 11. Filtering by a category leaves out its subcategories' listings

- **Where:** `getAllListings` in `src/controllers/listingController.js`
  (`filters.categoryId = category.trim()`)
- **Problem:** the filter matches `categoryId` exactly. Sellers can now list
  under a subcategory, so a buyer who picks "Vegetables" in the marketplace
  won't see listings filed under "Vegetables › Leafy greens".
- **Change:** when the category has subcategories, match the category and all
  of them: `categoryId: { in: [id, ...childIds] }`.
- **Frontend today:** the filter offers subcategories as their own options,
  and the category chips above the results offer the top-level categories.

### 12. Sellers can move an order backwards or bring back a cancelled one

- **Where:** `updateOrderStatus` in `src/controllers/orderController.js`
- **Problem:** a seller may set any of CONFIRMED, DISPATCHED, DELIVERED or
  CANCELLED whatever the current status. A delivered order can go back to
  CONFIRMED, and a cancelled order can be revived. Cancelling puts the stock
  back, and reviving doesn't take it out again, so stock is counted twice.
- **Change:** only allow forward moves: PENDING → CONFIRMED or CANCELLED,
  CONFIRMED → DISPATCHED or CANCELLED, DISPATCHED → DELIVERED. Refuse
  anything else with 400, naming the moves allowed from the current status.
- **Frontend today:** the orders page only offers forward moves.

### 13. One order mixes several sellers, and any of them can change it all

- **Where:** `placeOrder` and `updateOrderStatus` in
  `src/controllers/orderController.js`
- **Problem:** checkout makes a single order from the whole cart. When the
  cart has items from several farmers:
  - each farmer receives every item, the other farmers' included, and the
    full total (`getMyOrders` includes all items);
  - any one of them can confirm, dispatch or cancel the whole order, and a
    cancel puts every farmer's stock back.
- **Change:** split checkout into one order per seller (simplest), or give
  each order item its own status that only its seller can change. Either
  way, `getMyOrders` for a farmer should only return that farmer's items.
  Payments (Paystack) then need to cover several orders, or a parent order.
- **Frontend today:** a farmer sees only their own items and subtotal, with
  a note that the order has other sellers and that changing its status
  changes it for them too. Cancelling says it cancels the whole order.

### 14. A payment checked a second time doesn't say it succeeded

- **Where:** `verifyPayment` in `src/controllers/paymentController.js`
- **Problem:** when the payment was already verified, the reply is
  `{ message: "Payment already verified", payment }` with no `status`, while a
  first check returns `status: "SUCCESS"`. Clients that look for the status
  report a paid order as failed.
- **Change:** add `status: "SUCCESS"` (or the payment's own status) to the
  "already verified" reply.
- **Frontend today:** treats "already verified" as paid.

### 15. A conversation's first page holds its oldest messages

- **Where:** `getMessages` in `src/controllers/messageController.js`
- **Problem:** messages are sorted oldest first (`sentAt asc`) and paged from
  there, so `page=1` is the start of the conversation. A client that asks for
  the first page never sees anything after the 30th message, including what
  it has just sent.
- **Change:** sort newest first and return each page oldest-to-newest for
  display, or accept a `before=<messageId or time>` cursor that returns the
  messages just before it. Either way the newest messages should be one
  request away.
- **Frontend today:** asks for page 1 to learn the total, then for the last
  page (and the one before it when the last page is short). "Load earlier
  messages" walks back a page at a time. New messages are checked for by
  asking for the page the newest one was on.

### 16. Barter photos can't be uploaded

- **Where:** `src/routes/barterRoutes.js`
- **Problem:** `uploadBarterImages` exists in `barterController.js` but no
  route points to it, so `POST /api/barter/:id/images` returns 404. The
  proposal is created first, so the photos are lost.
- **Change:** register the route (with the upload middleware the controller
  expects) for the requester only.
- **Frontend today:** the barter form doesn't offer photos, since every
  upload would fail. Once the route exists, bring back the photo field and
  upload from commit 647faf9 (`OfferPhotosField`, `useOfferPhotos`), which
  uploads after the proposal is created and says so if the photos fail.

### 17. Unpaid online orders keep their stock

- **Where:** `createOrder` in `src/controllers/orderController.js` and
  `initializePayment` in `src/controllers/paymentController.js`
- **Problem:** placing an order takes the stock and empties the cart before
  any payment starts. When the buyer never pays (Paystack won't start, they
  close the page, or the payment fails), the order stays PENDING with the
  stock taken, and nothing ever releases it.
- **Change:** cancel online orders that have no successful payment after a
  set time (for example 24 hours) and put their stock back, or take the stock
  only once the payment succeeds.
- **Frontend today:** when the payment can't start, checkout opens the new
  order and says so; unpaid online orders have a **Pay now** button.

## Missing features

### 18. Sorting the listings

- **Where:** `getAllListings` in `src/controllers/listingController.js`
- **Problem:** results are always ordered newest first (`createdAt desc`), so
  the marketplace can only sort the 12 listings on the page in view by price.
- **Change:** accept `sort=newest|price-asc|price-desc`, mapped to an `orderBy`
  on `createdAt` or `pricePerUnit`. Ignore unknown values.
- **Frontend today:** the price sorts say "(this page)" when there is more than
  one page. Once the backend sorts, send `sort` (it is already in the
  marketplace's address) and drop that label.

### 19. Ordering only the cart items the buyer ticked

- **Where:** `validateCart` in `src/controllers/cartController.js` and
  `createOrder` in `src/controllers/orderController.js`
- **Problem:** both work on the whole cart. The cart page lets buyers untick
  items, but cannot leave them out of the order.
- **Change:** accept an optional list of cart item ids in both. When it is
  present, validate and order only those items, and leave the rest in the cart.
- **Frontend today:** when items are unticked, the cart page warns that
  checkout orders every item and asks the buyer to remove the ones they don't
  want. Checkout lists the whole cart.

### 20. Commission and payouts for field agents

- **Where:** `src/routes/agentRoutes.js`
- **Problem:** there is no endpoint for an agent's earned commission or payouts,
  so the agent dashboard's commission and payout cards can't show real figures.
- **Change:** add an endpoint for the signed-in agent that returns their earned
  commission and payout history. This first needs a decision on how commission
  is worked out from the orders of the farmers they manage.

### 21. Inventory value over time

- **Problem:** the farmer's inventory value has no history, so the Inventory
  page can't show a trend (the "+2.5%" it used to show was made up).
- **Change (optional):** store periodic snapshots of each farmer's inventory
  value, and expose them for the trend.

### 22. Telling drafts apart from paused listings

- **Where:** the `ListingStatus` enum in `prisma/schema.prisma`
- **Problem:** saving a draft and pausing a published listing both store
  `PAUSED`, so the frontend calls them all drafts.
- **Change (optional):** add a `DRAFT` status if "never published" and
  "taken down for now" should be shown differently.

### 23. Admins can only see active listings

- **Where:** `src/routes/adminRoutes.js` (no listings endpoint today)
- **Problem:** the admin listings page has to use the public
  `GET /api/listings`, which returns only `ACTIVE` listings and only the
  seller's id and name. Admins can't see paused, sold or expired listings, and
  can't see the seller's email.
- **Change:** add `GET /api/admin/listings`, admin only, with the same filters
  and pagination as the public endpoint plus `status` (any status, or all), and
  include the seller's email. Keep item 1's restriction on the public endpoint.
- **Frontend today:** the page is called "Active Listings" and says it shows
  what buyers can see. The seller's email appears whenever a listing carries
  one. Once the endpoint exists, add a status filter and column and rename the
  page "All Listings".

### 24. Admins can't moderate listings

- **Where:** `src/routes/adminRoutes.js`, `src/routes/listingRoutes.js`
- **Problem:** only the seller (FARMER or AGENT) can update or delete a
  listing. An admin who finds a fraudulent or wrong listing can't take it down.
- **Change:** add admin actions to pause and to remove a listing, ideally with
  a reason that is recorded and sent to the seller.

### 25. Realtime messages in the browser

- **Where:** `src/config/pusher.js`; the frontend's `pusher-js` is installed
  but unused
- **Problem:** `sendMessage` already pushes a `new-message` event to
  `private-user-<id>`, but private channels need an auth endpoint, and there
  is none, so the browser can't subscribe. The Messages page checks for new
  messages every 5 seconds and the conversation list every 10.
- **Change:** add `POST /api/pusher/auth` that authorises a signed-in user for
  their own `private-user-<id>` channel only. The frontend can then subscribe
  and drop the polling.

### 26. Barter proposals leave out the items' details

- **Where:** `getMyBarterRequests` in `src/controllers/barterController.js`
- **Problem:** both listings come back with only `id` and `title`, and the
  requester with only `id` and `fullName`. The page can't show the items'
  photos, units, quantities or location, or the other farmer's photo, and
  the barter's own uploaded `images` aren't included either.
- **Change:** include each listing's `unit`, `quantityAvailable`, `location`
  and primary image, the barter's `images`, and both people's
  `profilePhotoUrl`.
- **Frontend today:** shows a plain placeholder instead of photos and leaves
  the unit off amounts it can't name.

### 27. Barter offers aren't checked

- **Where:** `createBarterRequest` in `src/controllers/barterController.js`
- **Problem:** the offered listing only has to belong to the requester: it
  can be paused, sold or expired. `offeredQuantity` is parsed but never
  checked, so it can be zero, negative or more than the listing holds. The
  same farmer can also send any number of pending requests for the same
  listing.
- **Change:** require the offered listing to be `ACTIVE`; reject a quantity
  that isn't a positive number or exceeds its `quantityAvailable`; answer 409
  when the requester already has a pending request for the target listing.
- **Frontend today:** offers only active listings, caps the amount at what
  the listing holds, and shows "You already have an open offer for this
  listing." for a 409.

### 28. Listing updates ignore zero and empty values

- **Where:** `updateListing` in `src/controllers/listingController.js`
- **Problem:** fields are only written when they're truthy
  (`...(quantityAvailable && {...})`), so a farmer can't set stock to 0 or
  clear a description: the request succeeds and nothing changes.
  `minimumOrderQty` must be a positive number when sent, so it can't be
  cleared either (0 and `null` answer 400 "Invalid minimum order
  quantity"). The check that the minimum isn't above the stock only runs
  when `quantity` is sent, never against `quantityAvailable`.
- **Change:** write a field whenever it's present (`!== undefined`), allow
  `quantityAvailable: 0` and an empty description, accept `null` to clear
  `minimumOrderQty`, and compare the minimum against the stock that will
  result from the update.
- **Frontend today:** the product editor refuses stock of 0 ("Switch off
  Published to hide it from buyers instead"), refuses removing a
  description, sends the minimum only when it's set, and checks the
  minimum against the stock itself.

### 29. Every photo upload becomes the main photo

- **Where:** `uploadListingImages` in `src/controllers/listingController.js`
- **Problem:** each upload marks its first file `isPrimary` and numbers
  `sortOrder` from 0 again, so a listing that already has photos ends up
  with several main photos and clashing orders. Nothing caps the total, so
  repeated uploads can add any number of photos.
- **Change:** only make a photo primary when the listing has none, continue
  `sortOrder` after the existing photos, and refuse an upload that would
  take the listing past 5 photos.
- **Frontend today:** the product editor shows the current photos and only
  lets the farmer add up to 5 in total.

### 30. Public profiles show unpublished listings

- **Where:** `getPublicUserProfile` and `getUserStats` in
  `src/controllers/userController.js`
- **Problem:** the portfolio is the seller's 12 newest listings whatever
  their status, so anyone can see drafts, paused and sold-out listings, and
  `totalListings` counts them too. A seller with many old listings can show
  none that are for sale, because only the newest 12 are sent.
- **Change:** send only `ACTIVE` listings with stock, count those for
  `totalListings`, and page the portfolio like the reviews.
- **Frontend today:** shows and counts only active listings with stock from
  what's sent, and notes they're from the seller's newest listings when 12
  came back.

### 31. Order lists leave out the payment status

- **Where:** `getMyOrders` in `src/controllers/orderController.js`
- **Problem:** the orders are sent with their items and buyer but not their
  `payment`, so a farmer's ledger can't tell a paid order from an unpaid one.
  "Total Sales" can only count delivered and dispatched orders, and "Pending
  Payments" only counts pending orders: a confirmed order whose online
  payment failed or is still waiting looks paid.
- **Change:** add `payment: { select: { status: true, method: true, paidAt: true } }`
  to the `include`.
- **Frontend today:** the ledger already reads `payment.status` and uses it
  as soon as it arrives; until then it judges by the order status alone.
  It also counts only the farmer's own items in a shared basket, from
  `items[].listing.seller.id`, which is already sent.

### 32. Admin stats have no revenue and count every listing

- **Where:** `getDashboardStats` in `src/controllers/adminController.js`
- **Problem:** the stats are `totalUsers`, `totalListings`, `totalOrders`
  and `totalBarterRequests`. There is no revenue figure, and
  `totalListings` counts drafts, paused and sold-out listings too, so the
  dashboard can't show "active listings" or "platform revenue".
- **Change:** add `activeListings` (status `ACTIVE`) and a revenue figure,
  e.g. the sum of successful payments, or the platform's commission on
  them once that exists.
- **Frontend today:** shows "Total Listings" from `totalListings`, and
  "Platform Revenue" as "—" with "Not available yet". It reads
  `activeListings` and `platformRevenue` as soon as they're sent.

### 33. An agent's farmers come without activity or commission

- **Where:** `getMyFarmers` in `src/controllers/agentController.js`
- **Problem:** each farmer carries `isVerified`, `isActive` and their
  listings, but nothing about when they were last active or what
  commission the agent has earned on their sales.
- **Change:** add `lastActivity` (e.g. latest listing update or order) and
  `totalCommission` per farmer, and `profilePhotoUrl` to the `select`.
- **Frontend today:** shows both as "—" with "Not available yet", and
  formats them as soon as they're sent.

### 34. An unknown order status filter crashes the admin orders list

- **Where:** `getAllOrders` in `src/controllers/adminController.js`
- **Problem:** `status` from the query goes straight into the Prisma
  `where`, so any value outside the `OrderStatus` enum (a typo, or lower
  case) returns a 500 instead of a clear error.
- **Change:** check `status` against the enum (case-insensitively) and
  reply 400 "Unknown order status" for anything else. Also return
  `totalPages: 1`, not 0, when there are no orders.
- **Frontend today:** offers only the five real statuses in a list, and
  counts at least one page whatever the reply says.

### 35. No revenue summary for the admin

- **Where:** new, e.g. `GET /api/admin/revenue`
- **Problem:** the sidebar's "Revenue Reports" page can only list orders;
  nothing totals what was sold. Pairs with #32 (admin stats lack revenue).
- **Change:** return delivered-order revenue for a date range (total, by
  month, by region, platform commission), counting only paid orders once
  #31's payment status exists.
- **Frontend today:** the page is titled "Orders" and says revenue totals
  aren't available yet; it will gain summary cards once this is sent.

### 36. Farmers can't list their payments

- **Where:** new, e.g. `GET /api/payments/mine` in `src/routes/paymentRoutes.js`
- **Problem:** there is no way for a farmer to see the payments made for
  their sales (amount, method, when it was confirmed), so the activity
  history can't show them.
- **Change:** return the payments on the farmer's orders, newest first and
  paged like orders, with the order id, amount, method, status and
  `paidAt`.
- **Frontend today:** the activity history has no "Payments" filter; it
  can add one as soon as this exists.

### 37. Barter offers aren't paged

- **Where:** `getMyBarterRequests` in `src/controllers/barterController.js`
- **Problem:** `page` and `limit` are ignored; every offer the farmer ever
  sent or received comes back at once, and the reply has no `pagination`.
- **Change:** accept `page` and `limit` (default 20), and return
  `pagination: { page, limit, total, totalPages }` like orders do. Also
  validate `status` against `BarterStatus` (it goes into Prisma raw today,
  as in #34).
- **Frontend today:** loads them all, and pages only orders.

### 38. Admin figures can't be limited to a date range

- **Where:** `getDashboardStats` in `src/controllers/adminController.js`
- **Problem:** every figure is an all-time count; there's no way to ask for
  the last 7 or 30 days, so the overview's old "Last 30 Days" button
  changed nothing.
- **Change:** accept `from` and `to` (ISO dates) and count users, listings,
  orders and (with #32) revenue created in that range, alongside the
  all-time totals.
- **Frontend today:** shows all-time figures and has no date range button;
  it can add one when this exists.

## Product decisions with a backend side

- **Tax.** Nothing in the backend charges tax: orders and Paystack use the
  items' total. The cart and checkout pages used to add 5% that was never
  charged; they now show the real total. If tax applies, it has to be added to
  `createOrder` and `validateCart` first.
- **Delivery.** Nothing in the backend prices or arranges delivery. Checkout
  no longer says delivery is free; it says delivery is arranged with the
  farmer and isn't in the total.
- **A verified email for every order.** `requireVerified` guards
  `POST /api/orders`, so cash-on-delivery orders need a verified email too,
  not only online payments. Checkout now says so before the buyer fills in
  the form. Decide whether cash orders should need it.
- **Escrow.** Nothing in the backend holds funds or goods for a barter. The
  barter page's banner claiming "digital escrow", verified users and trade
  statistics has been removed; bring it back only if escrow is built.
- **What accepting a barter does.** Accepting only changes the status: no
  stock is set aside, and other pending proposals for the same listing stay
  open, so a farmer can accept more than they have. Decide whether accepting
  should reserve the quantity and close or warn the other proposals.
- **Who sets an agent's commission.** Agents choose their own rate, from 0
  to 100, at sign-up (`register`), at role setup (`completeRoleSetup`) and on
  their agent profile (`agentController`), and farmers see it when they pick
  an agent. Nothing lets an admin set or approve it. Decide whether admins
  should set commission; then those endpoints should stop accepting it from
  agents, and the role setup page and sign-up can drop the field.
- **Reviewing listings before they go live.** Nothing reviews a listing before
  it is published. The marketplace no longer calls listings "verified". If they
  should be reviewed, that needs a review state and an admin queue.
- **Agents choosing farmers' passwords.** `registerFarmerAsAgent` takes a
  password from the agent and creates the farmer's account with it, already
  marked as verified. The agent knows the password for good, and nothing
  makes the farmer change it. The form now lets the agent show the password
  to pass it on and tells them to share it. Decide whether agents should
  send an invite link instead, or whether the farmer must set a new password
  on first sign-in.
