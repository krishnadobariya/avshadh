import { createClient } from "@/lib/supabase/server";

export async function getAdminDashboardStats() {
  const supabase = await createClient();
  if (!supabase) {
    return { isConfigured: false, stats: null };
  }

  const [
    productsRes,
    customersRes,
    enquiriesRes,
    newEnquiriesRes,
    b2cOrdersRes,
    pendingOrdersRes,
    revenueOrdersRes,
  ] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .in("role", ["customer", "b2b_buyer"]),
    supabase.from("enquiries").select("id", { count: "exact", head: true }),
    supabase
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("order_channel", "b2c"),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("orders")
      .select("total_amount, payment_status, status")
      .neq("status", "cancelled"),
  ]);

  const revenue = (revenueOrdersRes.data || []).reduce(
    (sum, o) => sum + Number(o.total_amount || 0),
    0
  );

  return {
    isConfigured: true,
    stats: {
      totalProducts: productsRes.count || 0,
      totalCustomers: customersRes.count || 0,
      totalEnquiries: enquiriesRes.count || 0,
      newEnquiries: newEnquiriesRes.count || 0,
      totalB2cOrders: b2cOrdersRes.count || 0,
      pendingOrders: pendingOrdersRes.count || 0,
      revenue,
    },
  };
}

export async function getAdminOrders() {
  const supabase = await createClient();
  if (!supabase) return { data: [], isConfigured: false };

  const { data } = await supabase
    .from("orders")
    .select("*, order_items ( * ), shipments ( * ), payments ( * )")
    .order("created_at", { ascending: false });

  return { data: data || [], isConfigured: true };
}

export async function getAdminInventory() {
  const supabase = await createClient();
  if (!supabase) return { stock: [], movements: [], products: [], isConfigured: false };

  const [stockRes, movementsRes, productsRes] = await Promise.all([
    supabase
      .from("inventory")
      .select("*, products ( id, name, sku ), product_variants ( id, label )")
      .order("updated_at", { ascending: false }),
    supabase
      .from("inventory_movements")
      .select("*, inventory ( products ( name ) )")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("products")
      .select("id, name, product_variants ( id, label )")
      .order("name", { ascending: true }),
  ]);

  return {
    stock: stockRes.data || [],
    movements: movementsRes.data || [],
    products: productsRes.data || [],
    isConfigured: true,
  };
}

export async function getAdminCustomers() {
  const supabase = await createClient();
  if (!supabase) return { data: [], isConfigured: false };

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .in("role", ["customer", "b2b_buyer"])
    .order("created_at", { ascending: false });

  return { data: data || [], isConfigured: true };
}

export async function getAdminContent() {
  const supabase = await createClient();
  if (!supabase) return { pages: [], testimonials: [], settings: [], isConfigured: false };

  const [pagesRes, testimonialsRes, settingsRes] = await Promise.all([
    supabase.from("page_content").select("*").order("page_slug", { ascending: true }),
    supabase.from("testimonials").select("*").order("sort_order", { ascending: true }),
    supabase.from("site_settings").select("*").order("setting_key", { ascending: true }),
  ]);

  return {
    pages: pagesRes.data || [],
    testimonials: testimonialsRes.data || [],
    settings: settingsRes.data || [],
    isConfigured: true,
  };
}

export async function getAdminSeoSettings() {
  const supabase = await createClient();
  if (!supabase) return { data: [], isConfigured: false };

  const { data } = await supabase
    .from("seo_settings")
    .select("*")
    .order("page_path", { ascending: true });

  return { data: data || [], isConfigured: true };
}

export async function getAdminReports() {
  const supabase = await createClient();
  if (!supabase) {
    return { isConfigured: false, orders: [], products: [], enquiries: [], customers: [] };
  }

  const [ordersRes, productsRes, enquiriesRes, customersRes] = await Promise.all([
    supabase.from("orders").select("id, order_channel, total_amount, status, created_at"),
    supabase.from("products").select("id, name, is_published, is_b2c_enabled, is_b2b_enabled"),
    supabase.from("enquiries").select("id, enquiry_type, status, country, quantity, created_at"),
    supabase.from("profiles").select("id, role, country, created_at").in("role", ["customer", "b2b_buyer"]),
  ]);

  return {
    isConfigured: true,
    orders: ordersRes.data || [],
    products: productsRes.data || [],
    enquiries: enquiriesRes.data || [],
    customers: customersRes.data || [],
  };
}
