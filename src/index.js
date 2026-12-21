

// // --- Zone / Location IDs ---
// const ZONE_1_LOCATION = "93997629684"; // Gurgaon / NCR (reads KV key: "inventory")
// const ZONE_2_LOCATION = "93843489012"; // Bengaluru (reads KV key: "zone:93843489012")

// const PINCODE_LOCATION = {
//   // Zone 1: Gurgaon / NCR
//   "122001": ZONE_1_LOCATION,
//   "122002": ZONE_1_LOCATION,
//   "122003": ZONE_1_LOCATION,
//   "122004": ZONE_1_LOCATION,
//   "122005": ZONE_1_LOCATION,
//   "122006": ZONE_1_LOCATION,
//   "122007": ZONE_1_LOCATION,
//   "122008": ZONE_1_LOCATION,
//   "122009": ZONE_1_LOCATION,
//   "122010": ZONE_1_LOCATION,
//   "122011": ZONE_1_LOCATION,
//   "122012": ZONE_1_LOCATION,
//   "122013": ZONE_1_LOCATION,
//   "122014": ZONE_1_LOCATION,
//   "122015": ZONE_1_LOCATION,
//   "122016": ZONE_1_LOCATION,
//   "122017": ZONE_1_LOCATION,
//   "122018": ZONE_1_LOCATION,
//   "122019": ZONE_1_LOCATION,
//   "122020": ZONE_1_LOCATION,
//   "122021": ZONE_1_LOCATION,
//   "122022": ZONE_1_LOCATION,
//   "122505": ZONE_1_LOCATION,
//   "122098": ZONE_1_LOCATION,
//   "122101": ZONE_1_LOCATION,
//   "122102": ZONE_1_LOCATION,

//   // Zone 2: Bengaluru
//   "560102": ZONE_2_LOCATION,
//   // (You can add any other Bangalore pincodes here mapped to ZONE_2_LOCATION)
// };

// // --- Cutoff window config (IST, 7 AM - 10 PM) ---
// const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
// const CUTOFF_START_HOUR = 7;
// const CUTOFF_END_HOUR = 22;

// // --- Standard (non-quick) order cutoff config ---
// const STANDARD_CUTOFF_HOUR = 15; // 5 PM IST

// function getISTNow() {
//   return new Date(Date.now() + IST_OFFSET_MS);
// }

// function isWithinCutoff() {
//   const hour = getISTNow().getUTCHours();
//   return hour >= CUTOFF_START_HOUR && hour < CUTOFF_END_HOUR;
// }

// function getNextCutoffSlot() {
//   const istNow = getISTNow();
//   const daysToAdd = istNow.getUTCHours() >= CUTOFF_END_HOUR ? 1 : 0;

//   const slot = new Date(istNow);
//   slot.setUTCDate(slot.getUTCDate() + daysToAdd);
//   slot.setUTCHours(CUTOFF_START_HOUR, 0, 0, 0);

//   return new Date(slot.getTime() - IST_OFFSET_MS);
// }

// function getOutsideCutoffText() {
//   const hour = getISTNow().getUTCHours();
//   return hour >= CUTOFF_END_HOUR
//     ? "Delivery tomorrow 7 AM - 9 AM"
//     : "Delivery today 7 AM - 9 AM";
// }

// function isQuickItem(item, quickItemsSet) {
//   const variantId = item.variant_id != null ? String(item.variant_id) : null;
//   const sku = item.sku != null ? String(item.sku) : null;

//   return (
//     (variantId && quickItemsSet.has(variantId)) ||
//     (sku && quickItemsSet.has(sku))
//   );
// }

// function getStandardDeliveryDate(slaDays) {
//   const istNow = getISTNow();
//   const beforeCutoff = istNow.getUTCHours() < STANDARD_CUTOFF_HOUR;

//   let effectiveDays = beforeCutoff ? slaDays : slaDays + 1;
//   effectiveDays = Math.max(effectiveDays, 1);

//   const slot = new Date(istNow);
//   slot.setUTCDate(slot.getUTCDate() + effectiveDays);

//   return new Date(slot.getTime() - IST_OFFSET_MS);
// }

// function formatDeliveryDateText(deliveryDateUTC) {
//   const istNow = getISTNow();

//   const todayIST = new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()));
//   const tomorrowIST = new Date(todayIST);
//   tomorrowIST.setUTCDate(tomorrowIST.getUTCDate() + 1);

//   const deliveryIST = new Date(deliveryDateUTC.getTime() + IST_OFFSET_MS);
//   const deliveryDateOnlyIST = new Date(
//     Date.UTC(deliveryIST.getUTCFullYear(), deliveryIST.getUTCMonth(), deliveryIST.getUTCDate())
//   );

//   if (deliveryDateOnlyIST.getTime() === tomorrowIST.getTime()) {
//     return "Delivers tomorrow";
//   }

//   const formatted = deliveryDateUTC.toLocaleDateString("en-US", {
//     month: "short",
//     day: "numeric",
//     timeZone: "Asia/Kolkata",
//   });
//   return `Delivers by ${formatted}`;
// }

// function serializeError(e) {
//   if (e instanceof Error) {
//     return { name: e.name, message: e.message, stack: e.stack };
//   }
//   return { name: typeof e, message: String(e), stack: null };
// }

// /**
//  * Resolves which KV key to fetch based on the location.
//  * - Zone 1 (93997629684) reads "inventory"
//  * - Zone 2 (93843489012) reads "zone:93843489012"
//  * - Future locations read "zone:<locationId>"
//  */
// function getStorageKeyForLocation(locationId) {
//   if (locationId === ZONE_1_LOCATION) {
//     return "inventory";
//   }
//   return `zone:${locationId}`;
// }

// /**
//  * Reads the quick-items list for a specific zone from QUICK_ITEMS KV.
//  */
// async function getQuickItemIds(env, storageKey) {
//   if (!env || !env.QUICK_ITEMS) {
//     throw new Error("QUICK_ITEMS KV binding is not configured on this worker.");
//   }

//   const raw = await env.QUICK_ITEMS.get(storageKey);
//   let inventory;
//   try {
//     inventory = raw ? JSON.parse(raw) : {};
//   } catch (e) {
//     throw new Error(`QUICK_ITEMS KV value for "${storageKey}" is not valid JSON: ${e.message}`);
//   }

//   // Supports both array format [id1, id2] and dictionary format { [id]: qty }
//   if (Array.isArray(inventory)) {
//     return inventory.map(String);
//   }
//   return Object.entries(inventory)
//     .filter(([, qty]) => Number(qty) > 0)
//     .map(([id]) => String(id));
// }

// export default {
//   async fetch(request, env) {
//     if (request.method === "OPTIONS") {
//       return new Response(null, {
//         headers: {
//           "Access-Control-Allow-Origin": "*",
//           "Access-Control-Allow-Methods": "POST, OPTIONS",
//           "Access-Control-Allow-Headers": "Content-Type",
//         },
//       });
//     }

//     if (request.method !== "POST") {
//       return Response.json({ error: "Method not allowed" }, { status: 405 });
//     }

//     const requestUrl = new URL(request.url);
//     const debug = requestUrl.searchParams.get("debug") === "1";

//     let pincode, items = [];
//     try {
//       const body = await request.json();
//       pincode = body.pincode;
//       items = body.items || [];
//       console.log("REQUEST BODY:", JSON.stringify(body));
//     } catch (e) {
//       return Response.json({ error: "Invalid or missing JSON body" }, { status: 400 });
//     }

//     if (!pincode) {
//       return Response.json({ error: "pincode is required" }, { status: 400 });
//     }

//     const pincodeStr = String(pincode).trim();
//     // 1. Determine which zone this customer's pincode belongs to
//     const targetLocationId = PINCODE_LOCATION[pincodeStr];
//     const pincodeIsQuickZone = Boolean(targetLocationId);

//     let QUICK_ITEMS = new Set();
//     let quickItemsError = null;

//     // 2. ONLY read KV if the customer is actually in a quick zone (Saves KV quota!)
//     if (pincodeIsQuickZone) {
//       try {
//         const storageKey = getStorageKeyForLocation(targetLocationId);
//         const quickItemIds = await getQuickItemIds(env, storageKey);
//         QUICK_ITEMS = new Set(quickItemIds);
//       } catch (e) {
//         quickItemsError = serializeError(e);
//         console.log("Quick items KV read failed:", JSON.stringify(quickItemsError));
//       }
//     }

//     // 3. Fallback CSV SLA lookup for standard delivery
//     let csvRow = null;
//     try {
//       const data = await fetch(
//         "https://cdn.shopify.com/s/files/1/0778/6158/5140/files/csvjson.json"
//       ).then(r => r.json());
//       csvRow = data.find(x => String(x.pincode_city).trim() === pincodeStr) || null;
//     } catch (e) {
//       console.log("CSV fetch failed:", JSON.stringify(serializeError(e)));
//     }

//     if (!pincodeIsQuickZone && !csvRow) {
//       return Response.json({ serviceable: false });
//     }

//     const standardEdd = csvRow
//       ? (() => {
//           const deliveryDate = getStandardDeliveryDate(Number(csvRow.sla_days));
//           return {
//             deliveryTime: deliveryDate.toISOString(),
//             text: formatDeliveryDateText(deliveryDate),
//           };
//         })()
//       : null;

//     // 4. Calculate delivery time per line item against that zone's stock
//     const responseData = items.map(item => {
//       const isQuick = pincodeIsQuickZone && isQuickItem(item, QUICK_ITEMS);

//       let deliveryTime, text;

//       if (isQuick) {
//         if (isWithinCutoff()) {
//           deliveryTime = new Date(Date.now() + 60 * 60 * 1000).toISOString();
//           text = "Delivery in ⚡ 60 mins 📦";
//         } else {
//           deliveryTime = getNextCutoffSlot().toISOString();
//           text = getOutsideCutoffText();
//         }
//       } else if (standardEdd) {
//         deliveryTime = standardEdd.deliveryTime;
//         text = standardEdd.text;
//       } else {
//         const deliveryDate = getStandardDeliveryDate(3);
//         deliveryTime = deliveryDate.toISOString();
//         text = formatDeliveryDateText(deliveryDate);
//       }

//       return {
//         variant_id: item.variant_id,
//         delivery_time: deliveryTime,
//         text
//       };
//     });

//     const response = { data: responseData };

//     if (debug) {
//       response._debug = {
//         pincode: pincodeStr,
//         locationId: targetLocationId || null,
//         storageKey: targetLocationId ? getStorageKeyForLocation(targetLocationId) : null,
//         quickItemsCount: QUICK_ITEMS.size,
//         quickItemsError: quickItemsError || null,
//       };
//     }

//     console.log("RESPONSE:", JSON.stringify(response));

//     return Response.json(response);
//   }
// };


// // --- Zone / Location IDs ---
// const ZONE_1_LOCATION = "93997629684"; // Gurgaon / NCR (reads KV key: "inventory")
// const ZONE_2_LOCATION = "93843489012"; // Bengaluru (reads KV key: "zone:93843489012")

// const PINCODE_LOCATION = {
//   // Zone 1: Gurgaon / NCR
//   // "122001": ZONE_1_LOCATION,
//   // "122002": ZONE_1_LOCATION,
//   // "122003": ZONE_1_LOCATION,
//   // "122004": ZONE_1_LOCATION,
//   // "122005": ZONE_1_LOCATION,
//   // "122006": ZONE_1_LOCATION,
//   // "122007": ZONE_1_LOCATION,
//   // "122008": ZONE_1_LOCATION,
//   // "122009": ZONE_1_LOCATION,
//   // "122010": ZONE_1_LOCATION,
//   // "122011": ZONE_1_LOCATION,
//   // "122012": ZONE_1_LOCATION,
//   // "122013": ZONE_1_LOCATION,
//   // "122014": ZONE_1_LOCATION,
//   // "122015": ZONE_1_LOCATION,
//   // "122016": ZONE_1_LOCATION,
//   // "122017": ZONE_1_LOCATION,
//   // "122018": ZONE_1_LOCATION,
//   // "122019": ZONE_1_LOCATION,
//   // "122020": ZONE_1_LOCATION,
//   // "122021": ZONE_1_LOCATION,
//   // "122022": ZONE_1_LOCATION,
//   // "122505": ZONE_1_LOCATION,
//   // "122098": ZONE_1_LOCATION,
//   // "122101": ZONE_1_LOCATION,
//   // "122102": ZONE_1_LOCATION,

//   // Zone 2: Bengaluru
//   "560035": ZONE_2_LOCATION,
//   "560102": ZONE_2_LOCATION,
//   "560076": ZONE_2_LOCATION,
//   "560068": ZONE_2_LOCATION,
//   "560078": ZONE_2_LOCATION,
//   "560100": ZONE_2_LOCATION,
//   "560103": ZONE_2_LOCATION,
//   "560038": ZONE_2_LOCATION,
//   "560030": ZONE_2_LOCATION,
//   "560034": ZONE_2_LOCATION,
//   "560095": ZONE_2_LOCATION,
//   "560099": ZONE_2_LOCATION,
//   "560041": ZONE_2_LOCATION,
//   "560029": ZONE_2_LOCATION,
//   "560047": ZONE_2_LOCATION,
//   "560071": ZONE_2_LOCATION,
//   "560061": ZONE_2_LOCATION,
//   "560025": ZONE_2_LOCATION,
//   "560062": ZONE_2_LOCATION,
//   "560098": ZONE_2_LOCATION,
//   "560070": ZONE_2_LOCATION,
//   "560008": ZONE_2_LOCATION,
//   "560004": ZONE_2_LOCATION,
//   "560085": ZONE_2_LOCATION,
//   "560017": ZONE_2_LOCATION,
//   "560002": ZONE_2_LOCATION,
//   "560001": ZONE_2_LOCATION,
//   "560109": ZONE_2_LOCATION,
//   "560027": ZONE_2_LOCATION,
//   "560083": ZONE_2_LOCATION,
//   "560011": ZONE_2_LOCATION,
//   "560082": ZONE_2_LOCATION,
//   "560057": ZONE_2_LOCATION,
//   "560069": ZONE_2_LOCATION,
//   "560055": ZONE_2_LOCATION,
//   "560088": ZONE_2_LOCATION,
//   "560053": ZONE_2_LOCATION,
//   "560026": ZONE_2_LOCATION,
//   "560018": ZONE_2_LOCATION,
//   "560019": ZONE_2_LOCATION,
//   "560050": ZONE_2_LOCATION,
//   "560007": ZONE_2_LOCATION,
//   // (You can add any other Bangalore pincodes here mapped to ZONE_2_LOCATION)
// };

// // --- Cutoff window config (IST, 7 AM - 10 PM) ---
// const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
// const CUTOFF_START_HOUR = 7;
// const CUTOFF_END_HOUR = 22;

// // --- Standard (non-quick) order cutoff config ---
// const STANDARD_CUTOFF_HOUR = 15; // 5 PM IST

// // --- Try&Buy items (shown as "Try&Buy" with or without a pincode) ---
// const TRY_AND_BUY_IDS = new Set([
//   "67956701888756",
//   "67956701921524",
//   "67956701954292",
//   "67956701987060",
//   "67956702019828",
//   "67956702052596",
//   "67985594712308",
//   "67985594745076",
//   "67985594777844",
//   "67985594810612",
//   "67985594843380",
//   "67985594876148",
// ]);

// function isTryAndBuyItem(item) {
//   const variantId = item?.variant_id != null ? String(item.variant_id).trim() : "";
//   const sku = item?.sku != null ? String(item.sku).trim() : "";
//   return TRY_AND_BUY_IDS.has(variantId) || TRY_AND_BUY_IDS.has(sku);
// }

// function tryAndBuyEntry(item) {
//   return {
//     variant_id: item.variant_id,
//     delivery_time: null,
//     text: "Try at Home. Pay for What You Love.",
//   };
// }

// function getISTNow() {
//   return new Date(Date.now() + IST_OFFSET_MS);
// }

// function isWithinCutoff() {
//   const hour = getISTNow().getUTCHours();
//   return hour >= CUTOFF_START_HOUR && hour < CUTOFF_END_HOUR;
// }

// function getNextCutoffSlot() {
//   const istNow = getISTNow();
//   const daysToAdd = istNow.getUTCHours() >= CUTOFF_END_HOUR ? 1 : 0;

//   const slot = new Date(istNow);
//   slot.setUTCDate(slot.getUTCDate() + daysToAdd);
//   slot.setUTCHours(CUTOFF_START_HOUR, 0, 0, 0);

//   return new Date(slot.getTime() - IST_OFFSET_MS);
// }

// function getOutsideCutoffText() {
//   const hour = getISTNow().getUTCHours();
//   return hour >= CUTOFF_END_HOUR
//     ? "Delivery tomorrow 7 AM - 9 AM"
//     : "Delivery today 7 AM - 9 AM";
// }

// function isQuickItem(item, quickItemsSet) {
//   const variantId = item.variant_id != null ? String(item.variant_id) : null;
//   const sku = item.sku != null ? String(item.sku) : null;

//   return (
//     (variantId && quickItemsSet.has(variantId)) ||
//     (sku && quickItemsSet.has(sku))
//   );
// }

// function getStandardDeliveryDate(slaDays) {
//   const istNow = getISTNow();
//   const beforeCutoff = istNow.getUTCHours() < STANDARD_CUTOFF_HOUR;

//   let effectiveDays = beforeCutoff ? slaDays : slaDays + 1;
//   effectiveDays = Math.max(effectiveDays, 1);

//   const slot = new Date(istNow);
//   slot.setUTCDate(slot.getUTCDate() + effectiveDays);

//   return new Date(slot.getTime() - IST_OFFSET_MS);
// }

// function formatDeliveryDateText(deliveryDateUTC) {
//   const istNow = getISTNow();

//   const todayIST = new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()));
//   const tomorrowIST = new Date(todayIST);
//   tomorrowIST.setUTCDate(tomorrowIST.getUTCDate() + 1);

//   const deliveryIST = new Date(deliveryDateUTC.getTime() + IST_OFFSET_MS);
//   const deliveryDateOnlyIST = new Date(
//     Date.UTC(deliveryIST.getUTCFullYear(), deliveryIST.getUTCMonth(), deliveryIST.getUTCDate())
//   );

//   if (deliveryDateOnlyIST.getTime() === tomorrowIST.getTime()) {
//     return "Delivers tomorrow";
//   }

//   const formatted = deliveryDateUTC.toLocaleDateString("en-US", {
//     month: "short",
//     day: "numeric",
//     timeZone: "Asia/Kolkata",
//   });
//   return `Delivers by ${formatted}`;
// }

// function serializeError(e) {
//   if (e instanceof Error) {
//     return { name: e.name, message: e.message, stack: e.stack };
//   }
//   return { name: typeof e, message: String(e), stack: null };
// }

// /**
//  * Resolves which KV key to fetch based on the location.
//  * - Zone 1 (93997629684) reads "inventory"
//  * - Zone 2 (93843489012) reads "zone:93843489012"
//  * - Future locations read "zone:<locationId>"
//  */
// function getStorageKeyForLocation(locationId) {
//   if (locationId === ZONE_1_LOCATION) {
//     return "inventory";
//   }
//   return `zone:${locationId}`;
// }

// /**
//  * Reads the quick-items list for a specific zone from QUICK_ITEMS KV.
//  */
// async function getQuickItemIds(env, storageKey) {
//   if (!env || !env.QUICK_ITEMS) {
//     throw new Error("QUICK_ITEMS KV binding is not configured on this worker.");
//   }

//   const raw = await env.QUICK_ITEMS.get(storageKey);
//   let inventory;
//   try {
//     inventory = raw ? JSON.parse(raw) : {};
//   } catch (e) {
//     throw new Error(`QUICK_ITEMS KV value for "${storageKey}" is not valid JSON: ${e.message}`);
//   }

//   // Supports both array format [id1, id2] and dictionary format { [id]: qty }
//   if (Array.isArray(inventory)) {
//     return inventory.map(String);
//   }
//   return Object.entries(inventory)
//     .filter(([, qty]) => Number(qty) > 0)
//     .map(([id]) => String(id));
// }

// export default {
//   async fetch(request, env) {
//     if (request.method === "OPTIONS") {
//       return new Response(null, {
//         headers: {
//           "Access-Control-Allow-Origin": "*",
//           "Access-Control-Allow-Methods": "POST, OPTIONS",
//           "Access-Control-Allow-Headers": "Content-Type",
//         },
//       });
//     }

//     if (request.method !== "POST") {
//       return Response.json({ error: "Method not allowed" }, { status: 405 });
//     }

//     const requestUrl = new URL(request.url);
//     const debug = requestUrl.searchParams.get("debug") === "1";

//     let pincode, items = [];
//     try {
//       const body = await request.json();
//       pincode = body.pincode;
//       items = body.items || [];
//       console.log("REQUEST BODY:", JSON.stringify(body));
//     } catch (e) {
//       return Response.json({ error: "Invalid or missing JSON body" }, { status: 400 });
//     }

//     // Try&Buy item works with or without a pincode
//     const hasTryAndBuy = items.some(isTryAndBuyItem);

//     if (!pincode && !hasTryAndBuy) {
//       return Response.json({ error: "pincode is required" }, { status: 400 });
//     }

//     const pincodeStr = pincode ? String(pincode).trim() : "";
//     // 1. Determine which zone this customer's pincode belongs to
//     const targetLocationId = PINCODE_LOCATION[pincodeStr];
//     const pincodeIsQuickZone = Boolean(targetLocationId);

//     let QUICK_ITEMS = new Set();
//     let quickItemsError = null;

//     // 2. ONLY read KV if the customer is actually in a quick zone (Saves KV quota!)
//     if (pincodeIsQuickZone) {
//       try {
//         const storageKey = getStorageKeyForLocation(targetLocationId);
//         const quickItemIds = await getQuickItemIds(env, storageKey);
//         QUICK_ITEMS = new Set(quickItemIds);
//       } catch (e) {
//         quickItemsError = serializeError(e);
//         console.log("Quick items KV read failed:", JSON.stringify(quickItemsError));
//       }
//     }

//     // 3. Fallback CSV SLA lookup for standard delivery (skipped when there is no pincode)
//     let csvRow = null;
//     if (pincodeStr) {
//       try {
//         const data = await fetch(
//           "https://cdn.shopify.com/s/files/1/0778/6158/5140/files/csvjson.json"
//         ).then(r => r.json());
//         csvRow = data.find(x => String(x.pincode_city).trim() === pincodeStr) || null;
//       } catch (e) {
//         console.log("CSV fetch failed:", JSON.stringify(serializeError(e)));
//       }
//     }

//     if (!pincodeIsQuickZone && !csvRow) {
//       if (!hasTryAndBuy) {
//         return Response.json({ serviceable: false });
//       }
//       // No pincode / unserviceable pincode: still return the Try&Buy item
//       return Response.json({
//         serviceable: false,
//         data: items.filter(isTryAndBuyItem).map(tryAndBuyEntry),
//       });
//     }

//     const standardEdd = csvRow
//       ? (() => {
//           const deliveryDate = getStandardDeliveryDate(Number(csvRow.sla_days));
//           return {
//             deliveryTime: deliveryDate.toISOString(),
//             text: formatDeliveryDateText(deliveryDate),
//           };
//         })()
//       : null;

//     // 4. Calculate delivery time per line item against that zone's stock
//     const responseData = items.map(item => {
//       // Try&Buy item always shows "Try&Buy"
//       if (isTryAndBuyItem(item)) return tryAndBuyEntry(item);

//       const isQuick = pincodeIsQuickZone && isQuickItem(item, QUICK_ITEMS);

//       let deliveryTime, text;

//       if (isQuick) {
//         if (isWithinCutoff()) {
//           deliveryTime = new Date(Date.now() + 60 * 60 * 1000).toISOString();
//           text = "Delivery in ⚡ 60 mins 📦";
//         } else {
//           deliveryTime = getNextCutoffSlot().toISOString();
//           text = getOutsideCutoffText();
//         }
//       } else if (standardEdd) {
//         deliveryTime = standardEdd.deliveryTime;
//         text = standardEdd.text;
//       } else {
//         const deliveryDate = getStandardDeliveryDate(3);
//         deliveryTime = deliveryDate.toISOString();
//         text = formatDeliveryDateText(deliveryDate);
//       }

//       return {
//         variant_id: item.variant_id,
//         delivery_time: deliveryTime,
//         text
//       };
//     });

//     const response = { data: responseData };

//     if (debug) {
//       response._debug = {
//         pincode: pincodeStr,
//         locationId: targetLocationId || null,
//         storageKey: targetLocationId ? getStorageKeyForLocation(targetLocationId) : null,
//         quickItemsCount: QUICK_ITEMS.size,
//         quickItemsError: quickItemsError || null,
//       };
//     }

//     console.log("RESPONSE:", JSON.stringify(response));

//     return Response.json(response);
//   }
// };


//storefront Change

// --- Zone / Location IDs ---
const ZONE_1_LOCATION = "93997629684"; // Gurgaon / NCR
const ZONE_2_LOCATION = "93843489012"; // Bengaluru

// --- Storefront API (same public read-only token used in size-location-availability.liquid) ---
const DEFAULT_SHOP_DOMAIN = "f3lifestyle.myshopify.com";
const STOREFRONT_API_VERSION = "2025-01";
const STOREFRONT_TOKEN = "a448da0ce8437d78fffab6cb38ac587a";

const AVAILABILITY_QUERY = `
  query($ids:[ID!]!){
    nodes(ids:$ids){
      ... on ProductVariant {
        id
        storeAvailability(first:50){ nodes{ available location{ id } } }
      }
    }
  }`;

const PINCODE_LOCATION = {
    // Zone 1: Gurgaon / NCR (disabled)
    // "122001": ZONE_1_LOCATION,
    // "122002": ZONE_1_LOCATION,
    // "122003": ZONE_1_LOCATION,
    // "122004": ZONE_1_LOCATION,
    // "122005": ZONE_1_LOCATION,
    // "122006": ZONE_1_LOCATION,
    // "122007": ZONE_1_LOCATION,
    // "122008": ZONE_1_LOCATION,
    // "122009": ZONE_1_LOCATION,
    // "122010": ZONE_1_LOCATION,
    // "122011": ZONE_1_LOCATION,
    // "122012": ZONE_1_LOCATION,
    // "122013": ZONE_1_LOCATION,
    // "122014": ZONE_1_LOCATION,
    // "122015": ZONE_1_LOCATION,
    // "122016": ZONE_1_LOCATION,
    // "122017": ZONE_1_LOCATION,
    // "122018": ZONE_1_LOCATION,
    // "122019": ZONE_1_LOCATION,
    // "122020": ZONE_1_LOCATION,
    // "122021": ZONE_1_LOCATION,
    // "122022": ZONE_1_LOCATION,
    // "122505": ZONE_1_LOCATION,
    // "122098": ZONE_1_LOCATION,
    // "122101": ZONE_1_LOCATION,
    // "122102": ZONE_1_LOCATION,

    // Zone 2: Bengaluru
    "560035": ZONE_2_LOCATION,
    "560102": ZONE_2_LOCATION,
    "560076": ZONE_2_LOCATION,
    "560068": ZONE_2_LOCATION,
    "560078": ZONE_2_LOCATION,
    "560100": ZONE_2_LOCATION,
    "560103": ZONE_2_LOCATION,
    "560038": ZONE_2_LOCATION,
    "560030": ZONE_2_LOCATION,
    "560034": ZONE_2_LOCATION,
    "560095": ZONE_2_LOCATION,
    "560099": ZONE_2_LOCATION,
    "560041": ZONE_2_LOCATION,
    "560029": ZONE_2_LOCATION,
    "560047": ZONE_2_LOCATION,
    "560071": ZONE_2_LOCATION,
    "560061": ZONE_2_LOCATION,
    "560025": ZONE_2_LOCATION,
    "560062": ZONE_2_LOCATION,
    "560098": ZONE_2_LOCATION,
    "560070": ZONE_2_LOCATION,
    "560008": ZONE_2_LOCATION,
    "560004": ZONE_2_LOCATION,
    "560085": ZONE_2_LOCATION,
    "560017": ZONE_2_LOCATION,
    "560002": ZONE_2_LOCATION,
    "560001": ZONE_2_LOCATION,
    "560109": ZONE_2_LOCATION,
    "560027": ZONE_2_LOCATION,
    "560083": ZONE_2_LOCATION,
    "560011": ZONE_2_LOCATION,
    "560082": ZONE_2_LOCATION,
    "560057": ZONE_2_LOCATION,
    "560069": ZONE_2_LOCATION,
    "560055": ZONE_2_LOCATION,
    "560088": ZONE_2_LOCATION,
    "560053": ZONE_2_LOCATION,
    "560026": ZONE_2_LOCATION,
    "560018": ZONE_2_LOCATION,
    "560019": ZONE_2_LOCATION,
    "560050": ZONE_2_LOCATION,
    "560007": ZONE_2_LOCATION,
    // (add any other Bangalore pincodes here mapped to ZONE_2_LOCATION)
};

// --- 2-hour SLA pincodes (Bengaluru, served from ZONE_2_LOCATION) ---
// Active hours 7 AM - 9 PM IST; in-stock items show "Delivery in 2 hrs".
const TWO_HOUR_START_HOUR = 7;
const TWO_HOUR_END_HOUR = 21; // 9 PM IST
const TWO_HOUR_PINCODES = new Set([
    "560037", // Marathahalli, Kundalahalli, Doddanekkundi, Ramesh Nagar
    "560048", // Mahadevapura, Hoodi
    "560066", // Whitefield, EPIP Zone
    "560075", // Jeevan Bima Nagar, New Thippasandra
    "560093", // CV Raman Nagar
]);
for (const pin of TWO_HOUR_PINCODES) PINCODE_LOCATION[pin] = ZONE_2_LOCATION;

// --- Cutoff window config (IST, 7 AM - 10 PM) ---
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const CUTOFF_START_HOUR = 7;
const CUTOFF_END_HOUR = 22;

// --- Standard (non-quick) order cutoff config ---
const STANDARD_CUTOFF_HOUR = 15; // 3 PM IST

// --- Try&Buy items (shown as "Try&Buy" with or without a pincode) ---
const TRY_AND_BUY_IDS = new Set([
    "67956701888756",
    "67956701921524",
    "67956701954292",
    "67956701987060",
    "67956702019828",
    "67956702052596",
    "67985594712308",
    "67985594745076",
    "67985594777844",
    "67985594810612",
    "67985594843380",
    "67985594876148",
    // Try & Buy - Oxford Full Sleeves Trial (product 15673668075764)
    "68919769792756", // XS-36
    "68919769825524", // S-38
    "68919769858292", // M-40
    "68919769891060", // L-42
    "68919769923828", // XL-44
    "68919769956596", // XXL-46
]);

function isTryAndBuyItem(item) {
    const variantId = item?.variant_id != null ? String(item.variant_id).trim() : "";
    const sku = item?.sku != null ? String(item.sku).trim() : "";
    return TRY_AND_BUY_IDS.has(variantId) || TRY_AND_BUY_IDS.has(sku);
}

// Try & Buy is a 60-minute service: always show 60 mins, regardless of pincode or time.
function tryAndBuyEntry(item) {
    return {
        variant_id: item.variant_id,
        delivery_time: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        text: "Delivery in ⚡ 60 mins 📦 · Try at Home. Pay for What You Love.",
    };
}

function getISTNow() {
    return new Date(Date.now() + IST_OFFSET_MS);
}

function isWithinCutoff(startHour = CUTOFF_START_HOUR, endHour = CUTOFF_END_HOUR) {
    const hour = getISTNow().getUTCHours();
    return hour >= startHour && hour < endHour;
}

function getNextCutoffSlot(startHour = CUTOFF_START_HOUR, endHour = CUTOFF_END_HOUR) {
    const istNow = getISTNow();
    const daysToAdd = istNow.getUTCHours() >= endHour ? 1 : 0;

    const slot = new Date(istNow);
    slot.setUTCDate(slot.getUTCDate() + daysToAdd);
    slot.setUTCHours(startHour, 0, 0, 0);

    return new Date(slot.getTime() - IST_OFFSET_MS);
}

function getOutsideCutoffText(endHour = CUTOFF_END_HOUR) {
    const hour = getISTNow().getUTCHours();
    return hour >= endHour
        ? "Delivery tomorrow 7 AM - 9 AM"
        : "Delivery today 7 AM - 9 AM";
}

function getStandardDeliveryDate(slaDays) {
    const istNow = getISTNow();
    const beforeCutoff = istNow.getUTCHours() < STANDARD_CUTOFF_HOUR;

    let effectiveDays = beforeCutoff ? slaDays : slaDays + 1;
    effectiveDays = Math.max(effectiveDays, 1);

    const slot = new Date(istNow);
    slot.setUTCDate(slot.getUTCDate() + effectiveDays);

    return new Date(slot.getTime() - IST_OFFSET_MS);
}

function formatDeliveryDateText(deliveryDateUTC) {
    const istNow = getISTNow();

    const todayIST = new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()));
    const tomorrowIST = new Date(todayIST);
    tomorrowIST.setUTCDate(tomorrowIST.getUTCDate() + 1);

    const deliveryIST = new Date(deliveryDateUTC.getTime() + IST_OFFSET_MS);
    const deliveryDateOnlyIST = new Date(
        Date.UTC(deliveryIST.getUTCFullYear(), deliveryIST.getUTCMonth(), deliveryIST.getUTCDate())
    );

    if (deliveryDateOnlyIST.getTime() === tomorrowIST.getTime()) {
        return "Delivers tomorrow";
    }

    const formatted = deliveryDateUTC.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "Asia/Kolkata",
    });
    return `Delivers by ${formatted}`;
}

function serializeError(e) {
    if (e instanceof Error) {
        return { name: e.name, message: e.message, stack: e.stack };
    }
    return { name: typeof e, message: String(e), stack: null };
}

/**
 * Storefront API: which of these variants are in stock at `locationId`?
 * One batched call for all cart variants. Returns a Set of numeric variant-id strings.
 * Requires local pickup enabled at the location (same requirement as the size selector).
 */
async function getQuickVariantIds(env, locationId, items) {
    const variantIds = [
        ...new Set(
            items
                .filter(i => !isTryAndBuyItem(i) && i.variant_id != null)
                .map(i => String(i.variant_id).trim())
        ),
    ];
    if (!variantIds.length) return new Set();

    const shop = (env && env.SHOP_DOMAIN) || DEFAULT_SHOP_DOMAIN;
    const token = (env && env.STOREFRONT_TOKEN) || STOREFRONT_TOKEN;

    const res = await fetch(`https://${shop}/api/${STOREFRONT_API_VERSION}/graphql.json`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Shopify-Storefront-Access-Token": token,
        },
        body: JSON.stringify({
            query: AVAILABILITY_QUERY,
            variables: { ids: variantIds.map(id => `gid://shopify/ProductVariant/${id}`) },
        }),
    });
    if (!res.ok) throw new Error(`Storefront API HTTP ${res.status}`);

    const json = await res.json();
    if (json.errors) throw new Error(`Storefront API errors: ${JSON.stringify(json.errors)}`);

    const quick = new Set();
    for (const node of json?.data?.nodes || []) {
        if (!node || !node.id) continue;
        const atLocation = (node.storeAvailability?.nodes || []).some(
            n => n.available === true && String(n.location?.id || "").endsWith(`/${locationId}`)
        );
        if (atLocation) quick.add(node.id.split("/").pop());
    }
    return quick;
}

export default {
    async fetch(request, env) {
        if (request.method === "OPTIONS") {
            return new Response(null, {
                headers: {
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Methods": "POST, OPTIONS",
                    "Access-Control-Allow-Headers": "Content-Type",
                },
            });
        }

        if (request.method !== "POST") {
            return Response.json({ error: "Method not allowed" }, { status: 405 });
        }

        const requestUrl = new URL(request.url);
        const debug = requestUrl.searchParams.get("debug") === "1";

        let pincode, items = [];
        try {
            const body = await request.json();
            pincode = body.pincode;
            items = body.items || [];
            console.log("REQUEST BODY:", JSON.stringify(body));
        } catch (e) {
            return Response.json({ error: "Invalid or missing JSON body" }, { status: 400 });
        }

        // Try&Buy item works with or without a pincode
        const hasTryAndBuy = items.some(isTryAndBuyItem);

        if (!pincode && !hasTryAndBuy) {
            return Response.json({ error: "pincode is required" }, { status: 400 });
        }

        const pincodeStr = pincode ? String(pincode).trim() : "";
        // 1. Determine which zone this customer's pincode belongs to
        const targetLocationId = PINCODE_LOCATION[pincodeStr];
        const pincodeIsQuickZone = Boolean(targetLocationId);

        let quickVariants = new Set();
        let quickItemsError = null;

        // 2. ONLY call Storefront API if the customer is in a quick zone
        if (pincodeIsQuickZone) {
            try {
                quickVariants = await getQuickVariantIds(env, targetLocationId, items);
            } catch (e) {
                quickItemsError = serializeError(e);
                console.log("Storefront availability failed:", JSON.stringify(quickItemsError));
                // falls back to standard SLA for all items
            }
        }

        // 3. Fallback CSV SLA lookup for standard delivery (skipped when there is no pincode)
        let csvRow = null;
        if (pincodeStr) {
            try {
                const data = await fetch(
                    "https://cdn.shopify.com/s/files/1/0778/6158/5140/files/csvjson.json"
                ).then(r => r.json());
                csvRow = data.find(x => String(x.pincode_city).trim() === pincodeStr) || null;
            } catch (e) {
                console.log("CSV fetch failed:", JSON.stringify(serializeError(e)));
            }
        }

        if (!pincodeIsQuickZone && !csvRow) {
            if (!hasTryAndBuy) {
                return Response.json({ serviceable: false });
            }
            // No pincode / unserviceable pincode: still return the Try&Buy item
            return Response.json({
                serviceable: false,
                data: items.filter(isTryAndBuyItem).map(tryAndBuyEntry),
            });
        }

        const standardEdd = csvRow
            ? (() => {
                const deliveryDate = getStandardDeliveryDate(Number(csvRow.sla_days));
                return {
                    deliveryTime: deliveryDate.toISOString(),
                    text: formatDeliveryDateText(deliveryDate),
                };
            })()
            : null;

        // 4. Calculate delivery time per line item against that location's stock
        const responseData = items.map(item => {
            // Try&Buy item always shows "Try&Buy"
            if (isTryAndBuyItem(item)) return tryAndBuyEntry(item);

            const isQuick =
                pincodeIsQuickZone && quickVariants.has(String(item.variant_id).trim());

            let deliveryTime, text;

            if (isQuick && TWO_HOUR_PINCODES.has(pincodeStr)) {
                if (isWithinCutoff(TWO_HOUR_START_HOUR, TWO_HOUR_END_HOUR)) {
                    deliveryTime = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
                    text = "Delivery in ⚡ 2 hrs 📦";
                } else {
                    deliveryTime = getNextCutoffSlot(TWO_HOUR_START_HOUR, TWO_HOUR_END_HOUR).toISOString();
                    text = getOutsideCutoffText(TWO_HOUR_END_HOUR);
                }
            } else if (isQuick) {
                if (isWithinCutoff()) {
                    deliveryTime = new Date(Date.now() + 60 * 60 * 1000).toISOString();
                    text = "Delivery in ⚡ 60 mins 📦";
                } else {
                    deliveryTime = getNextCutoffSlot().toISOString();
                    text = getOutsideCutoffText();
                }
            } else if (standardEdd) {
                deliveryTime = standardEdd.deliveryTime;
                text = standardEdd.text;
            } else {
                const deliveryDate = getStandardDeliveryDate(3);
                deliveryTime = deliveryDate.toISOString();
                text = formatDeliveryDateText(deliveryDate);
            }

            return {
                variant_id: item.variant_id,
                delivery_time: deliveryTime,
                text,
            };
        });

        const response = { data: responseData };

        if (debug) {
            response._debug = {
                pincode: pincodeStr,
                locationId: targetLocationId || null,
                quickVariantCount: quickVariants.size,
                quickItemsError: quickItemsError || null,
            };
        }

        console.log("RESPONSE:", JSON.stringify(response));

        return Response.json(response);
    },
};
// deploy test
