const ORDER_STATUS_FLOW = [
  "Order Confirmed",
  "Preparing",
  "On the Way",
  "Delivered",
];

function getApiBaseUrl() {
  const base = import.meta.env.BASE_URL || "/";
  return `${base.endsWith("/") ? base : `${base}/`}api`;
}

/**
 * Performs a fetch request with HTTP status validation and clean error messaging.
 */
async function fetchJson(endpoint, { signal, ...options } = {}) {
  const response = await fetch(`${getApiBaseUrl()}/${endpoint}`, {
    headers: { Accept: "application/json", ...options.headers },
    signal,
    ...options,
  });

  if (!response.ok) {
    const error = new Error(`Request failed for ${endpoint} (HTTP ${response.status})`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

/**
 * Fetches campus restaurants and their menu items in parallel.
 */
export async function fetchRestaurantsWithMenus({ signal } = {}) {
  const [restaurants, menuItems] = await Promise.all([
    fetchJson("restaurants.json", { signal }),
    fetchJson("menu.json", { signal }),
  ]);

  return { restaurants, menuItems };
}

/**
 * Fetches a single restaurant and its menu items by restaurant ID.
 */
export async function fetchMenuByRestaurant(restaurantId, { signal } = {}) {
  const { restaurants, menuItems } = await fetchRestaurantsWithMenus({ signal });
  const restaurant = restaurants.find((item) => item.id === restaurantId) || null;
  const items = menuItems.filter((item) => item.restaurantId === restaurantId);

  return { restaurant, items };
}

/**
 * Fetches active campus promotional offers.
 */
export async function fetchOffers({ signal } = {}) {
  return fetchJson("offers.json", { signal });
}

/**
 * Simulates an asynchronous order submission REST workflow with cancellation support.
 */
export async function submitOrder(orderPayload, { signal } = {}) {
  if (!orderPayload?.items?.length) {
    throw new Error("Cannot submit an empty order");
  }

  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 450);
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer);
        reject(new DOMException("Order request aborted", "AbortError"));
        return;
      }
      signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          reject(new DOMException("Order request aborted", "AbortError"));
        },
        { once: true }
      );
    }
  });

  return {
    ...orderPayload,
    id: `HC${Date.now()}`,
    status: ORDER_STATUS_FLOW[0],
    date: new Date().toLocaleString(),
  };
}

/**
 * Advances active orders along the delivery lifecycle asynchronously.
 */
export async function refreshOrderStatuses(orders, { signal } = {}) {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 350);
    if (signal) {
      signal.addEventListener(
        "abort",
        () => {
          clearTimeout(timer);
          reject(new DOMException("Status refresh aborted", "AbortError"));
        },
        { once: true }
      );
    }
  });

  return orders.map((order) => {
    const idx = ORDER_STATUS_FLOW.indexOf(order.status);
    if (idx === -1) return { ...order, status: ORDER_STATUS_FLOW[1] };
    if (idx < ORDER_STATUS_FLOW.length - 1) {
      return { ...order, status: ORDER_STATUS_FLOW[idx + 1] };
    }
    return order;
  });
}

export { ORDER_STATUS_FLOW };
