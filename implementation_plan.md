# FoodDash — Food Delivery Platform Implementation Plan

A production-ready food delivery platform inspired by Wolt, built by customizing the existing **car-care-platform** architecture.

---

## Architecture Overview

We replicate the **exact same patterns** from car-care-platform:

| Layer | Car-Care | FoodDash |
|-------|----------|----------|
| Backend | `car_care_admin/` (Django + Strawberry GraphQL) | `food_admin/` |
| Web Dashboard | `car_care_web/` (Next.js 14, TailwindCSS) | `food_web/` |
| Mobile | — | `food_mobile/` (React Native) |
| Shared infra | `care_mixins`, `care_dto`, `care_dto_builder`, `care_utils`, `care_assets`, `service_auth` | `food_mixins`, `food_dto`, `food_dto_builder`, `food_utils`, `food_assets`, `service_auth` |

**Key design decisions:**
- **Strawberry GraphQL** (not Apollo Server) — same as car-care
- **OAuth2 + Bearer tokens** — same auth flow
- **Builder pattern** for DTOs — same as `care_dto_builder`
- **Permission seeder** on startup — same pattern
- **Redis** added for caching & pub/sub (new)
- **JWT for mobile**, OAuth2 for web — unified via `service_auth`

---

## User Review Required

> [!IMPORTANT]
> **Authentication strategy**: The car-care-platform uses `django-oauth-toolkit` with password grant. For mobile apps, JWT is more standard. I propose supporting **both**: OAuth2 for web dashboards (existing pattern) and JWT for mobile clients. Both resolve to the same `AuthContext`. Please confirm this approach.

> [!WARNING]
> **React Native**: This plan covers the RN project setup and architecture but builds the **backend + web dashboards first** (Phases 1-5), then mobile (Phase 6). This ensures the API is stable before mobile development begins.

## Open Questions

1. **Payment provider**: Should the mock payment simulate a specific provider (M-Pesa, Stripe) or be generic?
2. **Map provider**: Google Maps or OpenStreetMap (Leaflet, as used in car-care)?
3. **Notifications**: Email-only, or also push notifications for mobile?
4. **Multi-language**: English only, or Swahili support like car-care?

---

## Project Structure

```
car-care-platform/
├── food_admin/                    # Django Backend
│   ├── food_backend/              # Settings, URLs, root schema
│   ├── food_account/              # User profiles (customer/merchant/courier/admin)
│   ├── food_uaa/                  # Roles, permissions, assigned roles
│   ├── food_restaurants/          # Restaurant model + onboarding
│   ├── food_menus/                # Menu categories & items
│   ├── food_orders/               # Order lifecycle
│   ├── food_payments/             # Payment records (mock)
│   ├── food_couriers/             # Courier profiles & delivery assignments
│   ├── food_reviews/              # Ratings & reviews
│   ├── food_notifications/        # In-app notifications
│   ├── food_analytics/            # Platform analytics
│   ├── food_dto/                  # Strawberry types & inputs
│   ├── food_dto_builder/          # Builder classes
│   ├── food_mixins/               # BaseModel, BaseFilteringInput
│   ├── food_utils/                # Paginator, filters, permissions seeder
│   ├── food_assets/               # responses.json
│   ├── service_auth/              # Auth context, decorators, GraphQL context
│   ├── manage.py
│   ├── requirements.txt
│   ├── setup_seed.py
│   ├── Dockerfile
│   └── start.sh
│
├── food_web/                      # Next.js Web (Admin + Merchant)
│   ├── src/
│   │   ├── app/
│   │   │   ├── portal/
│   │   │   │   ├── login/         # Shared login
│   │   │   │   ├── admin/         # Admin dashboard pages
│   │   │   │   │   ├── dashboard/
│   │   │   │   │   ├── users/
│   │   │   │   │   ├── restaurants/
│   │   │   │   │   ├── orders/
│   │   │   │   │   ├── couriers/
│   │   │   │   │   └── analytics/
│   │   │   │   └── merchant/      # Merchant dashboard pages
│   │   │   │       ├── dashboard/
│   │   │   │       ├── menu/
│   │   │   │       ├── orders/
│   │   │   │       └── analytics/
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   ├── lib/
│   │   │   ├── graphql-client.ts
│   │   │   ├── graphql-operations.ts
│   │   │   ├── api.ts
│   │   │   ├── transforms.ts
│   │   │   └── auth-context.tsx
│   │   └── data/
│   └── package.json
│
└── food_mobile/                   # React Native (Phase 6)
    ├── src/
    │   ├── screens/
    │   ├── navigation/
    │   ├── graphql/
    │   ├── store/
    │   └── components/
    └── package.json
```

---

## Proposed Changes — Phased Execution

### Phase 1: Foundation & Infrastructure

> Sets up the project skeleton, shared modules, database models, and auth system.

---

#### [NEW] `food_admin/food_backend/settings.py`
- Copy from `care_backend/settings.py`
- Replace all `care_*` app references with `food_*` equivalents
- Add Redis config: `CACHES` using `django-redis`, `CHANNEL_LAYERS` for pub/sub
- Use PostgreSQL for both dev and prod (not SQLite)

#### [NEW] `food_admin/food_backend/schema.py`
- Same dynamic schema composition pattern
- Module list: `food_account`, `food_uaa`, `food_restaurants`, `food_menus`, `food_orders`, `food_payments`, `food_couriers`, `food_reviews`, `food_notifications`, `food_analytics`

#### [NEW] `food_admin/food_backend/urls.py`
- Same pattern: `/api/` → GraphQL, `/oauth2/access_token` → login, `/api/upload/<folder>/`

#### [NEW] `food_admin/food_mixins/models.py`
- Copy `BaseModel` exactly (primary_key, unique_id, created_at, updated_at, is_active, is_deleted)

#### [NEW] `food_admin/food_mixins/base_filtering.py`
- Copy `BaseFilteringInput` exactly

#### [NEW] `food_admin/food_dto/base.py`
- Copy `BaseChoiceEnum` exactly

#### [NEW] `food_admin/food_dto/shared_dto.py`
- Copy `ResponseObjects`, `PageObject`, `SingleResponse`, `ListResponse` exactly

#### [NEW] `food_admin/food_assets/responses.json`
- Same response codes structure, add food-specific messages (id 13+)

#### [NEW] `food_admin/service_auth/`
- Copy entire directory: `auth_context.py`, `decorators.py`, `graphql_context.py`
- Identical `login_required`, `authenticated_required` decorators

#### [NEW] `food_admin/food_utils/paginator.py`
- Copy paginator exactly

#### [NEW] `food_admin/food_utils/base_filter_utils.py`
- Copy filter utils exactly

#### [NEW] `food_admin/requirements.txt`
```
Django==5.2.12
strawberry-graphql-django==0.82.1
strawberry-graphql==0.312.2
django-oauth-toolkit==2.3.0
djangorestframework==3.16.0
django-cors-headers==4.6.0
psycopg2-binary==2.9.10
python-dotenv==1.0.1
PyJWT==2.10.1
Pillow==11.0.0
shortuuid==1.0.13
gunicorn==21.2.0
django-redis==5.4.0
channels==4.1.0
channels-redis==4.2.0
```

---

### Phase 2: Core Domain Models & Enums

#### [NEW] `food_admin/food_dto/enums.py`

```python
# User types
UserProfileType: CUSTOMER, MERCHANT, COURIER, ADMIN, SUPER_ADMIN

# Restaurant
RestaurantStatus: PENDING, ACTIVE, SUSPENDED, CLOSED
RestaurantCategory: FAST_FOOD, FINE_DINING, CAFE, BAKERY, GROCERY, PIZZA, SUSHI, INDIAN, CHINESE, LOCAL

# Menu
MenuItemStatus: AVAILABLE, UNAVAILABLE, OUT_OF_STOCK

# Order lifecycle
OrderStatus: PENDING, CONFIRMED, PREPARING, READY_FOR_PICKUP, PICKED_UP, DELIVERING, DELIVERED, CANCELLED, REFUNDED

# Payment
PaymentStatus: PENDING, COMPLETED, FAILED, REFUNDED
PaymentMethod: CASH, CARD, MOBILE_MONEY

# Courier
CourierStatus: OFFLINE, AVAILABLE, ON_DELIVERY
DeliveryStatus: ASSIGNED, ACCEPTED, PICKED_UP, DELIVERING, DELIVERED, FAILED

# Time
TimeRange: TODAY, THIS_WEEK, THIS_MONTH, THIS_YEAR
DayOfWeek: MONDAY..SUNDAY
```

---

#### [NEW] `food_admin/food_account/models.py`
- `UsersProfiles` — same pattern as car-care, with `profile_type` from new enum
- `PasswordResetToken` — identical

#### [NEW] `food_admin/food_uaa/models.py`
- `UserRoles`, `UserPermissionsGroup`, `UserPermissions`, `UserRolesPermissions`, `UsersAssignedRoles` — identical to car-care

#### [NEW] `food_admin/food_restaurants/models.py`
```python
class Restaurant(BaseModel):
    owner           = ForeignKey(User)           # merchant user
    name            = CharField(max_length=255)
    slug            = SlugField(unique=True)
    description     = TextField(blank=True)
    category        = CharField(choices=RestaurantCategory)
    status          = CharField(choices=RestaurantStatus, default=PENDING)
    logo            = CharField(max_length=600)
    cover_image     = CharField(max_length=600)
    address         = CharField(max_length=500)
    latitude        = DecimalField
    longitude       = DecimalField
    phone           = CharField
    email           = EmailField
    opening_time    = TimeField
    closing_time    = TimeField
    delivery_fee    = DecimalField
    min_order       = DecimalField
    avg_prep_time   = IntegerField             # minutes
    rating          = DecimalField(default=0)
    total_reviews   = IntegerField(default=0)
    is_featured     = BooleanField(default=False)

class RestaurantOperatingHours(BaseModel):
    restaurant = ForeignKey(Restaurant)
    day        = CharField(choices=DayOfWeek)
    open_time  = TimeField
    close_time = TimeField
    is_closed  = BooleanField(default=False)
```

#### [NEW] `food_admin/food_menus/models.py`
```python
class MenuCategory(BaseModel):
    restaurant  = ForeignKey(Restaurant)
    name        = CharField(max_length=255)
    description = TextField(blank=True)
    sort_order  = IntegerField(default=0)

class MenuItem(BaseModel):
    category    = ForeignKey(MenuCategory)
    restaurant  = ForeignKey(Restaurant)
    name        = CharField(max_length=255)
    description = TextField(blank=True)
    price       = DecimalField
    image       = CharField(max_length=600)
    status      = CharField(choices=MenuItemStatus, default=AVAILABLE)
    is_popular  = BooleanField(default=False)
    prep_time   = IntegerField              # minutes
```

#### [NEW] `food_admin/food_orders/models.py`
```python
class Order(BaseModel):
    customer        = ForeignKey(User, related_name='customer_orders')
    restaurant      = ForeignKey(Restaurant)
    status          = CharField(choices=OrderStatus, default=PENDING)
    order_number    = CharField(max_length=20, unique=True)
    subtotal        = DecimalField
    delivery_fee    = DecimalField
    total           = DecimalField
    delivery_address = CharField(max_length=500)
    delivery_lat    = DecimalField
    delivery_lng    = DecimalField
    notes           = TextField(blank=True)
    estimated_delivery = DateTimeField(null=True)

class OrderItem(BaseModel):
    order     = ForeignKey(Order, related_name='items')
    menu_item = ForeignKey(MenuItem)
    quantity  = IntegerField
    unit_price = DecimalField
    total_price = DecimalField
    notes     = CharField(max_length=500, blank=True)

class OrderStatusHistory(BaseModel):
    order     = ForeignKey(Order, related_name='status_history')
    status    = CharField(choices=OrderStatus)
    note      = TextField(blank=True)
    changed_by = ForeignKey(User, null=True)
```

#### [NEW] `food_admin/food_payments/models.py`
```python
class Payment(BaseModel):
    order            = OneToOneField(Order)
    amount           = DecimalField
    method           = CharField(choices=PaymentMethod)
    status           = CharField(choices=PaymentStatus, default=PENDING)
    transaction_id   = CharField(max_length=100, unique=True)
    paid_at          = DateTimeField(null=True)
```

#### [NEW] `food_admin/food_couriers/models.py`
```python
class CourierProfile(BaseModel):
    user            = OneToOneField(User, related_name='courier_profile')
    vehicle_type    = CharField(max_length=50)  # motorcycle, bicycle, car
    license_number  = CharField(max_length=50, blank=True)
    status          = CharField(choices=CourierStatus, default=OFFLINE)
    current_lat     = DecimalField(null=True)
    current_lng     = DecimalField(null=True)
    total_deliveries = IntegerField(default=0)
    rating          = DecimalField(default=0)

class DeliveryAssignment(BaseModel):
    order       = OneToOneField(Order, related_name='delivery')
    courier     = ForeignKey(CourierProfile, related_name='deliveries')
    status      = CharField(choices=DeliveryStatus, default=ASSIGNED)
    picked_up_at = DateTimeField(null=True)
    delivered_at = DateTimeField(null=True)
```

#### [NEW] `food_admin/food_reviews/models.py`
```python
class Review(BaseModel):
    order      = OneToOneField(Order)
    customer   = ForeignKey(User)
    restaurant = ForeignKey(Restaurant)
    rating     = IntegerField              # 1-5
    comment    = TextField(blank=True)
```

#### [NEW] `food_admin/food_notifications/models.py`
- Same pattern as car-care notifications

---

### Phase 3: DTOs, Builders, Schema & Mutations

For **each** domain app, create three files following the car-care pattern:

| App | DTO file | Builder file | schema.py (Queries) | views.py (Mutations) |
|-----|----------|-------------|---------------------|---------------------|
| food_account | `account_dto.py` | `account_builder.py` | `myProfile`, `getUsers` | `createUser`, `updateUser`, `changePassword`, etc. |
| food_uaa | `uaa_dto.py` | `uaa_builder.py` | `getRoles`, `getPermissions` | `createRole`, `assignRole`, etc. |
| food_restaurants | `restaurant_dto.py` | `restaurant_builder.py` | `getRestaurants`, `getRestaurant` | `createRestaurant`, `updateRestaurant`, `updateRestaurantStatus` |
| food_menus | `menu_dto.py` | `menu_builder.py` | `getMenuCategories`, `getMenuItems` | `createCategory`, `createMenuItem`, `updateMenuItem` |
| food_orders | `order_dto.py` | `order_builder.py` | `getOrders`, `getOrder`, `getMyOrders` | `placeOrder`, `updateOrderStatus`, `cancelOrder` |
| food_payments | `payment_dto.py` | `payment_builder.py` | `getPayments` | `processPayment`, `refundPayment` |
| food_couriers | `courier_dto.py` | `courier_builder.py` | `getCouriers`, `getAvailableCouriers` | `registerCourier`, `updateCourierStatus`, `updateCourierLocation`, `assignDelivery`, `updateDeliveryStatus` |
| food_reviews | `review_dto.py` | `review_builder.py` | `getReviews` | `createReview` |
| food_analytics | `analytics_dto.py` | — | `getDashboardStats`, `getRevenueChart`, `getOrderTrends` | — |

#### [NEW] `food_admin/food_uaa/default_permissions.py`

Permission groups for food delivery:
- **User Management**: `can_view_users`, `can_manage_users`
- **Restaurant Management**: `can_view_restaurants`, `can_manage_restaurants`
- **Menu Management**: `can_view_menus`, `can_manage_menus`
- **Order Management**: `can_view_orders`, `can_manage_orders`
- **Courier Management**: `can_view_couriers`, `can_manage_couriers`
- **Payment Management**: `can_view_payments`, `can_manage_payments`
- **Analytics**: `can_view_analytics`
- **Settings**: `can_view_settings`, `can_manage_settings`

Roles:
- `SUPER_ADMIN` — all permissions
- `MERCHANT` — restaurant, menu, own orders management
- `COURIER` — delivery-related permissions
- `CUSTOMER` — (no admin permissions, uses `authenticated_required`)

---

### Phase 4: Redis Caching Layer

#### [MODIFY] `food_admin/food_backend/settings.py`
```python
CACHES = {
    'default': {
        'BACKEND': 'django_redis.cache.RedisCache',
        'LOCATION': os.environ.get('REDIS_URL', 'redis://localhost:6379/0'),
        'OPTIONS': {'CLIENT_CLASS': 'django_redis.client.DefaultClient'},
    }
}
SESSION_ENGINE = 'django.contrib.sessions.backends.cache'
```

#### [NEW] `food_admin/food_utils/cache_utils.py`
- Cache restaurant listings (5-min TTL)
- Cache menu data per restaurant (5-min TTL)
- Invalidate on mutation
- Cache dashboard analytics (15-min TTL)

---

### Phase 5: Next.js Web Dashboards

> Same stack as car-care-web: Next.js 14, TailwindCSS, App Router, custom GraphQL client.

#### [NEW] `food_web/` — Project Setup
- Copy `package.json`, `tailwind.config.ts`, `tsconfig.json`, `next.config.mjs` from car-care-web
- Rename project to `food-web`
- Same dependencies + `recharts` for analytics charts

#### [NEW] `food_web/src/lib/graphql-client.ts`
- Identical to car-care (OAuth2 login, Bearer token, upload)

#### [NEW] `food_web/src/lib/auth-context.tsx`
- Identical pattern, adapted for food user types

#### [NEW] `food_web/src/lib/graphql-operations.ts`
- All GraphQL query/mutation strings for food domain

#### [NEW] `food_web/src/lib/api.ts`
- Facade layer calling graphqlRequest with typed responses

#### Admin Dashboard Pages:
| Route | Purpose |
|-------|---------|
| `/portal/login` | Shared login |
| `/portal/admin/dashboard` | KPIs: total orders, revenue, active restaurants, active couriers |
| `/portal/admin/users` | User CRUD with role filter |
| `/portal/admin/restaurants` | Restaurant list, approve/suspend |
| `/portal/admin/orders` | All orders with status filter |
| `/portal/admin/couriers` | Courier list, status management |
| `/portal/admin/analytics` | Charts: revenue trend, order volume, top restaurants |

#### Merchant Dashboard Pages:
| Route | Purpose |
|-------|---------|
| `/portal/merchant/dashboard` | KPIs: today's orders, revenue, avg rating |
| `/portal/merchant/menu` | Category & item CRUD |
| `/portal/merchant/orders` | Incoming orders: accept/reject/update status |
| `/portal/merchant/analytics` | Restaurant-specific charts |

---

### Phase 6: React Native Mobile App

#### Project Setup
```bash
npx -y react-native@latest init FoodMobile --directory ./food_mobile
```

#### Dependencies
- `@apollo/client` — GraphQL
- `@react-navigation/native` + stack/tabs — Navigation
- `zustand` — State management (lightweight vs Redux)
- `react-native-maps` — Map for tracking
- `react-native-mmkv` — Secure token storage

#### Screen Architecture
```
food_mobile/src/
├── navigation/
│   ├── AppNavigator.tsx        # Auth check → AuthStack or MainTabs
│   ├── AuthStack.tsx           # Login, Register
│   └── MainTabs.tsx            # Home, Search, Orders, Profile
├── screens/
│   ├── auth/LoginScreen.tsx
│   ├── auth/RegisterScreen.tsx
│   ├── home/HomeScreen.tsx           # Featured restaurants, categories
│   ├── restaurants/RestaurantListScreen.tsx
│   ├── restaurants/RestaurantDetailScreen.tsx  # Menu browsing
│   ├── cart/CartScreen.tsx
│   ├── checkout/CheckoutScreen.tsx
│   ├── orders/OrdersScreen.tsx       # Order history
│   ├── orders/OrderTrackingScreen.tsx # Real-time status
│   └── profile/ProfileScreen.tsx
├── graphql/
│   ├── client.ts               # Apollo Client setup
│   ├── queries.ts
│   └── mutations.ts
├── store/
│   ├── authStore.ts            # Zustand auth state
│   └── cartStore.ts            # Zustand cart state
└── components/
    ├── RestaurantCard.tsx
    ├── MenuItemCard.tsx
    ├── CartItem.tsx
    └── OrderStatusBadge.tsx
```

---

### Phase 7: Seed Data & Deployment

#### [NEW] `food_admin/setup_seed.py`
- Create superuser, OAuth2 app
- Seed 5 sample restaurants with menus
- Seed sample courier accounts

#### [NEW] `food_admin/Dockerfile`
- Identical to car-care pattern

#### [NEW] `food_web/Dockerfile`
- Identical to car-care-web pattern

#### [NEW] `.gitlab-ci.yml`
- CI pipeline for backend + web

---

## Verification Plan

### Automated Tests
1. **Backend**: `python manage.py test` — model creation, query/mutation tests
2. **Migrations**: `python manage.py makemigrations --check` — no pending migrations
3. **GraphQL**: Test queries via GraphiQL at `http://localhost:8001/api/`
4. **Web**: `npm run build` — ensure no TypeScript/build errors

### Manual Verification
1. Run `setup_seed.py` → login via GraphiQL → verify all queries return data
2. Web: Login as admin → verify dashboard loads with seeded data
3. Web: Login as merchant → verify menu management works
4. Mobile: Register customer → browse restaurants → place order

---

## Execution Order

| Phase | Scope | Est. Files |
|-------|-------|-----------|
| **1** | Foundation (settings, mixins, shared DTOs, auth) | ~15 files |
| **2** | Domain models + enums | ~12 files |
| **3** | DTOs, builders, schema, mutations | ~30 files |
| **4** | Redis caching | ~3 files |
| **5** | Next.js web dashboards | ~35 files |
| **6** | React Native mobile | ~25 files |
| **7** | Seed data + deployment | ~5 files |

> I recommend executing **Phases 1-3 together** (full backend), then **Phase 5** (web), then **Phase 6** (mobile).
