# PostHog Setup Report

## Integration Summary

| Item | Value |
|------|-------|
| SDK | `posthog-react-native` v4.37.2 |
| Framework | Expo ~54.0.33 / React Native 0.81.5 |
| PostHog Host | configured via `EXPO_PUBLIC_POSTHOG_HOST` env var |
| Project Token | configured via `EXPO_PUBLIC_POSTHOG_PROJECT_TOKEN` env var |
| Autocapture | touches enabled, screens disabled |
| User identification | on login and signup |

## Files Modified

| File | Change |
|------|--------|
| `app.config.js` | Created — extends `app.json` with PostHog env vars |
| `src/config/posthog.ts` | Created — PostHog singleton client |
| `App.tsx` | Added `PostHogProvider` inside `NavigationContainer` |
| `src/screens/auth/LoginScreen/index.tsx` | `posthog.identify()` + `user_logged_in` |
| `src/screens/auth/RegisterScreen/index.tsx` | `posthog.identify()` + `user_signed_up` |
| `src/screens/profileScreen/profile.tsx` | `user_logged_out` + `posthog.reset()` |
| `src/screens/productScreen/productDetailOne/index.tsx` | `product_viewed`, `product_added_to_cart`, `product_added_to_wishlist` |
| `src/screens/checkOut/index.tsx` | `checkout_started`, `payment_initiated`, `order_completed`, `payment_failed` |

## Events Tracked

| Event | Location | Properties |
|-------|----------|------------|
| `user_logged_in` | LoginScreen | — |
| `user_signed_up` | RegisterScreen | — |
| `user_logged_out` | ProfileScreen | — |
| `product_viewed` | ProductDetailOne | `product_sku`, `product_name`, `product_category`, `product_brand`, `product_price` |
| `product_added_to_cart` | ProductDetailOne | `product_sku`, `product_name`, `product_category`, `product_brand`, `product_price` |
| `product_added_to_wishlist` | ProductDetailOne | `product_sku`, `product_name`, `product_category`, `product_brand`, `product_price` |
| `checkout_started` | CheckOut | `total_items`, `subtotal` |
| `payment_initiated` | CheckOut | `payment_method`, `amount`, `total_items` |
| `order_completed` | CheckOut | `order_id`, `payment_method`, `delivery_method`, `total`, `total_items` |
| `payment_failed` | CheckOut | `payment_method`, `error_description`, `total` |

## User Identification

User traits are set via `posthog.identify()` and never passed to `posthog.capture()`. PostHog automatically attributes subsequent events to the identified user.

- On login: identify is called with user traits and `$set_once: { first_login_date }`
- On signup: identify is called with user traits and `$set_once: { signup_date }`
- On logout: `posthog.reset()` clears the current user

## PostHog Dashboard

**Analytics basics** — https://us.posthog.com/project/341847/dashboard/1359646

### Insights

| Insight | URL |
|---------|-----|
| Purchase Conversion Funnel | https://us.posthog.com/project/341847/insights/LbyjK0sP |
| Daily Active Users (Logins, Sign Ups, Logouts) | https://us.posthog.com/project/341847/insights/upB3F8Sv |
| Orders vs Payment Failures | https://us.posthog.com/project/341847/insights/HsBN7UMe |
| Product Engagement (Views, Cart, Wishlist) | https://us.posthog.com/project/341847/insights/d6fEfsjv |

## Environment Variables

Set in `.env`:

```
POSTHOG_PROJECT_TOKEN=<your token>
POSTHOG_HOST=<your host>
```

These are injected at build time via `app.config.js` → `Constants.expoConfig.extra`.
